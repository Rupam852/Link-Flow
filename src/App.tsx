// Vercel Fresh Clean Trigger
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import {
  Plus,
  Trash2,
  ExternalLink,
  Settings,
  Eye,
  EyeOff,
  Edit3,
  Github,
  Twitter,
  Instagram,
  Linkedin,
  Globe,
  Save,
  User,
  Layout,
  Palette,
  LogOut,
  LogIn,
  Sparkles,
  Check,
  Share2,
  Copy,
  AlertCircle,
  Youtube,
  Facebook,
  MessageCircle,
  Send,
  Mail,
  Play,
  ChevronUp,
  ChevronDown,
  GripVertical,
  TrendingUp,
  RotateCw,
  RotateCcw,
  HardDrive,
  Link,
  Phone,
  ShoppingBag,
  Coffee,
  Music,
  Search,
  Sliders,
  Layers,
  Image as ImageIcon,
  ZoomIn,
  ZoomOut,
  Crop,
  Upload,
  QrCode,
  Menu,
  Sun,
  Moon,
  Heading,
  Type,
  Lock,
  MessageSquare,
  UserPlus,
  CreditCard
} from 'lucide-react';
import { auth, googleProvider, signInWithPopup, signInWithRedirect, signOut, onAuthStateChanged, getRedirectResult } from './firebase';
import type { User as FirebaseUser } from 'firebase/auth';
import LandingPage from './components/LandingPage';
import LegalPage from './components/LegalPage';
import BackgroundCropModal from './components/BackgroundCropModal';
import QRCodeModal from './components/QRCodeModal';
import BioGeneratorModal from './components/BioGeneratorModal';
import MediaEmbed, { isEmbeddableUrl, isYouTubeUrl } from './components/MediaEmbed';
import { EmailCaptureWidget, EmailEditorPanel } from './components/EmailCapture';
import PublicProfileSkeleton from './components/PublicProfileSkeleton';
import ReorderableLinkCard from './components/ReorderableLinkCard';
import {
  PinGateModal,
  UpiTipModal,
  ContactInquiryModal,
  InquiriesEditorPanel,
} from './components/CreatorInteractiveModals';
import FlowCardSection, { PublicFlowCardModal, type FlowCardData } from './components/FlowCardSection';
import ThemeToggleButton from './components/ThemeToggleButton';
import { useThemeMode } from './context/ThemeContext';
import { Button } from './components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from './components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from './components/ui/dropdown-menu';
import {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './components/ui/dialog';

export interface Link {
  _id?: string;
  id?: string; // Stable ID for Reorder tracking key
  isLocked?: boolean;
  type?: 'link' | 'header';
  title: string;
  url: string;
  icon: string;
  description?: string;
  isActive?: boolean; // Feature 1: Enable/Disable Link Toggle
  animation?: 'none' | 'pulse' | 'wobble' | 'glow'; // Feature 2: Link Highlights Animations
  clicks?: number; // Feature 3: Analytics Badges
  thumbnailUrl?: string; // Feature 6: Custom Link Thumbnail Image
  display?: 'card' | 'icon';
  embed?: boolean; // Feature 4: Interactive Media Embed (YouTube / Spotify)
  autoplay?: boolean; // Autoplay on profile open
  embedType?: 'video' | 'music'; // 'video' for 16:9 iframe, 'music' for minimal soundwave card
  badge?: 'none' | 'new' | 'featured' | 'limited';
  scheduleStart?: string;
  scheduleEnd?: string;
  lockPin?: string;
}

export const isLinkCurrentlyVisible = (link: Link): boolean => {
  if (link.isActive === false) return false;
  const now = Date.now();
  if (link.scheduleStart) {
    const start = new Date(link.scheduleStart).getTime();
    if (!Number.isNaN(start) && now < start) return false;
  }
  if (link.scheduleEnd) {
    const end = new Date(link.scheduleEnd).getTime();
    if (!Number.isNaN(end) && now > end) return false;
  }
  return true;
};

export const getProfileFontFamily = (font?: string): string => {
  switch (font) {
    case 'serif':
      return 'Georgia, "Times New Roman", serif';
    case 'mono':
      return 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    case 'display':
      return '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif';
    case 'sans':
    default:
      return 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  }
};

const FONT_OPTIONS = [
  { id: 'sans', name: 'Modern Sans', sample: 'Aa', previewClass: 'font-sans' },
  { id: 'serif', name: 'Editorial Serif', sample: 'Aa', previewClass: 'font-serif' },
  { id: 'display', name: 'Bold Display', sample: 'Aa', previewClass: 'font-sans tracking-tight font-extrabold' },
  { id: 'mono', name: 'Tech Mono', sample: 'Aa', previewClass: 'font-mono' },
] as const;

const GRADIENT_PRESETS = [
  { id: 'none', name: 'Solid Color', value: '' },
  { id: 'midnight', name: 'Midnight Indigo', value: 'linear-gradient(135deg, #090d16 0%, #1e1b4b 50%, #0f172a 100%)' },
  { id: 'aurora', name: 'Aurora Teal', value: 'linear-gradient(135deg, #042f2e 0%, #0f172a 55%, #1e1b4b 100%)' },
  { id: 'sunset', name: 'Sunset Ember', value: 'linear-gradient(135deg, #431407 0%, #7c2d12 50%, #1e1b4b 100%)' },
  { id: 'velvet', name: 'Velvet Plum', value: 'linear-gradient(135deg, #2e1065 0%, #500724 55%, #09090b 100%)' },
  { id: 'alabaster', name: 'Soft Pearl', value: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 50%, #fce7f3 100%)' },
];

interface QuickSocial {
  platform: string;
  url: string;
  icon: string;
  isActive?: boolean;
}

interface Profile {
  username: string;
  uid: string;
  email: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  links: Link[];
  quickSocials?: QuickSocial[]; // Feature 8: Quick Social Icon Grid Row
  theme: {
    backgroundColor: string;
    textColor: string;
    buttonColor: string;
    buttonTextColor: string;
    buttonStyle?: 'rounded' | 'pill' | 'sharp' | 'glass' | 'shadow';
    themeId?: string;
    backgroundImageUrl?: string;
    backgroundBlur?: number;
    backgroundOverlay?: number;
    fontFamily?: 'sans' | 'serif' | 'display' | 'mono';
    backgroundGradient?: string;
  };
  socialLinksStyle: 'grid' | 'list';
  isActive?: boolean;
  emailCaptureEnabled?: boolean;
  subscribers?: string[];
  upiTip?: {
    enabled?: boolean;
    upiId?: string;
    label?: string;
  };
  contactFormEnabled?: boolean;
  vcard?: {
    enabled?: boolean;
    phone?: string;
    email?: string;
    company?: string;
    role?: string;
  };
  views?: number;
  sourceStats?: {
    direct?: number;
    instagram?: number;
    qr?: number;
    other?: number;
  };
  hideBranding?: boolean;
  showFlowCardOnPublic?: boolean;
  seo?: {
    title?: string;
    description?: string;
  };
  flowCard?: FlowCardData;
}

const downloadVCard = (p: Profile) => {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${p.displayName || p.username}`,
    p.vcard?.company ? `ORG:${p.vcard.company}` : '',
    p.vcard?.role ? `TITLE:${p.vcard.role}` : '',
    p.vcard?.phone ? `TEL;TYPE=CELL:${p.vcard.phone}` : '',
    p.vcard?.email ? `EMAIL:${p.vcard.email}` : '',
    `URL:${window.location.origin}/${p.username}`,
    p.bio ? `NOTE:${p.bio.replace(/\n/g, ' ')}` : '',
    'END:VCARD',
  ].filter(Boolean);
  const blob = new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${p.username || 'contact'}.vcf`;
  a.click();
  URL.revokeObjectURL(url);
};

const DEFAULT_PROFILE: Profile = {
  username: '',
  uid: '',
  email: '',
  displayName: '',
  bio: '',
  avatarUrl: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%23111827'/%3E%3Ccircle cx='100' cy='75' r='35' fill='%2338BDF8'/%3E%3Cpath d='M45 190 C45 110, 155 110, 155 190 Z' fill='%2338BDF8'/%3E%3C/svg%3E",
  links: [
    { id: 'default-portfolio', title: 'My Portfolio', url: 'https://example.com', icon: 'globe', description: 'Check out my latest projects and work experience.', isActive: true, animation: 'none', clicks: 0 },
    { id: 'default-github', title: 'GitHub', url: 'https://github.com', icon: 'github', isActive: true, animation: 'none', clicks: 0 },
    { id: 'default-twitter', title: 'Twitter', url: 'https://twitter.com', icon: 'twitter', isActive: true, animation: 'none', clicks: 0 },
  ],
  quickSocials: [
    { platform: 'instagram', url: '', icon: 'instagram', isActive: false },
    { platform: 'twitter', url: '', icon: 'twitter', isActive: false },
    { platform: 'youtube', url: '', icon: 'youtube', isActive: false },
    { platform: 'whatsapp', url: '', icon: 'whatsapp', isActive: false },
    { platform: 'mail', url: '', icon: 'mail', isActive: false }
  ],
  theme: {
    backgroundColor: '#0f172a',
    textColor: '#f8fafc',
    buttonColor: '#334155',
    buttonTextColor: '#f8fafc',
    buttonStyle: 'rounded',
    themeId: 'classic',
    backgroundImageUrl: '',
    backgroundBlur: 0,
    backgroundOverlay: 0.35,
  },
  socialLinksStyle: 'grid',
  isActive: true,
  emailCaptureEnabled: false,
  subscribers: []
};

const GoogleDriveIcon = ({ size = 20, className = '' }: { size?: number, className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={className}
    fill="currentColor"
  >
    <path d="M12.01 1.485c-2.082 0-3.754.02-3.743.047.01.02 1.708 3.001 3.774 6.62l3.76 6.574h3.76c2.081 0 3.753-.02 3.742-.047-.005-.02-1.708-3.001-3.775-6.62l-3.76-6.574zm-4.76 1.73a789.828 789.861 0 0 0-3.63 6.319L0 15.868l1.89 3.298 1.885 3.297 3.62-6.335 3.618-6.33-1.88-3.287C8.1 4.704 7.255 3.22 7.25 3.214zm2.259 12.653-.203.348c-.114.198-.96 1.672-1.88 3.287a423.93 423.948 0 0 1-1.698 2.97c-.01.026 3.24.042 7.222.042h7.244l1.796-3.157c.992-1.734 1.85-3.23 1.906-3.323l.104-.167h-7.249z" />
  </svg>
);

export const ICON_MAP: Record<string, any> = {
  github: Github,
  twitter: Twitter,
  instagram: Instagram,
  linkedin: Linkedin,
  youtube: Youtube,
  facebook: Facebook,
  whatsapp: MessageCircle,
  telegram: Send,
  mail: Mail,
  discord: MessageCircle,
  tiktok: Play,
  globe: Globe,
  drive: GoogleDriveIcon,
  link: Link,
  phone: Phone,
  shop: ShoppingBag,
  coffee: Coffee,
  music: Music,
};

export const detectIcon = (url: string): string => {
  const lowercaseUrl = url.toLowerCase();
  if (lowercaseUrl.includes('github.com')) return 'github';
  if (lowercaseUrl.includes('twitter.com') || lowercaseUrl.includes('x.com')) return 'twitter';
  if (lowercaseUrl.includes('instagram.com')) return 'instagram';
  if (lowercaseUrl.includes('linkedin.com')) return 'linkedin';
  if (lowercaseUrl.includes('youtube.com') || lowercaseUrl.includes('youtu.be')) return 'youtube';
  if (lowercaseUrl.includes('facebook.com') || lowercaseUrl.includes('fb.com')) return 'facebook';
  if (lowercaseUrl.includes('wa.me') || lowercaseUrl.includes('whatsapp.com')) return 'whatsapp';
  if (lowercaseUrl.includes('t.me') || lowercaseUrl.includes('telegram.org')) return 'telegram';
  if (lowercaseUrl.includes('discord.gg') || lowercaseUrl.includes('discord.com')) return 'discord';
  if (lowercaseUrl.includes('tiktok.com')) return 'tiktok';
  if (lowercaseUrl.includes('mailto:')) return 'mail';
  if (lowercaseUrl.includes('drive.google.com') || lowercaseUrl.includes('docs.google.com')) return 'drive';
  if (lowercaseUrl.includes('spotify.com') || lowercaseUrl.includes('soundcloud.com') || lowercaseUrl.includes('music.apple.com')) return 'music';
  if (lowercaseUrl.includes('tel:')) return 'phone';
  return 'globe';
};

export interface TemplatePreset {
  id: string;
  name: string;
  category: string;
  description: string;
  badge?: string;
  theme: {
    backgroundColor: string;
    textColor: string;
    buttonColor: string;
    buttonTextColor: string;
    buttonStyle: 'rounded' | 'pill' | 'sharp' | 'glass' | 'shadow';
    themeId: string;
  };
}

const TEMPLATE_CATEGORIES = [
  'All',
  'Featured',
  'Creator',
  'Fashion & Beauty',
  'Music & Audio',
  'Business & Tech',
  'Minimal & Luxe',
  'Bold & Pop',
  'Nature & Wellness'
];

const TEMPLATES: TemplatePreset[] = [
  {
    id: 'classic',
    name: 'LinkFlow Classic',
    category: 'Featured',
    badge: 'Default',
    description: 'Our signature dark slate with radiant avatar glow ring and sleek cards.',
    theme: {
      backgroundColor: '#0f172a',
      textColor: '#f8fafc',
      buttonColor: '#334155',
      buttonTextColor: '#f8fafc',
      buttonStyle: 'rounded',
      themeId: 'classic',
    }
  },
  {
    id: 'glassmorphism',
    name: 'Frosted Glass',
    category: 'Featured',
    badge: 'Modern',
    description: 'Translucent floating frosted glass cards with outer glow.',
    theme: {
      backgroundColor: '#111827',
      textColor: '#f9fafb',
      buttonColor: '#1f2937',
      buttonTextColor: '#ffffff',
      buttonStyle: 'glass',
      themeId: 'glassmorphism',
    }
  },
  {
    id: 'obsidian-pro',
    name: 'Obsidian Pro',
    category: 'Minimal & Luxe',
    badge: 'Modern',
    description: 'Ultra-sleek carbon black with crisp elevated zinc surfaces.',
    theme: {
      backgroundColor: '#09090b',
      textColor: '#fafafa',
      buttonColor: '#18181b',
      buttonTextColor: '#f4f4f5',
      buttonStyle: 'rounded',
      themeId: 'obsidian-pro',
    }
  },
  {
    id: 'linear-slate',
    name: 'Linear Slate',
    category: 'Business & Tech',
    badge: 'Popular',
    description: 'Precision midnight slate with translucent glassmorphic action cards.',
    theme: {
      backgroundColor: '#0b0f19',
      textColor: '#f1f5f9',
      buttonColor: '#1e293b',
      buttonTextColor: '#f8fafc',
      buttonStyle: 'glass',
      themeId: 'linear-slate',
    }
  },
  {
    id: 'artemis',
    name: 'Artemis Editorial',
    category: 'Creator',
    badge: 'Popular',
    description: 'Warm ivory paper with deep espresso contrast for writers and creators.',
    theme: {
      backgroundColor: '#faf8f5',
      textColor: '#1c1917',
      buttonColor: '#292524',
      buttonTextColor: '#fafaf9',
      buttonStyle: 'pill',
      themeId: 'artemis',
    }
  },
  {
    id: 'balcombe',
    name: 'Sage Botanical',
    category: 'Nature & Wellness',
    badge: 'Trending',
    description: 'Calm eucalyptus mist with deep forest green capsule buttons.',
    theme: {
      backgroundColor: '#f2f6f3',
      textColor: '#143322',
      buttonColor: '#1b4332',
      buttonTextColor: '#f0fdf4',
      buttonStyle: 'pill',
      themeId: 'balcombe',
    }
  },
  {
    id: 'boultont',
    name: 'Neo Amber',
    category: 'Bold & Pop',
    badge: 'Gen-Z',
    description: 'Warm buttercream canvas with crisp ink-black neo-brutalist cards.',
    theme: {
      backgroundColor: '#fef3c7',
      textColor: '#18181b',
      buttonColor: '#18181b',
      buttonTextColor: '#fef3c7',
      buttonStyle: 'shadow',
      themeId: 'boultont',
    }
  },
  {
    id: 'bourke',
    name: 'Studio White',
    category: 'Minimal & Luxe',
    badge: 'Clean',
    description: 'Apple-inspired pure gallery white with high-contrast monochrome pills.',
    theme: {
      backgroundColor: '#ffffff',
      textColor: '#09090b',
      buttonColor: '#18181b',
      buttonTextColor: '#ffffff',
      buttonStyle: 'pill',
      themeId: 'bourke',
    }
  },
  {
    id: 'warm-alabaster',
    name: 'Warm Alabaster',
    category: 'Minimal & Luxe',
    badge: 'New',
    description: 'Soft architectural stone surface with tactile pebble-grey pills.',
    theme: {
      backgroundColor: '#f5f5f4',
      textColor: '#1c1917',
      buttonColor: '#e7e5e4',
      buttonTextColor: '#1c1917',
      buttonStyle: 'pill',
      themeId: 'warm-alabaster',
    }
  },
  {
    id: 'constance',
    name: 'Rose Quartz',
    category: 'Fashion & Beauty',
    badge: 'Aesthetic',
    description: 'Delicate blush rose backdrop with refined berry-rose pill buttons.',
    theme: {
      backgroundColor: '#fff5f7',
      textColor: '#4c0519',
      buttonColor: '#be123c',
      buttonTextColor: '#fff1f2',
      buttonStyle: 'pill',
      themeId: 'constance',
    }
  },
  {
    id: 'velvet-rose',
    name: 'Velvet Rose',
    category: 'Fashion & Beauty',
    badge: 'New',
    description: 'Moody plum-noir backdrop with frosted rosewood glass cards.',
    theme: {
      backgroundColor: '#160b14',
      textColor: '#fdf2f8',
      buttonColor: '#3b162e',
      buttonTextColor: '#fce7f3',
      buttonStyle: 'glass',
      themeId: 'velvet-rose',
    }
  },
  {
    id: 'coromandel',
    name: 'Coastal Mist',
    category: 'Nature & Wellness',
    description: 'Breezy seafoam canvas with crisp deep-teal rounded cards.',
    theme: {
      backgroundColor: '#f0fdfa',
      textColor: '#134e4a',
      buttonColor: '#0f766e',
      buttonTextColor: '#f0fdfa',
      buttonStyle: 'rounded',
      themeId: 'coromandel',
    }
  },
  {
    id: 'crombie',
    name: 'Velvet Indigo',
    category: 'Music & Audio',
    badge: 'Trending',
    description: 'Deep stage violet with glowing frosted cards for artists & DJs.',
    theme: {
      backgroundColor: '#130b24',
      textColor: '#f3e8ff',
      buttonColor: '#2e1a47',
      buttonTextColor: '#faf5ff',
      buttonStyle: 'glass',
      themeId: 'crombie',
    }
  },
  {
    id: 'aurora-borealis',
    name: 'Aurora Glass',
    category: 'Music & Audio',
    badge: 'New',
    description: 'Deep arctic ocean teal with luminous frosted glass links.',
    theme: {
      backgroundColor: '#04151f',
      textColor: '#ccfbf1',
      buttonColor: '#0f2936',
      buttonTextColor: '#ecfeff',
      buttonStyle: 'glass',
      themeId: 'aurora-borealis',
    }
  },
  {
    id: 'sunset-aura',
    name: 'Sunset Clay',
    category: 'Creator',
    badge: 'Warm',
    description: 'Sun-baked terracotta & warm sand tones with smooth capsule buttons.',
    theme: {
      backgroundColor: '#fff7ed',
      textColor: '#431407',
      buttonColor: '#c2410c',
      buttonTextColor: '#fff7ed',
      buttonStyle: 'pill',
      themeId: 'sunset-aura',
    }
  },
  {
    id: 'cobalt-studio',
    name: 'Cobalt Studio',
    category: 'Creator',
    badge: 'New',
    description: 'Deep studio navy with vibrant electric cobalt rounded cards.',
    theme: {
      backgroundColor: '#091128',
      textColor: '#eff6ff',
      buttonColor: '#1d4ed8',
      buttonTextColor: '#ffffff',
      buttonStyle: 'rounded',
      themeId: 'cobalt-studio',
    }
  },
  {
    id: 'cyberpunk',
    name: 'Cyber Matrix',
    category: 'Business & Tech',
    badge: 'Gamer',
    description: 'Pitch obsidian with crisp emerald-neon accents and sharp edges.',
    theme: {
      backgroundColor: '#050807',
      textColor: '#d1fae5',
      buttonColor: '#065f46',
      buttonTextColor: '#ecfdf5',
      buttonStyle: 'sharp',
      themeId: 'cyberpunk',
    }
  },
  {
    id: 'neon-synth',
    name: 'Neon Synth',
    category: 'Music & Audio',
    description: 'Deep cosmic indigo with electric sky-cyan glass cards.',
    theme: {
      backgroundColor: '#09071a',
      textColor: '#e0f2fe',
      buttonColor: '#0284c7',
      buttonTextColor: '#f0f9ff',
      buttonStyle: 'glass',
      themeId: 'neon-synth',
    }
  },
  {
    id: 'executive-navy',
    name: 'Executive Navy',
    category: 'Business & Tech',
    badge: 'Pro',
    description: 'Refined deep navy with royal sapphire buttons for founders & devs.',
    theme: {
      backgroundColor: '#0a1628',
      textColor: '#f1f5f9',
      buttonColor: '#1e3a8a',
      buttonTextColor: '#f8fafc',
      buttonStyle: 'rounded',
      themeId: 'executive-navy',
    }
  },
  {
    id: 'nordic',
    name: 'Nordic Frost',
    category: 'Minimal & Luxe',
    description: 'Scandinavian Arctic slate with muted glacier-blue surfaces.',
    theme: {
      backgroundColor: '#1e2430',
      textColor: '#eceff4',
      buttonColor: '#3b475e',
      buttonTextColor: '#f8fafc',
      buttonStyle: 'rounded',
      themeId: 'nordic',
    }
  },
  {
    id: 'lavender-mist',
    name: 'Lavender Mist',
    category: 'Fashion & Beauty',
    description: 'Soft lilac cloud canvas with rich royal-plum pill buttons.',
    theme: {
      backgroundColor: '#faf5ff',
      textColor: '#3b0764',
      buttonColor: '#7e22ce',
      buttonTextColor: '#faf5ff',
      buttonStyle: 'pill',
      themeId: 'lavender-mist',
    }
  },
  {
    id: 'brutal-orange',
    name: 'Brutal Coral',
    category: 'Bold & Pop',
    description: 'Crisp peach canvas with punchy coral-red neo-brutalist shadows.',
    theme: {
      backgroundColor: '#ffedd5',
      textColor: '#18181b',
      buttonColor: '#ea580c',
      buttonTextColor: '#ffffff',
      buttonStyle: 'shadow',
      themeId: 'brutal-orange',
    }
  },
  {
    id: 'matcha',
    name: 'Matcha Zen',
    category: 'Nature & Wellness',
    description: 'Organic oat-milk backdrop with earthy olive-moss pill buttons.',
    theme: {
      backgroundColor: '#f3f1ea',
      textColor: '#283618',
      buttonColor: '#4a572c',
      buttonTextColor: '#fefae0',
      buttonStyle: 'pill',
      themeId: 'matcha',
    }
  },
  {
    id: 'midnight-gold',
    name: 'Midnight Gold',
    category: 'Creator',
    badge: 'Luxury',
    description: 'Matte onyx black with warm champagne-gold typography & cards.',
    theme: {
      backgroundColor: '#0c0c0e',
      textColor: '#fde68a',
      buttonColor: '#272216',
      buttonTextColor: '#fef3c7',
      buttonStyle: 'rounded',
      themeId: 'midnight-gold',
    }
  },
  {
    id: 'dracula',
    name: 'Dracula Dark',
    category: 'Business & Tech',
    description: 'Iconic developer palette with soft orchid-purple surfaces.',
    theme: {
      backgroundColor: '#1e1f29',
      textColor: '#f8f8f2',
      buttonColor: '#44475a',
      buttonTextColor: '#f8f8f2',
      buttonStyle: 'rounded',
      themeId: 'dracula',
    }
  },
  {
    id: 'emerald',
    name: 'Deep Emerald',
    category: 'Nature & Wellness',
    description: 'Rich botanical pine-forest backdrop with crisp jade cards.',
    theme: {
      backgroundColor: '#052e24',
      textColor: '#ecfdf5',
      buttonColor: '#047857',
      buttonTextColor: '#ffffff',
      buttonStyle: 'rounded',
      themeId: 'emerald',
    }
  }
];

const getButtonStyleClasses = (style?: string) => {
  switch (style) {
    case 'pill':
      return 'rounded-full border border-white/15 px-5 shadow-md';
    case 'sharp':
      return 'rounded-none border border-white/20 shadow-md';
    case 'glass':
      return 'rounded-2xl border border-white/30 backdrop-blur-md shadow-lg';
    case 'shadow':
      return 'rounded-xl border-2 border-black/80 shadow-[4px_4px_0px_rgba(0,0,0,0.9)] hover:shadow-[2px_2px_0px_rgba(0,0,0,0.9)] active:translate-x-1 active:translate-y-1';
    case 'rounded':
    default:
      return 'rounded-xl border border-white/10 shadow-md';
  }
};

const getSocialIconStyleClasses = (style?: string) => {
  switch (style) {
    case 'sharp':
      return 'rounded-none border border-white/20 shadow-md';
    case 'shadow':
      return 'rounded-xl border-2 border-black/80 shadow-[3px_3px_0px_rgba(0,0,0,0.9)] active:translate-x-0.5 active:translate-y-0.5';
    case 'glass':
      return 'rounded-full border border-white/30 backdrop-blur-md shadow-lg';
    case 'pill':
    case 'rounded':
    default:
      return 'rounded-full border border-white/10 shadow-md';
  }
};

const isTemplateActive = (tplTheme: any, currentTheme: any) => {
  if (!currentTheme) return false;
  if (currentTheme.themeId && tplTheme.themeId) {
    return currentTheme.themeId === tplTheme.themeId;
  }
  return (
    currentTheme.backgroundColor?.toLowerCase() === tplTheme.backgroundColor?.toLowerCase() &&
    currentTheme.buttonColor?.toLowerCase() === tplTheme.buttonColor?.toLowerCase()
  );
};

const preloadImage = (url?: string): Promise<void> => {
  if (!url || typeof url !== 'string' || !url.trim() || !url.startsWith('http')) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.src = url;
    if (img.complete) {
      resolve();
      return;
    }
    img.onload = () => resolve();
    img.onerror = () => resolve();
    setTimeout(resolve, 1000);
  });
};

const checkIsPublicPath = () => {
  if (typeof window === 'undefined') return false;
  const parts = window.location.pathname.split('/').filter(Boolean);
  return parts.length === 1 && !['api', 'admin', 'assets', 'static', 'edit', 'preview', 'index.html', 'privacy', 'terms'].includes(parts[0].toLowerCase());
};

export default function App() {
  const { isDark, toggleTheme } = useThemeMode();
  const isInitialPublic = checkIsPublicPath();
  const [view, setView] = useState<'preview' | 'edit' | 'public'>(isInitialPublic ? 'public' : 'edit');
  const [isPublicLoading, setIsPublicLoading] = useState(isInitialPublic);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [debouncedProfile, setDebouncedProfile] = useState<Profile>(DEFAULT_PROFILE);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedProfile(profile);
    }, 150);
    return () => clearTimeout(handler);
  }, [profile]);

  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedSnapshot, setLastSavedSnapshot] = useState<string>('');
  const draftRevisionRef = useRef(0);
  const skipNextRevisionRef = useRef(false);
  useEffect(() => {
    if (skipNextRevisionRef.current) {
      skipNextRevisionRef.current = false;
      return;
    }
    draftRevisionRef.current += 1;
  }, [profile]);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [editorTab, setEditorTab] = useState<'links' | 'profile' | 'appearance' | 'analytics' | 'settings'>('links');
  const [expandedLinkId, setExpandedLinkId] = useState<string | null>(null);
  const [isCopying, setIsCopying] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const hasUnsavedChanges = Boolean(
    user && !loading && !isFetching && lastSavedSnapshot && JSON.stringify(profile) !== lastSavedSnapshot
  );
  const [newUsername, setNewUsername] = useState('');
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [pinGateLink, setPinGateLink] = useState<Link | null>(null);
  const [showUpiModal, setShowUpiModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showPublicFlowCardModal, setShowPublicFlowCardModal] = useState(false);
  const [selectedTemplateCategory, setSelectedTemplateCategory] = useState('All');
  const [templateSearchQuery, setTemplateSearchQuery] = useState('');
  const [isSavedSuccessfully, setIsSavedSuccessfully] = useState(false);
  const [showSaveToast, setShowSaveToast] = useState(false);
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [isImageUploading, setIsImageUploading] = useState(false);
  const [activeIconPickerIdx, setActiveIconPickerIdx] = useState<number | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [showDeleteToast, setShowDeleteToast] = useState(false);
  const [claimedTakenAlert, setClaimedTakenAlert] = useState<string | null>(null);
  const [profileNotFound, setProfileNotFound] = useState(false);

  // Track unique session view & traffic source on public profile
  useEffect(() => {
    if (view !== 'public' || isPublicLoading || profileNotFound || !profile.username || profile.isActive === false) return;
    const key = `lf_viewed_${profile.username}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');

    const params = new URLSearchParams(window.location.search);
    const ua = navigator.userAgent || '';
    const ref = document.referrer || '';
    let source = 'direct';
    if (params.get('src') === 'qr' || params.get('source') === 'qr') {
      source = 'qr';
    } else if (/Instagram/i.test(ua) || ref.includes('instagram.com')) {
      source = 'instagram';
    } else if (ref) {
      source = 'other';
    }

    fetch(`/api/profiles/${encodeURIComponent(profile.username)}/view`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source }),
    }).catch(() => {});
  }, [view, isPublicLoading, profileNotFound, profile.username, profile.isActive]);

  // Update document title & SEO meta tags on public profile
  useEffect(() => {
    if (view !== 'public' || !profile.username) return;
    const seoTitle = profile.seo?.title?.trim() || `${profile.displayName || profile.username} | LinkFlow`;
    const seoDesc = profile.seo?.description?.trim() || profile.bio || `Check out ${profile.displayName || profile.username}'s links on LinkFlow.`;
    document.title = seoTitle;

    const setMeta = (selector: string, val: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', val);
    };
    setMeta('meta[name="description"]', seoDesc);
    setMeta('meta[property="og:title"]', seoTitle);
    setMeta('meta[property="og:description"]', seoDesc);
  }, [view, profile.username, profile.displayName, profile.bio, profile.seo?.title, profile.seo?.description]);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isRefreshingAnalytics, setIsRefreshingAnalytics] = useState(false);
  const [showResetConfirmModal, setShowResetConfirmModal] = useState(false);
  const [isLargeScreen, setIsLargeScreen] = useState(window.innerWidth >= 1024);
  const [showCropModal, setShowCropModal] = useState(false);
  const [rawCropImage, setRawCropImage] = useState<string | null>(null);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showBioModal, setShowBioModal] = useState(false);
  const backgroundFileInputRef = useRef<HTMLInputElement | null>(null);

  const handleBackgroundFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setRawCropImage(reader.result as string);
      setShowCropModal(true);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  useEffect(() => {
    const handleResize = () => {
      setIsLargeScreen(window.innerWidth >= 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleRefreshAnalytics = async () => {
    if (!user) return;
    setIsRefreshingAnalytics(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch(`/api/profiles/uid/${user.uid}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const fresh = await res.json();
        const clicksMap = new Map<string, number>();
        if (Array.isArray(fresh.links)) {
          for (const l of fresh.links) {
            if (l?.id) clicksMap.set(l.id, l.clicks || 0);
          }
        }
        setProfile((prev) => ({
          ...prev,
          views: fresh.views ?? prev.views,
          sourceStats: fresh.sourceStats ?? prev.sourceStats,
          links: prev.links.map((l) =>
            l.id && clicksMap.has(l.id) ? { ...l, clicks: clicksMap.get(l.id) } : l
          ),
        }));
      }
    } catch (err) {
      console.error("Failed to refresh analytics:", err);
    } finally {
      setIsRefreshingAnalytics(false);
    }
  };

  const [isResettingAnalytics, setIsResettingAnalytics] = useState(false);

  const handleResetAnalytics = async () => {
    if (!user) return;

    setIsResettingAnalytics(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch(`/api/profiles/uid/${user.uid}/analytics/reset`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
      });

      if (res.ok) {
        const zeroedLinks = profile.links.map((link) => ({ ...link, clicks: 0 }));
        const updatedProfile = {
          ...profile,
          views: 0,
          sourceStats: { direct: 0, instagram: 0, qr: 0, other: 0 },
          links: zeroedLinks,
        };
        setProfile(updatedProfile);
        setLastSavedSnapshot(JSON.stringify(updatedProfile));
        localStorage.setItem(`linkflow_profile_cache_uid_${user.uid}`, JSON.stringify(updatedProfile));
        localStorage.setItem(`linkflow_profile_cache_${profile.username}`, JSON.stringify(updatedProfile));
      } else {
        console.error('Failed to reset analytics');
        alert("Failed to reset analytics. Please try again.");
      }
    } catch (err) {
      console.error("Failed to reset analytics:", err);
      alert("Failed to reset analytics. Please try again.");
    } finally {
      setIsResettingAnalytics(false);
    }
  };

  // Responsive View Handler with History tracking for back gesture
  const handleSetView = (newView: 'preview' | 'edit') => {
    if (newView === 'preview') {
      window.history.pushState({ view: 'preview' }, '', '?view=preview');
      setView('preview');
    } else {
      window.history.pushState({ view: 'edit' }, '', window.location.pathname);
      setView('edit');
    }
  };

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (window.location.pathname !== '/') {
        return;
      }
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('view') === 'preview') {
        setView('preview');
      } else {
        setView('edit');
      }
    };
    window.addEventListener('popstate', handlePopState);
    handlePopState(new PopStateEvent('popstate'));
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Check for post-deletion redirect success toast trigger
  useEffect(() => {
    const isDeleted = sessionStorage.getItem('deleteSuccess');
    if (isDeleted === 'true') {
      sessionStorage.removeItem('deleteSuccess');
      setShowDeleteToast(true);
      const timer = setTimeout(() => setShowDeleteToast(false), 7000);
      return () => clearTimeout(timer);
    }
  }, [user]);

  // Check if claimed username was already taken, or if they logged into an existing account
  useEffect(() => {
    const takenName = sessionStorage.getItem('claimedUsernameTaken');
    const pendingClaim = sessionStorage.getItem('claimedUsername');

    if (takenName && profile.username && profile.username !== takenName) {
      sessionStorage.removeItem('claimedUsernameTaken');
      sessionStorage.removeItem('claimedUsername');
      setClaimedTakenAlert(`The handle @${takenName} was already registered by another creator, so we assigned a unique variation: @${profile.username}. You can customize it at any time below!`);
      const timer = setTimeout(() => setClaimedTakenAlert(null), 9000);
      return () => clearTimeout(timer);
    }

    if (pendingClaim && profile.username) {
      sessionStorage.removeItem('claimedUsername');
      if (profile.username !== pendingClaim) {
        setClaimedTakenAlert(`You logged in using an account already linked to the handle @${profile.username}. We have loaded your existing profile instead of @${pendingClaim}.`);
        const timer = setTimeout(() => setClaimedTakenAlert(null), 9000);
        return () => clearTimeout(timer);
      }
    }
  }, [profile.username]);

  // Helper for generating URL slugs
  const generateSlug = (name?: string | null) => {
    if (!name) return '';
    return name.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
  };

  const fetchProfile = async (id: string, isUid: boolean = false, autoSaveUserData?: any) => {
    setIsFetching(true);
    const fetchStartTime = Date.now();
    const cacheKey = `linkflow_profile_cache_${isUid ? 'uid_' : ''}${id}`;

    // Helper for public profile: Preloads visual assets & guarantees smooth minimum skeleton display
    const finishPublicLoading = async (profileData?: any) => {
      if (!isUid) {
        if (profileData) {
          const promises: Promise<void>[] = [];
          if (profileData.avatarUrl) {
            promises.push(preloadImage(profileData.avatarUrl));
          }
          if (profileData.theme?.backgroundImageUrl) {
            promises.push(preloadImage(profileData.theme.backgroundImageUrl));
          }
          await Promise.all(promises);
        }

        // Give the public skeleton shimmer a smooth, premium presentation time (minimum 750ms)
        const elapsed = Date.now() - fetchStartTime;
        const minLoadingDuration = 750;
        if (elapsed < minLoadingDuration) {
          await new Promise((resolve) => setTimeout(resolve, minLoadingDuration - elapsed));
        }
        setIsPublicLoading(false);
      }
    };

    // 1. Try loading instantly from localStorage cache (SWR Strategy)
    let cachedProfile: any = null;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.links) {
          parsed.links = parsed.links.map((l: any, i: number) => ({
            ...l,
            id: l.id || l._id || `link-${i}-${Math.random().toString(36).substring(2, 5)}`
          }));
        }
        cachedProfile = parsed;
        setProfile(parsed);
        if (isUid) {
          setLoading(false);
        }
        // NOTE: For public view (!isUid), we do NOT immediately set isPublicLoading(false)
        // to avoid a 0ms flicker and ensure the smooth shimmer plays while fetching freshest data and preloading assets.
      } catch (e) {
        console.error('Failed to parse cached profile', e);
      }
    }

    try {
      const endpoint = isUid ? `/api/profiles/uid/${id}` : `/api/profiles/${id}`;
      const fetchHeaders: Record<string, string> = {};
      if (isUid) {
        const tokenSource = autoSaveUserData || auth.currentUser;
        if (tokenSource?.getIdToken) {
          const token = await tokenSource.getIdToken();
          fetchHeaders['Authorization'] = `Bearer ${token}`;
        }
      }
      const res = await fetch(endpoint, { headers: fetchHeaders });
      if (res.ok) {
        const data = await res.json();
        if (data && data.links) {
          data.links = data.links.map((l: any, i: number) => ({
            ...l,
            id: l.id || l._id || `link-${i}-${Math.random().toString(36).substring(2, 5)}`
          }));
        }
        setProfile(data);
        setLastSavedSnapshot(JSON.stringify(data));
        setProfileNotFound(false);
        if (isUid) {
          setLoading(false);
        }
        // 2. Save fresh version to cache
        localStorage.setItem(cacheKey, JSON.stringify(data));

        // Preload avatar/background image and smoothly transition public skeleton
        await finishPublicLoading(data);
      } else if (res.status === 404) {
        // Clear stale local storage cache
        localStorage.removeItem(cacheKey);

        if (!isUid) {
          setProfileNotFound(true);
          await finishPublicLoading();
        } else if (autoSaveUserData) {
          // AUTOSAVE: The profile wasn't found in DB (new user or DB deleted), auto-create it now
          const claimedName = sessionStorage.getItem('claimedUsername');
          const suggestedName = claimedName || autoSaveUserData.uid;
          if (claimedName) {
            sessionStorage.removeItem('claimedUsername');
          }

          const newProfile = {
            ...DEFAULT_PROFILE,
            uid: autoSaveUserData.uid,
            username: suggestedName,
            email: autoSaveUserData.email || '',
            displayName: autoSaveUserData.displayName || '',
            avatarUrl: autoSaveUserData.photoURL || DEFAULT_PROFILE.avatarUrl,
          };

          const token = await autoSaveUserData.getIdToken();

          const createRes = await fetch(`/api/profiles/uid/${id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(newProfile),
          });

          if (createRes.status === 409) {
            const conflictUsername = suggestedName;
            const finalProfile = { ...newProfile, username: `${suggestedName}-${Math.random().toString(36).substring(2, 5)}` };
            const retryRes = await fetch(`/api/profiles/uid/${id}`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify(finalProfile),
            });
            if (retryRes.ok) {
              setProfile(finalProfile);
              sessionStorage.setItem('claimedUsernameTaken', conflictUsername);
            }
          } else if (createRes.ok) {
            setProfile(newProfile);
          }
        }
      } else {
        if (!isUid) {
          await finishPublicLoading(cachedProfile);
        }
      }
    } catch (err) {
      console.error('Fetch profile failed:', err);
      if (!isUid) {
        await finishPublicLoading(cachedProfile);
      }
    } finally {
      setIsFetching(false);
      if (isUid) {
        setLoading(false);
      }
    }
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/${profile.username}`;
    navigator.clipboard.writeText(url);
    setIsCopying(true);
    setTimeout(() => setIsCopying(false), 2000);
  };



  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      setSaveError("Cloudinary configuration missing in environment variables.");
      setShowErrorToast(true);
      setTimeout(() => setShowErrorToast(false), 5000);
      return;
    }

    // Purana avatar URL save kar lo (delete ke liye)
    const oldAvatarUrl = profile.avatarUrl;

    setIsImageUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);

    try {
      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: "POST",
        body: formData
      });

      const data = await response.json();
      if (data.secure_url) {
        setProfile(prev => ({ ...prev, avatarUrl: data.secure_url }));
      } else {
        throw new Error(data.error?.message || "Upload failed");
      }
    } catch (error: any) {
      console.error("Cloudinary upload error:", error);
      setSaveError(error.message || "Failed to upload image");
      setShowErrorToast(true);
      setTimeout(() => setShowErrorToast(false), 5000);
    } finally {
      setIsImageUploading(false);
    }
  };


  const handleGenerateAITheme = () => {
    const hue = Math.floor(Math.random() * 360);
    const hslToHex = (h: number, s: number, l: number): string => {
      l /= 100;
      const a = (s * Math.min(l, 1 - l)) / 100;
      const f = (n: number) => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color).toString(16).padStart(2, '0');
      };
      return `#${f(0)}${f(8)}${f(4)}`;
    };

    const isDark = Math.random() < 0.8;
    let bgColor, textColor, btnColor, btnTextColor;

    if (isDark) {
      bgColor = hslToHex(hue, 35, 8);
      textColor = '#f8fafc';
      const btnHue = (hue + 120 + Math.floor(Math.random() * 120)) % 360;
      btnColor = hslToHex(btnHue, 60, 45);
      btnTextColor = '#ffffff';
    } else {
      bgColor = hslToHex(hue, 25, 95);
      textColor = hslToHex(hue, 60, 20);
      btnColor = hslToHex((hue + 180) % 360, 50, 45);
      btnTextColor = '#ffffff';
    }

    setProfile(prev => ({
      ...prev,
      theme: {
        backgroundColor: bgColor,
        textColor: textColor,
        buttonColor: btnColor,
        buttonTextColor: btnTextColor
      }
    }));
  };

  const handleMoveLink = (index: number, direction: 'up' | 'down') => {
    const newLinks = [...profile.links];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newLinks.length) return;

    const temp = newLinks[index];
    newLinks[index] = newLinks[targetIndex];
    newLinks[targetIndex] = temp;

    setProfile(prev => ({ ...prev, links: newLinks }));
  };

  const handleLinkClick = async (clickedLink: any) => {
    if (!clickedLink) return;

    // Dynamically find index using stable identity (id, _id, or url)
    const linkIndex = profile.links.findIndex(l =>
      (l.id && l.id === clickedLink.id) ||
      (l._id && l._id === clickedLink._id) ||
      l.url === clickedLink.url
    );

    if (linkIndex === -1) return;

    // Instantly update UI for perfect instantaneous feel
    const newLinks = [...profile.links];
    newLinks[linkIndex].clicks = (newLinks[linkIndex].clicks || 0) + 1;
    setProfile(prev => ({ ...prev, links: newLinks }));

    if (profile.username) {
      try {
        await fetch(`/api/profiles/${profile.username}/links/click`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: clickedLink.url, linkId: clickedLink.id || clickedLink._id })
        });
      } catch (e) {
        console.warn("Silent analytics save failed:", e);
      }
    }
  };

  const getAnimationProps = (animation?: string, btnColor?: string) => {
    if (animation === 'pulse') {
      return {
        animate: { scale: [1, 1.03, 1] },
        transition: { repeat: Infinity, duration: 1.8, ease: "easeInOut" }
      };
    }
    if (animation === 'wobble') {
      return {
        animate: { rotate: [0, -1.5, 1.5, -1.5, 1.5, 0] },
        transition: { repeat: Infinity, duration: 2, ease: "easeInOut" }
      };
    }
    if (animation === 'glow' && btnColor) {
      return {
        animate: {
          boxShadow: [
            `0 0 0px ${btnColor}00`,
            `0 0 15px ${btnColor}80`,
            `0 0 0px ${btnColor}00`
          ]
        },
        transition: { repeat: Infinity, duration: 2.2, ease: "easeInOut" }
      };
    }
    return {};
  };

  // Avatar generation removed - user manages avatar manually



  useEffect(() => {
    // Check for redirect sign-in results and capture errors
    getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          console.log("Successfully logged in via redirect:", result.user);
        }
      })
      .catch((err: any) => {
        console.error("Firebase redirect login error:", err);
        let msg = "Google Sign-In failed.";
        if (err?.code === 'auth/web-storage-unsupported' || err?.message?.includes('storage') || err?.message?.includes('cookie')) {
          msg = "Sign-in blocked by adblocker or browser settings. Please disable adblocker/Brave Shields and try again.";
        } else if (err?.code === 'auth/unauthorized-domain') {
          msg = "This domain is not authorized in the Firebase Console. Please add it to your Firebase Authorized Domains list.";
        } else if (err?.message) {
          msg = `Sign-in failed: ${err.message}`;
        }
        setLoginError(msg);
      });

    // Handle public profile routing
    const path = window.location.pathname;
    const parts = path.split('/').filter(Boolean);
    const isPublicProfile = parts.length === 1 && !['api', 'admin', 'assets', 'static', 'edit', 'preview', 'index.html'].includes(parts[0]);

    if (isPublicProfile) {
      const username = parts[0];
      setView('public');
      fetchProfile(username);
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      if (currentUser) {
        sessionStorage.removeItem('auth_in_progress');
        if (!isPublicProfile) {
          fetchProfile(currentUser.uid, true, currentUser);
        } else {
          setIsFetching(false);
        }
        // Immediately ensure UID is in state for new users
        setProfile(prev => ({ ...prev, uid: currentUser.uid }));
      } else {
        setIsFetching(false);
        if (sessionStorage.getItem('auth_in_progress') === 'true') {
          sessionStorage.removeItem('auth_in_progress');
          setLoginError("Sign-in blocked by adblocker or browser settings. Please disable adblocker/Brave Shields and try again.");
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Real-time Live Sync Polling for Public Profiles (visibility-aware & rate-limit safe)
  useEffect(() => {
    if (view !== 'public' || !profile.username) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;
    let nextDelay = 15000;

    const scheduleNext = (delay: number) => {
      if (cancelled) return;
      timer = setTimeout(pollOnce, delay);
    };

    const pollOnce = async () => {
      if (cancelled) return;
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
        scheduleNext(15000);
        return;
      }
      try {
        const endpoint = `/api/profiles/${profile.username}?poll=true`;
        const res = await fetch(endpoint);
        if (res.status === 429) {
          nextDelay = Math.min(nextDelay * 2, 120000);
          scheduleNext(nextDelay);
          return;
        }
        nextDelay = 15000;
        if (res.ok) {
          const freshData = await res.json();
          // Check if anything has actually changed to avoid unnecessary state triggers
          if (JSON.stringify(freshData.links) !== JSON.stringify(profile.links) ||
            freshData.bio !== profile.bio ||
            freshData.displayName !== profile.displayName ||
            freshData.avatarUrl !== profile.avatarUrl ||
            freshData.isActive !== profile.isActive ||
            freshData.hideBranding !== profile.hideBranding ||
            freshData.showFlowCardOnPublic !== profile.showFlowCardOnPublic ||
            freshData.contactFormEnabled !== profile.contactFormEnabled ||
            freshData.emailCaptureEnabled !== profile.emailCaptureEnabled ||
            JSON.stringify(freshData.theme) !== JSON.stringify(profile.theme) ||
            JSON.stringify(freshData.flowCard) !== JSON.stringify(profile.flowCard) ||
            JSON.stringify(freshData.upiTip) !== JSON.stringify(profile.upiTip) ||
            JSON.stringify(freshData.vcard) !== JSON.stringify(profile.vcard) ||
            JSON.stringify(freshData.seo) !== JSON.stringify(profile.seo)) {

            // Assign stable ids to fetched links
            if (freshData.links) {
              freshData.links = freshData.links.map((l: any, i: number) => ({
                ...l,
                id: l.id || l._id || `link-${i}-${Math.random().toString(36).substring(2, 5)}`
              }));
            }
            setProfile(freshData);
          }
        }
      } catch (err) {
        console.warn('Real-time sync polling failed:', err);
      }
      scheduleNext(nextDelay);
    };

    scheduleNext(nextDelay);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [view, profile]);


  // Auto-populate profile with Google data if empty
  useEffect(() => {
    if (user && (!profile.uid || !profile.displayName)) {
      setProfile(prev => {
        return {
          ...prev,
          uid: user.uid,
          username: prev.username,
          email: prev.email || user.email || '',
          displayName: prev.displayName || user.displayName || '',
          avatarUrl: (prev.avatarUrl === DEFAULT_PROFILE.avatarUrl || !prev.avatarUrl)
            ? user.photoURL || prev.avatarUrl
            : prev.avatarUrl,
          bio: prev.bio || ''
        };
      });
    }
  }, [user, profile.displayName]);

  const handleLogin = async () => {
    setLoginError(null);
    sessionStorage.setItem('auth_in_progress', 'true');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        sessionStorage.removeItem('auth_in_progress');
        setProfile(prev => {
          return {
            ...prev,
            uid: result.user.uid,
            username: prev.username,
            email: result.user.email || '',
            displayName: result.user.displayName || '',
            avatarUrl: result.user.photoURL || prev.avatarUrl,
            bio: '' // Ensure bio is empty as requested
          };
        });
      }
    } catch (err: any) {
      console.warn('Popup login failed, attempting redirect login:', err);

      const errCode = err?.code || '';
      const errMsg = err?.message || '';
      const isCancellation = errCode === 'auth/popup-closed-by-user' ||
        errCode === 'auth/cancelled-popup-request' ||
        errCode === 'auth/request-cancelled' ||
        errMsg.includes('popup-closed-by-user') ||
        errMsg.includes('cancelled-popup-request') ||
        errMsg.includes('popup closed by user');

      if (isCancellation) {
        sessionStorage.removeItem('auth_in_progress');
        return;
      }

      const isStorageUnsupported = err?.code === 'auth/web-storage-unsupported' ||
        err?.message?.includes('storage') ||
        err?.message?.includes('cookie');

      if (isStorageUnsupported) {
        sessionStorage.removeItem('auth_in_progress');
        setLoginError("Sign-in blocked by adblocker or browser settings. Please disable adblocker/Brave Shields and try again.");
        return;
      }

      if (err?.code === 'auth/unauthorized-domain') {
        sessionStorage.removeItem('auth_in_progress');
        setLoginError("This domain is not authorized in the Firebase Console. Please add it to your Firebase Authorized Domains list.");
        return;
      }

      try {
        await signInWithRedirect(auth, googleProvider);
      } catch (redirErr: any) {
        console.error('Redirect login failed as well:', redirErr);
        sessionStorage.removeItem('auth_in_progress');
        let msg = "Google Sign-In failed.";
        if (redirErr?.code === 'auth/web-storage-unsupported' || redirErr?.message?.includes('storage') || redirErr?.message?.includes('cookie')) {
          msg = "Sign-in blocked by adblocker or browser settings. Please disable adblocker/Brave Shields and try again.";
        } else if (redirErr?.code === 'auth/unauthorized-domain') {
          msg = "This domain is not authorized in the Firebase Console. Please add it to your Firebase Authorized Domains list.";
        } else if (redirErr?.message) {
          msg = `Sign-in failed: ${redirErr.message}`;
        }
        setLoginError(msg);
      }
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      // 1. Smooth delay for centered spinner display
      await new Promise(resolve => setTimeout(resolve, 800));
      // 2. Perform Firebase sign out
      await signOut(auth);
      // 3. Reset profile state
      setProfile(DEFAULT_PROFILE);
      setView('edit');
      // 4. Brief buffer for smooth exit to landing page
      await new Promise(resolve => setTimeout(resolve, 350));
    } catch (err) {
      console.error('Logout failed:', err);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const checkUsernameAvailability = async (val: string) => {
    if (!val) {
      setUsernameStatus('idle');
      return;
    }
    const clean = val.toLowerCase().trim().replace(/[^\w-]/g, '');
    if (
      clean !== val ||
      val.length < 3 ||
      ['api', 'admin', 'assets', 'static', 'edit', 'preview', 'index.html', 'privacy', 'terms'].includes(clean)
    ) {
      setUsernameStatus('invalid');
      return;
    }
    // If checking their own current username, immediately allow it as available
    if (val.toLowerCase().trim() === (profile.username || '').toLowerCase().trim()) {
      setUsernameStatus('available');
      return;
    }
    setUsernameStatus('checking');
    try {
      const res = await fetch(`/api/profiles/${val}`);
      if (res.status === 404) {
        setUsernameStatus('available');
      } else {
        setUsernameStatus('taken');
      }
    } catch {
      setUsernameStatus('taken');
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (newUsername) {
        checkUsernameAvailability(newUsername);
      } else {
        setUsernameStatus('idle');
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [newUsername]);

  const handleSaveUsername = async () => {
    if (usernameStatus !== 'available' || !user) return;
    setIsSaving(true);
    try {
      const token = await user.getIdToken();

      // Clear old username cache entry to prevent stale storage pollution
      const oldUsername = profile.username;
      if (oldUsername) {
        localStorage.removeItem(`linkflow_profile_cache_${oldUsername}`);
      }

      const updatedProfile = { ...profile, username: newUsername };
      const res = await fetch(`/api/profiles/uid/${user.uid}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updatedProfile),
      });
      if (res.ok) {
        setProfile(updatedProfile);
      } else {
        console.error('Failed to save username');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = () => {
    setDeleteConfirmText('');
    setShowDeleteModal(true);
  };

  const executeDeleteAccount = async () => {
    if (!user || deleteConfirmText.trim().toUpperCase() !== 'DELETE') return;

    setIsSaving(true);
    setShowDeleteModal(false);
    try {
      const token = await user.getIdToken();
      // 1. Wipe profile data from MongoDB with authorization token
      const res = await fetch(`/api/profiles/uid/${user.uid}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.ok) {
        // Clear local storage cache
        const uidCacheKey = `linkflow_profile_cache_uid_${user.uid}`;
        const usernameCacheKey = `linkflow_profile_cache_${profile.username}`;
        localStorage.removeItem(uidCacheKey);
        localStorage.removeItem(usernameCacheKey);

        // 2. Clear local session & set deletion success indicator
        sessionStorage.clear();
        sessionStorage.setItem('deleteSuccess', 'true');

        // 3. Try to delete the Firebase Auth user account
        try {
          const currentUser = auth.currentUser;
          if (currentUser) {
            await currentUser.delete();
          }
        } catch (fbErr: any) {
          console.warn("Firebase user deletion requires recent login, logging out instead:", fbErr);
        }

        // 4. Force Sign Out
        await signOut(auth);

        // 5. Reset App States
        setProfile(DEFAULT_PROFILE);
        setView('edit');
      } else {
        alert("Failed to delete your database profile. Please try again later.");
      }
    } catch (err) {
      console.error("Delete account failed:", err);
      alert("An unexpected error occurred during account deletion.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSave = async () => {
    const submittedRevision = draftRevisionRef.current;
    setIsSaving(true);
    setSaveError(null);
    setIsSavedSuccessfully(false);
    try {
      // Ensure we have a UID from state or active user
      const targetUid = profile.uid || user?.uid;

      if (!targetUid) {
        setSaveError("User session not found. Please log in again.");
        return;
      }

      // Automatically generate a username if it's currently a UID or empty
      let currentUsername = profile.username;
      const isUid = currentUsername && /^[A-Za-z0-9]{20,}$/.test(currentUsername); // Simple heuristic for Firebase UID

      if (!currentUsername || isUid) {
        const slug = profile.displayName
          .toLowerCase()
          .trim()
          .replace(/[^\w\s-]/g, '')
          .replace(/[\s_-]+/g, '-')
          .replace(/^-+|-+$/g, '');

        if (slug) {
          currentUsername = slug;
        }
      }

      // Sanitize profile: Remove MongoDB internal fields and format link URLs securely before sending
      const { _id, __v, ...pureProfileData } = profile as any;

      const sanitizedLinks = (pureProfileData.links || []).map((link: any) => {
        const trimmedUrl = link.url ? link.url.trim() : '';
        if (trimmedUrl && !/^(https?:\/\/|mailto:|tel:)/.test(trimmedUrl) && !trimmedUrl.startsWith('/')) {
          return { ...link, url: `https://${trimmedUrl}` };
        }
        return { ...link, url: trimmedUrl };
      });

      const updatedProfile = {
        ...pureProfileData,
        uid: targetUid,
        username: currentUsername,
        links: sanitizedLinks
      };

      const token = await user?.getIdToken();

      // Use the final UID for the request
      const res = await fetch(`/api/profiles/uid/${targetUid}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updatedProfile),
      });

      let saveSuccess = false;

      if (res.status === 409) {
        // Handle case where generated username is taken
        const uniqueUsername = `${currentUsername}-${Math.random().toString(36).substring(2, 5)}`;
        const finalProfile = { ...updatedProfile, username: uniqueUsername };

        const retryRes = await fetch(`/api/profiles/uid/${targetUid}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(finalProfile),
        });

        if (retryRes.ok) {
          if (draftRevisionRef.current === submittedRevision) {
            skipNextRevisionRef.current = true;
            setProfile(finalProfile);
          }
          saveSuccess = true;
        } else {
          setSaveError("An error occurred while creating your unique link.");
          setShowErrorToast(true);
          setTimeout(() => setShowErrorToast(false), 5000);
          setIsSaving(false);
          return;
        }
      } else if (res.ok) {
        if (draftRevisionRef.current === submittedRevision) {
          skipNextRevisionRef.current = true;
          setProfile(updatedProfile);
        }
        saveSuccess = true;
      }

      if (saveSuccess) {
        setIsSavedSuccessfully(true);
        setShowSaveToast(true);
        const freshProfile = res.ok ? updatedProfile : { ...updatedProfile, username: profile.username };
        if (draftRevisionRef.current === submittedRevision) {
          setLastSavedSnapshot(JSON.stringify(freshProfile));
          fetchProfile(targetUid, true);
        }
        localStorage.setItem(`linkflow_profile_cache_uid_${targetUid}`, JSON.stringify(freshProfile));
        localStorage.setItem(`linkflow_profile_cache_${freshProfile.username}`, JSON.stringify(freshProfile));
        // Clear success state after 3 seconds
        setTimeout(() => {
          setIsSavedSuccessfully(false);
          setShowSaveToast(false);
        }, 3000);
      } else if (res.status !== 409) {
        // Only show generic error if it wasn't a handled 409 conflict
        const errorData = await res.json().catch(() => ({}));
        const msg = errorData.reason
          ? `${errorData.error} - ${errorData.reason}`
          : (errorData.error || errorData.details || "Failed to save profile. Please try again.");
        setSaveError(msg);
        setShowErrorToast(true);
        setTimeout(() => setShowErrorToast(false), 5000);
      }
    } catch (err: any) {
      console.error('Save failed:', err);
      const msg = err.message || "Failed to save profile. Please check your connection.";
      setSaveError(msg);
      setShowErrorToast(true);
      setTimeout(() => setShowErrorToast(false), 5000);
    } finally {
      setIsSaving(false);
    }
  };



  const cleanPath = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '').toLowerCase() : '';
  if (cleanPath === '/privacy') {
    return <LegalPage type="privacy" />;
  }
  if (cleanPath === '/terms') {
    return <LegalPage type="terms" />;
  }

  if (view === 'public') {
    return (
      <AnimatePresence>
        {isPublicLoading ? (
          <PublicProfileSkeleton key="public-skeleton" />
        ) : profileNotFound ? (
          <motion.div
            key="public-404"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35 }}
            className="min-h-screen w-full overflow-hidden flex items-center justify-center p-6 bg-[#090d16]"
          >
            {/* Radial Mesh Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-red-900/10 blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-slate-900/10 blur-[120px]" />

            <div className="w-full max-w-md text-center p-8 bg-slate-900/30 border border-white/5 rounded-3xl backdrop-blur-xl shadow-2xl relative z-10">
              <div className="w-16 h-16 mx-auto mb-6 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 shadow-md">
                <EyeOff size={28} />
              </div>

              <h2 className="text-2xl font-extrabold text-white mb-2 tracking-tight">404 - Profile Not Found</h2>
              <p className="text-sm text-slate-400 leading-relaxed mb-6">
                This link is not active or has been deleted. Make sure you typed the correct address.
              </p>

              <div className="h-[1px] bg-white/5 w-full mb-6" />

              <a
                href="/"
                className="inline-flex items-center gap-2 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors uppercase tracking-widest"
              >
                Create Your Own LinkFlow Page →
              </a>
            </div>
          </motion.div>
        ) : profile.isActive === false ? (
          <motion.div
            key="public-offline"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35 }}
            className="min-h-screen w-full overflow-hidden flex items-center justify-center p-6 bg-[#090d16]"
          >
            {/* Radial Mesh Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-slate-900/40 blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-slate-900/40 blur-[120px]" />

            <div className="w-full max-w-md text-center p-8 bg-slate-900/30 border border-white/5 rounded-3xl backdrop-blur-xl shadow-2xl relative z-10">
              <div className="w-16 h-16 mx-auto mb-6 bg-slate-800/80 rounded-2xl flex items-center justify-center text-slate-500 shadow-md">
                <EyeOff size={28} />
              </div>

              <h2 className="text-2xl font-extrabold text-white mb-2 tracking-tight">Profile Currently Offline</h2>
              <p className="text-sm text-slate-400 leading-relaxed mb-6">
                The owner of this link has temporarily disabled public access to their page. Please check back later.
              </p>

              <div className="h-[1px] bg-white/5 w-full mb-6" />

              <a
                href="/"
                className="inline-flex items-center gap-2 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors uppercase tracking-widest"
              >
                Create Your Own LinkFlow Page →
              </a>
            </div>
          </motion.div>
        ) : (
          <div
            key={profile.username || 'public-profile'}
            className="min-h-screen w-full px-3 sm:px-4 py-8 sm:py-16 flex flex-col items-center justify-start relative overflow-x-clip"
            style={{
              background: profile.theme.backgroundGradient || profile.theme.backgroundColor,
              backgroundColor: profile.theme.backgroundColor,
              color: profile.theme.textColor,
              fontFamily: getProfileFontFamily(profile.theme.fontFamily),
            }}
          >
            {/* Background Image Layer if present */}
            {profile.theme.backgroundImageUrl && (
              <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none transform-gpu will-change-transform">
                <div
                  className="absolute inset-0 bg-cover bg-center transform-gpu"
                  style={{
                    backgroundImage: `url(${profile.theme.backgroundImageUrl})`,
                    filter: profile.theme.backgroundBlur ? `blur(${profile.theme.backgroundBlur}px)` : 'none',
                    transform: profile.theme.backgroundBlur ? 'scale(1.08)' : 'none',
                  }}
                />
                {/* Dimmer overlay for text contrast */}
                <div
                  className="absolute inset-0 transition-opacity duration-300"
                  style={{
                    backgroundColor: '#000000',
                    opacity: typeof profile.theme.backgroundOverlay === 'number' ? profile.theme.backgroundOverlay : 0.35,
                  }}
                />
              </div>
            )}
            <div className="w-full max-w-md text-center relative z-10">
              <div className="relative w-24 h-24 mx-auto mb-4">
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 rounded-full animate-spin-slow opacity-30 blur-md"></div>
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 rounded-full animate-spin-slow"></div>
                <motion.img
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.5 }}
                  src={profile.avatarUrl}
                  alt="Avatar"
                  className="absolute inset-[3px] w-[calc(100%-6px)] h-[calc(100%-6px)] rounded-full object-cover shadow-2xl"
                  style={{ border: `3px solid ${profile.theme.backgroundColor}` }}
                  referrerPolicy="no-referrer"
                />
              </div>
              <motion.h1
                initial={{ y: 15, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className="text-xl font-extrabold mb-1 tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-gradient"
              >
                {profile.displayName}
              </motion.h1>
              <motion.p
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.25, duration: 0.4 }}
                className="text-xs opacity-60 mb-4 font-semibold tracking-wide"
              >
                @{profile.username}
              </motion.p>
              <motion.p
                initial={{ y: 15, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.4 }}
                className="text-sm opacity-80 mb-6 max-w-xs mx-auto leading-relaxed whitespace-pre-wrap"
              >
                {profile.bio || "No bio yet."}
              </motion.p>
              {/* Creator Interactive Action Pills (UPI Tip, Contact, Save Contact, Flow Card) */}
              {((profile.upiTip?.enabled && profile.upiTip?.upiId) || profile.contactFormEnabled || profile.vcard?.enabled || profile.showFlowCardOnPublic) && (
                <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
                  {profile.upiTip?.enabled && profile.upiTip?.upiId && (
                    <button
                      type="button"
                      onClick={() => setShowUpiModal(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-current/20 bg-current/10 hover:bg-current/15 transition-all active:scale-95"
                    >
                      <Coffee size={13} aria-hidden="true" />
                      <span>{profile.upiTip.label || 'Buy me a chai'}</span>
                    </button>
                  )}
                  {profile.contactFormEnabled && (
                    <button
                      type="button"
                      onClick={() => setShowContactModal(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-current/20 bg-current/10 hover:bg-current/15 transition-all active:scale-95"
                    >
                      <MessageSquare size={13} aria-hidden="true" />
                      <span>Message</span>
                    </button>
                  )}
                  {profile.vcard?.enabled && (
                    <button
                      type="button"
                      onClick={() => downloadVCard(profile)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-current/20 bg-current/10 hover:bg-current/15 transition-all active:scale-95"
                    >
                      <UserPlus size={13} aria-hidden="true" />
                      <span>Save Contact</span>
                    </button>
                  )}
                  {profile.showFlowCardOnPublic && (
                    <button
                      type="button"
                      onClick={() => setShowPublicFlowCardModal(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-current/20 bg-current/10 hover:bg-current/15 transition-all active:scale-95"
                    >
                      <CreditCard size={13} aria-hidden="true" />
                      <span>Flow Card</span>
                    </button>
                  )}
                </div>
              )}

              {/* Optimized Link Layout */}
              <div className="space-y-6">
                {/* Social Icons Row */}
                {profile.links.filter(l => isLinkCurrentlyVisible(l) && l.type !== 'header' && !l.embed && (l.display === 'icon' || (l.display !== 'card' && profile.socialLinksStyle === 'grid' && l.icon !== 'globe'))).length > 0 && (
                  <div className="flex flex-wrap justify-center gap-3 mb-6">
                    {profile.links
                      .filter(l => isLinkCurrentlyVisible(l) && l.type !== 'header' && !l.embed && (l.display === 'icon' || (l.display !== 'card' && profile.socialLinksStyle === 'grid' && l.icon !== 'globe')))
                      .map((link, idx) => {
                        const Icon = ICON_MAP[link.icon] || Globe;
                        const animProps = getAnimationProps(link.animation, profile.theme.buttonColor);
                        return (
                          <motion.a
                            key={idx}
                            whileHover={{ scale: 1.15, y: -3, boxShadow: "0 10px 15px -3px rgba(99, 102, 241, 0.3)" }}
                            whileTap={{ scale: 0.9 }}
                            {...animProps}
                            href={link.url}
                            onClick={() => handleLinkClick(link)}
                            target={/^(mailto:|tel:)/.test(link.url) ? '_self' : '_blank'}
                            rel="noopener noreferrer"
                            className={`w-10 h-10 flex items-center justify-center transition-all relative group overflow-hidden ${getSocialIconStyleClasses(profile.theme.buttonStyle)}`}
                            style={{ backgroundColor: profile.theme.buttonColor, color: profile.theme.buttonTextColor }}
                            title={link.title}
                          >
                            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            {link.thumbnailUrl ? (
                              <img src={link.thumbnailUrl} alt={link.title} className="w-5 h-5 rounded-full object-cover relative z-10" />
                            ) : (
                              <Icon size={18} className="relative z-10" />
                            )}
                          </motion.a>
                        );
                      })}
                  </div>
                )}

                {/* Primary Links & Bar Socials */}
                <div className="space-y-4">
                  {profile.links
                    .filter(l => isLinkCurrentlyVisible(l) && (l.type === 'header' || l.embed || l.display === 'card' || (l.display !== 'icon' && (profile.socialLinksStyle === 'list' || l.icon === 'globe'))))
                    .map((link, idx) => {
                      if (link.type === 'header') {
                        return (
                          <div key={link.id || idx} className="flex items-center gap-3 pt-3 pb-1">
                            <span className="h-px flex-1 bg-current opacity-15" />
                            <span className="text-[11px] font-bold uppercase tracking-widest opacity-75">
                              {link.title}
                            </span>
                            <span className="h-px flex-1 bg-current opacity-15" />
                          </div>
                        );
                      }
                      const Icon = ICON_MAP[link.icon] || Globe;
                      const animProps = getAnimationProps(link.animation, profile.theme.buttonColor);

                      // If interactive player is enabled, show ONLY the player without the card and icon
                      if (link.embed && isEmbeddableUrl(link.url)) {
                        return (
                          <div key={link.id || idx} className="w-full my-1">
                            <MediaEmbed url={link.url} title={link.title} autoplay={link.autoplay} embedType={link.embedType} />
                          </div>
                        );
                      }

                      return (
                        <motion.a
                          key={idx}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          whileHover={{
                            scale: 1.03,
                            y: -3,
                            boxShadow: "0 15px 30px -5px rgba(99, 102, 241, 0.25), 0 10px 15px -6px rgba(99, 102, 241, 0.25)",
                            borderColor: "rgba(99, 102, 241, 0.4)"
                          }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ delay: 0.15 + Math.min(idx * 0.035, 0.28), duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                          {...animProps}
                          href={link.isLocked || link.lockPin ? '#' : link.url}
                          onClick={(e) => {
                            if (link.isLocked || link.lockPin) {
                              e.preventDefault();
                              setPinGateLink(link);
                              return;
                            }
                            handleLinkClick(link);
                          }}
                          target={link.isLocked || link.lockPin || /^(mailto:|tel:)/.test(link.url) ? '_self' : '_blank'}
                          rel="noopener noreferrer"
                          className={`block w-full px-3.5 py-4 transition-transform duration-200 flex items-center justify-between group overflow-hidden relative transform-gpu ${getButtonStyleClasses(profile.theme.buttonStyle)}`}
                          style={{ backgroundColor: profile.theme.buttonColor, color: profile.theme.buttonTextColor }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                          <div className="flex items-center gap-3 relative z-10 w-full min-w-0">
                            {link.thumbnailUrl ? (
                              <img src={link.thumbnailUrl} alt={link.title} className="w-7 h-7 rounded-lg object-cover shadow-sm shrink-0" />
                            ) : (
                              <Icon size={18} className="drop-shadow-sm shrink-0" />
                            )}
                            <div className="text-left min-w-0 flex-1">
                              <div className="flex items-center gap-2 min-w-0">
                                <p className="font-bold text-sm tracking-tight drop-shadow-sm leading-tight truncate">{link.title}</p>
                                {link.badge && link.badge !== 'none' && (
                                  <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider bg-current/15 shrink-0">
                                    {link.badge}
                                  </span>
                                )}
                              </div>
                              {link.description && (
                                <p className="text-[11.5px] opacity-80 mt-1 whitespace-pre-wrap leading-tight text-left break-words">{link.description}</p>
                              )}
                            </div>
                            {link.isLocked || link.lockPin ? (
                              <Lock size={14} className="opacity-65 group-hover:opacity-100 transition-opacity relative z-10 shrink-0 ml-auto" aria-hidden="true" />
                            ) : (
                              <ExternalLink size={14} className="opacity-40 group-hover:opacity-100 transition-opacity relative z-10 shrink-0 ml-auto" aria-hidden="true" />
                            )}
                          </div>
                        </motion.a>
                      );
                    })}
                </div>

                {/* Email Capture Widget in Public Profile */}
                {profile.emailCaptureEnabled && (
                  <div className="mt-8 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                    <p className="text-xs font-bold mb-2.5 text-center opacity-90">
                      Join my newsletter & updates
                    </p>
                    <EmailCaptureWidget
                      username={profile.username}
                      buttonColor={profile.theme.buttonColor}
                      buttonTextColor={profile.theme.buttonTextColor}
                      buttonStyle={profile.theme.buttonStyle}
                    />
                  </div>
                )}
              </div>

              <div className="mt-20 pt-12 border-t border-current/15">
                <div className="flex justify-center gap-6 opacity-60 mb-6">
                  {profile.links.filter(l => l.isActive !== false).slice(0, 5).map((link, idx) => {
                    const Icon = ICON_MAP[link.icon] || Globe;
                    return <Icon key={idx} size={24} />;
                  })}
                </div>
                {!profile.hideBranding && (
                  <a
                    href="https://link-flow-program.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs uppercase tracking-[0.2em] opacity-40 hover:opacity-80 transition-opacity font-extrabold relative z-10 hover:underline cursor-pointer inline-block"
                  >
                    Powered by LinkFlow
                  </a>
                )}
              </div>
            </div>

            <PinGateModal
              isOpen={Boolean(pinGateLink)}
              username={profile.username}
              linkId={pinGateLink?.id || ''}
              linkTitle={pinGateLink?.title || ''}
              onClose={() => setPinGateLink(null)}
              onUnlock={(unlockedUrl) => {
                if (!unlockedUrl) return;
                window.open(unlockedUrl, '_blank', 'noopener,noreferrer');
              }}
            />

            <UpiTipModal
              isOpen={showUpiModal}
              onClose={() => setShowUpiModal(false)}
              upiId={profile.upiTip?.upiId || ''}
              label={profile.upiTip?.label || 'Buy me a chai'}
              displayName={profile.displayName || profile.username}
            />

            <ContactInquiryModal
              isOpen={showContactModal}
              onClose={() => setShowContactModal(false)}
              username={profile.username}
              displayName={profile.displayName}
            />

            <PublicFlowCardModal
              isOpen={showPublicFlowCardModal}
              onClose={() => setShowPublicFlowCardModal(false)}
              username={profile.username}
              displayName={profile.displayName}
              flowCard={profile.flowCard}
            />
          </div>
        )}
      </AnimatePresence>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#090d16] flex flex-col items-center justify-center">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <div className="absolute inset-0 w-16 h-16 bg-indigo-500/10 rounded-full blur-md"></div>
        </div>
        <p className="text-slate-400 font-bold text-sm mt-6 tracking-wide animate-pulse">Initializing LinkFlow...</p>
      </div>
    );
  }

  if (isLoggingOut) {
    return (
      <div className="min-h-screen bg-[#070a13] flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Ambient Radial Mesh Glows */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-gradient-to-tr from-indigo-600/20 via-purple-600/20 to-pink-600/10 blur-[130px] pointer-events-none" />

        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: -15 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="relative flex flex-col items-center text-center p-8 sm:p-10 rounded-3xl bg-slate-900/40 border border-white/10 shadow-2xl backdrop-blur-2xl max-w-sm w-full z-10"
        >
          {/* Glowing Center Spinner */}
          <div className="relative mb-6 flex items-center justify-center">
            <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 border-r-purple-500 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center text-indigo-400">
              <LogOut size={20} className="animate-pulse" />
            </div>
          </div>

          <h3 className="text-xl font-black text-white tracking-tight mb-1.5">
            Signing Out...
          </h3>
          <p className="text-xs text-slate-400 font-medium">
            Safely closing session and returning to home
          </p>
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full min-h-screen"
      >
        <LandingPage
          onLogin={handleLogin}
          loginError={loginError || undefined}
          clearLoginError={() => setLoginError(null)}
        />
      </motion.div>
    );
  }

  return (
    <div className={`relative min-h-screen font-sans selection:bg-indigo-500 selection:text-white pb-20 transition-colors duration-200 ${isDark ? 'bg-[#070a13] text-slate-100' : 'bg-[#f8fafc] text-slate-900'
      }`}>
      {/* Dynamic Background Radial Glows */}
      <div className={`absolute top-[-10%] left-[-10%] w-[50%] aspect-square rounded-full blur-[150px] pointer-events-none transition-colors duration-500 ${isDark ? 'bg-indigo-900/10' : 'bg-indigo-200/40'}`} />
      <div className={`absolute bottom-[20%] right-[-10%] w-[45%] aspect-square rounded-full blur-[120px] pointer-events-none transition-colors duration-500 ${isDark ? 'bg-purple-900/8' : 'bg-purple-200/30'}`} />
      <div className={`absolute inset-0 bg-[linear-gradient(to_right,#1f293703_1px,transparent_1px),linear-gradient(to_bottom,#1f293703_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none ${isDark ? 'opacity-40' : 'opacity-25 invert'}`} />

      <nav
        aria-label="Primary"
        className="fixed top-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-xl border-b border-border z-50 px-4 sm:px-6 flex items-center justify-between gap-2 shadow-sm transition-colors duration-200"
      >
        <div className="flex items-center gap-2.5 shrink-0">
          <img
            src="/favicon.png"
            alt="LinkFlow Logo"
            className="w-9 h-9 rounded-xl shadow-sm border border-border object-cover"
          />
          <span className="font-extrabold text-xl tracking-tight hidden sm:block text-foreground">
            LinkFlow
          </span>
        </div>

        <div
          role="group"
          aria-label="Workspace view"
          className="flex items-center gap-1 p-1 rounded-full lg:hidden bg-secondary border border-border shrink-0"
        >
          <button
            type="button"
            onClick={() => handleSetView('edit')}
            aria-pressed={view === 'edit'}
            aria-label="Editor view"
            className={`h-9 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${view === 'edit'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
              }`}
          >
            <Edit3 size={14} className="sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Editor</span>
          </button>
          <button
            type="button"
            onClick={() => handleSetView('preview')}
            aria-pressed={view === 'preview'}
            aria-label="Preview view"
            className={`h-9 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${view === 'preview'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
              }`}
          >
            <Eye size={14} className="sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Preview</span>
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden lg:flex flex-col items-end gap-0.5 mr-2">
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
              Public Link
            </span>
            <a
              href={`/${profile.username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold flex items-center gap-1.5 group px-3 py-1 rounded-full bg-secondary border border-border text-primary hover:bg-accent transition-colors"
            >
              link-flow-program.vercel.app/{profile.username || '...'}
              <ExternalLink size={10} className="group-hover:scale-110 transition-transform" aria-hidden="true" />
            </a>
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2">
            {user && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowQRModal(true)}
                  className="h-10 px-3.5 text-xs"
                  title="Generate QR Code"
                >
                  <QrCode size={14} className="text-primary" aria-hidden="true" />
                  <span>QR Code</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyLink}
                  className="h-10 px-4 text-xs"
                >
                  {isCopying ? (
                    <Check size={14} className="text-emerald-500" aria-hidden="true" />
                  ) : (
                    <Share2 size={14} aria-hidden="true" />
                  )}
                  <span>{isCopying ? 'Copied!' : 'Share'}</span>
                </Button>
              </>
            )}
            <ThemeToggleButton />
            <Button
              type="button"
              onClick={handleSave}
              disabled={isSaving || !user}
              className={`relative h-10 px-5 text-xs min-w-24 ${isSavedSuccessfully ? 'bg-emerald-600 hover:bg-emerald-600 text-white' : ''
                }`}
            >
              {hasUnsavedChanges && !isSaving && !isSavedSuccessfully && (
                <span
                  className="w-2 h-2 rounded-full bg-amber-300 animate-pulse shrink-0"
                  title="Unsaved changes"
                />
              )}
              {isSavedSuccessfully ? (
                <>
                  <Check size={14} aria-hidden="true" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Save size={14} className={isSaving ? 'animate-pulse' : ''} aria-hidden="true" />
                  <span>{isSaving ? 'Saving...' : hasUnsavedChanges ? 'Save*' : 'Save'}</span>
                </>
              )}
            </Button>
          </div>

          {/* Desktop User Profile & Logout */}
          {user ? (
            <div className="hidden md:flex items-center gap-2">
              <Avatar className="border border-border">
                <AvatarImage src={user.photoURL || ''} alt={user.displayName || ''} />
                <AvatarFallback>{(user.displayName || profile.displayName || 'U')[0]}</AvatarFallback>
              </Avatar>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                aria-label="Logout"
                className="rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                title="Logout"
              >
                <LogOut size={18} aria-hidden="true" />
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={handleLogin}
              className="hidden md:inline-flex"
            >
              <LogIn size={16} aria-hidden="true" />
              <span>Sign In</span>
            </Button>
          )}

          {/* Mobile Actions: Primary Save + shadcn/ui DropdownMenu */}
          <div className="md:hidden flex items-center gap-1.5">
            {user ? (
              <>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleSave}
                  disabled={isSaving}
                  aria-label={isSavedSuccessfully ? 'Saved' : isSaving ? 'Saving changes' : 'Save changes'}
                  className={`h-10 px-3 text-xs ${isSavedSuccessfully ? 'bg-emerald-600 hover:bg-emerald-600 text-white' : ''
                    }`}
                >
                  {hasUnsavedChanges && !isSaving && !isSavedSuccessfully && (
                    <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse shrink-0" />
                  )}
                  {isSavedSuccessfully ? (
                    <>
                      <Check size={14} aria-hidden="true" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <>
                      <Save size={14} className={isSaving ? 'animate-pulse' : ''} aria-hidden="true" />
                      <span>{isSaving ? 'Saving...' : 'Save'}</span>
                    </>
                  )}
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      aria-label="Open account and tools menu"
                      className="h-10 rounded-full pl-1 pr-2 gap-1.5"
                    >
                      <Avatar className="h-7 w-7 border border-border">
                        <AvatarImage src={user.photoURL || ''} alt={user.displayName || 'User avatar'} />
                        <AvatarFallback>
                          <Menu size={14} aria-hidden="true" />
                        </AvatarFallback>
                      </Avatar>
                      <ChevronDown size={14} className="text-muted-foreground" aria-hidden="true" />
                    </Button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" className="w-72">
                    <DropdownMenuLabel className="p-2.5 rounded-xl bg-secondary/70 mb-1 font-normal">
                      <div className="flex items-center gap-2.5 mb-2">
                        <Avatar className="h-9 w-9 border border-border">
                          <AvatarImage src={user.photoURL || ''} alt={user.displayName || ''} />
                          <AvatarFallback>{(user.displayName || profile.displayName || 'U')[0]}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-foreground truncate">
                            {user.displayName || profile.displayName || 'Creator'}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            @{profile.username || 'username'}
                          </p>
                        </div>
                      </div>
                      <a
                        href={`/${profile.username}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full h-9 px-2.5 rounded-lg text-[11px] font-semibold flex items-center justify-between gap-2 bg-background border border-border text-primary hover:bg-accent transition-colors"
                      >
                        <span className="truncate">
                          link-flow-program.vercel.app/{profile.username || '...'}
                        </span>
                        <ExternalLink size={12} className="shrink-0" aria-hidden="true" />
                      </a>
                    </DropdownMenuLabel>

                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        handleCopyLink();
                      }}
                      className="h-11 justify-between"
                    >
                      <span className="flex items-center gap-2.5">
                        {isCopying ? (
                          <Check size={16} className="text-emerald-500" aria-hidden="true" />
                        ) : (
                          <Share2 size={16} className="text-primary" aria-hidden="true" />
                        )}
                        <span>{isCopying ? 'Link Copied!' : 'Share Profile Link'}</span>
                      </span>
                      <Copy size={13} className="text-muted-foreground" aria-hidden="true" />
                    </DropdownMenuItem>

                    <DropdownMenuItem onSelect={() => setShowQRModal(true)} className="h-11">
                      <QrCode size={16} className="text-primary" aria-hidden="true" />
                      <span>QR Code</span>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        toggleTheme();
                      }}
                      className="h-11 justify-between"
                    >
                      <span className="flex items-center gap-2.5">
                        {isDark ? (
                          <Moon size={16} className="text-amber-400" aria-hidden="true" />
                        ) : (
                          <Sun size={16} className="text-amber-500" aria-hidden="true" />
                        )}
                        <span>Appearance</span>
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground">
                        {isDark ? 'Dark' : 'Light'}
                      </span>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      onSelect={handleLogout}
                      className="h-11 text-destructive focus:text-destructive focus:bg-destructive/10"
                    >
                      <LogOut size={16} aria-hidden="true" />
                      <span>Sign Out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <ThemeToggleButton className="h-10 w-10 justify-center" />
                <Button type="button" size="sm" onClick={handleLogin} className="h-10 px-3.5 text-xs">
                  <LogIn size={15} aria-hidden="true" />
                  <span>Sign In</span>
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="pt-20 pb-12 px-4 lg:px-8 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 xl:gap-24">
        {/* Left Column: Editor */}
        <div className={`space-y-8 ${view === 'preview' ? 'hidden lg:block' : 'block'}`}>
          {!user ? (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 shadow-sm text-center">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <User size={32} />
              </div>
              <h2 className="text-xl font-bold mb-2">Sign in to edit</h2>
              <p className="text-slate-500 mb-6">You need to be logged in to customize and save your LinkFlow profile.</p>
              <button
                onClick={handleLogin}
                className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 flex items-center gap-2 mx-auto"
              >
                <LogIn size={20} /> Sign in with Google
              </button>
            </div>
          ) : (
            <div className="relative">
              {isFetching && (
                <div className="absolute inset-x-0 -inset-y-2 bg-white/60 backdrop-blur-[2px] z-50 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-100 shadow-2xl shadow-indigo-500/10">
                  <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="text-base font-bold text-indigo-900 tracking-tight animate-pulse text-center px-4">
                    Syncing your latest changes...
                  </p>
                  <p className="text-xs text-indigo-500 mt-1 font-medium italic">Just a moment while we fetch your profile</p>
                </div>
              )}

              <div className={`space-y-6 transition-all duration-300 ${isFetching ? 'opacity-20 pointer-events-none scale-[0.98] blur-[2px]' : 'opacity-100'}`}>
                {/* Editor Tab Navigation */}
                <div className={`flex items-center justify-between overflow-x-auto scrollbar-hide p-1.5 rounded-2xl gap-1 mb-6 border ${isDark ? 'bg-slate-950/40 border-white/5' : 'bg-white border-slate-200/90 shadow-sm'
                  }`}>
                  {[
                    { id: 'links', label: 'Links', icon: Link },
                    { id: 'profile', label: 'Profile', icon: User },
                    { id: 'appearance', label: 'Appearance', icon: Palette },
                    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
                    { id: 'settings', label: 'Settings', icon: Settings },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const isActive = editorTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setEditorTab(tab.id as any)}
                        className={`flex-1 flex items-center justify-center gap-2 px-3 py-3 rounded-xl text-xs font-bold transition-all duration-200 min-w-[90px] sm:min-w-0 ${isActive
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 shadow-md text-white scale-100 border border-indigo-500/25'
                          : isDark
                            ? 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
                          }`}
                      >
                        <Icon size={14} className="shrink-0" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={editorTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    {editorTab === 'links' && (
                      <section className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-border bg-background/70 backdrop-blur-xl relative overflow-hidden shadow-sm transition-colors duration-200">
                        <div className="flex items-center justify-between gap-3 mb-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                              <Link size={18} aria-hidden="true" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">
                                  Manage Links
                                </h2>
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-secondary text-muted-foreground border border-border">
                                  {profile.links.length}
                                </span>
                              </div>
                              <p className="text-xs text-muted-foreground hidden sm:block">
                                Add, edit, and drag to reorder your profile links
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                const newId = `header-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`;
                                setProfile({
                                  ...profile,
                                  links: [
                                    ...profile.links,
                                    { id: newId, type: 'header', title: 'New Section', url: '', icon: 'globe', isActive: true, display: 'card' }
                                  ]
                                });
                              }}
                              className="h-9 px-3 rounded-xl text-xs font-semibold"
                              title="Add Section Header"
                            >
                              <Heading size={14} aria-hidden="true" />
                              <span className="hidden sm:inline">Section</span>
                            </Button>

                            <Button
                              type="button"
                              size="sm"
                              onClick={() => {
                                const newId = `link-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`;
                                setProfile({
                                  ...profile,
                                  links: [
                                    ...profile.links,
                                    { id: newId, type: 'link', title: 'New Link', url: '', icon: 'globe', isActive: true, display: 'card', badge: 'none' }
                                  ]
                                });
                                setExpandedLinkId(newId);
                              }}
                              className="h-9 px-3.5 rounded-xl text-xs font-semibold"
                              title="Add New Link"
                            >
                              <Plus size={16} aria-hidden="true" />
                              <span className="hidden sm:inline">Add Link</span>
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-4">
                          {/* Real-time Quick Preview Strip */}
                          {profile.links.length > 0 && (
                            <div className="p-3 bg-secondary/50 rounded-2xl border border-border space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                                  Quick Preview
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                  Tap icon to edit
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {profile.links.filter(l => l.type !== 'header').map((link, idx) => {
                                  const Icon = ICON_MAP[link.icon] || Globe;
                                  const linkKey = link.id || String(idx);
                                  const isSelected = expandedLinkId === linkKey;
                                  return (
                                    <button
                                      key={linkKey}
                                      type="button"
                                      onClick={() => setExpandedLinkId(isSelected ? null : linkKey)}
                                      className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-xs transition-all hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isSelected ? 'ring-2 ring-primary ring-offset-2 ring-offset-background scale-105' : ''
                                        } ${link.isActive === false ? 'opacity-40' : ''}`}
                                      style={{ backgroundColor: profile.theme.buttonColor, color: profile.theme.buttonTextColor }}
                                      title={link.title || 'Untitled Link'}
                                      aria-label={`Edit ${link.title || 'Untitled Link'}`}
                                    >
                                      <Icon size={15} aria-hidden="true" />
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {profile.links.length > 1 && (
                            <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1.5 font-medium">
                                <GripVertical size={14} className="text-primary shrink-0" aria-hidden="true" />
                                Press &amp; hold or drag handle to reorder
                              </span>
                              <span className="text-[11px] hidden sm:inline">
                                Auto-scrolls near edges
                              </span>
                            </div>
                          )}

                          <Reorder.Group
                            axis="y"
                            values={profile.links}
                            onReorder={(newLinks) => {
                              setProfile((prev) => ({ ...prev, links: newLinks }));
                            }}
                            className="space-y-3.5"
                          >
                            <AnimatePresence initial={false}>
                              {profile.links.map((link, idx) => (
                                <ReorderableLinkCard
                                  key={link.id || `link-${idx}`}
                                  link={link}
                                  idx={idx}
                                  totalLinks={profile.links.length}
                                  isExpanded={expandedLinkId === (link.id || String(idx))}
                                  onToggleExpand={() =>
                                    setExpandedLinkId(
                                      expandedLinkId === (link.id || String(idx))
                                        ? null
                                        : link.id || String(idx)
                                    )
                                  }
                                  onUpdate={(updatedLink) => {
                                    const newLinks = [...profile.links];
                                    newLinks[idx] = updatedLink;
                                    setProfile({ ...profile, links: newLinks });
                                  }}
                                  onDelete={() => {
                                    const newLinks = profile.links.filter((_, i) => i !== idx);
                                    setProfile({ ...profile, links: newLinks });
                                  }}
                                  activeIconPickerIdx={activeIconPickerIdx}
                                  setActiveIconPickerIdx={setActiveIconPickerIdx}
                                />
                              ))}
                            </AnimatePresence>
                          </Reorder.Group>
                        </div>
                      </section>
                    )}

                    {editorTab === 'profile' && (
                      <div className="space-y-6">
                      <section className={`p-4 sm:p-8 rounded-2xl sm:rounded-3xl border backdrop-blur-xl relative overflow-hidden group transition-all duration-300 ${isDark
                        ? 'bg-slate-900/30 border-white/10 shadow-2xl hover:border-white/15'
                        : 'bg-white border-slate-200/90 shadow-xl shadow-slate-200/50 hover:border-slate-300'
                        }`}>
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 shadow-inner">
                            <User size={20} />
                          </div>
                          <h2 className={`text-lg font-extrabold tracking-tight font-sans ${isDark ? 'text-white' : 'text-slate-900'}`}>Profile Info</h2>
                        </div>

                        <div className="space-y-6">
                          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                            <div className="relative group shrink-0">
                              <input
                                type="file"
                                id="avatar-upload"
                                className="hidden"
                                accept="image/*"
                                onChange={handleImageUpload}
                              />
                              <label
                                htmlFor="avatar-upload"
                                className={`block cursor-pointer relative ${isImageUploading ? 'pointer-events-none opacity-70' : ''}`}
                              >
                                <img
                                  src={profile.avatarUrl}
                                  alt="Avatar"
                                  className="w-20 h-20 rounded-2xl object-cover border-2 border-white/10 hover:border-indigo-500/40 transition-all shadow-md"
                                  referrerPolicy="no-referrer"
                                />
                                <div className={`absolute inset-0 rounded-2xl flex items-center justify-center transition-all ${isImageUploading ? 'opacity-100 bg-black/40' : 'opacity-0 bg-black/40 hover:opacity-100'}`}>
                                  {isImageUploading ? (
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                  ) : (
                                    <span className="text-[10px] text-white font-bold uppercase tracking-wider">Upload</span>
                                  )}
                                </div>
                              </label>
                            </div>
                            <div className="flex-1 space-y-4 w-full">
                              <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Display Name</label>
                                <input
                                  type="text"
                                  value={profile.displayName}
                                  onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                                  className={`w-full px-4 py-3 border rounded-2xl outline-none transition-all font-medium ${isDark
                                    ? 'bg-slate-950/60 border-white/10 text-white placeholder:text-slate-700 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20'
                                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 shadow-sm'
                                    }`}
                                  placeholder="Your Name"
                                />
                              </div>
                              <div>
                                <p className="text-xs text-slate-400 font-semibold tracking-wide">
                                  Your Public Link: <span className="font-bold text-indigo-400">link-flow-program.vercel.app/{profile.username}</span>
                                </p>
                              </div>
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Bio</label>
                              <button
                                type="button"
                                onClick={() => setShowBioModal(true)}
                                className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 rounded-lg transition-all active:scale-95"
                              >
                                <Sparkles size={12} className="text-indigo-400" />
                                <span>AI Bio Generator</span>
                              </button>
                            </div>
                            <textarea
                              value={profile.bio}
                              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                              className={`w-full px-4 py-3 border rounded-2xl outline-none transition-all h-28 resize-none text-sm leading-relaxed ${isDark
                                ? 'bg-slate-950/60 border-white/10 text-white placeholder:text-slate-700 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20'
                                : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 shadow-sm'
                                }`}
                              placeholder="Tell the world about yourself..."
                            />
                          </div>
                        </div>
                      </section>

                      <FlowCardSection
                        username={profile.username}
                        displayName={profile.displayName}
                        flowCard={profile.flowCard}
                        onChange={(updated) => setProfile({ ...profile, flowCard: updated })}
                      />
                      </div>
                    )}

                    {editorTab === 'appearance' && (
                      <div className="space-y-6">
                        {/* 1. Preset Templates */}
                        <section className={`${isDark ? 'bg-slate-900/30 border-white/10 hover:border-white/15' : 'bg-white border-slate-200/90 shadow-xl shadow-slate-200/50 hover:border-slate-300'} p-4 sm:p-8 rounded-2xl sm:rounded-3xl border backdrop-blur-xl transition-all duration-300 relative overflow-hidden group`}>
                          <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 shadow-inner">
                                <Palette size={20} />
                              </div>
                              <div>
                                <h2 className={`text-lg font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>Templates</h2>
                                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Curated premium profile themes</p>
                              </div>
                            </div>
                            <button
                              onClick={() => setShowTemplateModal(true)}
                              className="px-3.5 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-xs font-bold text-indigo-300 hover:text-white flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
                            >
                              <span>Explore All (20+)</span>
                              <Sparkles size={13} className="text-indigo-400" />
                            </button>
                          </div>

                          <div>
                            <div className="flex items-center justify-between mb-3.5">
                              <label className={`text-xs font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'} uppercase tracking-widest`}>Featured Quick Select</label>
                              <span className={`text-[11px] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Tap to apply instantly</span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              {TEMPLATES.slice(0, 4).map((tpl) => {
                                const active = isTemplateActive(tpl.theme, profile.theme);
                                return (
                                  <button
                                    key={tpl.id}
                                    type="button"
                                    onClick={() => setProfile({ ...profile, theme: { ...tpl.theme } })}
                                    className={`group relative flex flex-col items-center gap-2 p-2.5 rounded-2xl border transition-all text-left overflow-hidden ${active
                                      ? 'border-indigo-500 bg-indigo-500/10 ring-2 ring-indigo-500/40 shadow-lg'
                                      : isDark ? 'border-white/10 bg-slate-950/40 hover:border-indigo-500/40 hover:bg-white/5' : 'border-slate-200 bg-slate-50 hover:border-indigo-500/40 hover:bg-slate-100'
                                      }`}
                                  >
                                    <div
                                      className="w-full aspect-[4/3] rounded-xl shadow-inner flex flex-col justify-center items-center gap-1.5 p-2 relative overflow-hidden border border-white/5"
                                      style={{ backgroundColor: tpl.theme.backgroundColor }}
                                    >
                                      {/* Floating Badge on top-left of preview */}
                                      {tpl.badge && (
                                        <div className="absolute top-1.5 left-1.5 z-10 pointer-events-none">
                                          <span className={`text-[8.5px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-tight shadow-sm ${tpl.badge === 'Default'
                                            ? 'bg-emerald-500 text-white shadow-emerald-500/30'
                                            : 'bg-indigo-600 text-white shadow-indigo-600/30'
                                            }`}>
                                            {tpl.badge}
                                          </span>
                                        </div>
                                      )}
                                      {/* Mini Avatar dot */}
                                      <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500 shadow-sm" />
                                      {/* Mini Link button bars */}
                                      <div
                                        className={`w-full h-2 shadow-sm ${getButtonStyleClasses(tpl.theme.buttonStyle)}`}
                                        style={{ backgroundColor: tpl.theme.buttonColor }}
                                      />
                                      <div
                                        className={`w-3/4 h-2 opacity-80 ${getButtonStyleClasses(tpl.theme.buttonStyle)}`}
                                        style={{ backgroundColor: tpl.theme.buttonColor }}
                                      />
                                    </div>
                                    <div className="w-full px-1 pt-0.5 text-center sm:text-left">
                                      <span className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-800'} block truncate leading-tight`} title={tpl.name}>
                                        {tpl.name}
                                      </span>
                                    </div>
                                    {active && (
                                      <div className="absolute top-2 right-2 w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-md ring-2 ring-slate-900 z-10">
                                        <Check size={11} />
                                      </div>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </section>

                        {/* 2. Card & Button Shape */}
                        <section className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-border bg-background/70 backdrop-blur-xl shadow-sm transition-colors duration-200">
                          <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                              <Sliders size={18} aria-hidden="true" />
                            </div>
                            <div>
                              <h2 className="text-base sm:text-lg font-bold text-foreground tracking-tight">
                                Card &amp; Button Shape
                              </h2>
                              <p className="text-xs text-muted-foreground">
                                Geometry and outline for links &amp; social icons
                              </p>
                            </div>
                          </div>

                          <div
                            role="radiogroup"
                            aria-label="Card and button shape"
                            className="grid grid-cols-2 sm:grid-cols-5 gap-2.5"
                          >
                            {[
                              { id: 'rounded', name: 'Rounded', desc: 'Classic 12px', preview: 'rounded-lg' },
                              { id: 'pill', name: 'Pill', desc: 'Capsule Round', preview: 'rounded-full' },
                              { id: 'sharp', name: 'Sharp', desc: 'Modern Box', preview: 'rounded-none' },
                              { id: 'glass', name: 'Glass', desc: 'Frosted Outline', preview: 'rounded-lg border-dashed bg-white/15 backdrop-blur-xs' },
                              { id: 'shadow', name: 'Brutal', desc: '3D Pop Shadow', preview: 'rounded-lg shadow-[3px_3px_0px_currentColor]' },
                            ].map((shape) => {
                              const isSelected = (profile.theme.buttonStyle || 'rounded') === shape.id;
                              return (
                                <button
                                  key={shape.id}
                                  type="button"
                                  role="radio"
                                  aria-checked={isSelected}
                                  onClick={() => setProfile({ ...profile, theme: { ...profile.theme, buttonStyle: shape.id as any } })}
                                  className={`last:col-span-2 sm:last:col-span-1 flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] ${isSelected
                                    ? 'border-primary bg-primary/10 ring-1 ring-primary/40 shadow-sm'
                                    : 'border-border bg-secondary/40 hover:border-primary/40 hover:bg-secondary/70'
                                    }`}
                                >
                                  <div className="w-full h-8 flex items-center justify-center">
                                    <div
                                      className={`w-14 h-6 border-2 transition-all ${isSelected
                                        ? 'border-primary bg-primary/25 text-primary'
                                        : 'border-muted-foreground/50 bg-background/60 text-muted-foreground/60'
                                        } ${shape.preview}`}
                                    />
                                  </div>
                                  <span className={`text-xs font-semibold ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                                    {shape.name}
                                  </span>
                                  <span className="text-[11px] text-muted-foreground">
                                    {shape.desc}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </section>

                        {/* 2.5 Font Pairing & Background Gradient */}
                        <section className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-border bg-background/70 backdrop-blur-xl shadow-sm space-y-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                              <Type size={18} aria-hidden="true" />
                            </div>
                            <div>
                              <h2 className="text-base sm:text-lg font-bold text-foreground tracking-tight">
                                Typography &amp; Gradient
                              </h2>
                              <p className="text-xs text-muted-foreground">
                                Choose your profile font style and optional gradient backdrop
                              </p>
                            </div>
                          </div>

                          {/* Font Pairing */}
                          <div className="space-y-2">
                            <span className="text-xs font-semibold text-muted-foreground">Font Pairing</span>
                            <div role="radiogroup" aria-label="Font pairing" className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                              {FONT_OPTIONS.map((f) => {
                                const isSelected = (profile.theme.fontFamily || 'sans') === f.id;
                                return (
                                  <button
                                    key={f.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={isSelected}
                                    onClick={() => setProfile({ ...profile, theme: { ...profile.theme, fontFamily: f.id } })}
                                    className={`p-3 rounded-2xl border text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isSelected
                                      ? 'border-primary bg-primary/10 ring-1 ring-primary/40 shadow-sm'
                                      : 'border-border bg-secondary/40 hover:border-primary/40 hover:bg-secondary/70'
                                      }`}
                                  >
                                    <div className={`text-xl mb-1 text-foreground ${f.previewClass}`}>{f.sample}</div>
                                    <div className={`text-xs font-semibold truncate ${isSelected ? 'text-primary' : 'text-foreground'}`}>{f.name}</div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Gradient Presets */}
                          <div className="space-y-2">
                            <span className="text-xs font-semibold text-muted-foreground">Background Gradient</span>
                            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                              {GRADIENT_PRESETS.map((g) => {
                                const isSelected = (profile.theme.backgroundGradient || '') === g.value;
                                return (
                                  <button
                                    key={g.id}
                                    type="button"
                                    onClick={() => setProfile({ ...profile, theme: { ...profile.theme, backgroundGradient: g.value } })}
                                    title={g.name}
                                    className={`h-11 rounded-xl p-1 border transition-all flex flex-col items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isSelected
                                      ? 'border-primary ring-2 ring-primary/40 scale-[1.03]'
                                      : 'border-border opacity-80 hover:opacity-100'
                                      }`}
                                  >
                                    <div
                                      className="w-full h-full rounded-lg border border-black/10 dark:border-white/10 flex items-center justify-center text-[10px] font-semibold"
                                      style={{
                                        background: g.value || profile.theme.backgroundColor,
                                        color: g.id === 'alabaster' ? '#18181b' : '#ffffff',
                                      }}
                                    >
                                      {g.id === 'none' ? 'Solid' : ''}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </section>

                        {/* 3. Custom Colors */}
                        <section className={`${isDark ? 'bg-slate-900/30 border-white/10 hover:border-white/15' : 'bg-white border-slate-200/90 shadow-xl shadow-slate-200/50 hover:border-slate-300'} p-6 sm:p-8 rounded-3xl border backdrop-blur-xl transition-all duration-300 relative overflow-hidden group`}>
                          <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 shrink-0 shadow-inner">
                              <Palette size={20} />
                            </div>
                            <div>
                              <h2 className={`text-lg font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>Custom Colors</h2>
                              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Fine-tune individual colors for your profile</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Background</label>
                              <div className="flex items-center gap-2">
                                <input
                                  type="color"
                                  value={profile.theme.backgroundColor}
                                  onChange={(e) => setProfile({ ...profile, theme: { ...profile.theme, backgroundColor: e.target.value } })}
                                  className="w-12 h-12 bg-slate-950/60 border border-white/10 p-1.5 rounded-2xl cursor-pointer hover:border-white/20 transition-all shrink-0"
                                />
                                <span className="text-xs font-mono text-slate-400 uppercase">{profile.theme.backgroundColor}</span>
                              </div>
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Text Color</label>
                              <div className="flex items-center gap-2">
                                <input
                                  type="color"
                                  value={profile.theme.textColor}
                                  onChange={(e) => setProfile({ ...profile, theme: { ...profile.theme, textColor: e.target.value } })}
                                  className="w-12 h-12 bg-slate-950/60 border border-white/10 p-1.5 rounded-2xl cursor-pointer hover:border-white/20 transition-all shrink-0"
                                />
                                <span className="text-xs font-mono text-slate-400 uppercase">{profile.theme.textColor}</span>
                              </div>
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Button Color</label>
                              <div className="flex items-center gap-2">
                                <input
                                  type="color"
                                  value={profile.theme.buttonColor}
                                  onChange={(e) => setProfile({ ...profile, theme: { ...profile.theme, buttonColor: e.target.value } })}
                                  className="w-12 h-12 bg-slate-950/60 border border-white/10 p-1.5 rounded-2xl cursor-pointer hover:border-white/20 transition-all shrink-0"
                                />
                                <span className="text-xs font-mono text-slate-400 uppercase">{profile.theme.buttonColor}</span>
                              </div>
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Button Text</label>
                              <div className="flex items-center gap-2">
                                <input
                                  type="color"
                                  value={profile.theme.buttonTextColor}
                                  onChange={(e) => setProfile({ ...profile, theme: { ...profile.theme, buttonTextColor: e.target.value } })}
                                  className="w-12 h-12 bg-slate-950/60 border border-white/10 p-1.5 rounded-2xl cursor-pointer hover:border-white/20 transition-all shrink-0"
                                />
                                <span className="text-xs font-mono text-slate-400 uppercase">{profile.theme.buttonTextColor}</span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                handleGenerateAITheme();
                              }}
                              className="col-span-2 mt-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white py-3.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all hover:shadow-lg hover:shadow-indigo-500/20 active:scale-95 flex items-center justify-center gap-2 border border-white/10 group"
                            >
                              <Sparkles size={14} className="group-hover:animate-spin-slow" />
                              <span>Inspire Me (AI Theme Generator)</span>
                            </button>
                          </div>
                        </section>

                        {/* 4. Custom Background Image & Backdrop Filters */}
                        <section className={`${isDark ? 'bg-slate-900/30 border-white/10 hover:border-white/15' : 'bg-white border-slate-200/90 shadow-xl shadow-slate-200/50 hover:border-slate-300'} p-4 sm:p-8 rounded-2xl sm:rounded-3xl border backdrop-blur-xl transition-all duration-300 relative overflow-hidden group`}>
                          {/* Hidden file input */}
                          <input
                            type="file"
                            ref={backgroundFileInputRef}
                            onChange={handleBackgroundFileSelect}
                            accept="image/*"
                            className="hidden"
                          />

                          <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0 shadow-inner">
                                <ImageIcon size={20} />
                              </div>
                              <div>
                                <h2 className={`text-lg font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>Background Photo</h2>
                                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Upload, crop, and adjust your custom backdrop</p>
                              </div>
                            </div>
                            {profile.theme.backgroundImageUrl && (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Active
                              </span>
                            )}
                          </div>

                          {profile.theme.backgroundImageUrl ? (
                            <div className="space-y-6">
                              {/* Current Image Card */}
                              <div className={`relative rounded-2xl overflow-hidden border ${isDark ? 'border-white/15 bg-slate-950/60' : 'border-slate-200 bg-slate-50 shadow-sm'} p-4 flex flex-col sm:flex-row items-center gap-4`}>
                                <div className="relative w-28 h-40 rounded-xl overflow-hidden border border-white/10 shrink-0 shadow-lg bg-slate-900">
                                  <img
                                    src={profile.theme.backgroundImageUrl}
                                    alt="Background Preview"
                                    className="w-full h-full object-cover transition-all"
                                    style={{
                                      filter: profile.theme.backgroundBlur ? `blur(${profile.theme.backgroundBlur}px)` : 'none',
                                      transform: profile.theme.backgroundBlur ? 'scale(1.08)' : 'none',
                                    }}
                                  />
                                  <div
                                    className="absolute inset-0 pointer-events-none"
                                    style={{
                                      backgroundColor: '#000000',
                                      opacity: typeof profile.theme.backgroundOverlay === 'number' ? profile.theme.backgroundOverlay : 0.35,
                                    }}
                                  />
                                  <div className="absolute top-2 left-2 z-10 px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-sm text-[9px] font-mono text-white/80">
                                    9:16
                                  </div>
                                </div>

                                <div className="flex-1 w-full space-y-3">
                                  <div>
                                    <h4 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Custom Backdrop Active</h4>
                                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} mt-0.5 leading-relaxed`}>
                                      High-res mobile crop saved. Visible on live preview and shared public link.
                                    </p>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2 pt-1">
                                    <button
                                      type="button"
                                      onClick={() => backgroundFileInputRef.current?.click()}
                                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-indigo-600/20 active:scale-95"
                                    >
                                      <Upload size={13} />
                                      <span>Change Photo</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setProfile({
                                          ...profile,
                                          theme: {
                                            ...profile.theme,
                                            backgroundImageUrl: '',
                                          },
                                        });
                                      }}
                                      className="px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 hover:text-red-300 text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95"
                                    >
                                      <Trash2 size={13} />
                                      <span>Remove Photo</span>
                                    </button>
                                  </div>
                                </div>
                              </div>

                              {/* Sliders for Backdrop Blur and Dimmer */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                {/* Dimmer Overlay Slider */}
                                <div className={`p-4 rounded-2xl ${isDark ? 'bg-slate-950/40 border-white/5' : 'bg-slate-50 border-slate-200 shadow-sm'} border space-y-2.5`}>
                                  <div className="flex items-center justify-between">
                                    <label className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'} uppercase tracking-wider`}>
                                      Dimmer / Overlay
                                    </label>
                                    <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-lg border border-indigo-500/20">
                                      {Math.round((profile.theme.backgroundOverlay ?? 0.35) * 100)}%
                                    </span>
                                  </div>
                                  <input
                                    type="range"
                                    min="0"
                                    max="0.85"
                                    step="0.05"
                                    value={profile.theme.backgroundOverlay ?? 0.35}
                                    onChange={(e) =>
                                      setProfile({
                                        ...profile,
                                        theme: {
                                          ...profile.theme,
                                          backgroundOverlay: parseFloat(e.target.value),
                                        },
                                      })
                                    }
                                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                                  />
                                  <p className="text-[11px] text-slate-500 leading-tight">
                                    Darkens background so white text and buttons remain easy to read.
                                  </p>
                                </div>

                                {/* Blur Slider */}
                                <div className={`p-4 rounded-2xl ${isDark ? 'bg-slate-950/40 border-white/5' : 'bg-slate-50 border-slate-200 shadow-sm'} border space-y-2.5`}>
                                  <div className="flex items-center justify-between">
                                    <label className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'} uppercase tracking-wider`}>
                                      Backdrop Blur
                                    </label>
                                    <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-lg border border-cyan-500/20">
                                      {profile.theme.backgroundBlur ?? 0}px
                                    </span>
                                  </div>
                                  <input
                                    type="range"
                                    min="0"
                                    max="16"
                                    step="1"
                                    value={profile.theme.backgroundBlur ?? 0}
                                    onChange={(e) =>
                                      setProfile({
                                        ...profile,
                                        theme: {
                                          ...profile.theme,
                                          backgroundBlur: parseInt(e.target.value, 10),
                                        },
                                      })
                                    }
                                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                                  />
                                  <p className="text-[11px] text-slate-500 leading-tight">
                                    Adds smooth frosted glass blur to soften busy background details.
                                  </p>
                                </div>
                              </div>
                            </div>
                          ) : (
                            /* Empty Upload Dropzone */
                            <div
                              onClick={() => backgroundFileInputRef.current?.click()}
                              className={`group cursor-pointer rounded-2xl border-2 border-dashed ${isDark ? 'border-white/15 hover:border-indigo-500/50 bg-slate-950/30 hover:bg-indigo-500/5' : 'border-slate-300 hover:border-indigo-500/50 bg-slate-50/80 hover:bg-indigo-50/40 shadow-sm'} p-8 transition-all flex flex-col items-center justify-center text-center gap-3`}
                            >
                              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 group-hover:bg-indigo-500/20 transition-all shadow-inner">
                                <Crop size={24} />
                              </div>
                              <div>
                                <span className={`text-sm font-bold ${isDark ? 'text-white group-hover:text-indigo-300' : 'text-slate-900 group-hover:text-indigo-600'} transition-colors block`}>
                                  Upload & Crop Background Photo
                                </span>
                                <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} mt-1 block max-w-sm`}>
                                  Choose any photo. Our interactive 9:16 mobile cropper lets you pan, zoom, and frame the perfect shot.
                                </span>
                              </div>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-white/5 px-2.5 py-1 rounded-full border border-white/5">
                                  JPG • PNG • WEBP
                                </span>
                                <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20">
                                  HD 1080×1920
                                </span>
                              </div>
                            </div>
                          )}
                        </section>
                      </div>
                    )}

                    {editorTab === 'analytics' && (
                      <section className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-border bg-background/70 backdrop-blur-xl shadow-sm space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                              <TrendingUp size={18} aria-hidden="true" />
                            </div>
                            <div>
                              <h2 className="text-base sm:text-lg font-bold text-foreground tracking-tight">
                                Analytics &amp; Insights
                              </h2>
                              <p className="text-[11px] text-emerald-500 font-semibold flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Live Tracking Active
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={handleRefreshAnalytics}
                              disabled={isRefreshingAnalytics}
                              className="h-8 px-3 text-xs"
                            >
                              <RotateCw size={12} className={isRefreshingAnalytics ? 'animate-spin' : ''} aria-hidden="true" />
                              <span>{isRefreshingAnalytics ? 'Syncing...' : 'Refresh'}</span>
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setShowResetConfirmModal(true)}
                              disabled={isResettingAnalytics}
                              className="h-8 px-3 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <RotateCcw size={12} className={isResettingAnalytics ? 'animate-spin' : ''} aria-hidden="true" />
                              <span>{isResettingAnalytics ? 'Resetting...' : 'Reset'}</span>
                            </Button>
                          </div>
                        </div>

                        {(() => {
                          const activeLinks = profile.links.filter((l) => l.type !== 'header');
                          const totalClicks = activeLinks.reduce((sum, l) => sum + (l.clicks || 0), 0);
                          const totalViews = profile.views || 0;
                          const ctr = totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(1) : '0.0';
                          const topLink = [...activeLinks].sort((a, b) => (b.clicks || 0) - (a.clicks || 0))[0];

                          const sources = [
                            { id: 'instagram', label: 'Instagram', count: profile.sourceStats?.instagram || 0, color: 'bg-pink-500' },
                            { id: 'qr', label: 'QR Code', count: profile.sourceStats?.qr || 0, color: 'bg-indigo-500' },
                            { id: 'direct', label: 'Direct', count: profile.sourceStats?.direct || 0, color: 'bg-emerald-500' },
                            { id: 'other', label: 'Other', count: profile.sourceStats?.other || 0, color: 'bg-slate-400' },
                          ];
                          const totalSourceHits = sources.reduce((s, x) => s + x.count, 0);

                          return (
                            <div className="space-y-6">
                              {/* KPI Stat Cards */}
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div className="p-3.5 rounded-2xl bg-secondary/50 border border-border">
                                  <span className="block text-[11px] font-semibold text-muted-foreground">Profile Views</span>
                                  <span className="text-2xl font-extrabold text-foreground tracking-tight mt-1 block">
                                    {totalViews}
                                  </span>
                                </div>
                                <div className="p-3.5 rounded-2xl bg-secondary/50 border border-border">
                                  <span className="block text-[11px] font-semibold text-muted-foreground">Total Clicks</span>
                                  <span className="text-2xl font-extrabold text-foreground tracking-tight mt-1 block">
                                    {totalClicks}
                                  </span>
                                </div>
                                <div className="p-3.5 rounded-2xl bg-secondary/50 border border-border">
                                  <span className="block text-[11px] font-semibold text-muted-foreground">Click Rate (CTR)</span>
                                  <span className="text-2xl font-extrabold text-primary tracking-tight mt-1 block">
                                    {ctr}%
                                  </span>
                                </div>
                                <div className="p-3.5 rounded-2xl bg-secondary/50 border border-border min-w-0">
                                  <span className="block text-[11px] font-semibold text-muted-foreground">Top Link</span>
                                  <span className="text-xs font-bold text-foreground truncate block mt-2">
                                    {topLink && topLink.clicks ? topLink.title : 'No clicks yet'}
                                  </span>
                                  {topLink && topLink.clicks ? (
                                    <span className="text-[11px] text-primary font-semibold">
                                      {topLink.clicks} clicks
                                    </span>
                                  ) : null}
                                </div>
                              </div>

                              {/* Traffic Source Breakdown */}
                              <div className="p-4 rounded-2xl bg-secondary/40 border border-border space-y-3">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-foreground">Traffic Sources</span>
                                  <span className="text-[11px] text-muted-foreground">
                                    {totalSourceHits} tracked visits
                                  </span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {sources.map((src) => {
                                    const pct = totalSourceHits > 0 ? Math.round((src.count / totalSourceHits) * 100) : 0;
                                    return (
                                      <div key={src.id} className="space-y-1">
                                        <div className="flex items-center justify-between text-xs">
                                          <span className="font-medium text-foreground">{src.label}</span>
                                          <span className="text-muted-foreground font-semibold">
                                            {src.count} ({pct}%)
                                          </span>
                                        </div>
                                        <div className="h-2 rounded-full bg-background overflow-hidden border border-border">
                                          <div
                                            className={`h-full rounded-full transition-all duration-300 ${src.color}`}
                                            style={{ width: `${pct}%` }}
                                          />
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Clicks Breakdown Leaderboard */}
                              <div className="space-y-2.5">
                                <span className="block text-xs font-bold text-muted-foreground uppercase tracking-wider">
                                  Link Performance
                                </span>
                                {activeLinks.length === 0 ? (
                                  <p className="text-xs text-muted-foreground italic">No links added yet.</p>
                                ) : (
                                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                                    {activeLinks.map((link, i) => {
                                      const clicks = link.clicks || 0;
                                      const sharePct = totalClicks > 0 ? Math.round((clicks / totalClicks) * 100) : 0;
                                      const LinkIcon = ICON_MAP[link.icon] || Globe;

                                      return (
                                        <div
                                          key={link.id || i}
                                          className="p-3 rounded-xl bg-secondary/40 border border-border space-y-1.5"
                                        >
                                          <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 min-w-0">
                                              <LinkIcon size={14} className="text-primary shrink-0" aria-hidden="true" />
                                              <span className="text-xs font-semibold text-foreground truncate">
                                                {link.title || 'Untitled Link'}
                                              </span>
                                            </div>
                                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20 shrink-0">
                                              {clicks} clicks ({sharePct}%)
                                            </span>
                                          </div>
                                          <div className="h-1.5 rounded-full bg-background overflow-hidden">
                                            <div
                                              className="h-full rounded-full bg-primary transition-all duration-300"
                                              style={{ width: `${sharePct}%` }}
                                            />
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })()}
                      </section>
                    )}

                    {editorTab === 'settings' && (
                      <section className={`${isDark ? 'bg-slate-900/30 border-white/10 hover:border-white/15' : 'bg-white border-slate-200/90 shadow-xl shadow-slate-200/50 hover:border-slate-300'} p-6 sm:p-8 rounded-3xl border backdrop-blur-xl transition-all duration-300 relative overflow-hidden group space-y-6`}>
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 shadow-inner">
                            <Settings size={20} />
                          </div>
                          <h2 className={`text-lg font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} tracking-tight`}>Account Settings</h2>
                        </div>

                        <div className={`divide-y ${isDark ? 'divide-white/5' : 'divide-slate-100'}`}>
                          {/* Public Status Toggle */}
                          <div className="py-4 flex items-center justify-between">
                            <div>
                              <h3 className={`text-sm font-bold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>Public Link Status</h3>
                              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} mt-0.5`}>
                                {profile.isActive !== false
                                  ? 'Your profile is online and searchable.'
                                  : 'Your profile is offline and hidden.'}
                              </p>
                            </div>
                            <button
                              onClick={() => {
                                const updated = { ...profile, isActive: profile.isActive === false ? true : false };
                                setProfile(updated);
                              }}
                              className={`relative w-12 h-6 rounded-full transition-colors duration-200 focus:outline-none ${profile.isActive !== false ? 'bg-indigo-600' : isDark ? 'bg-slate-950 border border-white/5' : 'bg-slate-200 border border-slate-300'
                                }`}
                            >
                              <span
                                className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full shadow-sm transition-transform duration-200 ${profile.isActive !== false ? 'translate-x-6' : 'translate-x-0'
                                  }`}
                              />
                            </button>
                          </div>

                          {/* Email Capture & Newsletter Section */}
                          <div className="py-4 space-y-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className={`text-sm font-bold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>Email Capture Widget</h3>
                                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} mt-0.5`}>
                                  Allow visitors on your profile to subscribe with their email address.
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setProfile({
                                    ...profile,
                                    emailCaptureEnabled: !profile.emailCaptureEnabled,
                                  });
                                }}
                                className={`relative w-12 h-6 rounded-full transition-colors duration-200 focus:outline-none ${profile.emailCaptureEnabled ? 'bg-indigo-600' : isDark ? 'bg-slate-950 border border-white/5' : 'bg-slate-200 border border-slate-300'
                                  }`}
                              >
                                <span
                                  className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full shadow-sm transition-transform duration-200 ${profile.emailCaptureEnabled ? 'translate-x-6' : 'translate-x-0'
                                    }`}
                                />
                              </button>
                            </div>

                            {profile.emailCaptureEnabled && (
                              <div className={`pt-2 p-4 rounded-2xl ${isDark ? 'bg-slate-950/40 border-white/5' : 'bg-slate-50 border-slate-200 shadow-sm'} border`}>
                                <EmailEditorPanel
                                  username={profile.username}
                                  getAuthToken={async () => (await user?.getIdToken()) || ''}
                                />
                              </div>
                            )}
                          </div>

                          {/* UPI Tip / Support Me */}
                          <div className="py-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                                  <Coffee size={15} className="text-amber-500" aria-hidden="true" />
                                  UPI Tip / Support Me
                                </h3>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                  Show a tip button with scannable UPI QR &amp; one-tap copy on your public page.
                                </p>
                              </div>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={Boolean(profile.upiTip?.enabled)}
                                onClick={() =>
                                  setProfile({
                                    ...profile,
                                    upiTip: {
                                      enabled: !profile.upiTip?.enabled,
                                      upiId: profile.upiTip?.upiId || '',
                                      label: profile.upiTip?.label || 'Buy me a chai',
                                    },
                                  })
                                }
                                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
                                  profile.upiTip?.enabled ? 'bg-primary' : 'bg-secondary border border-border'
                                }`}
                              >
                                <span
                                  className={`pointer-events-none block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                    profile.upiTip?.enabled ? 'translate-x-6' : 'translate-x-1'
                                  }`}
                                />
                              </button>
                            </div>

                            {profile.upiTip?.enabled && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-secondary/50 border border-border">
                                <div>
                                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">UPI ID</label>
                                  <input
                                    type="text"
                                    value={profile.upiTip?.upiId || ''}
                                    onChange={(e) =>
                                      setProfile({
                                        ...profile,
                                        upiTip: { ...profile.upiTip, upiId: e.target.value.trim() },
                                      })
                                    }
                                    placeholder="yourname@okaxis"
                                    className="w-full h-9 px-3 rounded-xl bg-background border border-border text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">Button Label</label>
                                  <input
                                    type="text"
                                    value={profile.upiTip?.label || ''}
                                    onChange={(e) =>
                                      setProfile({
                                        ...profile,
                                        upiTip: { ...profile.upiTip, label: e.target.value },
                                      })
                                    }
                                    placeholder="Buy me a chai"
                                    className="w-full h-9 px-3 rounded-xl bg-background border border-border text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  />
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Contact / Collab Inquiry Form */}
                          <div className="py-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                                  <MessageSquare size={15} className="text-primary" aria-hidden="true" />
                                  Contact &amp; Collab Drawer
                                </h3>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                  Let visitors send you collab requests or direct messages.
                                </p>
                              </div>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={Boolean(profile.contactFormEnabled)}
                                onClick={() =>
                                  setProfile({ ...profile, contactFormEnabled: !profile.contactFormEnabled })
                                }
                                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
                                  profile.contactFormEnabled ? 'bg-primary' : 'bg-secondary border border-border'
                                }`}
                              >
                                <span
                                  className={`pointer-events-none block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                    profile.contactFormEnabled ? 'translate-x-6' : 'translate-x-1'
                                  }`}
                                />
                              </button>
                            </div>

                            {profile.contactFormEnabled && (
                              <div className="p-3.5 rounded-2xl bg-secondary/50 border border-border">
                                <InquiriesEditorPanel
                                  username={profile.username}
                                  getAuthToken={async () => (await user?.getIdToken()) || ''}
                                />
                              </div>
                            )}
                          </div>

                          {/* vCard / Save Contact */}
                          <div className="py-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                                  <UserPlus size={15} className="text-emerald-500" aria-hidden="true" />
                                  Save Contact (vCard)
                                </h3>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                  Allow visitors to save your contact card (.vcf) in one tap.
                                </p>
                              </div>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={Boolean(profile.vcard?.enabled)}
                                onClick={() =>
                                  setProfile({
                                    ...profile,
                                    vcard: { ...profile.vcard, enabled: !profile.vcard?.enabled },
                                  })
                                }
                                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
                                  profile.vcard?.enabled ? 'bg-primary' : 'bg-secondary border border-border'
                                }`}
                              >
                                <span
                                  className={`pointer-events-none block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                    profile.vcard?.enabled ? 'translate-x-6' : 'translate-x-1'
                                  }`}
                                />
                              </button>
                            </div>

                            {profile.vcard?.enabled && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-secondary/50 border border-border">
                                <div>
                                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">Phone</label>
                                  <input
                                    type="tel"
                                    value={profile.vcard?.phone || ''}
                                    onChange={(e) =>
                                      setProfile({ ...profile, vcard: { ...profile.vcard, phone: e.target.value } })
                                    }
                                    placeholder="+91 98765 43210"
                                    className="w-full h-9 px-3 rounded-xl bg-background border border-border text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">Contact Email</label>
                                  <input
                                    type="email"
                                    value={profile.vcard?.email || ''}
                                    onChange={(e) =>
                                      setProfile({ ...profile, vcard: { ...profile.vcard, email: e.target.value } })
                                    }
                                    placeholder="hello@domain.com"
                                    className="w-full h-9 px-3 rounded-xl bg-background border border-border text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">Role / Title</label>
                                  <input
                                    type="text"
                                    value={profile.vcard?.role || ''}
                                    onChange={(e) =>
                                      setProfile({ ...profile, vcard: { ...profile.vcard, role: e.target.value } })
                                    }
                                    placeholder="Product Designer"
                                    className="w-full h-9 px-3 rounded-xl bg-background border border-border text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">Company / Brand</label>
                                  <input
                                    type="text"
                                    value={profile.vcard?.company || ''}
                                    onChange={(e) =>
                                      setProfile({ ...profile, vcard: { ...profile.vcard, company: e.target.value } })
                                    }
                                    placeholder="LinkFlow Studio"
                                    className="w-full h-9 px-3 rounded-xl bg-background border border-border text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  />
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Show Flow Card on Public Link */}
                          <div className="py-4 flex items-center justify-between gap-4">
                            <div>
                              <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                                <CreditCard size={15} className="text-primary" aria-hidden="true" />
                                Show Flow Card on Public Link
                              </h3>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                Let visitors preview, flip, and download your Flow Card (OFF by default).
                              </p>
                            </div>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={Boolean(profile.showFlowCardOnPublic)}
                              onClick={() =>
                                setProfile({ ...profile, showFlowCardOnPublic: !profile.showFlowCardOnPublic })
                              }
                              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
                                profile.showFlowCardOnPublic ? 'bg-primary' : 'bg-secondary border border-border'
                              }`}
                            >
                              <span
                                className={`pointer-events-none block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                  profile.showFlowCardOnPublic ? 'translate-x-6' : 'translate-x-1'
                                }`}
                              />
                            </button>
                          </div>

                          {/* Hide Powered by LinkFlow Branding */}
                          <div className="py-4 flex items-center justify-between gap-4">
                            <div>
                              <h3 className="text-sm font-bold text-foreground">Hide LinkFlow Branding</h3>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                Remove the &ldquo;Powered by LinkFlow&rdquo; footer from your public profile.
                              </p>
                            </div>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={Boolean(profile.hideBranding)}
                              onClick={() => setProfile({ ...profile, hideBranding: !profile.hideBranding })}
                              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
                                profile.hideBranding ? 'bg-primary' : 'bg-secondary border border-border'
                              }`}
                            >
                              <span
                                className={`pointer-events-none block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                  profile.hideBranding ? 'translate-x-6' : 'translate-x-1'
                                }`}
                              />
                            </button>
                          </div>

                          {/* SEO & Social Share Preview */}
                          <div className="py-4 space-y-3">
                            <div>
                              <h3 className="text-sm font-bold text-foreground">SEO &amp; Social Share Preview</h3>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                Customize how your link appears when shared on WhatsApp, X, or Google.
                              </p>
                            </div>

                            <div className="grid grid-cols-1 gap-3 p-3.5 rounded-2xl bg-secondary/50 border border-border">
                              <div>
                                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">Meta Title</label>
                                <input
                                  type="text"
                                  value={profile.seo?.title || ''}
                                  onChange={(e) =>
                                    setProfile({ ...profile, seo: { ...profile.seo, title: e.target.value } })
                                  }
                                  placeholder={`${profile.displayName || profile.username} | LinkFlow`}
                                  className="w-full h-9 px-3 rounded-xl bg-background border border-border text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">Meta Description</label>
                                <textarea
                                  rows={2}
                                  value={profile.seo?.description || ''}
                                  onChange={(e) =>
                                    setProfile({ ...profile, seo: { ...profile.seo, description: e.target.value } })
                                  }
                                  placeholder={profile.bio || 'All my links, socials, and projects in one place.'}
                                  className="w-full p-3 rounded-xl bg-background border border-border text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                                />
                              </div>

                              {/* Live Share Card Preview */}
                              <div className="p-3 rounded-xl bg-background border border-border space-y-1">
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                  Live Share Card Preview
                                </span>
                                <p className="text-xs font-bold text-primary truncate">
                                  {profile.seo?.title?.trim() || `${profile.displayName || profile.username || 'creator'} | LinkFlow`}
                                </p>
                                <p className="text-[11px] text-muted-foreground line-clamp-2">
                                  {profile.seo?.description?.trim() || profile.bio || 'All my links, socials, and projects in one place.'}
                                </p>
                                <p className="text-[10px] font-mono text-muted-foreground/70 truncate">
                                  link-flow-program.vercel.app/{profile.username || '...'}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Danger Zone: Delete Account */}
                          <div className="py-4">
                            <h3 className="text-sm font-bold text-red-400 mb-1">Danger Zone</h3>
                            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} mb-3`}>
                              Permanently delete your profile and all associated links. This action is irreversible.
                            </p>
                            <button
                              onClick={handleDeleteAccount}
                              className={`${isDark ? 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20' : 'bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 shadow-sm'} px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 active:scale-95 animate-pulse hover:animate-none`}
                            >
                              <Trash2 size={14} />
                              Delete My Account
                            </button>
                          </div>
                        </div>
                      </section>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Live Preview */}
        {(isLargeScreen || view === 'preview') && (
          <div className={`lg:sticky lg:top-20 lg:self-start flex items-start justify-center pt-4 ${view === 'edit' ? 'hidden lg:flex' : 'flex w-full'}`}>
            {(() => {
              const previewProfile = debouncedProfile;
              return (
                <div className={`relative w-full max-w-full lg:max-w-[360px] xl:max-w-[400px] h-[calc(100vh-8rem)] lg:h-auto lg:aspect-[9/19] bg-slate-950/20 lg:bg-slate-950 rounded-[2rem] lg:rounded-[3rem] border-0 lg:border-[12px] border-slate-950 ${isDark ? 'shadow-2xl shadow-indigo-500/5 ring-indigo-500/10' : 'shadow-2xl shadow-slate-400/30 ring-slate-300/80'} overflow-hidden ring-0 lg:ring-4`}>
                  {/* Dynamic Island / Notch Mockup */}
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-7 bg-slate-900 rounded-full z-20 hidden lg:flex items-center justify-between px-2 shadow-inner">
                    <div className="w-2 h-2 rounded-full bg-slate-800/80"></div>
                    <div className="w-3 h-3 rounded-full bg-indigo-900/40 border border-slate-700/50"></div>
                  </div>

                  <div
                    className="w-full h-full overflow-y-auto px-3 sm:px-8 pt-8 lg:pt-16 text-center scrollbar-hide relative"
                    style={{
                      background: previewProfile.theme.backgroundGradient || previewProfile.theme.backgroundColor,
                      backgroundColor: previewProfile.theme.backgroundColor,
                      color: previewProfile.theme.textColor,
                      fontFamily: getProfileFontFamily(previewProfile.theme.fontFamily),
                    }}
                  >
                    {/* Background Image Layer if present */}
                    {previewProfile.theme.backgroundImageUrl && (
                      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                        <div
                          className="absolute inset-0 bg-cover bg-center transition-all duration-300"
                          style={{
                            backgroundImage: `url(${previewProfile.theme.backgroundImageUrl})`,
                            filter: previewProfile.theme.backgroundBlur ? `blur(${previewProfile.theme.backgroundBlur}px)` : 'none',
                            transform: previewProfile.theme.backgroundBlur ? 'scale(1.08)' : 'none',
                          }}
                        />
                        {/* Dimmer overlay */}
                        <div
                          className="absolute inset-0 transition-opacity duration-300"
                          style={{
                            backgroundColor: '#000000',
                            opacity: typeof previewProfile.theme.backgroundOverlay === 'number' ? previewProfile.theme.backgroundOverlay : 0.35,
                          }}
                        />
                      </div>
                    )}

                    <div className="relative z-10">
                      <div className="relative w-24 h-24 mx-auto mb-4">
                        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 rounded-full animate-spin-slow opacity-30 blur-md"></div>
                        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 rounded-full animate-spin-slow"></div>
                        <motion.img
                          key={previewProfile.avatarUrl}
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: 0.1, duration: 0.5 }}
                          src={previewProfile.avatarUrl}
                          alt="Avatar"
                          className="absolute inset-[3px] w-[calc(100%-6px)] h-[calc(100%-6px)] rounded-full object-cover shadow-xl"
                          style={{ border: `3px solid ${previewProfile.theme.backgroundColor}` }}
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <motion.h1
                        initial={{ y: 10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.15, duration: 0.4 }}
                        className="text-xl font-extrabold mb-1 tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-gradient"
                      >
                        {previewProfile.displayName}
                      </motion.h1>
                      <motion.p
                        initial={{ y: 8, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2, duration: 0.4 }}
                        className="text-xs opacity-60 mb-4 font-semibold tracking-wide"
                      >
                        @{previewProfile.username}
                      </motion.p>
                      <motion.p
                        initial={{ y: 10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.25, duration: 0.4 }}
                        className="text-sm opacity-80 mb-6 max-w-xs mx-auto leading-relaxed whitespace-pre-wrap select-none"
                        style={{ color: previewProfile.theme.textColor }}
                      >
                        {previewProfile.bio || "Your bio will appear here..."}
                      </motion.p>
                      <div className="space-y-4 relative z-10">
                        {/* Social Icons Row */}
                        {previewProfile.links.filter(l => l.isActive !== false && !l.embed && (l.display === 'icon' || (l.display !== 'card' && previewProfile.socialLinksStyle === 'grid' && l.icon !== 'globe'))).length > 0 && (
                          <div className="flex flex-wrap justify-center gap-3 mb-6">
                            {previewProfile.links
                              .filter(l => l.isActive !== false && !l.embed && (l.display === 'icon' || (l.display !== 'card' && previewProfile.socialLinksStyle === 'grid' && l.icon !== 'globe')))
                              .map((link, idx) => {
                                const Icon = ICON_MAP[link.icon] || Globe;
                                const animProps = getAnimationProps(link.animation, previewProfile.theme.buttonColor);
                                return (
                                  <motion.a
                                    key={idx}
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    whileHover={{ scale: 1.15, y: -2, boxShadow: "0 8px 12px -3px rgba(99, 102, 241, 0.25)" }}
                                    {...animProps}
                                    href={link.url}
                                    target={/^(mailto:|tel:)/.test(link.url) ? '_self' : '_blank'}
                                    rel="noopener noreferrer"
                                    className={`w-10 h-10 flex items-center justify-center relative overflow-hidden group transition-all ${getSocialIconStyleClasses(previewProfile.theme.buttonStyle)}`}
                                    style={{ backgroundColor: previewProfile.theme.buttonColor, color: previewProfile.theme.buttonTextColor }}
                                  >
                                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                    {link.thumbnailUrl ? (
                                      <img src={link.thumbnailUrl} alt={link.title} className="w-5 h-5 rounded-full object-cover relative z-10" />
                                    ) : (
                                      <Icon size={18} className="relative z-10" />
                                    )}
                                  </motion.a>
                                );
                              })}
                          </div>
                        )}

                        {/* Interactive Action Pills Preview */}
                        {((previewProfile.upiTip?.enabled && previewProfile.upiTip?.upiId) || previewProfile.contactFormEnabled || previewProfile.vcard?.enabled || previewProfile.showFlowCardOnPublic) && (
                          <div className="flex flex-wrap items-center justify-center gap-1.5 mb-4">
                            {previewProfile.upiTip?.enabled && previewProfile.upiTip?.upiId && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border border-current/20 bg-current/10">
                                <Coffee size={11} aria-hidden="true" />
                                <span>{previewProfile.upiTip.label || 'Buy me a chai'}</span>
                              </span>
                            )}
                            {previewProfile.contactFormEnabled && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border border-current/20 bg-current/10">
                                <MessageSquare size={11} aria-hidden="true" />
                                <span>Message</span>
                              </span>
                            )}
                            {previewProfile.vcard?.enabled && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border border-current/20 bg-current/10">
                                <UserPlus size={11} aria-hidden="true" />
                                <span>Save Contact</span>
                              </span>
                            )}
                            {previewProfile.showFlowCardOnPublic && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border border-current/20 bg-current/10">
                                <CreditCard size={11} aria-hidden="true" />
                                <span>Flow Card</span>
                              </span>
                            )}
                          </div>
                        )}

                        {/* Primary Links & Bar Socials */}
                        <div className="space-y-2.5">
                          <AnimatePresence mode="popLayout">
                            {previewProfile.links
                              .filter(l => isLinkCurrentlyVisible(l) && (l.type === 'header' || l.embed || l.display === 'card' || (l.display !== 'icon' && (previewProfile.socialLinksStyle === 'list' || l.icon === 'globe'))))
                              .map((link, idx) => {
                                if (link.type === 'header') {
                                  return (
                                    <div key={link.id || idx} className="flex items-center gap-2.5 pt-2.5 pb-0.5">
                                      <span className="h-px flex-1 bg-current opacity-15" />
                                      <span className="text-[10px] font-bold uppercase tracking-widest opacity-75">
                                        {link.title}
                                      </span>
                                      <span className="h-px flex-1 bg-current opacity-15" />
                                    </div>
                                  );
                                }
                                const Icon = ICON_MAP[link.icon] || Globe;
                                const animProps = getAnimationProps(link.animation, previewProfile.theme.buttonColor);

                                // If interactive player is enabled, show ONLY the player without the card and icon
                                if (link.embed && isEmbeddableUrl(link.url)) {
                                  return (
                                    <div key={link.id || idx} className="w-full my-1">
                                      <MediaEmbed url={link.url} title={link.title} autoplay={link.autoplay} embedType={link.embedType} />
                                    </div>
                                  );
                                }

                                return (
                                  <motion.a
                                    key={idx}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    whileHover={{
                                      scale: 1.02,
                                      y: -2,
                                      boxShadow: "0 10px 20px -5px rgba(99, 102, 241, 0.2), 0 8px 10px -6px rgba(99, 102, 241, 0.2)",
                                      borderColor: "rgba(99, 102, 241, 0.35)"
                                    }}
                                    whileTap={{ scale: 0.98 }}
                                    transition={{ delay: 0.3 + idx * 0.05, type: "spring", stiffness: 300, damping: 20 }}
                                    {...animProps}
                                    href={link.url}
                                    target={/^(mailto:|tel:)/.test(link.url) ? '_self' : '_blank'}
                                    rel="noopener noreferrer"
                                    className={`block w-full px-3.5 py-4 transition-all flex items-center justify-between group overflow-hidden relative ${getButtonStyleClasses(previewProfile.theme.buttonStyle)}`}
                                    style={{ backgroundColor: previewProfile.theme.buttonColor, color: previewProfile.theme.buttonTextColor }}
                                  >
                                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                                    <div className="flex items-center gap-3 relative z-10 w-full min-w-0">
                                      {link.thumbnailUrl ? (
                                        <img src={link.thumbnailUrl} alt={link.title} className="w-7 h-7 rounded-lg object-cover shadow-sm shrink-0" />
                                      ) : (
                                        <Icon size={18} className="drop-shadow-sm shrink-0" />
                                      )}
                                      <div className="text-left min-w-0 flex-1 overflow-hidden">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                          <p className="font-bold text-sm tracking-tight drop-shadow-sm leading-tight truncate">{link.title}</p>
                                          {link.badge && link.badge !== 'none' && (
                                            <span className="px-1.5 py-0.2 rounded-full text-[9px] font-extrabold uppercase tracking-wider bg-current/15 shrink-0">
                                              {link.badge}
                                            </span>
                                          )}
                                        </div>
                                        {link.description && (
                                          <p className="text-[11.5px] text-white/80 mt-1 whitespace-pre-wrap leading-tight text-left break-words">{link.description}</p>
                                        )}
                                      </div>
                                      <ExternalLink size={14} className="opacity-0 group-hover:opacity-100 transition-opacity relative z-10 shrink-0 ml-auto" />
                                    </div>
                                  </motion.a>
                                );
                              })}
                          </AnimatePresence>
                        </div>

                        {/* Email Capture Widget in Preview */}
                        {previewProfile.emailCaptureEnabled && (
                          <div className="mt-6 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                            <p className="text-xs font-bold mb-2.5 text-center opacity-90">
                              Join my newsletter & updates
                            </p>
                            <EmailCaptureWidget
                              username={previewProfile.username}
                              buttonColor={previewProfile.theme.buttonColor}
                              buttonTextColor={previewProfile.theme.buttonTextColor}
                              buttonStyle={previewProfile.theme.buttonStyle}
                            />
                          </div>
                        )}
                      </div>

                      <div className="mt-12 pt-8 border-t border-current/15">
                        <div className="flex justify-center gap-4 opacity-60">
                          {previewProfile.links.filter(l => isLinkCurrentlyVisible(l) && l.type !== 'header').slice(0, 5).map((link, idx) => {
                            const Icon = ICON_MAP[link.icon] || Globe;
                            return <Icon key={idx} size={20} />;
                          })}
                        </div>
                        {!previewProfile.hideBranding && (
                          <a
                            href="https://link-flow-program.vercel.app/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] mt-4 uppercase tracking-widest opacity-40 hover:opacity-80 transition-opacity cursor-pointer inline-block hover:underline"
                          >
                            Powered by LinkFlow
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </main>

      {/* Template Selection Modal */}
      <Dialog open={showTemplateModal} onOpenChange={(open) => { if (!open) setShowTemplateModal(false); }}>
        <AnimatePresence>
          {showTemplateModal && (
            <DialogPortal forceMount>
              <DialogOverlay asChild forceMount>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                />
              </DialogOverlay>

              <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 pointer-events-none">
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 12 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full max-w-4xl pointer-events-auto"
                >
                  <DialogContent className="max-w-4xl max-h-[88dvh] flex flex-col overflow-hidden p-0">
                    {/* Modal Header */}
                    <DialogHeader className="px-5 py-4 sm:px-6 sm:py-5 border-b border-border pr-14 shrink-0">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                          <Sparkles size={18} aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <DialogTitle className="text-lg font-bold text-foreground">
                            Template Gallery
                          </DialogTitle>
                          <DialogDescription className="mt-0.5">
                            Choose from {TEMPLATES.length} curated themes or keep your classic look
                          </DialogDescription>
                        </div>
                      </div>
                    </DialogHeader>

                    {/* Search & Category Filters */}
                    <div className="px-5 py-3.5 sm:px-6 bg-secondary/40 border-b border-border space-y-3 shrink-0">
                      <div className="relative">
                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                        <input
                          type="text"
                          value={templateSearchQuery}
                          onChange={(e) => setTemplateSearchQuery(e.target.value)}
                          placeholder="Search templates by name, vibe (e.g., dark, minimal, rose)..."
                          className="w-full h-10 pl-10 pr-16 bg-background border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all"
                        />
                        {templateSearchQuery && (
                          <button
                            type="button"
                            onClick={() => setTemplateSearchQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground hover:text-foreground"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                        {TEMPLATE_CATEGORIES.map((cat) => {
                          const isSelected = selectedTemplateCategory === cat;
                          const count = cat === 'All' ? TEMPLATES.length : TEMPLATES.filter(t => t.category === cat).length;
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setSelectedTemplateCategory(cat)}
                              className={`h-8 px-3 rounded-full whitespace-nowrap transition-all flex items-center gap-1.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isSelected
                                ? 'bg-primary text-primary-foreground shadow-xs'
                                : 'bg-background text-muted-foreground border border-border hover:text-foreground hover:bg-accent'
                                }`}
                            >
                              <span>{cat}</span>
                              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-secondary text-muted-foreground'
                                }`}>
                                {count}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Templates Grid */}
                    <div className="p-4 sm:p-6 overflow-y-auto flex-1">
                      {(() => {
                        const filtered = TEMPLATES.filter((tpl) => {
                          const matchCategory = selectedTemplateCategory === 'All' || tpl.category === selectedTemplateCategory;
                          const query = templateSearchQuery.trim().toLowerCase();
                          const matchQuery =
                            !query ||
                            tpl.name.toLowerCase().includes(query) ||
                            tpl.description.toLowerCase().includes(query) ||
                            tpl.category.toLowerCase().includes(query);
                          return matchCategory && matchQuery;
                        });

                        if (filtered.length === 0) {
                          return (
                            <div className="py-16 text-center">
                              <Palette size={32} className="mx-auto text-muted-foreground mb-2" aria-hidden="true" />
                              <p className="text-sm font-semibold text-foreground">No templates found</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Try another search term or select a different category
                              </p>
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={() => {
                                  setSelectedTemplateCategory('All');
                                  setTemplateSearchQuery('');
                                }}
                                className="mt-4"
                              >
                                Reset Filters
                              </Button>
                            </div>
                          );
                        }

                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                            {filtered.map((tpl) => {
                              const active = isTemplateActive(tpl.theme, profile.theme);
                              return (
                                <div
                                  key={tpl.id}
                                  className={`group relative rounded-2xl border transition-all flex flex-col justify-between overflow-hidden p-3.5 ${active
                                    ? 'border-primary bg-primary/5 ring-2 ring-primary/30 shadow-md'
                                    : 'border-border bg-secondary/30 hover:border-primary/40 hover:bg-secondary/60 hover:shadow-sm'
                                    }`}
                                >
                                  <div>
                                    {/* Mini Preview */}
                                    <div
                                      className="w-full aspect-[16/10] rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 border border-black/10 dark:border-white/10 relative overflow-hidden mb-3"
                                      style={{ backgroundColor: tpl.theme.backgroundColor }}
                                    >
                                      <div className="w-5 h-5 rounded-full p-[1.5px] bg-gradient-to-tr from-indigo-500 to-pink-500 shadow-xs">
                                        <div className="w-full h-full rounded-full opacity-80" style={{ backgroundColor: tpl.theme.buttonColor }} />
                                      </div>
                                      <div
                                        className="w-16 h-1.5 rounded-full opacity-75 mb-0.5"
                                        style={{ backgroundColor: tpl.theme.textColor }}
                                      />
                                      {[1, 0.9, 0.78].map((op, i) => (
                                        <div
                                          key={i}
                                          className={`${i === 2 ? 'w-3/4' : 'w-full'} h-2.5 flex items-center px-1.5 ${getButtonStyleClasses(tpl.theme.buttonStyle)}`}
                                          style={{ backgroundColor: tpl.theme.buttonColor, opacity: op }}
                                        >
                                          <div
                                            className="w-10 h-1 rounded-full opacity-70"
                                            style={{ backgroundColor: tpl.theme.buttonTextColor }}
                                          />
                                        </div>
                                      ))}
                                    </div>

                                    {/* Template Info */}
                                    <div className="space-y-1 mb-3">
                                      <div className="flex items-center justify-between gap-1.5">
                                        <h3 className="text-sm font-bold text-foreground truncate">{tpl.name}</h3>
                                        {tpl.badge && (
                                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 border ${tpl.badge === 'Default'
                                            ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/25'
                                            : 'bg-primary/10 text-primary border-primary/20'
                                            }`}>
                                            {tpl.badge}
                                          </span>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                        <span className="font-medium text-primary">{tpl.category}</span>
                                        <span>•</span>
                                        <span className="capitalize">{tpl.theme.buttonStyle || 'rounded'}</span>
                                      </div>
                                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                        {tpl.description}
                                      </p>
                                    </div>
                                  </div>

                                  <Button
                                    type="button"
                                    size="sm"
                                    variant={active ? 'default' : 'outline'}
                                    onClick={() => {
                                      setProfile({ ...profile, theme: { ...tpl.theme } });
                                      setShowTemplateModal(false);
                                    }}
                                    className="w-full h-9 rounded-xl text-xs font-semibold"
                                  >
                                    {active ? (
                                      <>
                                        <Check size={13} aria-hidden="true" />
                                        <span>Active Theme</span>
                                      </>
                                    ) : (
                                      <>
                                        <Sparkles size={13} aria-hidden="true" />
                                        <span>Apply Theme</span>
                                      </>
                                    )}
                                  </Button>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })()}
                    </div>

                    {/* Modal Footer */}
                    <div className="px-5 py-3.5 sm:px-6 bg-secondary/40 border-t border-border flex items-center justify-between text-xs text-muted-foreground shrink-0">
                      <span>{TEMPLATES.length} curated themes available</span>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setShowTemplateModal(false)}
                        className="px-5"
                      >
                        Done
                      </Button>
                    </div>
                  </DialogContent>
                </motion.div>
              </div>
            </DialogPortal>
          )}
        </AnimatePresence>
      </Dialog>

      {/* Choose Username Modal */}
      {!loading && !isFetching && user && profile.username && profile.username === user.uid && (
        <div className="fixed inset-0 z-[110] bg-[#090d16] flex items-center justify-center p-4 overflow-hidden">
          {/* Radial Mesh Glows */}
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/30 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-900/30 blur-[120px]" />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-md bg-slate-900/40 border border-white/10 backdrop-blur-xl p-8 rounded-3xl shadow-2xl text-center"
          >
            <div className="w-16 h-16 mx-auto mb-6 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <User size={32} />
            </div>

            <h2 className="text-2xl font-extrabold text-white mb-2 tracking-tight">Choose your Handle</h2>
            <p className="text-sm text-slate-400 mb-6 leading-relaxed">
              Create your unique custom link to share your social profiles and projects with the world.
            </p>

            <div className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Desired Username</label>
                <div className="relative flex items-center bg-slate-950/60 border border-white/10 rounded-2xl focus-within:border-indigo-500/50 transition-all p-3 shadow-inner">
                  <span className="text-slate-600 font-bold select-none text-xs pr-1">link-flow-program.vercel.app/</span>
                  <input
                    type="text"
                    value={newUsername}
                    onChange={(e) => {
                      const val = e.target.value.toLowerCase().replace(/[^\w-]/g, '');
                      setNewUsername(val);
                    }}
                    placeholder="your-name"
                    className="bg-transparent border-0 outline-none w-full text-white font-extrabold placeholder:text-slate-800 focus:ring-0 p-0 text-xs"
                  />
                </div>
              </div>

              {/* Availability Status Indicators */}
              <div className="min-h-[24px] px-1 text-xs">
                {usernameStatus === 'checking' && (
                  <span className="text-indigo-400 flex items-center gap-1.5 font-semibold animate-pulse">
                    <span className="w-3 h-3 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin inline-block"></span>
                    Checking availability...
                  </span>
                )}
                {usernameStatus === 'available' && (
                  <span className="text-green-400 flex items-center gap-1.5 font-bold">
                    <Check size={14} className="stroke-[3]" />
                    Username is available!
                  </span>
                )}
                {usernameStatus === 'taken' && (
                  <span className="text-red-400 flex items-center gap-1.5 font-bold">
                    <AlertCircle size={14} className="stroke-[2.5]" />
                    Username is already taken.
                  </span>
                )}
                {usernameStatus === 'invalid' && (
                  <span className="text-amber-400 flex items-center gap-1.5 font-semibold">
                    <AlertCircle size={14} />
                    Min 3 characters, letters & hyphens only.
                  </span>
                )}
              </div>

              <button
                onClick={handleSaveUsername}
                disabled={usernameStatus !== 'available' || isSaving}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-extrabold py-3.5 px-6 rounded-2xl shadow-xl shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-[0.98] transition-all disabled:opacity-30 disabled:scale-100 disabled:pointer-events-none mt-2"
              >
                {isSaving ? 'Configuring account...' : 'Claim & Launch Dashboard →'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Save Success Toast */}
      {showSaveToast && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/10"
        >
          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
            <Check size={14} className="text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold">Profile Saved!</span>
            <span className="text-[10px] text-slate-400">Your public link is live and updated.</span>
          </div>
        </motion.div>
      )}
      {/* Error Toast */}
      {showErrorToast && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] bg-red-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-red-500/20"
        >
          <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
            <AlertCircle size={14} className="text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold">Save Failed</span>
            <span className="text-[10px] text-red-200">{saveError}</span>
          </div>
        </motion.div>
      )}

      {/* Custom Delete Account Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 overflow-hidden">
            {/* Radial Mesh Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-red-900/10 blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-slate-900/10 blur-[120px]" />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-slate-900/40 border border-red-500/20 backdrop-blur-xl p-8 rounded-3xl shadow-2xl text-center"
            >
              <div className="w-16 h-16 mx-auto mb-6 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 shadow-lg shadow-red-500/10">
                <Trash2 size={32} className="animate-pulse" />
              </div>

              <h2 className="text-2xl font-extrabold text-white mb-2 tracking-tight">Wipe Your Account?</h2>
              <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                This will permanently delete your shortlink, links, stats, and configurations from our systems. <strong>This cannot be undone.</strong>
              </p>

              <div className="space-y-4 mb-6">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest text-left">
                  Type <span className="text-red-500 font-black">DELETE</span> to confirm
                </label>
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="Type DELETE"
                  className="w-full bg-slate-950/50 border border-white/10 rounded-2xl px-5 py-3.5 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 placeholder:text-slate-700 text-center tracking-widest uppercase transition-all"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 bg-slate-800/50 hover:bg-slate-800 text-slate-300 font-bold py-3.5 px-6 rounded-2xl border border-white/5 transition-all active:scale-95 text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={executeDeleteAccount}
                  disabled={deleteConfirmText.trim().toUpperCase() !== 'DELETE'}
                  className="flex-1 bg-red-600 hover:bg-red-500 disabled:opacity-30 text-white font-bold py-3.5 px-6 rounded-2xl transition-all active:scale-95 shadow-lg shadow-red-600/20 disabled:pointer-events-none text-sm"
                >
                  Wipe Data
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Custom Reset Analytics Confirmation Modal */}
      <AnimatePresence>
        {showResetConfirmModal && (
          <div className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 overflow-hidden">
            {/* Radial Mesh Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-rose-900/10 blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-slate-900/10 blur-[120px]" />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-slate-900/40 border border-rose-500/20 backdrop-blur-xl p-8 rounded-3xl shadow-2xl text-center"
            >
              <div className="w-16 h-16 mx-auto mb-6 bg-rose-500/10 rounded-2xl flex items-center justify-center text-rose-400 shadow-lg shadow-rose-500/10">
                <RotateCcw size={32} className={isResettingAnalytics ? "animate-spin" : "animate-pulse"} />
              </div>

              <h2 className="text-2xl font-extrabold text-white mb-2 tracking-tight font-sans">Reset Click Counts?</h2>
              <p className="text-sm text-slate-400 mb-6 leading-relaxed font-sans">
                This will permanently reset all click analytics for your links to zero. <strong>This cannot be undone.</strong>
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowResetConfirmModal(false)}
                  className="flex-1 bg-slate-800/50 hover:bg-slate-800 text-slate-300 font-bold py-3.5 px-6 rounded-2xl border border-white/5 transition-all active:scale-95 text-sm font-sans"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await handleResetAnalytics();
                    setShowResetConfirmModal(false);
                  }}
                  disabled={isResettingAnalytics}
                  className="flex-1 bg-rose-600 hover:bg-rose-500 disabled:opacity-30 text-white font-bold py-3.5 px-6 rounded-2xl transition-all active:scale-95 shadow-lg shadow-rose-600/20 disabled:pointer-events-none text-sm font-sans"
                >
                  {isResettingAnalytics ? 'Resetting...' : 'Reset All'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Account Deleted Success Toast */}
      <AnimatePresence>
        {showDeleteToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-red-500/20 max-w-md w-[calc(100%-2rem)]"
          >
            <div className="w-10 h-10 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center shrink-0">
              <Trash2 size={18} className="text-red-500 animate-bounce" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-sm font-bold text-white">Account Permanently Deleted</span>
              <span className="text-[11px] text-slate-400 mt-0.5 font-medium leading-normal">All your profile configurations have been securely wiped. You can register as a new user.</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Claimed Taken Warning Toast */}
      <AnimatePresence>
        {claimedTakenAlert && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-amber-500/20 max-w-md w-[calc(100%-2rem)]"
          >
            <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/20 rounded-full flex items-center justify-center shrink-0">
              <AlertCircle size={18} className="text-amber-500 animate-pulse" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-sm font-bold text-white">Handle Already Claimed</span>
              <span className="text-[11px] text-slate-400 mt-0.5 font-medium leading-normal">{claimedTakenAlert}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Interactive Crop & Frame Modal */}
      <BackgroundCropModal
        isOpen={showCropModal}
        onClose={() => {
          setShowCropModal(false);
          setRawCropImage(null);
        }}
        rawImage={rawCropImage}
        onUploadSuccess={(url) => {
          setProfile((prev) => ({
            ...prev,
            theme: {
              ...prev.theme,
              backgroundImageUrl: url,
            },
          }));
          setShowCropModal(false);
          setRawCropImage(null);
        }}
        cloudName={import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || ''}
        uploadPreset={import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || ''}
        oldImageUrl={profile.theme.backgroundImageUrl}
      />

      {/* QR Code Generator Modal */}
      <QRCodeModal
        isOpen={showQRModal}
        onClose={() => setShowQRModal(false)}
        username={profile.username}
        profileUrl={`${window.location.origin}/${profile.username}?src=qr`}
        avatarUrl={profile.avatarUrl}
      />

      {/* AI Bio Generator Modal */}
      <BioGeneratorModal
        isOpen={showBioModal}
        onClose={() => setShowBioModal(false)}
        displayName={profile.displayName}
        onApplyBio={(newBio) => {
          setProfile((prev) => ({ ...prev, bio: newBio }));
        }}
      />
    </div>
  );
}

