import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CreditCard,
  RotateCw,
  Download,
  FileText,
  Phone,
  Mail,
  Globe,
  Sparkles,
  MapPin,
  AtSign,
  QrCode,
  Github,
  Linkedin,
  Facebook,
  Instagram,
  ChevronDown,
  Check,
} from 'lucide-react';
import QRCode from 'qrcode';
import { Button } from './ui/button';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';

export type SocialPlatform = 'github' | 'linkedin' | 'facebook' | 'instagram' | 'x' | 'other';

export interface FlowCardData {
  fullName?: string;
  role?: string;
  company?: string;
  location?: string;
  tagline?: string;
  socialPlatform?: SocialPlatform;
  socialHandle?: string;
  phone?: string;
  email?: string;
  website?: string;
  qrMode?: 'link' | 'vcard';
  cardTheme?: string;
  backPattern?: string;
}

const SOCIAL_PLATFORMS: Array<{ id: SocialPlatform; label: string }> = [
  { id: 'github', label: 'GitHub' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'x', label: 'X (Twitter)' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'other', label: 'Others' },
];

const XLogoIcon = ({ size = 11, className = '' }: { size?: number; className?: string }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" className={className} aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

function renderSocialPlatformIcon(platform?: SocialPlatform, size: number = 11) {
  switch (platform) {
    case 'github':
      return <Github size={size} className="shrink-0" aria-hidden="true" />;
    case 'linkedin':
      return <Linkedin size={size} className="shrink-0" aria-hidden="true" />;
    case 'facebook':
      return <Facebook size={size} className="shrink-0" aria-hidden="true" />;
    case 'instagram':
      return <Instagram size={size} className="shrink-0" aria-hidden="true" />;
    case 'x':
      return <XLogoIcon size={size} className="shrink-0" />;
    case 'other':
    default:
      return <AtSign size={size} className="shrink-0" aria-hidden="true" />;
  }
}

// Auto-detect social platform & extract clean @username from pasted profile/share URLs
function parseSocialInput(raw: string): { platform?: SocialPlatform; handle: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { handle: '' };

  const looksLikeUrl =
    /^https?:\/\//i.test(trimmed) ||
    /^(www\.)?(github\.com|linkedin\.com|facebook\.com|fb\.com|instagram\.com|x\.com|twitter\.com)\//i.test(trimmed);

  if (!looksLikeUrl) {
    return { handle: raw };
  }

  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(normalized);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    const segments = url.pathname.split('/').filter(Boolean);

    let platform: SocialPlatform = 'other';
    let username = '';

    if (host.includes('github.com')) {
      platform = 'github';
      username = segments[0] || '';
    } else if (host.includes('linkedin.com')) {
      platform = 'linkedin';
      if (segments[0] === 'in' || segments[0] === 'company') {
        username = segments[1] || '';
      } else {
        username = segments[0] || '';
      }
    } else if (host.includes('instagram.com')) {
      platform = 'instagram';
      username = segments[0] || '';
    } else if (host.includes('facebook.com') || host.includes('fb.com')) {
      platform = 'facebook';
      username = segments[0] === 'profile.php' ? url.searchParams.get('id') || 'profile' : segments[0] || '';
    } else if (host === 'x.com' || host.includes('twitter.com')) {
      platform = 'x';
      username = segments[0] || '';
    }

    const cleanHandle = username.replace(/^@+/, '');
    return {
      platform,
      handle: cleanHandle ? `@${cleanHandle}` : trimmed,
    };
  } catch {
    return { handle: raw };
  }
}

interface FlowCardSectionProps {
  username: string;
  displayName: string;
  flowCard?: FlowCardData;
  onChange: (updated: FlowCardData) => void;
}

const CARD_THEMES = [
  {
    id: 'obsidian',
    name: 'Obsidian',
    bg: 'linear-gradient(135deg, #09090b 0%, #18181b 55%, #27272a 100%)',
    solid1: '#09090b',
    solid2: '#27272a',
    text: '#fafafa',
    muted: '#a1a1aa',
    accent: '#818cf8',
    patternColor: 'rgba(255, 255, 255, 0.08)',
  },
  {
    id: 'indigo',
    name: 'Midnight Indigo',
    bg: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #312e81 100%)',
    solid1: '#0f172a',
    solid2: '#312e81',
    text: '#f8fafc',
    muted: '#cbd5e1',
    accent: '#38bdf8',
    patternColor: 'rgba(129, 140, 248, 0.14)',
  },
  {
    id: 'emerald',
    name: 'Emerald Luxe',
    bg: 'linear-gradient(135deg, #022c22 0%, #064e3b 55%, #065f46 100%)',
    solid1: '#022c22',
    solid2: '#065f46',
    text: '#ecfdf5',
    muted: '#a7f3d0',
    accent: '#34d399',
    patternColor: 'rgba(52, 211, 153, 0.14)',
  },
  {
    id: 'rosegold',
    name: 'Velvet Rose',
    bg: 'linear-gradient(135deg, #1c0b14 0%, #4c0519 55%, #881337 100%)',
    solid1: '#1c0b14',
    solid2: '#881337',
    text: '#fff1f2',
    muted: '#fecdd3',
    accent: '#fb7185',
    patternColor: 'rgba(251, 113, 133, 0.14)',
  },
  {
    id: 'pearl',
    name: 'Pure Pearl',
    bg: 'linear-gradient(135deg, #ffffff 0%, #f1f5f9 60%, #e2e8f0 100%)',
    solid1: '#ffffff',
    solid2: '#e2e8f0',
    text: '#0f172a',
    muted: '#475569',
    accent: '#4f46e5',
    patternColor: 'rgba(15, 23, 42, 0.08)',
  },
];

const BACK_PATTERNS = [
  { id: 'geometric', name: 'Geometric Grid' },
  { id: 'diagonal', name: 'Diagonal Lines' },
  { id: 'dots', name: 'Dot Matrix' },
  { id: 'waves', name: 'Concentric Arcs' },
  { id: 'circuit', name: 'Minimal Stripes' },
  { id: 'crosshatch', name: 'Carbon Crosshatch' },
  { id: 'titanium', name: 'Brushed Titanium' },
  { id: 'hexagon', name: 'Hexagon Mesh' },
  { id: 'guilloche', name: 'Guilloché Waves' },
  { id: 'diamonds', name: 'Isometric Diamonds' },
] as const;

function getPatternCss(patternId: string, color: string): React.CSSProperties {
  switch (patternId) {
    case 'diagonal':
      return {
        backgroundImage: `repeating-linear-gradient(45deg, ${color} 0px, ${color} 1px, transparent 1px, transparent 14px)`,
      };
    case 'dots':
      return {
        backgroundImage: `radial-gradient(${color} 1.5px, transparent 1.5px)`,
        backgroundSize: '16px 16px',
      };
    case 'waves':
      return {
        backgroundImage: `radial-gradient(circle at 50% 50%, transparent 18px, ${color} 19px, transparent 20px), radial-gradient(circle at 50% 50%, transparent 38px, ${color} 39px, transparent 40px)`,
        backgroundSize: '80px 80px',
      };
    case 'circuit':
      return {
        backgroundImage: `repeating-linear-gradient(90deg, ${color} 0px, ${color} 1px, transparent 1px, transparent 28px), repeating-linear-gradient(0deg, ${color} 0px, ${color} 1px, transparent 1px, transparent 56px)`,
      };
    case 'crosshatch':
      return {
        backgroundImage: `repeating-linear-gradient(45deg, ${color} 0px, ${color} 1px, transparent 1px, transparent 9px), repeating-linear-gradient(-45deg, ${color} 0px, ${color} 1px, transparent 1px, transparent 9px)`,
      };
    case 'titanium':
      return {
        backgroundImage: `repeating-linear-gradient(0deg, ${color} 0px, ${color} 1px, transparent 1px, transparent 3px), linear-gradient(125deg, transparent 25%, ${color} 48%, transparent 72%)`,
      };
    case 'hexagon': {
      const svg = encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="49" viewBox="0 0 28 49"><path d="M14 0l14 8.08v16.17L14 32.33 0 24.25V8.08L14 0zm0 16.17l14 8.08v16.17L14 48.5 0 40.42V24.25l14-8.08z" fill="none" stroke="${color}" stroke-width="1"/></svg>`
      );
      return {
        backgroundImage: `url("data:image/svg+xml,${svg}")`,
        backgroundSize: '28px 49px',
      };
    }
    case 'guilloche': {
      const svg = encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="30" viewBox="0 0 60 30"><path d="M0 15 Q 15 0, 30 15 T 60 15 M0 15 Q 15 30, 30 15 T 60 15" fill="none" stroke="${color}" stroke-width="1"/></svg>`
      );
      return {
        backgroundImage: `url("data:image/svg+xml,${svg}")`,
        backgroundSize: '60px 30px',
      };
    }
    case 'diamonds':
      return {
        backgroundImage: `repeating-linear-gradient(60deg, ${color} 0px, ${color} 1px, transparent 1px, transparent 18px), repeating-linear-gradient(-60deg, ${color} 0px, ${color} 1px, transparent 1px, transparent 18px)`,
      };
    case 'geometric':
    default:
      return {
        backgroundImage: `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(to bottom, ${color} 1px, transparent 1px)`,
        backgroundSize: '24px 24px',
      };
  }
}

// Pure zero-dependency PDF 1.4 generator embedding baseline JPEG images (1 page per image)
function buildPdfFromJpegs(
  images: Array<{ dataUrl: string; width: number; height: number }>
): Blob {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let offset = 0;
  const offsets: number[] = [0];

  const pushStr = (s: string) => {
    const bytes = encoder.encode(s);
    chunks.push(bytes);
    offset += bytes.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    offset += b.length;
  };

  pushStr('%PDF-1.4\n');

  const pageIds: number[] = [];
  // Object layout:
  // 1 = Catalog, 2 = Pages
  // For each image i: imgObjId = 3 + i*3, contentObjId = 4 + i*3, pageObjId = 5 + i*3
  const totalPages = images.length;
  for (let i = 0; i < totalPages; i++) {
    pageIds.push(5 + i * 3);
  }

  offsets[1] = offset;
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets[2] = offset;
  pushStr(`2 0 obj\n<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${totalPages} >>\nendobj\n`);

  images.forEach((img, i) => {
    const base64 = img.dataUrl.split(',')[1];
    const binStr = atob(base64);
    const jpegBytes = new Uint8Array(binStr.length);
    for (let j = 0; j < binStr.length; j++) {
      jpegBytes[j] = binStr.charCodeAt(j);
    }

    // Standard credit card size in PDF points (~85.6mm x 54mm -> 242.65pt x 153pt, scaled 2x for crisp viewing: 485 x 306)
    const ptW = 485;
    const ptH = 306;

    const imgObjId = 3 + i * 3;
    const contentObjId = 4 + i * 3;
    const pageObjId = 5 + i * 3;

    offsets[imgObjId] = offset;
    pushStr(
      `${imgObjId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
    );
    pushBytes(jpegBytes);
    pushStr('\nendstream\nendobj\n');

    const streamContent = `q\n${ptW} 0 0 ${ptH} 0 0 cm\n/Im${i} Do\nQ\n`;
    offsets[contentObjId] = offset;
    pushStr(
      `${contentObjId} 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}endstream\nendobj\n`
    );

    offsets[pageObjId] = offset;
    pushStr(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptW} ${ptH}] /Resources << /XObject << /Im${i} ${imgObjId} 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
    );
  });

  const xrefOffset = offset;
  const maxObj = 2 + totalPages * 3;
  pushStr(`xref\n0 ${maxObj + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (let id = 1; id <= maxObj; id++) {
    pushStr(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${maxObj + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  return new Blob(chunks as BlobPart[], { type: 'application/pdf' });
}

function useFlowCardController(username: string, displayName: string, flowCard?: FlowCardData) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [qrCanvasEl, setQrCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const card: FlowCardData = {
    fullName: flowCard?.fullName ?? '',
    role: flowCard?.role ?? '',
    company: flowCard?.company ?? '',
    location: flowCard?.location ?? '',
    tagline: flowCard?.tagline ?? '',
    socialPlatform: flowCard?.socialPlatform || 'other',
    socialHandle: flowCard?.socialHandle ?? '',
    phone: flowCard?.phone ?? '',
    email: flowCard?.email ?? '',
    website: flowCard?.website ?? '',
    qrMode: flowCard?.qrMode === 'vcard' ? 'vcard' : 'link',
    cardTheme: flowCard?.cardTheme || 'obsidian',
    backPattern: flowCard?.backPattern || 'geometric',
  };

  const activeTheme = CARD_THEMES.find((t) => t.id === card.cardTheme) || CARD_THEMES[0];
  const resolvedName = card.fullName?.trim() || displayName || username || 'Your Name';
  const resolvedWebsite =
    card.website?.trim() || `link-flow-program.vercel.app/${username || 'username'}`;
  const linkQrUrl = card.website?.trim()
    ? /^https?:\/\//i.test(card.website.trim())
      ? card.website.trim()
      : `https://${card.website.trim()}`
    : `${typeof window !== 'undefined' ? window.location.origin : 'https://link-flow-program.vercel.app'}/${username || ''}?src=qr`;

  const vcardPayload = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${resolvedName}`,
    card.company?.trim() ? `ORG:${card.company.trim()}` : '',
    card.role?.trim() ? `TITLE:${card.role.trim()}` : '',
    card.phone?.trim() ? `TEL;TYPE=CELL:${card.phone.trim()}` : '',
    card.email?.trim() ? `EMAIL:${card.email.trim()}` : '',
    `URL:${linkQrUrl}`,
    card.location?.trim() ? `ADR:;;${card.location.trim()};;;;` : '',
    'END:VCARD',
  ]
    .filter(Boolean)
    .join('\n');

  const qrTargetUrl = card.qrMode === 'vcard' ? vcardPayload : linkQrUrl;

  useEffect(() => {
    if (!qrCanvasEl) return;
    QRCode.toCanvas(qrCanvasEl, qrTargetUrl, {
      width: 160,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    }).then(() => {
      qrCanvasEl.style.width = '100%';
      qrCanvasEl.style.height = '100%';
    });
  }, [qrCanvasEl, qrTargetUrl]);

  const drawCardCanvas = async (side: 'front' | 'back'): Promise<HTMLCanvasElement> => {
    const W = 1270;
    const H = 800;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, activeTheme.solid1);
    grad.addColorStop(1, activeTheme.solid2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W * 0.85, H * 0.15, 20, W * 0.85, H * 0.15, 520);
    glow.addColorStop(0, activeTheme.patternColor);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    if (side === 'back') {
      ctx.save();
      ctx.strokeStyle = activeTheme.patternColor;
      ctx.fillStyle = activeTheme.patternColor;
      ctx.lineWidth = 2;

      if (card.backPattern === 'diagonal') {
        for (let x = -H; x < W + H; x += 28) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + H, H);
          ctx.stroke();
        }
      } else if (card.backPattern === 'dots') {
        for (let x = 24; x < W; x += 32) {
          for (let y = 24; y < H; y += 32) {
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (card.backPattern === 'waves') {
        for (let r = 80; r < W; r += 56) {
          ctx.beginPath();
          ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (card.backPattern === 'circuit') {
        for (let x = 40; x < W; x += 56) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
        for (let y = 80; y < H; y += 112) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }
      } else if (card.backPattern === 'crosshatch') {
        for (let x = -H; x < W + H; x += 20) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + H, H);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x + H, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
      } else if (card.backPattern === 'titanium') {
        for (let y = 0; y < H; y += 6) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }
        const sheen = ctx.createLinearGradient(0, 0, W, H);
        sheen.addColorStop(0.25, 'transparent');
        sheen.addColorStop(0.5, activeTheme.patternColor);
        sheen.addColorStop(0.75, 'transparent');
        ctx.fillStyle = sheen;
        ctx.fillRect(0, 0, W, H);
      } else if (card.backPattern === 'hexagon') {
        const size = 34;
        const hexH = Math.sqrt(3) * size;
        for (let row = -1; row * (hexH / 2) < H + hexH; row++) {
          for (let col = -1; col * size * 1.5 < W + size * 2; col++) {
            const cx = col * size * 1.5;
            const cy = row * (hexH / 2) + (col % 2 === 0 ? 0 : hexH / 4);
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const angle = (Math.PI / 3) * k;
              const px = cx + size * 0.5 * Math.cos(angle);
              const py = cy + size * 0.5 * Math.sin(angle);
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();
          }
        }
      } else if (card.backPattern === 'guilloche') {
        for (let y = 20; y < H; y += 36) {
          ctx.beginPath();
          for (let x = 0; x <= W; x += 12) {
            const wy = y + Math.sin((x / W) * Math.PI * 10) * 14;
            if (x === 0) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
          }
          ctx.stroke();
          ctx.beginPath();
          for (let x = 0; x <= W; x += 12) {
            const wy = y - Math.sin((x / W) * Math.PI * 10) * 14;
            if (x === 0) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
          }
          ctx.stroke();
        }
      } else if (card.backPattern === 'diamonds') {
        const dx = Math.tan(Math.PI / 6) * H;
        for (let x = -dx; x < W + dx; x += 36) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + dx, H);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x + dx, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
      } else {
        for (let x = 0; x < W; x += 48) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
        for (let y = 0; y < H; y += 48) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }
      }

      ctx.strokeStyle = activeTheme.patternColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(36, 36, W - 72, H - 72, 24);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(48, 48, W - 96, H - 96, 18);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = activeTheme.text;
      ctx.font = 'bold 42px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(resolvedName, W / 2, H / 2 - 18);

      ctx.fillStyle = activeTheme.muted;
      ctx.font = '600 24px system-ui, -apple-system, sans-serif';
      ctx.fillText(`@${username || 'linkflow'}`, W / 2, H / 2 + 28);

      return canvas;
    }

    const padX = 72;
    const padY = 64;

    if (card.location?.trim()) {
      ctx.fillStyle = activeTheme.muted;
      ctx.font = '500 22px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText(card.location.trim(), W - padX, padY + 8, 340);
    }

    const nameMaxW = card.location?.trim() ? W - padX * 2 - 360 : W - padX * 2;
    ctx.fillStyle = activeTheme.text;
    ctx.font = 'bold 48px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(resolvedName, padX, padY, nameMaxW);

    const subtitle = [card.role?.trim(), card.company?.trim()].filter(Boolean).join(' • ');
    if (subtitle) {
      ctx.fillStyle = activeTheme.accent;
      ctx.font = '600 25px system-ui, -apple-system, sans-serif';
      ctx.fillText(subtitle, padX, padY + 62, W - padX * 2);
    }

    if (card.tagline?.trim()) {
      ctx.fillStyle = activeTheme.muted;
      ctx.font = 'italic 21px system-ui, -apple-system, sans-serif';
      ctx.fillText(card.tagline.trim(), padX, padY + (subtitle ? 100 : 64), W - padX * 2);
    }

    const qrSize = 175;
    const qrPad = 14;
    const boxSize = qrSize + qrPad * 2;
    const boxX = W - padX - boxSize;
    const boxY = H - padY - boxSize;

    const platformLabelMap: Record<SocialPlatform, string> = {
      github: 'GitHub',
      linkedin: 'LinkedIn',
      instagram: 'IG',
      x: 'X',
      facebook: 'FB',
      other: 'Social',
    };
    const details: string[] = [];
    if (card.phone?.trim()) details.push(card.phone.trim());
    if (card.email?.trim()) details.push(card.email.trim());
    if (card.socialHandle?.trim()) {
      const pLabel = card.socialPlatform && card.socialPlatform !== 'other'
        ? `${platformLabelMap[card.socialPlatform]}: `
        : '';
      details.push(`${pLabel}${card.socialHandle.trim()}`);
    }
    details.push(resolvedWebsite);

    const maxDetailWidth = boxX - padX - 36;
    ctx.fillStyle = activeTheme.muted;
    ctx.font = '500 22px system-ui, -apple-system, sans-serif';
    const lineHeight = 35;
    const startY = H - padY - details.length * lineHeight + 6;
    details.forEach((line, idx) => {
      ctx.fillText(line, padX, startY + idx * lineHeight, maxDetailWidth);
    });

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxSize, boxSize, 20);
    ctx.fill();

    const qrCanvas = document.createElement('canvas');
    await QRCode.toCanvas(qrCanvas, qrTargetUrl, {
      width: qrSize,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    });
    ctx.drawImage(qrCanvas, boxX + qrPad, boxY + qrPad, qrSize, qrSize);

    return canvas;
  };

  const handleDownloadJpeg = async () => {
    setIsExporting(true);
    try {
      const canvas = await drawCardCanvas(isFlipped ? 'back' : 'front');
      const a = document.createElement('a');
      a.download = `flow-card-${username || 'user'}-${isFlipped ? 'back' : 'front'}.jpg`;
      a.href = canvas.toDataURL('image/jpeg', 0.95);
      a.click();
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPdf = async () => {
    setIsExporting(true);
    try {
      const frontCanvas = await drawCardCanvas('front');
      const backCanvas = await drawCardCanvas('back');
      const blob = buildPdfFromJpegs([
        { dataUrl: frontCanvas.toDataURL('image/jpeg', 0.95), width: frontCanvas.width, height: frontCanvas.height },
        { dataUrl: backCanvas.toDataURL('image/jpeg', 0.95), width: backCanvas.width, height: backCanvas.height },
      ]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `flow-card-${username || 'user'}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  const renderCardStage = () => (
    <div className="flex justify-center" style={{ perspective: '1200px' }}>
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative w-full max-w-[420px] aspect-[1.586/1]"
      >
        {/* FRONT SIDE */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            background: activeTheme.bg,
            color: activeTheme.text,
          }}
          className="absolute inset-0 rounded-2xl border border-white/15 shadow-2xl p-5 sm:p-6 flex flex-col justify-between overflow-hidden"
        >
          <div className="min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-lg sm:text-xl font-bold tracking-tight truncate">
                {resolvedName}
              </h3>
              {card.location?.trim() && (
                <span
                  className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-medium shrink-0 mt-1"
                  style={{ color: activeTheme.muted }}
                >
                  <MapPin size={10} aria-hidden="true" />
                  <span className="max-w-[110px] truncate">{card.location.trim()}</span>
                </span>
              )}
            </div>
            {(card.role?.trim() || card.company?.trim()) && (
              <p className="text-xs sm:text-[13px] font-semibold truncate mt-0.5" style={{ color: activeTheme.accent }}>
                {[card.role?.trim(), card.company?.trim()].filter(Boolean).join(' • ')}
              </p>
            )}
            {card.tagline?.trim() && (
              <p className="text-[11px] italic truncate mt-1" style={{ color: activeTheme.muted }}>
                {card.tagline.trim()}
              </p>
            )}
          </div>

          <div className="flex items-end justify-between gap-4">
            <div className="space-y-1 min-w-0 flex-1 text-[11px] leading-snug" style={{ color: activeTheme.muted }}>
              {card.phone?.trim() && (
                <p className="flex items-center gap-1.5 truncate">
                  <Phone size={11} className="shrink-0" aria-hidden="true" />
                  <span className="truncate">{card.phone.trim()}</span>
                </p>
              )}
              {card.email?.trim() && (
                <p className="flex items-center gap-1.5 truncate">
                  <Mail size={11} className="shrink-0" aria-hidden="true" />
                  <span className="truncate">{card.email.trim()}</span>
                </p>
              )}
              {card.socialHandle?.trim() && (
                <p className="flex items-center gap-1.5 truncate">
                  {renderSocialPlatformIcon(card.socialPlatform, 11)}
                  <span className="truncate">{card.socialHandle.trim()}</span>
                </p>
              )}
              <p className="flex items-center gap-1.5 truncate">
                <Globe size={11} className="shrink-0" aria-hidden="true" />
                <span className="truncate">{resolvedWebsite}</span>
              </p>
            </div>

            <div className="w-[72px] h-[72px] sm:w-[82px] sm:h-[82px] p-1.5 rounded-xl bg-white shadow-md shrink-0 flex items-center justify-center">
              <canvas ref={setQrCanvasEl} className="w-full h-full block rounded-md" />
            </div>
          </div>
        </div>

        {/* BACK SIDE */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            background: activeTheme.bg,
            color: activeTheme.text,
          }}
          className="absolute inset-0 rounded-2xl border border-white/15 shadow-2xl flex flex-col items-center justify-center overflow-hidden"
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={getPatternCss(card.backPattern || 'geometric', activeTheme.patternColor)}
          />
          <div
            className="absolute inset-3 rounded-xl border pointer-events-none"
            style={{ borderColor: activeTheme.patternColor }}
          />
          <div
            className="absolute inset-4 rounded-lg border pointer-events-none opacity-75"
            style={{ borderColor: activeTheme.patternColor }}
          />
          <div className="relative z-10 text-center px-6">
            <p className="text-base sm:text-lg font-bold tracking-tight">{resolvedName}</p>
            <p className="text-xs font-medium mt-0.5" style={{ color: activeTheme.muted }}>
              @{username || 'linkflow'}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );

  return {
    card,
    activeTheme,
    isFlipped,
    setIsFlipped,
    isExporting,
    handleDownloadJpeg,
    handleDownloadPdf,
    renderCardStage,
  };
}

export function PublicFlowCardModal({
  isOpen,
  onClose,
  username,
  displayName,
  flowCard,
}: {
  isOpen: boolean;
  onClose: () => void;
  username: string;
  displayName: string;
  flowCard?: FlowCardData;
}) {
  const {
    isFlipped,
    setIsFlipped,
    isExporting,
    handleDownloadJpeg,
    handleDownloadPdf,
    renderCardStage,
  } = useFlowCardController(username, displayName, flowCard);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <AnimatePresence>
        {isOpen && (
          <DialogPortal forceMount>
            <DialogOverlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              />
            </DialogOverlay>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-lg pointer-events-auto"
              >
                <DialogContent className="max-w-lg max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-5 text-left">
                  <DialogHeader className="pr-8">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                        <CreditCard size={18} aria-hidden="true" />
                      </div>
                      <div>
                        <DialogTitle className="text-base font-bold text-foreground">
                          {displayName || `@${username}`}&apos;s Flow Card
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                          Flip to inspect both sides or download as JPEG / PDF
                        </DialogDescription>
                      </div>
                    </div>
                  </DialogHeader>

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      {isFlipped ? 'Back Side' : 'Front Side'}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setIsFlipped((f) => !f)}
                      className="h-8 px-3 text-xs gap-1.5"
                    >
                      <RotateCw size={13} className={`transition-transform duration-300 ${isFlipped ? 'rotate-180' : ''}`} aria-hidden="true" />
                      <span>{isFlipped ? 'Show Front' : 'Flip to Back'}</span>
                    </Button>
                  </div>

                  {renderCardStage()}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleDownloadJpeg}
                      disabled={isExporting}
                      className="h-10 rounded-xl text-xs font-semibold"
                    >
                      <Download size={14} aria-hidden="true" />
                      <span>Download JPEG ({isFlipped ? 'Back' : 'Front'})</span>
                    </Button>
                    <Button
                      type="button"
                      onClick={handleDownloadPdf}
                      disabled={isExporting}
                      className="h-10 rounded-xl text-xs font-semibold"
                    >
                      <FileText size={14} aria-hidden="true" />
                      <span>Download PDF (Front &amp; Back)</span>
                    </Button>
                  </div>
                </DialogContent>
              </motion.div>
            </div>
          </DialogPortal>
        )}
      </AnimatePresence>
    </Dialog>
  );
}

export default function FlowCardSection({
  username,
  displayName,
  flowCard,
  onChange,
}: FlowCardSectionProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [patternMenuOpen, setPatternMenuOpen] = useState(false);
  const [socialMenuOpen, setSocialMenuOpen] = useState(false);
  const [qrCanvasEl, setQrCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const card: FlowCardData = {
    fullName: flowCard?.fullName ?? '',
    role: flowCard?.role ?? '',
    company: flowCard?.company ?? '',
    location: flowCard?.location ?? '',
    tagline: flowCard?.tagline ?? '',
    socialPlatform: flowCard?.socialPlatform || 'other',
    socialHandle: flowCard?.socialHandle ?? '',
    phone: flowCard?.phone ?? '',
    email: flowCard?.email ?? '',
    website: flowCard?.website ?? '',
    qrMode: flowCard?.qrMode === 'vcard' ? 'vcard' : 'link',
    cardTheme: flowCard?.cardTheme || 'obsidian',
    backPattern: flowCard?.backPattern || 'geometric',
  };

  const activeTheme = CARD_THEMES.find((t) => t.id === card.cardTheme) || CARD_THEMES[0];
  const resolvedName = card.fullName?.trim() || displayName || username || 'Your Name';
  const resolvedWebsite =
    card.website?.trim() || `link-flow-program.vercel.app/${username || 'username'}`;
  const linkQrUrl = card.website?.trim()
    ? /^https?:\/\//i.test(card.website.trim())
      ? card.website.trim()
      : `https://${card.website.trim()}`
    : `${typeof window !== 'undefined' ? window.location.origin : 'https://link-flow-program.vercel.app'}/${username || ''}?src=qr`;

  const vcardPayload = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${resolvedName}`,
    card.company?.trim() ? `ORG:${card.company.trim()}` : '',
    card.role?.trim() ? `TITLE:${card.role.trim()}` : '',
    card.phone?.trim() ? `TEL;TYPE=CELL:${card.phone.trim()}` : '',
    card.email?.trim() ? `EMAIL:${card.email.trim()}` : '',
    `URL:${linkQrUrl}`,
    card.location?.trim() ? `ADR:;;${card.location.trim()};;;;` : '',
    'END:VCARD',
  ]
    .filter(Boolean)
    .join('\n');

  const qrTargetUrl = card.qrMode === 'vcard' ? vcardPayload : linkQrUrl;

  useEffect(() => {
    if (!qrCanvasEl) return;
    QRCode.toCanvas(qrCanvasEl, qrTargetUrl, {
      width: 160,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    }).then(() => {
      qrCanvasEl.style.width = '100%';
      qrCanvasEl.style.height = '100%';
    });
  }, [qrCanvasEl, qrTargetUrl]);

  const drawCardCanvas = async (side: 'front' | 'back'): Promise<HTMLCanvasElement> => {
    const W = 1270;
    const H = 800;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;

    // Base gradient
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, activeTheme.solid1);
    grad.addColorStop(1, activeTheme.solid2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle ambient glow
    const glow = ctx.createRadialGradient(W * 0.85, H * 0.15, 20, W * 0.85, H * 0.15, 520);
    glow.addColorStop(0, activeTheme.patternColor);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    if (side === 'back') {
      ctx.save();
      ctx.strokeStyle = activeTheme.patternColor;
      ctx.fillStyle = activeTheme.patternColor;
      ctx.lineWidth = 2;

      if (card.backPattern === 'diagonal') {
        for (let x = -H; x < W + H; x += 28) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + H, H);
          ctx.stroke();
        }
      } else if (card.backPattern === 'dots') {
        for (let x = 24; x < W; x += 32) {
          for (let y = 24; y < H; y += 32) {
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (card.backPattern === 'waves') {
        for (let r = 80; r < W; r += 56) {
          ctx.beginPath();
          ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (card.backPattern === 'circuit') {
        for (let x = 40; x < W; x += 56) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
        for (let y = 80; y < H; y += 112) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }
      } else if (card.backPattern === 'crosshatch') {
        for (let x = -H; x < W + H; x += 20) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + H, H);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x + H, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
      } else if (card.backPattern === 'titanium') {
        for (let y = 0; y < H; y += 6) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }
        const sheen = ctx.createLinearGradient(0, 0, W, H);
        sheen.addColorStop(0.25, 'transparent');
        sheen.addColorStop(0.5, activeTheme.patternColor);
        sheen.addColorStop(0.75, 'transparent');
        ctx.fillStyle = sheen;
        ctx.fillRect(0, 0, W, H);
      } else if (card.backPattern === 'hexagon') {
        const size = 34;
        const hexH = Math.sqrt(3) * size;
        for (let row = -1; row * (hexH / 2) < H + hexH; row++) {
          for (let col = -1; col * size * 1.5 < W + size * 2; col++) {
            const cx = col * size * 1.5;
            const cy = row * (hexH / 2) + (col % 2 === 0 ? 0 : hexH / 4);
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const angle = (Math.PI / 3) * k;
              const px = cx + size * 0.5 * Math.cos(angle);
              const py = cy + size * 0.5 * Math.sin(angle);
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();
          }
        }
      } else if (card.backPattern === 'guilloche') {
        for (let y = 20; y < H; y += 36) {
          ctx.beginPath();
          for (let x = 0; x <= W; x += 12) {
            const wy = y + Math.sin((x / W) * Math.PI * 10) * 14;
            if (x === 0) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
          }
          ctx.stroke();
          ctx.beginPath();
          for (let x = 0; x <= W; x += 12) {
            const wy = y - Math.sin((x / W) * Math.PI * 10) * 14;
            if (x === 0) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
          }
          ctx.stroke();
        }
      } else if (card.backPattern === 'diamonds') {
        const dx = Math.tan(Math.PI / 6) * H;
        for (let x = -dx; x < W + dx; x += 36) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + dx, H);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x + dx, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
      } else {
        // geometric
        for (let x = 0; x < W; x += 48) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
        for (let y = 0; y < H; y += 48) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }
      }

      // Luxury double-border hairline frame
      ctx.strokeStyle = activeTheme.patternColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(36, 36, W - 72, H - 72, 24);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(48, 48, W - 96, H - 96, 18);
      ctx.stroke();
      ctx.restore();

      // Clean center emblem on back
      ctx.fillStyle = activeTheme.text;
      ctx.font = 'bold 42px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(resolvedName, W / 2, H / 2 - 18);

      ctx.fillStyle = activeTheme.muted;
      ctx.font = '600 24px system-ui, -apple-system, sans-serif';
      ctx.fillText(`@${username || 'linkflow'}`, W / 2, H / 2 + 28);

      return canvas;
    }

    // FRONT SIDE: Only user details + QR scanner
    const padX = 72;
    const padY = 64;

    // Location (top-right, subtle)
    if (card.location?.trim()) {
      ctx.fillStyle = activeTheme.muted;
      ctx.font = '500 22px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText(card.location.trim(), W - padX, padY + 8, 340);
    }

    // Name
    const nameMaxW = card.location?.trim() ? W - padX * 2 - 360 : W - padX * 2;
    ctx.fillStyle = activeTheme.text;
    ctx.font = 'bold 48px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(resolvedName, padX, padY, nameMaxW);

    // Role / Company
    const subtitle = [card.role?.trim(), card.company?.trim()].filter(Boolean).join(' • ');
    if (subtitle) {
      ctx.fillStyle = activeTheme.accent;
      ctx.font = '600 25px system-ui, -apple-system, sans-serif';
      ctx.fillText(subtitle, padX, padY + 62, W - padX * 2);
    }

    // Short Tagline
    if (card.tagline?.trim()) {
      ctx.fillStyle = activeTheme.muted;
      ctx.font = 'italic 21px system-ui, -apple-system, sans-serif';
      ctx.fillText(card.tagline.trim(), padX, padY + (subtitle ? 100 : 64), W - padX * 2);
    }

    // Bottom-right QR Scanner Box (compact & proportional)
    const qrSize = 175;
    const qrPad = 14;
    const boxSize = qrSize + qrPad * 2;
    const boxX = W - padX - boxSize;
    const boxY = H - padY - boxSize;

    // Bottom-left Contact Details (with safe maxWidth so it never touches QR)
    const platformLabelMap: Record<SocialPlatform, string> = {
      github: 'GitHub',
      linkedin: 'LinkedIn',
      instagram: 'IG',
      x: 'X',
      facebook: 'FB',
      other: 'Social',
    };
    const details: string[] = [];
    if (card.phone?.trim()) details.push(card.phone.trim());
    if (card.email?.trim()) details.push(card.email.trim());
    if (card.socialHandle?.trim()) {
      const pLabel = card.socialPlatform && card.socialPlatform !== 'other'
        ? `${platformLabelMap[card.socialPlatform]}: `
        : '';
      details.push(`${pLabel}${card.socialHandle.trim()}`);
    }
    details.push(resolvedWebsite);

    const maxDetailWidth = boxX - padX - 36;
    ctx.fillStyle = activeTheme.muted;
    ctx.font = '500 22px system-ui, -apple-system, sans-serif';
    const lineHeight = 35;
    const startY = H - padY - details.length * lineHeight + 6;
    details.forEach((line, idx) => {
      ctx.fillText(line, padX, startY + idx * lineHeight, maxDetailWidth);
    });

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxSize, boxSize, 20);
    ctx.fill();

    const qrCanvas = document.createElement('canvas');
    await QRCode.toCanvas(qrCanvas, qrTargetUrl, {
      width: qrSize,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    });
    ctx.drawImage(qrCanvas, boxX + qrPad, boxY + qrPad, qrSize, qrSize);

    return canvas;
  };

  const handleDownloadJpeg = async () => {
    setIsExporting(true);
    try {
      const canvas = await drawCardCanvas(isFlipped ? 'back' : 'front');
      const a = document.createElement('a');
      a.download = `flow-card-${username || 'user'}-${isFlipped ? 'back' : 'front'}.jpg`;
      a.href = canvas.toDataURL('image/jpeg', 0.95);
      a.click();
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPdf = async () => {
    setIsExporting(true);
    try {
      const frontCanvas = await drawCardCanvas('front');
      const backCanvas = await drawCardCanvas('back');
      const blob = buildPdfFromJpegs([
        { dataUrl: frontCanvas.toDataURL('image/jpeg', 0.95), width: frontCanvas.width, height: frontCanvas.height },
        { dataUrl: backCanvas.toDataURL('image/jpeg', 0.95), width: backCanvas.width, height: backCanvas.height },
      ]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `flow-card-${username || 'user'}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  const updateField = (key: keyof FlowCardData, val: string) => {
    onChange({ ...card, [key]: val });
  };

  return (
    <section className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-border bg-background/70 backdrop-blur-xl shadow-sm space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
            <CreditCard size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-foreground tracking-tight">
              Flow Card
            </h2>
            <p className="text-xs text-muted-foreground">
              Your digital ATM-style visiting card with QR scanner &amp; custom back pattern
            </p>
          </div>
        </div>
      </div>

      {/* Card Details Form */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">Full Name</label>
          <input
            type="text"
            value={card.fullName || ''}
            onChange={(e) => updateField('fullName', e.target.value)}
            placeholder={displayName || 'Your Full Name'}
            className="w-full h-10 px-3.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">Role / Title</label>
          <input
            type="text"
            value={card.role || ''}
            onChange={(e) => updateField('role', e.target.value)}
            placeholder="Full-Stack Developer"
            className="w-full h-10 px-3.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">Company / Brand</label>
          <input
            type="text"
            value={card.company || ''}
            onChange={(e) => updateField('company', e.target.value)}
            placeholder="LinkFlow Studio"
            className="w-full h-10 px-3.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">Phone</label>
          <input
            type="tel"
            value={card.phone || ''}
            onChange={(e) => updateField('phone', e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full h-10 px-3.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">Email</label>
          <input
            type="email"
            value={card.email || ''}
            onChange={(e) => updateField('email', e.target.value)}
            placeholder="you@domain.com"
            className="w-full h-10 px-3.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">Website / Bio Link</label>
          <input
            type="text"
            value={card.website || ''}
            onChange={(e) => updateField('website', e.target.value)}
            placeholder={`link-flow-program.vercel.app/${username || 'you'}`}
            className="w-full h-10 px-3.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">Location / City</label>
          <input
            type="text"
            value={card.location || ''}
            onChange={(e) => updateField('location', e.target.value)}
            placeholder="Kolkata, India"
            className="w-full h-10 px-3.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">
            Social Handle <span className="font-normal opacity-75">(paste link to auto-detect)</span>
          </label>
          <div className="flex items-center gap-2">
            {(() => {
              const activePlatform =
                SOCIAL_PLATFORMS.find((p) => p.id === (card.socialPlatform || 'other')) ||
                SOCIAL_PLATFORMS[SOCIAL_PLATFORMS.length - 1];
              return (
                <Popover open={socialMenuOpen} onOpenChange={setSocialMenuOpen}>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      aria-label="Select social platform"
                      aria-expanded={socialMenuOpen}
                      className="h-10 px-3 rounded-xl bg-background border border-border flex items-center gap-2 text-xs font-semibold text-foreground hover:border-primary/40 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
                    >
                      <span className="text-primary">{renderSocialPlatformIcon(activePlatform.id, 14)}</span>
                      <span className="hidden sm:inline">{activePlatform.label}</span>
                      <ChevronDown
                        size={14}
                        className={`text-muted-foreground transition-transform duration-200 ${
                          socialMenuOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent align="start" className="w-48 p-1.5 space-y-0.5">
                    {SOCIAL_PLATFORMS.map((p) => {
                      const selected = activePlatform.id === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            onChange({ ...card, socialPlatform: p.id });
                            setSocialMenuOpen(false);
                          }}
                          className={`w-full px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-colors ${
                            selected
                              ? 'bg-primary/10 text-primary'
                              : 'text-foreground hover:bg-accent'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span className={selected ? 'text-primary' : 'text-muted-foreground'}>
                              {renderSocialPlatformIcon(p.id, 14)}
                            </span>
                            <span className="truncate">{p.label}</span>
                          </span>
                          {selected && <Check size={14} className="text-primary shrink-0" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </PopoverContent>
                </Popover>
              );
            })()}
            <input
              type="text"
              value={card.socialHandle || ''}
              onChange={(e) => {
                const parsed = parseSocialInput(e.target.value);
                onChange({
                  ...card,
                  socialHandle: parsed.handle,
                  socialPlatform: parsed.platform || card.socialPlatform || 'other',
                });
              }}
              placeholder="@username or paste profile URL"
              className="w-full h-10 px-3.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-w-0"
            />
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-muted-foreground mb-1">Short Tagline</label>
          <input
            type="text"
            value={card.tagline || ''}
            onChange={(e) => updateField('tagline', e.target.value)}
            placeholder="Building modern web products"
            className="w-full h-10 px-3.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      {/* QR Scan Action Mode */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-secondary/40 border border-border">
        <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
          <QrCode size={14} className="text-primary" aria-hidden="true" />
          QR Code Action
        </span>
        <div className="flex rounded-xl p-0.5 bg-background border border-border">
          <button
            type="button"
            onClick={() => updateField('qrMode', 'link')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              card.qrMode !== 'vcard'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Profile / Website Link
          </button>
          <button
            type="button"
            onClick={() => updateField('qrMode', 'vcard')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              card.qrMode === 'vcard'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Save Contact (vCard)
          </button>
        </div>
      </div>

      {/* Card Finish & Back Pattern Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <span className="text-xs font-semibold text-muted-foreground block">Card Finish</span>
          <div className="flex flex-wrap gap-2">
            {CARD_THEMES.map((t) => {
              const selected = activeTheme.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updateField('cardTheme', t.id)}
                  title={t.name}
                  className={`h-8 w-10 rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    selected ? 'ring-2 ring-primary ring-offset-2 ring-offset-background scale-105' : 'border-border opacity-80 hover:opacity-100'
                  }`}
                  style={{ background: t.bg }}
                />
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
            <Sparkles size={12} className="text-primary" aria-hidden="true" />
            Back Side Pattern
          </span>
          {(() => {
            const currentPattern =
              BACK_PATTERNS.find((p) => p.id === (card.backPattern || 'geometric')) || BACK_PATTERNS[0];
            return (
              <Popover open={patternMenuOpen} onOpenChange={setPatternMenuOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-label="Select back side pattern"
                    aria-expanded={patternMenuOpen}
                    className="w-full h-10 px-3 rounded-xl bg-background border border-border flex items-center justify-between gap-2 text-xs font-semibold text-foreground hover:border-primary/40 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-7 h-5 rounded-md border border-white/15 shrink-0 relative overflow-hidden"
                        style={{ background: activeTheme.bg }}
                      >
                        <span
                          className="absolute inset-0"
                          style={getPatternCss(currentPattern.id, activeTheme.patternColor)}
                        />
                      </span>
                      <span className="truncate">{currentPattern.name}</span>
                    </span>
                    <ChevronDown
                      size={15}
                      className={`text-muted-foreground shrink-0 transition-transform duration-200 ${
                        patternMenuOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-64 p-1.5 max-h-64 overflow-y-auto space-y-0.5">
                  {BACK_PATTERNS.map((pat) => {
                    const selected = currentPattern.id === pat.id;
                    return (
                      <button
                        key={pat.id}
                        type="button"
                        onClick={() => {
                          updateField('backPattern', pat.id);
                          setPatternMenuOpen(false);
                        }}
                        className={`w-full px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-colors ${
                          selected
                            ? 'bg-primary/10 text-primary'
                            : 'text-foreground hover:bg-accent'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-7 h-5 rounded-md border border-white/15 shrink-0 relative overflow-hidden"
                            style={{ background: activeTheme.bg }}
                          >
                            <span
                              className="absolute inset-0"
                              style={getPatternCss(pat.id, activeTheme.patternColor)}
                            />
                          </span>
                          <span className="truncate">{pat.name}</span>
                        </span>
                        {selected && <Check size={14} className="text-primary shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </PopoverContent>
              </Popover>
            );
          })()}
        </div>
      </div>

      {/* 3D Animated ATM Card Preview */}
      <div className="pt-2 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Live Card Preview ({isFlipped ? 'Back' : 'Front'})
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsFlipped((f) => !f)}
            className="h-8 px-3 text-xs gap-1.5"
          >
            <RotateCw size={13} className={`transition-transform duration-300 ${isFlipped ? 'rotate-180' : ''}`} aria-hidden="true" />
            <span>{isFlipped ? 'Show Front' : 'Flip to Back'}</span>
          </Button>
        </div>

        <div className="flex justify-center" style={{ perspective: '1200px' }}>
          <motion.div
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative w-full max-w-[420px] aspect-[1.586/1]"
          >
            {/* FRONT SIDE: Strictly User Details + QR Scanner */}
            <div
              style={{
                backfaceVisibility: 'hidden',
                background: activeTheme.bg,
                color: activeTheme.text,
              }}
              className="absolute inset-0 rounded-2xl border border-white/15 shadow-2xl p-5 sm:p-6 flex flex-col justify-between overflow-hidden"
            >
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg sm:text-xl font-bold tracking-tight truncate">
                    {resolvedName}
                  </h3>
                  {card.location?.trim() && (
                    <span
                      className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-medium shrink-0 mt-1"
                      style={{ color: activeTheme.muted }}
                    >
                      <MapPin size={10} aria-hidden="true" />
                      <span className="max-w-[110px] truncate">{card.location.trim()}</span>
                    </span>
                  )}
                </div>
                {(card.role?.trim() || card.company?.trim()) && (
                  <p className="text-xs sm:text-[13px] font-semibold truncate mt-0.5" style={{ color: activeTheme.accent }}>
                    {[card.role?.trim(), card.company?.trim()].filter(Boolean).join(' • ')}
                  </p>
                )}
                {card.tagline?.trim() && (
                  <p className="text-[11px] italic truncate mt-1" style={{ color: activeTheme.muted }}>
                    {card.tagline.trim()}
                  </p>
                )}
              </div>

              <div className="flex items-end justify-between gap-4">
                <div className="space-y-1 min-w-0 flex-1 text-[11px] leading-snug" style={{ color: activeTheme.muted }}>
                  {card.phone?.trim() && (
                    <p className="flex items-center gap-1.5 truncate">
                      <Phone size={11} className="shrink-0" aria-hidden="true" />
                      <span className="truncate">{card.phone.trim()}</span>
                    </p>
                  )}
                  {card.email?.trim() && (
                    <p className="flex items-center gap-1.5 truncate">
                      <Mail size={11} className="shrink-0" aria-hidden="true" />
                      <span className="truncate">{card.email.trim()}</span>
                    </p>
                  )}
                  {card.socialHandle?.trim() && (
                    <p className="flex items-center gap-1.5 truncate">
                      {renderSocialPlatformIcon(card.socialPlatform, 11)}
                      <span className="truncate">{card.socialHandle.trim()}</span>
                    </p>
                  )}
                  <p className="flex items-center gap-1.5 truncate">
                    <Globe size={11} className="shrink-0" aria-hidden="true" />
                    <span className="truncate">{resolvedWebsite}</span>
                  </p>
                </div>

                {/* Compact QR Scanner Box */}
                <div className="w-[72px] h-[72px] sm:w-[82px] sm:h-[82px] p-1.5 rounded-xl bg-white shadow-md shrink-0 flex items-center justify-center">
                  <canvas ref={setQrCanvasEl} className="w-full h-full block rounded-md" />
                </div>
              </div>
            </div>

            {/* BACK SIDE: Pre-defined Luxury Pattern + Double-Hairline Frame */}
            <div
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                background: activeTheme.bg,
                color: activeTheme.text,
              }}
              className="absolute inset-0 rounded-2xl border border-white/15 shadow-2xl flex flex-col items-center justify-center overflow-hidden"
            >
              <div
                className="absolute inset-0 pointer-events-none"
                style={getPatternCss(card.backPattern || 'geometric', activeTheme.patternColor)}
              />
              {/* Luxury Double-Hairline Frame */}
              <div
                className="absolute inset-3 rounded-xl border pointer-events-none"
                style={{ borderColor: activeTheme.patternColor }}
              />
              <div
                className="absolute inset-4 rounded-lg border pointer-events-none opacity-75"
                style={{ borderColor: activeTheme.patternColor }}
              />
              <div className="relative z-10 text-center px-6">
                <p className="text-base sm:text-lg font-bold tracking-tight">{resolvedName}</p>
                <p className="text-xs font-medium mt-0.5" style={{ color: activeTheme.muted }}>
                  @{username || 'linkflow'}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Download Actions (JPEG & PDF) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <Button
            type="button"
            variant="outline"
            onClick={handleDownloadJpeg}
            disabled={isExporting}
            className="h-10 rounded-xl text-xs font-semibold"
          >
            <Download size={14} aria-hidden="true" />
            <span>Download JPEG ({isFlipped ? 'Back' : 'Front'})</span>
          </Button>
          <Button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isExporting}
            className="h-10 rounded-xl text-xs font-semibold"
          >
            <FileText size={14} aria-hidden="true" />
            <span>Download PDF (Front &amp; Back)</span>
          </Button>
        </div>

        <p className="text-[11px] text-muted-foreground text-center leading-relaxed px-2">
          <span className="font-semibold text-foreground">Print Tip:</span> Ask your print shop for standard{' '}
          <span className="font-semibold text-foreground">CR80 ATM Card Size (85.6mm × 54mm)</span> — PDF works best for double-sided PVC/NFC printing.
        </p>
      </div>
    </section>
  );
}
