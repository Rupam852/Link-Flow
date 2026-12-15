import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QrCode, Download, Copy, Check, Image as ImageIcon, Palette, Sparkles } from 'lucide-react';
import QRCode from 'qrcode';
import {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';
import { Button } from './ui/button';

export interface QRTheme {
  id: string;
  name: string;
  gradient: [string, string];
  glow: string;
  bgDark: string;
}

export const QR_THEMES: QRTheme[] = [
  { id: 'indigo', name: 'Cyber Indigo', gradient: ['#6366f1', '#06b6d4'], glow: 'rgba(99, 102, 241, 0.35)', bgDark: '#080d1a' },
  { id: 'sunset', name: 'Neon Sunset', gradient: ['#ec4899', '#f97316'], glow: 'rgba(236, 72, 153, 0.35)', bgDark: '#120814' },
  { id: 'emerald', name: 'Emerald Luxe', gradient: ['#10b981', '#14b8a6'], glow: 'rgba(16, 185, 129, 0.35)', bgDark: '#071410' },
  { id: 'violet', name: 'Royal Violet', gradient: ['#8b5cf6', '#d946ef'], glow: 'rgba(139, 92, 246, 0.35)', bgDark: '#0f0a1c' },
  { id: 'platinum', name: 'Pure Platinum', gradient: ['#f8fafc', '#94a3b8'], glow: 'rgba(148, 163, 184, 0.25)', bgDark: '#0b0f19' },
];

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  username: string;
  profileUrl: string;
  avatarUrl?: string;
}

export default function QRCodeModal({
  isOpen,
  onClose,
  username,
  profileUrl,
  avatarUrl,
}: QRCodeModalProps) {
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<QRTheme>(QR_THEMES[0]);
  const [centerBadge, setCenterBadge] = useState<'app_logo' | 'avatar' | 'none'>('app_logo');
  const [isCopied, setIsCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Draw the custom unique QR code on the canvas
  const drawQRCode = async (
    targetCanvas: HTMLCanvasElement,
    size: number = 600
  ): Promise<void> => {
    return new Promise((resolve) => {
      targetCanvas.width = size;
      targetCanvas.height = size;
      const ctx = targetCanvas.getContext('2d');
      if (!ctx) {
        resolve();
        return;
      }

      // Generate raw QR matrix using high error correction (H allows up to 30% center overlay without scan loss)
      const qr = QRCode.create(profileUrl, { errorCorrectionLevel: 'H' });
      const moduleCount = qr.modules.size;
      const padding = size * 0.085;
      const usableSize = size - padding * 2;
      const moduleSize = usableSize / moduleCount;

      // 1. Dark canvas background with rounded squircle
      ctx.fillStyle = selectedTheme.bgDark;
      ctx.fillRect(0, 0, size, size);

      ctx.fillStyle = '#0d1326';
      ctx.beginPath();
      ctx.roundRect(padding * 0.4, padding * 0.4, size - padding * 0.8, size - padding * 0.8, size * 0.06);
      ctx.fill();

      // 2. Linear Gradient for the dots and eyes
      const grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, selectedTheme.gradient[0]);
      grad.addColorStop(1, selectedTheme.gradient[1]);
      ctx.fillStyle = grad;

      // Finder eye check (7x7 in 3 corners)
      const isFinder = (r: number, c: number) => {
        if (r < 7 && c < 7) return true;
        if (r < 7 && c >= moduleCount - 7) return true;
        if (r >= moduleCount - 7 && c < 7) return true;
        return false;
      };

      // Center logo clearance zone
      const centerIdx = (moduleCount - 1) / 2;
      const centerRadiusModules = centerBadge !== 'none' ? 4.4 : 0;
      const isCenterZone = (r: number, c: number) => {
        if (centerBadge === 'none') return false;
        return Math.hypot(r - centerIdx, c - centerIdx) <= centerRadiusModules;
      };

      // 3. Draw smooth rounded micro-dots for modules
      for (let r = 0; r < moduleCount; r++) {
        for (let c = 0; c < moduleCount; c++) {
          if (isFinder(r, c) || isCenterZone(r, c)) continue;
          if (qr.modules.get(r, c)) {
            const cx = padding + c * moduleSize + moduleSize / 2;
            const cy = padding + r * moduleSize + moduleSize / 2;
            const dotRadius = (moduleSize / 2) * 0.88;
            ctx.beginPath();
            ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 4. Draw modern rounded corner eyes (position finder patterns)
      const drawEye = (startRow: number, startCol: number) => {
        const eyeX = padding + startCol * moduleSize;
        const eyeY = padding + startRow * moduleSize;
        const eyeSize = 7 * moduleSize;

        ctx.lineWidth = moduleSize * 0.95;
        ctx.strokeStyle = selectedTheme.gradient[0];
        ctx.beginPath();
        ctx.roundRect(
          eyeX + moduleSize * 0.5,
          eyeY + moduleSize * 0.5,
          eyeSize - moduleSize,
          eyeSize - moduleSize,
          moduleSize * 2.2
        );
        ctx.stroke();

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(
          eyeX + moduleSize * 2,
          eyeY + moduleSize * 2,
          moduleSize * 3,
          moduleSize * 3,
          moduleSize * 1.3
        );
        ctx.fill();
      };

      drawEye(0, 0);
      drawEye(0, moduleCount - 7);
      drawEye(moduleCount - 7, 0);

      // 5. Center Badge with App Logo or User Avatar
      if (centerBadge === 'none') {
        resolve();
        return;
      }

      const centerX = size / 2;
      const centerY = size / 2;
      const badgeDiameter = moduleSize * 8.4;
      const badgeRadius = badgeDiameter / 2;

      ctx.save();
      ctx.shadowColor = selectedTheme.glow;
      ctx.shadowBlur = size * 0.035;
      ctx.beginPath();
      ctx.arc(centerX, centerY, badgeRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#080d1a';
      ctx.fill();

      ctx.lineWidth = size * 0.007;
      ctx.strokeStyle = grad;
      ctx.stroke();
      ctx.restore();

      const imgUrl = centerBadge === 'avatar' && avatarUrl ? avatarUrl : '/favicon.png';
      const logoImg = new Image();
      logoImg.crossOrigin = 'anonymous';
      logoImg.onload = () => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(centerX, centerY, badgeRadius * 0.88, 0, Math.PI * 2);
        ctx.clip();

        const innerSize = badgeRadius * 1.76;
        ctx.drawImage(
          logoImg,
          centerX - innerSize / 2,
          centerY - innerSize / 2,
          innerSize,
          innerSize
        );
        ctx.restore();
        resolve();
      };
      logoImg.onerror = () => {
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${Math.round(badgeRadius * 0.9)}px system-ui`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('LF', centerX, centerY);
        resolve();
      };
      logoImg.src = imgUrl;
    });
  };

  useEffect(() => {
    if (!isOpen || !canvasEl) return;
    drawQRCode(canvasEl, 600);
  }, [isOpen, canvasEl, profileUrl, selectedTheme, centerBadge, avatarUrl]);

  const handleDownloadPoster = async () => {
    setIsDownloading(true);

    const posterCanvas = document.createElement('canvas');
    posterCanvas.width = 800;
    posterCanvas.height = 1040;
    const ctx = posterCanvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#070a13';
    ctx.fillRect(0, 0, 800, 1040);

    const radialGlow = ctx.createRadialGradient(400, 480, 50, 400, 480, 450);
    radialGlow.addColorStop(0, selectedTheme.glow);
    radialGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = radialGlow;
    ctx.fillRect(0, 0, 800, 1040);

    ctx.fillStyle = '#0b0f19';
    ctx.beginPath();
    ctx.roundRect(40, 40, 720, 960, 36);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LinkFlow', 400, 110);

    ctx.fillStyle = '#818cf8';
    ctx.font = 'bold 32px system-ui, -apple-system, sans-serif';
    ctx.fillText(`@${username}`, 400, 160);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px system-ui, -apple-system, sans-serif';
    ctx.fillText('Scan with camera to connect instantly', 400, 195);

    const qrCanvas = document.createElement('canvas');
    await drawQRCode(qrCanvas, 520);
    ctx.drawImage(qrCanvas, 140, 240, 520, 520);

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(140, 800, 520, 52, 16);
    ctx.fill();

    ctx.strokeStyle = 'rgba(99, 102, 241, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#a5b4fc';
    ctx.font = 'bold 16px monospace, system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(profileUrl, 400, 832);

    ctx.fillStyle = '#64748b';
    ctx.font = '12px system-ui, -apple-system, sans-serif';
    ctx.fillText('POWERED BY LINKFLOW • ALL-IN-ONE BIO LINK', 400, 940);

    const link = document.createElement('a');
    link.download = `linkflow-qr-card-${username}.png`;
    link.href = posterCanvas.toDataURL('image/png');
    link.click();

    setTimeout(() => setIsDownloading(false), 800);
  };

  const handleDownloadQROnly = async () => {
    setIsDownloading(true);
    const qrCanvas = document.createElement('canvas');
    await drawQRCode(qrCanvas, 800);

    const link = document.createElement('a');
    link.download = `linkflow-qr-${username}.png`;
    link.href = qrCanvas.toDataURL('image/png');
    link.click();

    setTimeout(() => setIsDownloading(false), 800);
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(profileUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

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
                transition={{ duration: 0.2, ease: 'easeOut' }}
              />
            </DialogOverlay>

            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto pointer-events-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-md pointer-events-auto"
              >
                <DialogContent className="max-h-[90dvh] overflow-y-auto p-0">
                  {/* Header */}
                  <DialogHeader className="px-6 py-5 border-b border-border pr-12">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${selectedTheme.gradient[0]}, ${selectedTheme.gradient[1]})`,
                        }}
                      >
                        <QrCode size={18} aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <DialogTitle className="text-foreground">Share QR Code</DialogTitle>
                        <DialogDescription className="truncate mt-1">
                          Branded profile card for @{username}
                        </DialogDescription>
                      </div>
                    </div>
                  </DialogHeader>

                  <div className="p-6 space-y-5">
                    {/* QR Preview Card */}
                    <div className="flex justify-center">
                      <div
                        className="relative p-3 rounded-2xl border border-border transition-shadow duration-300"
                        style={{
                          backgroundColor: selectedTheme.bgDark,
                          boxShadow: `0 16px 36px -12px ${selectedTheme.glow}`,
                        }}
                      >
                        <canvas
                          ref={setCanvasEl}
                          className="rounded-xl block w-56 h-56 sm:w-64 sm:h-64"
                        />
                      </div>
                    </div>

                    {/* Color Palette */}
                    <div className="space-y-2">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                        <Palette size={13} aria-hidden="true" />
                        Color Palette
                      </span>
                      <div className="grid grid-cols-5 gap-2.5">
                        {QR_THEMES.map((theme) => {
                          const isSelected = selectedTheme.id === theme.id;
                          return (
                            <button
                              key={theme.id}
                              type="button"
                              onClick={() => setSelectedTheme(theme)}
                              aria-label={theme.name}
                              aria-pressed={isSelected}
                              title={theme.name}
                              className={`h-9 rounded-xl p-1 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                isSelected
                                  ? 'ring-2 ring-primary ring-offset-2 ring-offset-popover scale-[1.03]'
                                  : 'border border-border opacity-75 hover:opacity-100'
                              }`}
                            >
                              <div
                                className="w-full h-full rounded-lg"
                                style={{
                                  background: `linear-gradient(135deg, ${theme.gradient[0]}, ${theme.gradient[1]})`,
                                }}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Center Badge Segmented Control */}
                    <div className="space-y-2">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                        <Sparkles size={13} aria-hidden="true" />
                        Center Badge
                      </span>
                      <div
                        role="group"
                        aria-label="Center badge style"
                        className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-secondary border border-border"
                      >
                        <button
                          type="button"
                          onClick={() => setCenterBadge('app_logo')}
                          aria-pressed={centerBadge === 'app_logo'}
                          className={`h-9 px-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            centerBadge === 'app_logo'
                              ? 'bg-background text-foreground shadow-sm'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          <img src="/favicon.png" alt="" className="w-3.5 h-3.5 rounded object-cover" />
                          <span>App Logo</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setCenterBadge('avatar')}
                          aria-pressed={centerBadge === 'avatar'}
                          className={`h-9 px-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            centerBadge === 'avatar'
                              ? 'bg-background text-foreground shadow-sm'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          <ImageIcon size={13} aria-hidden="true" />
                          <span>My Avatar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setCenterBadge('none')}
                          aria-pressed={centerBadge === 'none'}
                          className={`h-9 px-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            centerBadge === 'none'
                              ? 'bg-background text-foreground shadow-sm'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          <span>Clean</span>
                        </button>
                      </div>
                    </div>

                    {/* Profile URL Copy Bar */}
                    <div className="flex items-center gap-2 rounded-xl bg-secondary/70 border border-border pl-3.5 pr-1.5 py-1.5">
                      <span className="flex-1 text-xs text-muted-foreground font-mono truncate">
                        {profileUrl}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={handleCopyUrl}
                        aria-label={isCopied ? 'Copied profile link' : 'Copy profile link'}
                        className="h-8 w-8 rounded-lg shrink-0"
                      >
                        {isCopied ? (
                          <Check size={14} className="text-emerald-500" aria-hidden="true" />
                        ) : (
                          <Copy size={14} aria-hidden="true" />
                        )}
                      </Button>
                    </div>

                    {/* Download Actions */}
                    <div className="space-y-2 pt-1">
                      <Button
                        type="button"
                        onClick={handleDownloadPoster}
                        disabled={isDownloading}
                        className="w-full h-11 rounded-xl text-xs sm:text-sm font-semibold text-white shadow-md"
                        style={{
                          background: `linear-gradient(135deg, ${selectedTheme.gradient[0]}, ${selectedTheme.gradient[1]})`,
                        }}
                      >
                        <Download size={16} aria-hidden="true" />
                        <span>{isDownloading ? 'Generating Card...' : 'Download Branded Card'}</span>
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleDownloadQROnly}
                        disabled={isDownloading}
                        className="w-full h-10 rounded-xl text-xs font-semibold"
                      >
                        <QrCode size={14} aria-hidden="true" />
                        <span>Download QR Only (PNG)</span>
                      </Button>
                    </div>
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
