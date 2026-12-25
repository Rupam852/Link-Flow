import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import crypto from "crypto";

import rateLimit from "express-rate-limit";
import { Redis } from "@upstash/redis";

dotenv.config();

const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      })
    : null;

const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 3000;

const RESERVED_USERNAMES = new Set([
  "api", "admin", "assets", "static", "edit", "preview", "index.html", "privacy", "terms"
]);

function sanitizePublicProfile(raw: any) {
  if (!raw) return raw;
  const { inquiries, subscribers, email, ...rest } = raw;
  if (Array.isArray(rest.links)) {
    rest.links = rest.links.map((l: any) => {
      if (!l) return l;
      const { lockPin, ...linkRest } = l;
      if (lockPin) {
        return { ...linkRest, isLocked: true, url: "" };
      }
      return { ...linkRest, isLocked: false };
    });
  }
  return rest;
}

async function destroyCloudinaryImageByUrl(imageUrl?: string): Promise<{ success: boolean; result?: string; note?: string; error?: string }> {
  if (!imageUrl || typeof imageUrl !== "string" || !imageUrl.includes("cloudinary.com")) {
    return { success: false, error: "Invalid Cloudinary URL" };
  }
  const urlParts = imageUrl.split("/upload/");
  if (urlParts.length < 2) {
    return { success: false, error: "Invalid Cloudinary URL format" };
  }
  const afterUpload = urlParts[1];
  const withoutVersion = afterUpload.replace(/^v\d+\//, "");
  const publicId = withoutVersion.replace(/\.[^/.]+$/, "");
  if (!publicId) {
    return { success: false, error: "Could not extract public_id from URL" };
  }
  const cloudName = process.env.VITE_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return { success: false, error: "Cloudinary credentials not configured on server" };
  }
  const timestamp = Math.floor(Date.now() / 1000);
  const signaturePayload = `public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash("sha1").update(signaturePayload).digest("hex");
  const formData = new URLSearchParams();
  formData.append("public_id", publicId);
  formData.append("timestamp", timestamp.toString());
  formData.append("api_key", apiKey);
  formData.append("signature", signature);
  const cloudinaryRes = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
    }
  );
  const data = await cloudinaryRes.json();
  if (data.result === "ok") {
    return { success: true, result: data.result };
  }
  return { success: true, result: data.result, note: "Image may not exist on Cloudinary" };
}

// Security 1: Hardened CORS (Environment-aware: Strictly NO localhost in Production)
const isProduction = process.env.NODE_ENV === "production";
const productionAllowedOrigins = [
  "https://link-flow-iota.vercel.app",
];

app.use(cors({
  origin: (origin, callback) => {
    // Non-browser / same-origin calls (server-side fetches, curl, mobile native)
    if (!origin) return callback(null, true);
    
    if (isProduction) {
      // In Production: Strictly allow ONLY official production domain and Vercel branch previews.
      // NEVER allow localhost in production!
      const isAllowedProd =
        productionAllowedOrigins.includes(origin) ||
        origin.endsWith(".vercel.app");

      if (isAllowedProd) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked in production for origin: ${origin}`));
    } else {
      // In Development: Allow localhost on any port for local coding & testing
      const isAllowedDev =
        /^https?:\/\/localhost(:\d+)?$/.test(origin) ||
        /^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(origin);

      if (isAllowedDev) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked in dev for origin: ${origin}`));
    }
  },
  credentials: true,
}));

// Security 2: Payload limit to protect against Denial-of-Service / Memory exhaustion
app.use(express.json({ limit: "1mb" }));

// Security 3: Tiered Rate Limiters
// General API Rate Limiter: max 300 requests per 15 minutes per IP
const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests from this IP, please try again after 15 minutes." },
});
app.use("/api/", generalApiLimiter);

// Public Email Subscription Limiter: max 10 subscriptions per hour per IP (anti-bot / anti-spam)
const subscribeRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many subscription attempts from this IP, please try again in an hour." },
});

// Link Click Counter Limiter: max 60 clicks per minute per IP (prevents artificial count manipulation)
const clickRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Click rate limit exceeded, please slow down." },
});

// Cloudinary Asset Deletion Limiter: max 30 image deletes per 15 min per IP
const cloudinaryDeleteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many image delete requests, please try again later." },
});

async function connectToDatabase() {
  if (mongoose.connection.readyState === 1) return;

  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is missing in environment variables. Please check your Vercel Dashboard Settings.");
  }

  try {
    await mongoose.connect(MONGODB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    console.log("Connected to MongoDB (Serverless Mode)");
  } catch (err) {
    console.error("MongoDB connection error:", err);
    throw err;
  }
}

// Link Sub-Schema
const linkSchema = new mongoose.Schema({
  id: String,
  type: { type: String, default: 'link' },
  title: String,
  url: String,
  icon: String,
  description: String,
  isActive: { type: Boolean, default: true },
  thumbnailUrl: String,
  display: { type: String, default: 'list' },
  clicks: { type: Number, default: 0 },
  animation: { type: String, default: 'none' },
  embed: { type: Boolean, default: false },
  autoplay: { type: Boolean, default: false },
  embedType: { type: String, default: 'video' },
  badge: { type: String, default: 'none' },
  scheduleStart: String,
  scheduleEnd: String,
  lockPin: { type: String, default: '' },
}, { _id: false, strict: false });

// Profile Schema
const profileSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  uid: { type: String, required: true, unique: true },
  email: String,
  displayName: String,
  bio: String,
  avatarUrl: String,
  socialLinksStyle: { type: String, default: 'grid' },
  theme: {
    backgroundColor: String,
    textColor: String,
    buttonColor: String,
    buttonTextColor: String,
    buttonStyle: { type: String, default: 'rounded' },
    themeId: { type: String, default: 'classic' },
    backgroundImageUrl: { type: String, default: '' },
    backgroundBlur: { type: Number, default: 0 },
    backgroundOverlay: { type: Number, default: 0.35 },
    fontFamily: { type: String, default: 'sans' },
    backgroundGradient: { type: String, default: '' },
  },
  isActive: { type: Boolean, default: true },
  emailCaptureEnabled: { type: Boolean, default: false },
  subscribers: [{ type: String }],
  upiTip: {
    enabled: { type: Boolean, default: false },
    upiId: { type: String, default: '' },
    label: { type: String, default: 'Buy me a chai' },
  },
  contactFormEnabled: { type: Boolean, default: false },
  inquiries: [{
    id: String,
    name: String,
    email: String,
    message: String,
    createdAt: String,
  }],
  vcard: {
    enabled: { type: Boolean, default: false },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    company: { type: String, default: '' },
    role: { type: String, default: '' },
  },
  views: { type: Number, default: 0 },
  sourceStats: {
    direct: { type: Number, default: 0 },
    instagram: { type: Number, default: 0 },
    qr: { type: Number, default: 0 },
    other: { type: Number, default: 0 },
  },
  hideBranding: { type: Boolean, default: false },
  showFlowCardOnPublic: { type: Boolean, default: false },
  seo: {
    title: { type: String, default: '' },
    description: { type: String, default: '' },
  },
  flowCard: {
    fullName: { type: String, default: '' },
    role: { type: String, default: '' },
    company: { type: String, default: '' },
    location: { type: String, default: '' },
    tagline: { type: String, default: '' },
    socialPlatform: { type: String, default: 'other' },
    socialHandle: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    website: { type: String, default: '' },
    qrMode: { type: String, default: 'link' },
    cardTheme: { type: String, default: 'obsidian' },
    backPattern: { type: String, default: 'geometric' },
  },
  links: [linkSchema],
}, { strict: false });

// Ensure any stale cached model in memory is cleared
if (mongoose.models && mongoose.models.Profile) {
  delete (mongoose.models as any).Profile;
}
const Profile = mongoose.model("Profile", profileSchema) as any;

// API Routes
app.get("/api/cron/keep-alive", async (req, res) => {
  try {
    await connectToDatabase();
    const state = mongoose.connection.readyState;
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      databaseState: state === 1 ? "connected" : "disconnected"
    });
  } catch (err: any) {
    console.error("Cron keep-alive failed:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/profiles/uid/:uid", async (req, res) => {
  try {
    const authResult = await verifyFirebaseToken(req, req.params.uid);
    if (!authResult.isValid) {
      return res.status(401).json({
        error: "Unauthorized: Invalid or missing token",
        reason: authResult.reason,
      });
    }

    await connectToDatabase();
    const profile = await Profile.findOne({ uid: req.params.uid }).lean();
    if (profile) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
      res.json(profile);
    } else {
      res.status(404).json({ error: "Profile not found" });
    }
  } catch (err: any) {
    console.error("API GET Error:", err);
    res.status(500).json({ 
      error: "Internal Server Error", 
      details: err.message,
      hint: "Check if MONGODB_URI is correctly set in Vercel environment variables."
    });
  }
});

// Helper: Escape HTML for safe OG meta tag injection
function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function renderOgHtml(rawUsername: string, req: express.Request, res: express.Response) {
  const username = rawUsername.toLowerCase();
  const reserved = ["api", "admin", "assets", "static", "edit", "preview", "index.html", "privacy", "terms"];
  if (!username || reserved.includes(username)) {
    return res.status(404).send("Not Found");
  }

  let profile: any = null;
  const cached = profileMemoryCache.get(username);
  if (cached && cached.expiry > Date.now()) {
    profile = cached.data;
  } else if (redis) {
    try {
      profile = await redis.get(`profile:${username}`);
    } catch {}
  }

  if (!profile) {
    try {
      await connectToDatabase();
      profile = await Profile.findOne({ username: rawUsername })
        .select("-inquiries -subscribers -email")
        .lean();
    } catch (dbErr) {
      console.warn("OG DB lookup fallback:", dbErr);
    }
  }

  const origin = `${req.headers["x-forwarded-proto"] || req.protocol || "https"}://${req.headers["x-forwarded-host"] || req.get("host") || "link-flow-program.vercel.app"}`;
  const pageUrl = `${origin}/${encodeURIComponent(rawUsername)}`;

  const title = escapeHtml(
    profile?.seo?.title?.trim() ||
      (profile ? `${profile.displayName || profile.username} | LinkFlow` : "LinkFlow")
  );
  const description = escapeHtml(
    profile?.seo?.description?.trim() ||
      profile?.bio?.trim() ||
      "Consolidate your social channels, showcase your portfolio, and connect in one place."
  );
  const image = escapeHtml(
    profile?.avatarUrl?.trim() || `${origin}/favicon.png`
  );

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=60, s-maxage=120, stale-while-revalidate=600");
  return res.send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <meta name="title" content="${title}" />
    <meta name="description" content="${description}" />
    <meta property="og:type" content="profile" />
    <meta property="og:url" content="${escapeHtml(pageUrl)}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${image}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${escapeHtml(pageUrl)}" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${image}" />
  </head>
  <body>
    <p><a href="${escapeHtml(pageUrl)}">${title}</a></p>
  </body>
</html>`);
}

// Handle Vercel social-bot rewrite (?ogUser=username)
app.use(async (req, res, next) => {
  const ogUser = typeof req.query.ogUser === "string" ? req.query.ogUser.trim() : "";
  if (ogUser && req.method === "GET") {
    try {
      return await renderOgHtml(ogUser, req, res);
    } catch (err) {
      console.error("OG render error:", err);
    }
  }
  next();
});

// Direct OG test endpoint
app.get("/api/og/:username", async (req, res) => {
  try {
    return await renderOgHtml(req.params.username, req, res);
  } catch (err: any) {
    console.error("OG endpoint error:", err);
    res.status(500).send("Failed to render OG metadata");
  }
});

// In-memory + Upstash Redis caching for ultrafast public profile responses
const profileMemoryCache = new Map<string, { data: any; expiry: number }>();

async function invalidateProfileCache(username?: string) {
  profileMemoryCache.clear();
  if (redis && username) {
    try {
      await redis.del(`profile:${username.toLowerCase()}`);
    } catch (err) {
      console.warn("Redis cache invalidation warning:", err);
    }
  }
}

app.get("/api/profiles/:username", async (req, res) => {
  try {
    const rawUsername = req.params.username;
    const username = rawUsername.toLowerCase();
    const isPoll = req.query.poll === 'true';
    const now = Date.now();

    // 1. Check L1 in-memory cache
    if (!isPoll) {
      const cached = profileMemoryCache.get(username);
      if (cached && cached.expiry > now) {
        res.setHeader('Cache-Control', 'public, max-age=2, s-maxage=10, stale-while-revalidate=600');
        return res.json(sanitizePublicProfile(cached.data));
      }

      // 2. Check L2 Upstash Redis cache
      if (redis) {
        try {
          const redisCached = await redis.get(`profile:${username}`);
          if (redisCached) {
            const sanitizedCached = sanitizePublicProfile(redisCached);
            profileMemoryCache.set(username, { data: sanitizedCached, expiry: now + 30000 });
            res.setHeader('Cache-Control', 'public, max-age=2, s-maxage=10, stale-while-revalidate=600');
            return res.json(sanitizedCached);
          }
        } catch (err) {
          console.warn("Redis GET fallback to MongoDB:", err);
        }
      }
    }

    await connectToDatabase();
    const rawProfile = await Profile.findOne({ username: rawUsername })
      .select('-inquiries -subscribers -email')
      .lean();
    if (rawProfile) {
      const profile = sanitizePublicProfile(rawProfile);
      if (!isPoll) {
        profileMemoryCache.set(username, { data: profile, expiry: now + 30000 }); // 30s L1 cache
        if (redis) {
          redis.set(`profile:${username}`, profile, { ex: 120 }).catch((err) => {
            console.warn("Redis SET warning:", err);
          });
        }
      }
      if (isPoll) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
      } else {
        // Cache on CDN for 10 seconds, stale-while-revalidate for 10 minutes
        res.setHeader('Cache-Control', 'public, max-age=2, s-maxage=10, stale-while-revalidate=600');
      }
      res.json(profile);
    } else {
      res.status(404).json({ error: "Profile not found" });
    }
  } catch (err: any) {
    console.error("API GET username Error:", err);
    res.status(500).json({ 
      error: "Internal Server Error",
      details: err.message
    });
  }
});

app.post("/api/profiles/:username/links/click", clickRateLimiter, async (req, res) => {
  try {
    await connectToDatabase();
    const { url, linkId } = req.body;
    const username = req.params.username;
    
    // First try updating matching link by unique id
    if (linkId) {
      const profile = await Profile.findOneAndUpdate(
        { username, "links.id": linkId },
        { $inc: { "links.$.clicks": 1 } },
        { new: true }
      ).select("_id").lean();
      if (profile) return res.json({ success: true });
    }

    // Fallback: match by URL (only for unlocked links)
    const profile = await Profile.findOneAndUpdate(
      { username, links: { $elemMatch: { url, $or: [{ lockPin: "" }, { lockPin: { $exists: false } }] } } },
      { $inc: { "links.$.clicks": 1 } },
      { new: true }
    ).select("_id").lean();

    if (profile) {
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Link or profile not found" });
    }
  } catch (err: any) {
    console.error("Click tracking error:", err);
    res.status(500).json({ error: "Failed to record click", details: err.message });
  }
});

// Server-side PIN verification for locked links
app.post("/api/profiles/:username/links/:linkId/unlock", clickRateLimiter, async (req, res) => {
  try {
    await connectToDatabase();
    const { username, linkId } = req.params;
    const pin = String(req.body?.pin || "").trim();

    if (!pin) {
      return res.status(400).json({ error: "PIN is required" });
    }

    const profile = await Profile.findOne({ username }).select("links").lean();
    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    const targetLink = (profile.links || []).find((l: any) => l.id === linkId);
    if (!targetLink) {
      return res.status(404).json({ error: "Link not found" });
    }

    if (targetLink.lockPin && String(targetLink.lockPin).trim() !== pin) {
      return res.status(403).json({ error: "Incorrect PIN. Please try again." });
    }

    await Profile.updateOne(
      { username, "links.id": linkId },
      { $inc: { "links.$.clicks": 1 } }
    );

    res.json({ success: true, url: targetLink.url });
  } catch (err: any) {
    console.error("Link unlock error:", err);
    res.status(500).json({ error: "Failed to unlock link", details: err.message });
  }
});

// Record profile view + traffic source (Rate limited)
app.post("/api/profiles/:username/view", clickRateLimiter, async (req, res) => {
  try {
    await connectToDatabase();
    const username = req.params.username;
    const rawSource = String(req.body?.source || 'direct').toLowerCase();
    const allowedSources = ['direct', 'instagram', 'qr', 'other'];
    const source = allowedSources.includes(rawSource) ? rawSource : 'other';

    const profile = await Profile.findOneAndUpdate(
      { username },
      { $inc: { views: 1, [`sourceStats.${source}`]: 1 } },
      { new: true }
    );

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }
    res.json({ success: true, views: profile.views });
  } catch (err: any) {
    console.error("View tracking error:", err);
    res.status(500).json({ error: "Failed to record view", details: err.message });
  }
});

// Cache for Google's public certificates to prevent fetching on every request
let googlePublicKeys: Record<string, string> = {};
let googleKeysExpiry = 0;

async function fetchGooglePublicKeys(): Promise<Record<string, string>> {
  const now = Date.now();
  if (Object.keys(googlePublicKeys).length > 0 && now < googleKeysExpiry) {
    return googlePublicKeys;
  }

  try {
    const res = await fetch("https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com");
    if (!res.ok) return {};
    
    const data = await res.json();
    googlePublicKeys = data;
    
    // Parse cache-control header to determine expiry
    const cacheControl = res.headers.get("cache-control");
    let maxAge = 3600; // default 1 hour
    if (cacheControl) {
      const match = cacheControl.match(/max-age=(\d+)/);
      if (match) maxAge = parseInt(match[1], 10);
    }
    googleKeysExpiry = now + maxAge * 1000;
    return googlePublicKeys;
  } catch (err) {
    console.error("Error fetching Google public keys:", err);
    return {};
  }
}

// Lightweight dynamic Firebase JWT verification helper using Google securetoken public endpoints
async function verifyFirebaseToken(req: any, expectedUid?: string): Promise<{ isValid: boolean; uid?: string; reason?: string }> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return { isValid: false, reason: "Missing or malformed Authorization header" };
    }
    const token = authHeader.split("Bearer ")[1];
    if (!token || token === "null" || token === "undefined") {
      return { isValid: false, reason: "Token is empty, null, or undefined" };
    }

    // 1. Decode JWT parts
    const parts = token.split('.');
    if (parts.length !== 3) {
      return { isValid: false, reason: `JWT does not have 3 parts (got ${parts.length})` };
    }

    const [headerB64, payloadB64, signatureB64] = parts;
    
    // 2. Decode header to find Key ID (kid)
    let header;
    try {
      header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8'));
    } catch (e) {
      return { isValid: false, reason: "Failed to parse JWT Header" };
    }
    
    const kid = header.kid;
    if (!kid) {
      return { isValid: false, reason: "JWT Header is missing 'kid' field" };
    }

    // 3. Decode payload
    let payload;
    try {
      payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    } catch (e) {
      return { isValid: false, reason: "Failed to parse JWT Payload" };
    }
    
    // 4. Verify audience and issuer to ensure the token belongs to our project
    const firebaseProjectId = process.env.VITE_FIREBASE_PROJECT_ID;
    if (!firebaseProjectId) {
      return { isValid: false, reason: "Server misconfiguration: VITE_FIREBASE_PROJECT_ID is not set" };
    }
    if (payload.aud !== firebaseProjectId) {
      return { isValid: false, reason: `Audience mismatch: expected '${firebaseProjectId}' but got '${payload.aud}'` };
    }
    if (payload.iss !== `https://securetoken.google.com/${firebaseProjectId}`) {
      return { isValid: false, reason: `Issuer mismatch: expected issuer for '${firebaseProjectId}' but got '${payload.iss}'` };
    }

    // 5. Verify expiration
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp < now) {
      return { isValid: false, reason: `Token expired at ${payload.exp} (current time ${now})` };
    }
    
    // Verify subject matches expected UID (if provided)
    if (expectedUid && payload.sub !== expectedUid) {
      return { isValid: false, reason: `UID mismatch: token sub '${payload.sub}' does not match expected '${expectedUid}'` };
    }

    // 6. Fetch Google certificates and verify signature
    const publicKeys = await fetchGooglePublicKeys();
    const cert = publicKeys[kid];
    if (!cert) {
      return { isValid: false, reason: `Public key certificate not found for Key ID '${kid}'` };
    }

    // Verify signature using crypto
    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    
    let signature;
    try {
      signature = Buffer.from(signatureB64, 'base64url');
    } catch (e) {
      return { isValid: false, reason: "Signature buffer conversion failed" };
    }

    const isSignatureValid = verifier.verify(cert, signature);
    if (!isSignatureValid) {
      return { isValid: false, reason: "Cryptographic signature verification failed" };
    }
    
    return { isValid: true, uid: payload.sub };
  } catch (err: any) {
    console.error("Token verification failed:", err);
    return { isValid: false, reason: `Catch error: ${err.message}` };
  }
}

app.put("/api/profiles/uid/:uid", async (req, res) => {
  try {
    await connectToDatabase();
    
    // Core Security: Verify authorized token matches targeted UID
    const authResult = await verifyFirebaseToken(req, req.params.uid);
    if (!authResult.isValid) {
      return res.status(401).json({ 
        error: "Unauthorized: Invalid or missing token", 
        reason: authResult.reason 
      });
    }

    const { _id, __v, subscribers, inquiries, views, sourceStats, ...updateData } = req.body;

    if (typeof updateData.username === "string") {
      const normalizedUsername = updateData.username.trim().toLowerCase();
      if (RESERVED_USERNAMES.has(normalizedUsername)) {
        return res.status(400).json({ error: "This username is reserved by the application." });
      }
    }

    const existingProfile = await Profile.findOne({ uid: req.params.uid })
      .select("avatarUrl theme.backgroundImageUrl links")
      .lean();

    // Security: Sanitize all link URLs and preserve server-side link click counts
    const existingClicks = new Map<string, number>();
    if (Array.isArray(existingProfile?.links)) {
      for (const l of existingProfile.links) {
        if (l?.id) existingClicks.set(l.id, l.clicks || 0);
      }
    }

    if (Array.isArray(updateData.links)) {
      updateData.links = updateData.links.map((link: any) => {
        if (link && typeof link.url === "string") {
          const trimmed = link.url.trim().toLowerCase();
          if (trimmed.startsWith("javascript:") || trimmed.startsWith("data:text/html") || trimmed.startsWith("vbscript:")) {
            link.url = "#";
          }
        }
        if (link && link.id && existingClicks.has(link.id)) {
          link.clicks = existingClicks.get(link.id);
        }
        return link;
      });
    }

    const profile = await Profile.findOneAndUpdate(
      { uid: req.params.uid },
      updateData,
      { new: true, upsert: true, runValidators: true }
    );
    await invalidateProfileCache(profile?.username || updateData?.username);

    // Clean up replaced Cloudinary assets only AFTER database save succeeds
    if (existingProfile) {
      const oldAvatar = existingProfile.avatarUrl;
      const newAvatar = updateData.avatarUrl;
      if (oldAvatar && oldAvatar !== newAvatar && oldAvatar.includes("cloudinary.com")) {
        destroyCloudinaryImageByUrl(oldAvatar).catch((e) => console.warn("Old avatar cleanup failed:", e));
      }
      const oldBg = existingProfile.theme?.backgroundImageUrl;
      const newBg = updateData.theme?.backgroundImageUrl;
      if (oldBg && oldBg !== newBg && oldBg.includes("cloudinary.com")) {
        destroyCloudinaryImageByUrl(oldBg).catch((e) => console.warn("Old bg cleanup failed:", e));
      }
    }

    res.json(profile);
  } catch (err: any) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Username already taken" });
    }
    res.status(400).json({ error: "Error updating profile", details: err.message });
  }
});

// Dedicated authenticated endpoint to reset analytics counters
app.post("/api/profiles/uid/:uid/analytics/reset", async (req, res) => {
  try {
    await connectToDatabase();
    const authResult = await verifyFirebaseToken(req, req.params.uid);
    if (!authResult.isValid) {
      return res.status(401).json({
        error: "Unauthorized: Invalid or missing token",
        reason: authResult.reason,
      });
    }

    const profile = await Profile.findOne({ uid: req.params.uid });
    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    profile.views = 0;
    profile.sourceStats = { direct: 0, instagram: 0, qr: 0, other: 0 };
    if (Array.isArray(profile.links)) {
      profile.links = profile.links.map((l: any) => {
        const obj = typeof l.toObject === "function" ? l.toObject() : l;
        return { ...obj, clicks: 0 };
      });
    }
    await profile.save();
    await invalidateProfileCache(profile.username);
    res.json({ success: true, profile });
  } catch (err: any) {
    console.error("Analytics reset error:", err);
    res.status(500).json({ error: "Failed to reset analytics", details: err.message });
  }
});

app.delete("/api/profiles/uid/:uid", async (req, res) => {
  try {
    await connectToDatabase();

    // Core Security: Verify authorized token matches targeted UID
    const authResult = await verifyFirebaseToken(req, req.params.uid);
    if (!authResult.isValid) {
      return res.status(401).json({ 
        error: "Unauthorized: Invalid or missing token", 
        reason: authResult.reason 
      });
    }

    const deletedProfile = await Profile.findOneAndDelete({ uid: req.params.uid }).lean();
    await invalidateProfileCache(deletedProfile?.username);
    if (deletedProfile) {
      res.json({ success: true, message: "Profile permanently deleted" });
    } else {
      res.status(404).json({ error: "Profile not found" });
    }
  } catch (err: any) {
    console.error("API DELETE Error:", err);
    res.status(500).json({ error: "Internal Server Error", details: err.message });
  }
});

// Email Subscribers Routes
// 1. Public Subscribe Endpoint (Rate limited to prevent bot spam)
app.post("/api/profiles/:username/subscribers", subscribeRateLimiter, async (req, res) => {
  try {
    await connectToDatabase();
    const { email } = req.body;
    const username = req.params.username;

    const cleanEmail = typeof email === "string" ? email.toLowerCase().trim() : "";
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || /^[=+\-@]/.test(cleanEmail)) {
      return res.status(400).json({ error: "Please provide a valid email address." });
    }
    const profile = await Profile.findOneAndUpdate(
      { username },
      { $addToSet: { subscribers: cleanEmail } },
      { new: true }
    );

    if (!profile) {
      return res.status(404).json({ error: "Profile not found." });
    }

    res.json({ success: true, message: "Successfully subscribed!" });
  } catch (err: any) {
    console.error("Subscriber API Error:", err);
    res.status(500).json({ error: "Failed to subscribe", details: err.message });
  }
});

// 2. Authenticated List Subscribers Endpoint
app.get("/api/profiles/:username/subscribers", async (req, res) => {
  try {
    await connectToDatabase();
    const username = req.params.username;
    const profile = await Profile.findOne({ username }).lean();

    if (!profile) {
      return res.status(404).json({ error: "Profile not found." });
    }

    const authResult = await verifyFirebaseToken(req, profile.uid);
    if (!authResult.isValid) {
      return res.status(401).json({ error: "Unauthorized", reason: authResult.reason });
    }

    res.json({ success: true, subscribers: profile.subscribers || [] });
  } catch (err: any) {
    console.error("Get subscribers error:", err);
    res.status(500).json({ error: "Failed to retrieve subscribers", details: err.message });
  }
});

// 3. Authenticated Delete Subscriber Endpoint
app.delete("/api/profiles/:username/subscribers/:email", async (req, res) => {
  try {
    await connectToDatabase();
    const username = req.params.username;
    const emailToDelete = decodeURIComponent(req.params.email).toLowerCase().trim();
    const profile = await Profile.findOne({ username });

    if (!profile) {
      return res.status(404).json({ error: "Profile not found." });
    }

    const authResult = await verifyFirebaseToken(req, profile.uid);
    if (!authResult.isValid) {
      return res.status(401).json({ error: "Unauthorized", reason: authResult.reason });
    }

    await Profile.updateOne(
      { username },
      { $pull: { subscribers: emailToDelete } }
    );

    res.json({ success: true, message: "Subscriber removed" });
  } catch (err: any) {
    console.error("Delete subscriber error:", err);
    res.status(500).json({ error: "Failed to delete subscriber", details: err.message });
  }
});

// Contact / Collab Inquiries Routes
app.post("/api/profiles/:username/inquiries", subscribeRateLimiter, async (req, res) => {
  try {
    await connectToDatabase();
    const { name, email, message } = req.body;
    const username = req.params.username;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: "Please enter your name." });
    }
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: "Please enter a message." });
    }

    const inquiry = {
      id: crypto.randomUUID(),
      name: String(name).trim().slice(0, 80),
      email: String(email).trim().toLowerCase().slice(0, 120),
      message: String(message).trim().slice(0, 1000),
      createdAt: new Date().toISOString(),
    };

    const profile = await Profile.findOneAndUpdate(
      { username },
      { $push: { inquiries: { $each: [inquiry], $position: 0, $slice: 100 } } },
      { new: true }
    );

    if (!profile) {
      return res.status(404).json({ error: "Profile not found." });
    }

    res.json({ success: true, message: "Message sent successfully!" });
  } catch (err: any) {
    console.error("Inquiry API Error:", err);
    res.status(500).json({ error: "Failed to send message", details: err.message });
  }
});

app.get("/api/profiles/:username/inquiries", async (req, res) => {
  try {
    await connectToDatabase();
    const profile = await Profile.findOne({ username: req.params.username }).lean();
    if (!profile) {
      return res.status(404).json({ error: "Profile not found." });
    }
    const authResult = await verifyFirebaseToken(req, profile.uid);
    if (!authResult.isValid) {
      return res.status(401).json({ error: "Unauthorized", reason: authResult.reason });
    }
    res.json({ success: true, inquiries: profile.inquiries || [] });
  } catch (err: any) {
    console.error("Get inquiries error:", err);
    res.status(500).json({ error: "Failed to retrieve inquiries", details: err.message });
  }
});

app.delete("/api/profiles/:username/inquiries/:inquiryId", async (req, res) => {
  try {
    await connectToDatabase();
    const profile = await Profile.findOne({ username: req.params.username });
    if (!profile) {
      return res.status(404).json({ error: "Profile not found." });
    }
    const authResult = await verifyFirebaseToken(req, profile.uid);
    if (!authResult.isValid) {
      return res.status(401).json({ error: "Unauthorized", reason: authResult.reason });
    }
    await Profile.updateOne(
      { username: req.params.username },
      { $pull: { inquiries: { id: req.params.inquiryId } } }
    );
    res.json({ success: true, message: "Inquiry deleted" });
  } catch (err: any) {
    console.error("Delete inquiry error:", err);
    res.status(500).json({ error: "Failed to delete inquiry", details: err.message });
  }
});

// Cloudinary: Delete owned image by URL (Authenticated + Rate limited)
app.post("/api/cloudinary/delete", cloudinaryDeleteLimiter, async (req, res) => {
  try {
    const authResult = await verifyFirebaseToken(req);
    if (!authResult.isValid || !authResult.uid) {
      return res.status(401).json({ error: "Unauthorized: Invalid or missing token", reason: authResult.reason });
    }

    const { imageUrl } = req.body;
    if (!imageUrl || typeof imageUrl !== "string") {
      return res.status(400).json({ error: "imageUrl is required" });
    }

    await connectToDatabase();
    const ownerProfile = await Profile.findOne({ uid: authResult.uid })
      .select("avatarUrl theme.backgroundImageUrl")
      .lean();
    if (!ownerProfile) {
      return res.status(404).json({ error: "Owner profile not found" });
    }

    const isOwnedAsset =
      ownerProfile.avatarUrl === imageUrl ||
      ownerProfile.theme?.backgroundImageUrl === imageUrl;

    if (!isOwnedAsset) {
      return res.status(403).json({ error: "Forbidden: You do not own this asset" });
    }

    const result = await destroyCloudinaryImageByUrl(imageUrl);
    if (!result.success) {
      return res.status(result.error?.includes("credentials") ? 500 : 400).json({ error: result.error });
    }
    res.json(result);
  } catch (err: any) {
    console.error("Cloudinary delete error:", err);
    res.status(500).json({ error: "Failed to delete image from Cloudinary", details: err.message });
  }
});


// Environment Logic
if (process.env.NODE_ENV !== "production") {
  // Use dynamic import so 'vite' isn't required at runtime on Vercel
  import("vite").then(async ({ createServer: createViteServer }) => {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    
    app.listen(PORT, () => {
      console.log(`Development server running at http://localhost:${PORT}`);
    });
  }).catch(err => {
    console.error("Failed to start Vite dev server:", err);
  });
} else {
  // In Vercel, we do NOT serve static files from Express. 
  // Vercel Edge Network handles serving 'index.html' from the 'dist' folder automatically.
  // We only provide a 404 fallback for unhandled API routes to prevent hanging.
  app.use((req, res) => {
    if (req.path.startsWith('/api/')) {
      res.status(404).json({ error: "API Route Not Found" });
    }
  });
}

// Export the app for Vercel Serverless
export default app;
