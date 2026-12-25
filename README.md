<div align="center">
  <h1>LinkFlow</h1>
  <p><strong>A Modern, High-Performance, and 100% Free Bio-Link &amp; Digital Identity Platform</strong></p>

  <p>
    <a href="https://react.dev/"><img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" /></a>
    <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS_v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="TailwindCSS" /></a>
    <a href="https://ui.shadcn.com/"><img src="https://img.shields.io/badge/shadcn%2Fui-000000?style=for-the-badge&logo=shadcnui&logoColor=white" alt="shadcn/ui" /></a>
    <a href="https://www.mongodb.com/"><img src="https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" /></a>
    <a href="https://upstash.com/"><img src="https://img.shields.io/badge/Upstash_Redis-00E9A3?style=for-the-badge&logo=redis&logoColor=black" alt="Upstash Redis" /></a>
    <a href="https://firebase.google.com/"><img src="https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase" /></a>
    <a href="https://vercel.com/"><img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel" /></a>
  </p>
</div>

---

## 🌟 Overview

**LinkFlow** is a modern, full-stack personal bio-link and digital visiting card platform built for creators, developers, musicians, and freelancers. It combines a live smartphone editor, a 3D interactive **Flow Card** studio, real-time analytics, UPI monetization, and Upstash Redis L2 caching on a serverless architecture.

---

## ✨ Key Features

- **⚡ Live Workspace Editor & Real-Time Sync**: Add, edit, toggle, and drag-and-drop links with a live smartphone preview and 4-second real-time public sync.
- **💳 3D Flow Card (ATM-Style Visiting Card)**:
  - Customizable details (Name, Role, Company, Location, Tagline, Phone, Email, Social Handle with auto URL platform extraction, and Website).
  - Scannable QR code (`Profile Link` or `Save Contact vCard` mode) and **10 luxury back-side structural patterns** (*Carbon Crosshatch, Brushed Titanium, Hexagon Mesh, Guilloché Waves, Isometric Diamonds*, etc.).
  - Smooth 3D flip animation, **High-Res JPEG** export, and **2-Page CR80 Print-Ready PDF** export.
  - Optional toggle in Settings to let visitors preview & download your Flow Card from your public link.
- **🗂️ Smart Links, Sections & Scheduling**: Group links with drag-and-drop Section Headers, add highlight badges (`New`, `Featured`, `Limited`), protect links with a **PIN Lock**, or schedule start/end visibility with a modern calendar/time picker.
- **🎵 Interactive Media Embeds**: Embed YouTube video players or minimal Spotify/YouTube audio cards directly inside your profile, with smart in-app browser handling (Instagram/LinkedIn).
- **🎨 26+ Curated Themes, Fonts & Gradients**: Switch between 26+ aesthetic templates, 4 font pairings (*Modern Sans, Editorial Serif, Bold Display, Tech Mono*), custom colors, background gradients, and HD cropped wallpapers.
- **☕ Monetization & Lead Capture**:
  - **UPI Tip Card** with scannable QR and one-tap UPI ID copy.
  - **Contact & Collab Drawer** with a creator inbox in Settings.
  - **One-Tap vCard (`.vcf`)** contact download & **Email Capture** widget.
- **📊 Real-Time Analytics & Dynamic SEO**:
  - Track **Profile Views**, **Total Clicks**, **Click-Through Rate (CTR %)**, **Top Link**, and **Traffic Sources** (*Instagram, QR Code, Direct, Other*).
  - Server-side dynamic **Open Graph / Twitter Meta Tags** for rich WhatsApp, X, Telegram, and LinkedIn link previews.
- **🚀 L1 + L2 Upstash Redis Caching**: Sub-15ms public profile loading with automatic cache invalidation on profile updates and deletions.
- **🌓 Light & Dark Mode**: Clean Light Mode default for the website and dashboard with instant Dark Mode toggle.

---

## 🛠️ Technology Stack

- **Frontend**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) + [Vite](https://vite.dev/)
- **UI & Animations**: [Tailwind CSS v4](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/) (`Radix UI`), [Motion](https://motion.dev/), [Lucide Icons](https://lucide.dev/)
- **Backend API**: [Express.js](https://expressjs.com/) on [Vercel Serverless Functions](https://vercel.com/docs/functions)
- **Database & Caching**: [MongoDB](https://www.mongodb.com/) (`Mongoose`) + [Upstash Redis](https://upstash.com/) (`@upstash/redis`)
- **Authentication**: [Google Firebase Auth](https://firebase.google.com/docs/auth)

---

## 🚀 Getting Started

### 📋 Prerequisites

- **Node.js** (v18+ recommended)
- **npm** (v9+)
- **MongoDB** (MongoDB Atlas free cluster or local instance)
- **Upstash Redis** *(optional — falls back to in-memory cache + MongoDB if omitted)*

### ⚙️ Local Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Rupam852/Link-Flow.git
   cd Link-Flow
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Copy `.env.example` to `.env` in the root directory and fill in the required values:
   ```bash
   cp .env.example .env
   ```
   ```env
   # Required: MongoDB Connection
   MONGODB_URI=your_mongodb_connection_uri_here

   # Required: Firebase Web App & JWT Verification Config
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id

   # Optional: Upstash Redis (L2 Cache)
   UPSTASH_REDIS_REST_URL=your_upstash_redis_rest_url
   UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_rest_token

   # Optional: Cloudinary (Image Upload/Delete)
   VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
   VITE_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

4. **Launch the development server:**
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:3000`.

---

## 📦 Deployment (Vercel)

The repository includes a pre-configured `vercel.json` for API routing, SPA fallback, and social crawler OG meta tag rewrites:

1. Import the repository on the [Vercel Dashboard](https://vercel.com).
2. Add your environment variables (`MONGODB_URI`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, etc.) in **Settings → Environment Variables**.
3. Deploy!

---

## 📄 License

This project is open-source and available under the **MIT License**. Created by [Rupam Bairagya](https://github.com/Rupam852).
