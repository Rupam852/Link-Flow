import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Check,
  Globe,
  Github,
  Instagram,
  Zap,
  Palette,
  Layout,
  ChevronDown,
  ArrowRight,
  MousePointerClick,
  AlertCircle,
  X,
  Play,
  Pause,
  CreditCard,
  QrCode,
  TrendingUp,
  Coffee,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import ThemeToggleButton from './ThemeToggleButton';
import { Button } from './ui/button';
import {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';

interface LandingPageProps {
  onLogin: () => void;
  loginError?: string;
  clearLoginError?: () => void;
}

const PRESET_THEMES = [
  {
    name: 'Midnight Slate',
    tag: 'Popular',
    backgroundColor: '#0f172a',
    textColor: '#f8fafc',
    buttonColor: '#334155',
    buttonTextColor: '#f8fafc',
    bio: 'Full-stack creator & designer. Building tools for the modern web.',
  },
  {
    name: 'Obsidian Pro',
    tag: 'Minimal',
    backgroundColor: '#09090b',
    textColor: '#fafafa',
    buttonColor: '#18181b',
    buttonTextColor: '#f4f4f5',
    bio: 'Product engineer & indie maker. Shipping fast every week.',
  },
  {
    name: 'Warm Sunset',
    tag: 'Creator',
    backgroundColor: '#fff7ed',
    textColor: '#431407',
    buttonColor: '#c2410c',
    buttonTextColor: '#fff7ed',
    bio: 'Travel photographer & storyteller sharing visual journals.',
  },
  {
    name: 'Sage Botanical',
    tag: 'Calm',
    backgroundColor: '#f2f6f3',
    textColor: '#143322',
    buttonColor: '#1b4332',
    buttonTextColor: '#f0fdf4',
    bio: 'Wellness coach, writer & podcast host.',
  },
];

const DEMO_SLIDES = [
  {
    step: '01',
    title: 'Organize Links, Sections & Embeds',
    desc: 'Drag-and-drop links, add section headers, schedule launches, and embed YouTube or Spotify players right on your page.',
    accent: 'from-indigo-500 to-purple-500',
    badge: 'Workspace Editor',
  },
  {
    step: '02',
    title: 'Design Your 3D Flow Card',
    desc: 'Create an ATM-style digital visiting card with a scannable QR code, luxury back patterns, and instant JPEG or CR80 PDF export.',
    accent: 'from-emerald-500 to-teal-500',
    badge: 'Flow Card Studio',
  },
  {
    step: '03',
    title: 'Track Views, CTR & Traffic Sources',
    desc: 'Monitor real-time profile views, click-through rate, Instagram vs QR scans, and collect collab inquiries in one inbox.',
    accent: 'from-amber-500 to-orange-500',
    badge: 'Live Insights',
  },
];

const ROLE_USE_CASES = [
  {
    id: 'developers',
    label: 'Developers',
    headline: 'Showcase repos, demos & your digital dev card.',
    points: [
      'Auto-detected GitHub, X & portfolio links with clean section headers',
      '3D Flow Card with GitHub handle & vCard QR for hackathons and meetups',
      'Obsidian Pro & Dracula Dark themes with Tech Mono typography',
    ],
  },
  {
    id: 'creators',
    label: 'Creators',
    headline: 'Turn bio traffic into subscribers & brand collabs.',
    points: [
      'Direct Collab & Inquiry drawer delivered straight to your dashboard inbox',
      'Scheduled links & Highlight badges (New, Featured, Limited) for launches',
      'Dynamic WhatsApp & X link preview metadata for higher click-through',
    ],
  },
  {
    id: 'musicians',
    label: 'Musicians',
    headline: 'Let fans stream your tracks without leaving your page.',
    points: [
      'Built-in YouTube video & minimal Spotify audio card embeds',
      'Custom Aurora Glass & Velvet Indigo themes with blurred cover art',
      'High-res branded QR posters for gig flyers, merch & stage screens',
    ],
  },
  {
    id: 'freelancers',
    label: 'Freelancers',
    headline: 'Accept UPI tips, share contacts & win client leads.',
    points: [
      'One-tap UPI Tip card with scannable QR & instant UPI ID copy',
      'Downloadable CR80 PDF Flow Card for physical PVC/NFC printing',
      'One-tap vCard (.vcf) contact saving & PIN-locked client portals',
    ],
  },
] as const;

const COMPARISON_ROWS = [
  { feature: 'Unlimited Links & Section Headers', linkflow: true, others: true },
  { feature: 'Real-Time Views, CTR & Source Analytics', linkflow: true, others: 'Paid Pro' },
  { feature: 'YouTube & Spotify Interactive Embeds', linkflow: true, others: 'Paid Pro' },
  { feature: '3D Flow Card (JPEG & CR80 Print PDF)', linkflow: true, others: false },
  { feature: 'UPI Tip Card, Collab Inbox & vCard', linkflow: true, others: 'Paid Pro' },
  { feature: 'PIN-Locked Links & Scheduled Visibility', linkflow: true, others: 'Paid Pro' },
  { feature: 'Hide Branding & Custom SEO Meta Tags', linkflow: true, others: 'Paid Pro' },
];

const FAQS = [
  {
    question: 'Is LinkFlow completely free to use?',
    answer:
      'Yes! LinkFlow provides full customization, unlimited links, Flow Card JPEG/PDF export, real-time analytics, and multimedia embeds 100% free with no hidden paywalls.',
  },
  {
    question: 'What is Flow Card and how does it work?',
    answer:
      'Flow Card is your digital ATM-style visiting card inside the Profile tab. Add your details, pick a luxury back pattern, flip it in 3D, and export as high-res JPEG or print-ready CR80 PDF.',
  },
  {
    question: 'How do I claim my custom username?',
    answer:
      'Type your desired handle in the claim bar above and click Claim Link. After signing in with Google, your unique URL is reserved instantly.',
  },
  {
    question: 'Can I embed YouTube videos or Spotify tracks?',
    answer:
      'Yes! Toggle Embed Interactive Player on any YouTube or Spotify link card to play video or compact audio directly inside your profile.',
  },
  {
    question: 'Does LinkFlow support both Light and Dark mode?',
    answer:
      'Yes! The website opens in clean Light Mode by default and lets you switch to Dark Mode anytime using the header toggle.',
  },
];

export default function LandingPage({ onLogin, loginError, clearLoginError }: LandingPageProps) {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [activeThemeIdx, setActiveThemeIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);
  const [activeRoleIdx, setActiveRoleIdx] = useState(0);
  const [demoSlideIdx, setDemoSlideIdx] = useState(0);
  const [isDemoPlaying, setIsDemoPlaying] = useState(true);
  const [miniCardFlipped, setMiniCardFlipped] = useState(false);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeTheme = PRESET_THEMES[activeThemeIdx];

  // Auto-advance interactive video walkthrough when modal is open
  useEffect(() => {
    if (!showDemoModal || !isDemoPlaying) return;
    const timer = setInterval(() => {
      setDemoSlideIdx((prev) => (prev + 1) % DEMO_SLIDES.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [showDemoModal, isDemoPlaying]);

  // Real-time username availability check
  useEffect(() => {
    const trimmed = username.trim().toLowerCase();
    if (!trimmed || trimmed.length < 3 || !/^[a-z0-9-]+$/.test(trimmed)) {
      setUsernameStatus('idle');
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      return;
    }

    setUsernameStatus('checking');
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    debounceTimer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/profiles/${trimmed}`);
        if (res.status === 404) {
          setUsernameStatus('available');
        } else if (res.ok) {
          setUsernameStatus('taken');
        } else {
          setUsernameStatus('idle');
        }
      } catch {
        setUsernameStatus('idle');
      }
    }, 550);

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [username]);

  const handleClaim = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUsername = username.trim().toLowerCase();

    if (!trimmedUsername) {
      setError('Please enter a username to claim your link.');
      return;
    }
    if (trimmedUsername.length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (!/^[a-z0-9-]+$/.test(trimmedUsername)) {
      setError('Username can only contain letters, numbers, and hyphens.');
      return;
    }
    if (usernameStatus === 'taken') {
      setError('This username is already taken. Please choose another.');
      return;
    }
    if (usernameStatus === 'checking') {
      setError('Please wait while we check availability...');
      return;
    }

    sessionStorage.setItem('claimedUsername', trimmedUsername);
    onLogin();
  };

  return (
    <div className="relative min-h-screen bg-background text-foreground font-sans overflow-x-clip selection:bg-primary selection:text-primary-foreground transition-colors duration-300">
      {/* Subtle Ambient Mesh Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -left-32 w-[36rem] h-[36rem] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute top-1/3 -right-32 w-[30rem] h-[30rem] rounded-full bg-purple-500/10 blur-[120px]" />
      </div>

      {/* Floating Modern Glassmorphic Navbar */}
      <header className="sticky top-3 z-40 px-3 sm:px-6">
        <div className="max-w-5xl mx-auto h-14 px-3 sm:px-4 rounded-2xl border border-border/80 bg-background/75 backdrop-blur-2xl shadow-lg shadow-black/[0.04] dark:shadow-black/30 flex items-center justify-between gap-3">
          <a href="#" className="flex items-center gap-2.5 shrink-0 pl-1">
            <img
              src="/favicon.png"
              alt="LinkFlow Logo"
              className="w-8 h-8 rounded-xl border border-border object-cover shadow-xs"
            />
            <span className="font-extrabold text-base sm:text-lg tracking-tight text-foreground">
              LinkFlow
            </span>
          </a>

          <nav
            aria-label="Landing navigation"
            className="hidden md:flex items-center gap-1 p-1 rounded-full bg-secondary/60 border border-border/60 text-xs font-semibold text-muted-foreground"
          >
            <a
              href="#features"
              className="px-3.5 py-1.5 rounded-full hover:bg-background hover:text-foreground hover:shadow-xs transition-all"
            >
              Features
            </a>
            <a
              href="#themes"
              className="px-3.5 py-1.5 rounded-full hover:bg-background hover:text-foreground hover:shadow-xs transition-all"
            >
              Themes
            </a>
            <a
              href="#faq"
              className="px-3.5 py-1.5 rounded-full hover:bg-background hover:text-foreground hover:shadow-xs transition-all"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <ThemeToggleButton className="h-9 rounded-full" />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onLogin}
              className="hidden sm:inline-flex h-9 px-3.5 rounded-full text-xs"
            >
              Sign In
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={onLogin}
              className="h-9 px-4 rounded-full text-xs font-semibold shadow-sm"
            >
              <span>Get Started</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-16 sm:pb-24">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-foreground leading-[1.08]"
          >
            One clean link for{' '}
            <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
              everything you share.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-sm sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed"
          >
            Build a fast, customizable bio-link page with embedded media, an interactive 3D Flow Card,
            UPI tips, and live traffic analytics — free forever.
          </motion.p>

          {/* Interactive Username Claim Bar */}
          <motion.form
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleClaim}
            className="max-w-xl mx-auto pt-2"
          >
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 rounded-2xl bg-popover border border-border shadow-lg">
              <div className="flex items-center flex-1 min-w-0 px-3 h-11 rounded-xl bg-secondary/50">
                <span className="text-xs sm:text-sm font-semibold text-muted-foreground shrink-0 select-none">
                  linkflow.app/
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                    setError('');
                  }}
                  placeholder="yourname"
                  className="w-full bg-transparent text-sm font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none ml-0.5 min-w-0"
                />
                {usernameStatus === 'checking' && (
                  <span className="text-[11px] font-semibold text-muted-foreground shrink-0 ml-2">Checking...</span>
                )}
                {usernameStatus === 'available' && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-500 shrink-0 ml-2">
                    <Check size={12} aria-hidden="true" /> Available
                  </span>
                )}
                {usernameStatus === 'taken' && (
                  <span className="text-[11px] font-bold text-destructive shrink-0 ml-2">Taken</span>
                )}
              </div>

              <Button type="submit" className="h-11 px-6 rounded-xl text-xs sm:text-sm font-semibold shrink-0">
                <span>Claim Link</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Button>
            </div>
            {error && (
              <p className="text-xs text-destructive font-medium mt-2">{error}</p>
            )}
          </motion.form>

          {/* Secondary Action: Watch Interactive Demo */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="flex flex-wrap items-center justify-center gap-4 pt-1"
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setDemoSlideIdx(0);
                setIsDemoPlaying(true);
                setShowDemoModal(true);
              }}
              className="h-9 px-4 rounded-full text-xs font-semibold gap-2"
            >
              <Play size={12} className="text-primary fill-primary" aria-hidden="true" />
              <span>Watch Interactive Tour</span>
            </Button>
            <Button asChild variant="ghost" size="sm" className="h-9 px-3.5 rounded-full text-xs font-semibold">
              <a href="/rupam-bairagya" target="_blank" rel="noopener noreferrer">
                <span>View Live Example</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </Button>
            <span className="text-xs text-muted-foreground flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-emerald-500" aria-hidden="true" />
              No credit card required
            </span>
          </motion.div>
        </div>

        {/* Hero Floating Showcase: Live Phone + Interactive Flow Card + Analytics */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 sm:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
        >
          {/* Left Floating Card: Live Analytics Preview */}
          <div className="hidden lg:flex lg:col-span-3 flex-col gap-4">
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="p-5 rounded-3xl border border-border bg-popover/90 backdrop-blur-xl shadow-lg space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">Live Insights</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  +28.4% CTR
                </span>
              </div>
              <div className="text-3xl font-extrabold text-foreground">14,820</div>
              <div className="space-y-2 pt-1">
                {[
                  { label: 'Instagram', pct: 62, color: 'bg-pink-500' },
                  { label: 'QR Scans', pct: 24, color: 'bg-indigo-500' },
                  { label: 'Direct', pct: 14, color: 'bg-emerald-500' },
                ].map((s) => (
                  <div key={s.label} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-medium text-foreground">{s.label}</span>
                      <span className="text-muted-foreground">{s.pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                      <div className={`h-full rounded-full ${s.color}`} style={{ width: `${s.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Center Phone Mockup */}
          <div id="themes" className="lg:col-span-6 flex flex-col items-center space-y-4">
            {/* Theme Switcher Pills */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-secondary/70 border border-border">
              {PRESET_THEMES.map((t, i) => (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => setActiveThemeIdx(i)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${activeThemeIdx === i
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                  {t.name}
                </button>
              ))}
            </div>

            {/* Phone Frame */}
            <div className="w-full max-w-[330px] rounded-[2.5rem] border-[8px] border-slate-900 dark:border-slate-800 shadow-2xl overflow-hidden transition-colors duration-500">
              <div
                className="p-6 pt-8 pb-8 text-center space-y-4 transition-colors duration-500"
                style={{ backgroundColor: activeTheme.backgroundColor, color: activeTheme.textColor }}
              >
                <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-0.5 shadow-md">
                  <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-lg">
                    L
                  </div>
                </div>
                <div>
                  <h3 className="font-bold text-base">Alex Rivera</h3>
                  <p className="text-[11px] opacity-75 mt-1 leading-relaxed">{activeTheme.bio}</p>
                </div>

                <div className="space-y-2.5 pt-1">
                  {['Portfolio & Case Studies', 'YouTube Channel', 'Book a 1:1 Call', 'Flow Card'].map((label) => (
                    <div
                      key={label}
                      className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-between shadow-sm transition-transform hover:scale-[1.02]"
                      style={{ backgroundColor: activeTheme.buttonColor, color: activeTheme.buttonTextColor }}
                    >
                      <span>{label}</span>
                      <ExternalLink size={12} className="opacity-60" aria-hidden="true" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Floating Card: Interactive 3D Mini Flow Card */}
          <div className="hidden lg:flex lg:col-span-3 flex-col gap-3">
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="space-y-2.5"
            >
              <div
                onClick={() => setMiniCardFlipped((f) => !f)}
                className="cursor-pointer select-none"
                style={{ perspective: '1000px' }}
                title="Click to flip Flow Card"
              >
                <motion.div
                  animate={{ rotateY: miniCardFlipped ? 180 : 0 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="relative w-full aspect-[1.586/1]"
                >
                  {/* Front */}
                  <div
                    style={{ backfaceVisibility: 'hidden' }}
                    className="absolute inset-0 rounded-2xl bg-gradient-to-br from-zinc-900 to-zinc-800 text-white p-4 border border-white/15 shadow-xl flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-sm font-bold">Alex Rivera</p>
                      <p className="text-[11px] text-indigo-400 font-semibold">Product Designer</p>
                    </div>
                    <div className="flex items-end justify-between">
                      <div className="text-[10px] text-zinc-400 space-y-0.5">
                        <p>alex@linkflow.app</p>
                        <p>linkflow.app/alex</p>
                      </div>
                      <div className="w-9 h-9 rounded-lg bg-white p-1 flex items-center justify-center text-slate-900">
                        <QrCode size={24} aria-hidden="true" />
                      </div>
                    </div>
                  </div>
                  {/* Back */}
                  <div
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                      backgroundImage:
                        'repeating-linear-gradient(45deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 10px)',
                    }}
                    className="absolute inset-0 rounded-2xl bg-zinc-900 text-white border border-white/15 shadow-xl flex flex-col items-center justify-center"
                  >
                    <p className="text-sm font-bold">Alex Rivera</p>
                    <p className="text-[11px] text-zinc-400">@alex</p>
                  </div>
                </motion.div>
              </div>
              <p className="text-[11px] text-muted-foreground text-center">
                Tap card to flip 3D Flow Card
              </p>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* 3-Step How It Works Strip */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              step: '01',
              title: 'Claim Your Handle',
              desc: 'Pick your unique username and sign in with Google in under 10 seconds.',
            },
            {
              step: '02',
              title: 'Customize & Build Flow Card',
              desc: 'Add links, media embeds, themes, UPI tips, and design your 3D visiting card.',
            },
            {
              step: '03',
              title: 'Share & Track Live',
              desc: 'Share on Instagram, X, or print QR/PDF cards while tracking views and CTR live.',
            },
          ].map((item, idx) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="p-5 rounded-3xl border border-border bg-secondary/25 flex items-start gap-4"
            >
              <span className="text-xs font-extrabold font-mono px-2.5 py-1 rounded-xl bg-primary/10 text-primary border border-primary/20 shrink-0">
                {item.step}
              </span>
              <div>
                <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bento Grid Features */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="max-w-2xl mb-12 space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">Everything Included</span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Built for creators, developers &amp; modern brands.
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            No bloated subscriptions. Every tool you need in one clean workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          {/* Bento 1 (Large) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="md:col-span-3 p-6 rounded-3xl border border-border bg-secondary/30 hover:bg-secondary/50 transition-colors space-y-4"
          >
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
              <Layout size={20} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">Smart Links, Sections &amp; Scheduling</h3>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
                Group links with drag-and-drop section headers, highlight launches with badges, lock exclusive links with a PIN, or schedule start/end dates.
              </p>
            </div>
          </motion.div>

          {/* Bento 2 (Large) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="md:col-span-3 p-6 rounded-3xl border border-border bg-secondary/30 hover:bg-secondary/50 transition-colors space-y-4"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center">
              <CreditCard size={20} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">3D Flow Card &amp; Print-Ready PDF</h3>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
                Generate your ATM-style digital visiting card with a QR scanner, 10 luxury back patterns, and one-click JPEG or CR80 PDF download.
              </p>
            </div>
          </motion.div>

          {/* Bento 3 */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="md:col-span-2 p-6 rounded-3xl border border-border bg-secondary/30 hover:bg-secondary/50 transition-colors space-y-3"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center">
              <Zap size={18} aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-foreground">YouTube &amp; Spotify Embeds</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Play videos and compact music cards directly inside your profile without redirecting visitors.
            </p>
          </motion.div>

          {/* Bento 4 */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="md:col-span-2 p-6 rounded-3xl border border-border bg-secondary/30 hover:bg-secondary/50 transition-colors space-y-3"
          >
            <div className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-500 flex items-center justify-center">
              <Coffee size={18} aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-foreground">UPI Tips, Collab Inbox &amp; vCard</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Accept UPI support with scannable QR, receive collab messages, and let visitors save your contact in one tap.
            </p>
          </motion.div>

          {/* Bento 5 */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="md:col-span-2 p-6 rounded-3xl border border-border bg-secondary/30 hover:bg-secondary/50 transition-colors space-y-3"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-500 flex items-center justify-center">
              <TrendingUp size={18} aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-foreground">Live Analytics &amp; Dynamic SEO</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Track views, CTR %, Instagram vs QR scans, and customize how your link previews on WhatsApp and X.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Built For Interactive Role Switcher */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="text-center mb-8 space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">Built For Everyone</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Tailored for how you create &amp; share
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-secondary/60 border border-border max-w-fit mx-auto mb-6">
          {ROLE_USE_CASES.map((role, idx) => (
            <button
              key={role.id}
              type="button"
              onClick={() => setActiveRoleIdx(idx)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeRoleIdx === idx
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {role.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {(() => {
            const activeRole = ROLE_USE_CASES[activeRoleIdx];
            return (
              <motion.div
                key={activeRole.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="p-6 sm:p-8 rounded-3xl border border-border bg-secondary/30 space-y-4"
              >
                <h3 className="text-lg sm:text-xl font-bold text-foreground">{activeRole.headline}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {activeRole.points.map((pt) => (
                    <div key={pt} className="p-3.5 rounded-2xl bg-background/80 border border-border flex items-start gap-2.5">
                      <Check size={15} className="text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                      <span className="text-xs text-muted-foreground leading-relaxed">{pt}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })()}
        </AnimatePresence>
      </section>

      {/* LinkFlow vs Others Comparison */}
      <section className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-8 space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">Why LinkFlow</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Pro features, without the monthly bill
          </h2>
        </div>

        <div className="rounded-3xl border border-border bg-secondary/25 overflow-hidden">
          <div className="grid grid-cols-12 px-5 py-3.5 bg-secondary/60 border-b border-border text-xs font-bold text-foreground">
            <div className="col-span-6 sm:col-span-7">Feature</div>
            <div className="col-span-3 sm:col-span-2 text-center text-primary">LinkFlow</div>
            <div className="col-span-3 text-center text-muted-foreground">Others</div>
          </div>
          <div className="divide-y divide-border">
            {COMPARISON_ROWS.map((row) => (
              <div key={row.feature} className="grid grid-cols-12 px-5 py-3.5 items-center text-xs">
                <div className="col-span-6 sm:col-span-7 font-medium text-foreground pr-2">{row.feature}</div>
                <div className="col-span-3 sm:col-span-2 flex justify-center">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 font-bold text-[11px]">
                    <Check size={12} aria-hidden="true" /> Free
                  </span>
                </div>
                <div className="col-span-3 text-center">
                  {row.others === true ? (
                    <Check size={15} className="mx-auto text-muted-foreground" aria-hidden="true" />
                  ) : row.others === false ? (
                    <X size={15} className="mx-auto text-muted-foreground/50" aria-hidden="true" />
                  ) : (
                    <span className="text-[11px] font-semibold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full">
                      {row.others}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Quick answers about LinkFlow, Flow Card, and customization.
          </p>
        </div>

        <div className="space-y-2.5">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-border bg-secondary/30 overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left text-sm font-semibold text-foreground hover:bg-secondary/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    size={16}
                    className={`text-muted-foreground shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''
                      }`}
                    aria-hidden="true"
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-4 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="p-8 sm:p-12 rounded-3xl border border-border bg-gradient-to-br from-primary/10 via-purple-500/10 to-secondary text-center space-y-5">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Ready to launch your LinkFlow?
          </h2>
          <p className="text-xs sm:text-base text-muted-foreground max-w-xl mx-auto">
            Join creators, developers, and founders using LinkFlow to share everything in one place.
          </p>
          <Button type="button" size="lg" onClick={onLogin} className="rounded-xl px-7 font-semibold">
            <span>Create Your Free Page</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10 relative z-10 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <img src="/favicon.png" alt="LinkFlow" className="w-8 h-8 rounded-lg border border-border object-cover" />
            <span className="font-extrabold text-lg tracking-tight text-foreground">LinkFlow</span>
          </div>

          <div className="flex flex-col items-center md:items-start gap-1.5 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-xs font-medium text-muted-foreground">
              <span>&copy; {new Date().getFullYear()} LinkFlow. All rights reserved.</span>
              <span className="opacity-40">•</span>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="hover:text-foreground transition-colors underline-offset-4 hover:underline"
              >
                Terms &amp; Conditions
              </button>
              <span className="opacity-40">•</span>
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="hover:text-foreground transition-colors underline-offset-4 hover:underline"
              >
                Privacy Policy
              </button>
            </div>
            <p className="text-xs font-medium text-muted-foreground">
              Support:{' '}
              <a
                href="mailto:rupambairagya08@gmail.com"
                className="text-primary hover:underline font-semibold"
              >
                rupambairagya08@gmail.com
              </a>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/Rupam852"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              title="GitHub"
              aria-label="GitHub"
            >
              <Github size={19} />
            </a>
            <a
              href="https://www.instagram.com/_rupambairagya_?igsh=MWNsNHFiZzE4bnQ5OQ=="
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              title="Instagram"
              aria-label="Instagram"
            >
              <Instagram size={19} />
            </a>
          </div>
        </div>
      </footer>

      {/* Interactive Product Walkthrough Modal (Video-style Auto-playing Tour) */}
      <Dialog open={showDemoModal} onOpenChange={setShowDemoModal}>
        <AnimatePresence>
          {showDemoModal && (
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
                  className="w-full max-w-xl pointer-events-auto"
                >
                  <DialogContent className="max-w-xl p-6 space-y-5 text-left">
                    <DialogHeader className="pr-8">
                      <DialogTitle className="text-base font-bold text-foreground">
                        LinkFlow Interactive Tour
                      </DialogTitle>
                      <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                        See how creators set up their page &amp; Flow Card in under 60 seconds
                      </DialogDescription>
                    </DialogHeader>

                    {(() => {
                      const slide = DEMO_SLIDES[demoSlideIdx];
                      return (
                        <div className="space-y-4">
                          <AnimatePresence mode="wait">
                            <motion.div
                              key={slide.step}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -8 }}
                              transition={{ duration: 0.25 }}
                              className={`p-6 rounded-2xl bg-gradient-to-br ${slide.accent} text-white shadow-lg space-y-3`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20">
                                  {slide.badge}
                                </span>
                                <span className="text-xs font-mono opacity-80">Step {slide.step} / 03</span>
                              </div>
                              <h3 className="text-xl font-extrabold">{slide.title}</h3>
                              <p className="text-xs sm:text-sm text-white/90 leading-relaxed">{slide.desc}</p>
                            </motion.div>
                          </AnimatePresence>

                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-1.5">
                              {DEMO_SLIDES.map((s, idx) => (
                                <button
                                  key={s.step}
                                  type="button"
                                  onClick={() => {
                                    setDemoSlideIdx(idx);
                                    setIsDemoPlaying(false);
                                  }}
                                  className={`h-2 rounded-full transition-all ${demoSlideIdx === idx ? 'w-7 bg-primary' : 'w-2 bg-secondary'
                                    }`}
                                  aria-label={`Go to step ${idx + 1}`}
                                />
                              ))}
                            </div>

                            <div className="flex items-center gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setIsDemoPlaying((p) => !p)}
                                className="h-8 px-3 text-xs gap-1.5"
                              >
                                {isDemoPlaying ? <Pause size={12} /> : <Play size={12} />}
                                <span>{isDemoPlaying ? 'Pause' : 'Play'}</span>
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => {
                                  setShowDemoModal(false);
                                  onLogin();
                                }}
                                className="h-8 px-4 text-xs"
                              >
                                Try It Now
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </DialogContent>
                </motion.div>
              </div>
            </DialogPortal>
          )}
        </AnimatePresence>
      </Dialog>

      {/* Legal Modal: Terms & Conditions / Privacy Policy */}
      <Dialog open={Boolean(legalModal)} onOpenChange={(open) => { if (!open) setLegalModal(null); }}>
        <AnimatePresence>
          {legalModal && (
            <DialogPortal forceMount>
              <DialogOverlay asChild forceMount>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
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
                  <DialogContent className="max-w-lg max-h-[85dvh] overflow-y-auto p-6 space-y-4 text-left">
                    <DialogHeader className="pr-8">
                      <DialogTitle className="text-base font-bold text-foreground">
                        {legalModal === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'}
                      </DialogTitle>
                      <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                        Last updated: {new Date().getFullYear()} • LinkFlow
                      </DialogDescription>
                    </DialogHeader>

                    {legalModal === 'terms' ? (
                      <div className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                        <p>
                          <strong className="text-foreground">1. Acceptance of Terms:</strong> By creating or using a LinkFlow page, you agree to use the service responsibly and comply with applicable laws.
                        </p>
                        <p>
                          <strong className="text-foreground">2. User Content &amp; Links:</strong> You are solely responsible for the links, media embeds, Flow Card details, and descriptions you publish on your profile. Phishing, malware, or illegal content is strictly prohibited.
                        </p>
                        <p>
                          <strong className="text-foreground">3. Availability &amp; Accounts:</strong> We reserve the right to suspend accounts that abuse rate limits or violate these terms. You may delete your account anytime from Settings.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                        <p>
                          <strong className="text-foreground">1. Information We Collect:</strong> When you sign in with Google, we store your display name, email, avatar, and the links/settings you configure for your public LinkFlow profile.
                        </p>
                        <p>
                          <strong className="text-foreground">2. Public vs Private Data:</strong> Your public bio, links, and Flow Card (when enabled) are visible to visitors. Private data such as your login email, subscriber emails, and collab inquiries are never exposed on public endpoints.
                        </p>
                        <p>
                          <strong className="text-foreground">3. Analytics &amp; Deletion:</strong> We count aggregate profile views, traffic sources, and link clicks. You can reset analytics or permanently delete your account and all data anytime in Settings.
                        </p>
                      </div>
                    )}

                    <div className="pt-2 flex justify-end">
                      <Button type="button" size="sm" onClick={() => setLegalModal(null)}>
                        Close
                      </Button>
                    </div>
                  </DialogContent>
                </motion.div>
              </div>
            </DialogPortal>
          )}
        </AnimatePresence>
      </Dialog>

      {/* Login Error Toast */}
      <AnimatePresence>
        {loginError && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className="fixed bottom-8 left-1/2 z-[100] bg-red-950/95 text-white px-5 py-4 rounded-2xl shadow-2xl flex items-center gap-3.5 border border-red-500/30 backdrop-blur-md max-w-md w-[calc(100%-2rem)]"
          >
            <div className="w-8 h-8 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center shrink-0">
              <AlertCircle size={18} />
            </div>
            <div className="flex flex-col flex-1 text-left">
              <span className="text-sm font-bold text-red-200">Sign In Failed</span>
              <span className="text-xs text-slate-300 mt-0.5 leading-normal">{loginError}</span>
            </div>
            {clearLoginError && (
              <button
                type="button"
                onClick={clearLoginError}
                className="text-slate-400 hover:text-white p-1 hover:bg-white/5 rounded-lg transition-colors shrink-0"
                title="Dismiss"
              >
                <X size={16} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
