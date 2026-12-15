import React, { useRef, useState } from 'react';
import { motion, AnimatePresence, Reorder, useDragControls } from 'motion/react';
import {
  GripVertical,
  ChevronDown,
  Trash2,
  Youtube,
  Sliders,
  Globe,
  Music,
  Zap,
  Calendar,
  Tag,
  Heading,
  Lock,
} from 'lucide-react';
import { isYouTubeUrl, isEmbeddableUrl } from './MediaEmbed';
import { ICON_MAP, detectIcon, isLinkCurrentlyVisible } from '../App';
import type { Link } from '../App';
import { useThemeMode } from '../context/ThemeContext';
import { Button } from './ui/button';
import { DateTimePicker } from './ui/date-time-picker';

interface ReorderableLinkCardProps {
  key?: React.Key;
  link: Link;
  idx: number;
  totalLinks: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onUpdate: (updatedLink: Link) => void;
  onDelete: () => void;
  onMove?: (fromIndex: number, toIndex: number) => void;
  activeIconPickerIdx: number | null;
  setActiveIconPickerIdx: (idx: number | null) => void;
}

export default function ReorderableLinkCard({
  link,
  idx,
  isExpanded,
  onToggleExpand,
  onUpdate,
  onDelete,
  activeIconPickerIdx,
  setActiveIconPickerIdx,
}: ReorderableLinkCardProps) {
  const { isDark } = useThemeMode();
  const dragControls = useDragControls();
  const [isDragging, setIsDragging] = useState(false);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isLongPressActive = useRef(false);

  // Auto-scroll handler: when dragging near top or bottom edges of the screen
  const handleDrag = (event: MouseEvent | TouchEvent | PointerEvent) => {
    let clientY: number | null = null;
    if ('touches' in event && event.touches && event.touches.length > 0) {
      clientY = event.touches[0].clientY;
    } else if ('clientY' in event && typeof (event as any).clientY === 'number') {
      clientY = (event as any).clientY;
    }

    if (clientY === null) return;

    const threshold = 140;
    const viewportHeight = window.innerHeight;

    if (clientY < threshold) {
      const intensity = Math.min(1, (threshold - clientY) / threshold);
      window.scrollBy({ top: -16 * intensity, behavior: 'instant' as ScrollBehavior });
    } else if (clientY > viewportHeight - threshold) {
      const intensity = Math.min(1, (clientY - (viewportHeight - threshold)) / threshold);
      window.scrollBy({ top: 16 * intensity, behavior: 'instant' as ScrollBehavior });
    }
  };

  // Mobile / Touch Long-Press detection
  const handleTouchStart = (e: React.TouchEvent) => {
    if (isExpanded) return;

    longPressTimerRef.current = setTimeout(() => {
      isLongPressActive.current = true;
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(50);
      }
      dragControls.start(e.nativeEvent);
    }, 400);
  };

  const handleTouchMove = () => {
    if (longPressTimerRef.current && !isLongPressActive.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleTouchEnd = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    setTimeout(() => {
      isLongPressActive.current = false;
    }, 100);
  };

  const handleCardClick = (e: React.MouseEvent) => {
    if (isDragging || isLongPressActive.current) {
      e.stopPropagation();
      return;
    }
    onToggleExpand();
  };

  const IconComp = ICON_MAP[link.icon] || Globe;
  const isActive = link.isActive !== false;
  const isHeader = link.type === 'header';
  const isScheduledHidden = isActive && !isLinkCurrentlyVisible(link);
  const hasSchedule = Boolean(link.scheduleStart || link.scheduleEnd);

  if (isHeader) {
    return (
      <Reorder.Item
        value={link}
        id={link.id}
        dragListener={false}
        dragControls={dragControls}
        onDrag={handleDrag}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={() => setIsDragging(false)}
        whileDrag={{ scale: 1.02, zIndex: 99, cursor: 'grabbing' }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className={`rounded-2xl border px-3.5 py-2.5 transition-colors duration-200 relative ${
          isDragging
            ? 'bg-popover border-primary shadow-xl z-50'
            : 'bg-secondary/60 border-dashed border-border hover:border-primary/40'
        }`}
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div
              onPointerDown={(e) => {
                e.stopPropagation();
                dragControls.start(e);
              }}
              className="p-1.5 text-muted-foreground hover:text-primary cursor-grab active:cursor-grabbing rounded-lg hover:bg-accent transition-colors touch-none shrink-0"
              title="Drag to reorder section"
            >
              <GripVertical size={16} aria-hidden="true" />
            </div>
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-primary/10 text-primary border border-primary/20 shrink-0">
              <Heading size={14} aria-hidden="true" />
            </span>
            <input
              type="text"
              value={link.title}
              placeholder="Section title (e.g. Socials)"
              onChange={(e) => onUpdate({ ...link, title: e.target.value })}
              className="w-full bg-transparent text-xs sm:text-sm font-bold uppercase tracking-wider text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              aria-label={isActive ? 'Hide section' : 'Show section'}
              onClick={() => onUpdate({ ...link, isActive: !isActive })}
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isActive ? 'bg-emerald-500' : 'bg-secondary border border-border'
              }`}
            >
              <span
                className={`pointer-events-none block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  isActive ? 'translate-x-4.5' : 'translate-x-0.5'
                }`}
              />
            </button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onDelete}
              aria-label="Delete section"
              className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 size={14} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </Reorder.Item>
    );
  }

  return (
    <Reorder.Item
      value={link}
      id={link.id}
      dragListener={false}
      dragControls={dragControls}
      onDrag={handleDrag}
      onDragStart={() => {
        setIsDragging(true);
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(25);
        }
      }}
      onDragEnd={() => {
        setIsDragging(false);
        isLongPressActive.current = false;
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(20);
        }
      }}
      whileDrag={{
        scale: 1.02,
        zIndex: 99,
        boxShadow: isDark
          ? '0 20px 40px -12px rgba(99, 102, 241, 0.35), 0 0 0 1px rgba(129, 140, 248, 0.6)'
          : '0 20px 40px -12px rgba(99, 102, 241, 0.2), 0 0 0 1px rgba(99, 102, 241, 0.5)',
        cursor: 'grabbing',
      }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className={`rounded-2xl border transition-colors duration-200 relative p-3.5 sm:p-4 ${
        isDragging
          ? 'bg-popover border-primary shadow-2xl z-50'
          : isExpanded
            ? 'bg-popover/90 border-primary/30 shadow-md'
            : 'bg-secondary/40 border-border hover:border-primary/30 hover:bg-secondary/60'
      }`}
    >
      <div
        className="flex items-center justify-between gap-3 cursor-pointer select-none"
        onClick={handleCardClick}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {/* Drag Handle */}
          <div
            onPointerDown={(e) => {
              e.stopPropagation();
              dragControls.start(e);
            }}
            className="p-1.5 text-muted-foreground hover:text-primary cursor-grab active:cursor-grabbing rounded-lg hover:bg-accent transition-colors touch-none shrink-0"
            title="Press and drag to reorder"
          >
            <GripVertical size={17} aria-hidden="true" />
          </div>

          {/* Icon Selector */}
          <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => {
                const currentOpen = activeIconPickerIdx === idx ? null : idx;
                setActiveIconPickerIdx(currentOpen);
              }}
              aria-label="Choose link icon"
              className="w-9 h-9 rounded-xl border border-border bg-background flex items-center justify-center text-foreground hover:border-primary/50 transition-all shadow-xs active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title="Choose Icon"
            >
              <IconComp size={16} aria-hidden="true" />
            </button>

            <AnimatePresence>
              {activeIconPickerIdx === idx && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setActiveIconPickerIdx(null)}
                  />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -4 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute left-0 mt-2 p-2.5 border border-border bg-popover backdrop-blur-xl rounded-2xl shadow-xl z-20 w-72 grid grid-cols-6 gap-1.5"
                  >
                    {Object.keys(ICON_MAP).map((iconName) => {
                      const PickerIcon = ICON_MAP[iconName];
                      const isCurrent = link.icon === iconName;
                      return (
                        <button
                          key={iconName}
                          type="button"
                          onClick={() => {
                            onUpdate({ ...link, icon: iconName });
                            setActiveIconPickerIdx(null);
                          }}
                          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            isCurrent
                              ? 'bg-primary text-primary-foreground shadow-sm'
                              : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                          }`}
                          title={iconName}
                        >
                          <PickerIcon size={16} aria-hidden="true" />
                        </button>
                      );
                    })}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Title & URL Subtitle */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <p className={`font-semibold text-sm truncate ${isActive ? 'text-foreground' : 'text-muted-foreground line-through'}`}>
                {link.title || 'Untitled Link'}
              </p>
              {link.badge && link.badge !== 'none' && (
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/25 shrink-0">
                  {link.badge}
                </span>
              )}
              {link.lockPin && (
                <span
                  title="PIN protected link"
                  className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-amber-500/15 text-amber-500 shrink-0"
                >
                  <Lock size={10} aria-hidden="true" />
                </span>
              )}
              {isScheduledHidden && (
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-semibold bg-amber-500/15 text-amber-500 border border-amber-500/25 shrink-0">
                  Scheduled
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground truncate">
              {link.url || 'Tap to add URL'}
            </p>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-2.5 shrink-0" onClick={(e) => e.stopPropagation()}>
          {/* Show/Hide Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={isActive}
            aria-label={isActive ? 'Hide link' : 'Show link'}
            onClick={(e) => {
              e.preventDefault();
              onUpdate({ ...link, isActive: !isActive });
            }}
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isActive ? 'bg-emerald-500' : 'bg-secondary border border-border'
            }`}
            title={isActive ? 'Hide Link' : 'Show Link'}
          >
            <span
              className={`pointer-events-none block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                isActive ? 'translate-x-4.5' : 'translate-x-0.5'
              }`}
            />
          </button>

          {/* Expand / Collapse Chevron */}
          <button
            type="button"
            onClick={handleCardClick}
            aria-expanded={isExpanded}
            aria-label={isExpanded ? 'Collapse link details' : 'Expand link details'}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronDown
              size={16}
              aria-hidden="true"
              className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
            />
          </button>
        </div>
      </div>

      {/* Smooth Expanded Content */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-4 pt-4 border-t border-border space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                  {link.embed ? (link.embedType === 'music' ? 'Music / Song Title' : 'Video Title') : 'Title'}
                </label>
                <input
                  type="text"
                  value={link.title}
                  placeholder={
                    link.embed
                      ? link.embedType === 'music'
                        ? "e.g. Song Name (defaults to 'YouTube Audio Track')"
                        : 'e.g. Video Title'
                      : 'e.g. My Website'
                  }
                  onChange={(e) => onUpdate({ ...link, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5">URL</label>
                <input
                  type="text"
                  value={link.url}
                  placeholder="https://..."
                  onChange={(e) => {
                    const newUrl = e.target.value;
                    onUpdate({
                      ...link,
                      url: newUrl,
                      icon: detectIcon(newUrl),
                    });
                  }}
                  onBlur={(e) => {
                    const val = e.target.value.trim();
                    if (val && !/^(https?:\/\/|mailto:|tel:)/.test(val) && !val.startsWith('/')) {
                      const formatted = `https://${val}`;
                      onUpdate({
                        ...link,
                        url: formatted,
                        icon: detectIcon(formatted),
                      });
                    }
                  }}
                  className={`w-full px-3.5 py-2.5 bg-background border rounded-xl text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all ${
                    link.url && !/^(https?:\/\/|mailto:|tel:)/.test(link.url)
                      ? 'border-destructive text-destructive'
                      : 'border-border text-primary'
                  }`}
                />
                {link.url && !/^(https?:\/\/|mailto:|tel:)/.test(link.url) && (
                  <p className="text-[11px] text-destructive mt-1.5 font-medium">
                    URL must start with http://, https://, or mailto:
                  </p>
                )}
              </div>

              {!link.embed && (
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                    Description <span className="font-normal opacity-75">(optional)</span>
                  </label>
                  <textarea
                    value={link.description || ''}
                    placeholder="Short description..."
                    onChange={(e) => onUpdate({ ...link, description: e.target.value })}
                    rows={2}
                    className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-xs font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all resize-none min-h-12"
                  />
                </div>
              )}

              {/* Media Embed Toggle for YouTube & Spotify */}
              {isEmbeddableUrl(link.url) && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-secondary/70 border border-border">
                    <div className="pr-3">
                      <p className="text-xs font-semibold text-foreground">Embed Interactive Player</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {link.embed
                          ? 'Player mode active — card & animations are hidden'
                          : 'Play video or audio directly on your profile'}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(link.embed)}
                      onClick={(e) => {
                        e.preventDefault();
                        onUpdate({ ...link, embed: !link.embed });
                      }}
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        link.embed ? 'bg-primary' : 'bg-background border border-border'
                      }`}
                    >
                      <span
                        className={`pointer-events-none block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                          link.embed ? 'translate-x-4.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  {link.embed && (
                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-secondary/70 border border-border">
                      <div className="pr-3">
                        <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                          <Zap size={13} className="text-primary" aria-hidden="true" />
                          Autoplay on Open
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          Start playing automatically when visitors open your profile
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={Boolean(link.autoplay)}
                        onClick={(e) => {
                          e.preventDefault();
                          onUpdate({ ...link, autoplay: !link.autoplay });
                        }}
                        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          link.autoplay ? 'bg-primary' : 'bg-background border border-border'
                        }`}
                      >
                        <span
                          className={`pointer-events-none block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                            link.autoplay ? 'translate-x-4.5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  )}

                  {link.embed && (
                    <div className="p-3.5 rounded-xl bg-secondary/70 border border-border space-y-2.5">
                      <div>
                        <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                          <Music size={13} className="text-primary" aria-hidden="true" />
                          {isYouTubeUrl(link.url) ? 'YouTube Player Style' : 'Spotify Player Style'}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {isYouTubeUrl(link.url)
                            ? (link.embedType || 'video') === 'music'
                              ? 'Minimal music card with soundwave & thumbnail'
                              : 'Full 16:9 interactive YouTube video player'
                            : link.embedType === 'music'
                              ? 'Compact minimal audio bar'
                              : 'Standard Spotify interactive music player'}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-background border border-border">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            onUpdate({ ...link, embedType: 'video' });
                          }}
                          className={`flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold transition-all ${
                            (link.embedType || 'video') === 'video'
                              ? 'bg-primary text-primary-foreground shadow-sm'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {isYouTubeUrl(link.url) ? (
                            <Youtube size={14} aria-hidden="true" />
                          ) : (
                            <Sliders size={14} aria-hidden="true" />
                          )}
                          <span>{isYouTubeUrl(link.url) ? 'Video Player' : 'Standard'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            onUpdate({ ...link, embedType: 'music' });
                          }}
                          className={`flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold transition-all ${
                            link.embedType === 'music'
                              ? 'bg-primary text-primary-foreground shadow-sm'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          <Music size={14} aria-hidden="true" />
                          <span>{isYouTubeUrl(link.url) ? 'Music Card' : 'Compact Bar'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Highlight Badge Selector */}
              {!link.embed && (
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground mb-1.5">
                    <Tag size={12} aria-hidden="true" />
                    Highlight Badge
                  </label>
                  <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-secondary border border-border">
                    {(['none', 'new', 'featured', 'limited'] as const).map((b) => {
                      const isSelected = (link.badge || 'none') === b;
                      return (
                        <button
                          key={b}
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            onUpdate({ ...link, badge: b });
                          }}
                          className={`h-8 px-2 rounded-lg text-xs font-semibold capitalize transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            isSelected
                              ? 'bg-background text-foreground shadow-sm'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {b}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Schedule Visibility */}
              <div className="p-3.5 rounded-xl bg-secondary/50 border border-border space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <Calendar size={13} className="text-primary" aria-hidden="true" />
                    Schedule Visibility
                  </span>
                  {hasSchedule && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        onUpdate({ ...link, scheduleStart: '', scheduleEnd: '' });
                      }}
                      className="text-[11px] font-semibold text-muted-foreground hover:text-foreground"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-semibold text-muted-foreground mb-1">Start</label>
                    <DateTimePicker
                      label="Schedule start"
                      value={link.scheduleStart || ''}
                      onChange={(val) => onUpdate({ ...link, scheduleStart: val })}
                      placeholder="Start date & time"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-muted-foreground mb-1">End</label>
                    <DateTimePicker
                      label="Schedule end"
                      value={link.scheduleEnd || ''}
                      onChange={(val) => onUpdate({ ...link, scheduleEnd: val })}
                      placeholder="End date & time"
                    />
                  </div>
                </div>
              </div>

              {/* PIN Lock Protection */}
              {!link.embed && (
                <div className="p-3.5 rounded-xl bg-secondary/50 border border-border space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      <Lock size={13} className="text-amber-500" aria-hidden="true" />
                      PIN Lock Protection
                    </span>
                    {link.lockPin && (
                      <button
                        type="button"
                        onClick={() => onUpdate({ ...link, lockPin: '' })}
                        className="text-[11px] font-semibold text-muted-foreground hover:text-foreground"
                      >
                        Remove PIN
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={8}
                    value={link.lockPin || ''}
                    onChange={(e) => onUpdate({ ...link, lockPin: e.target.value.trim() })}
                    placeholder="Optional PIN (e.g. 1234) — visitors must enter to unlock"
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              )}

              {/* Animation Selector */}
              {!link.embed && (
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                    Button Animation
                  </label>
                  <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-secondary border border-border">
                    {(['none', 'pulse', 'wobble', 'glow'] as const).map((anim) => {
                      const isSelected = (link.animation || 'none') === anim;
                      return (
                        <button
                          key={anim}
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            onUpdate({ ...link, animation: anim });
                          }}
                          className={`h-8 px-2 rounded-lg text-xs font-semibold capitalize transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            isSelected
                              ? 'bg-background text-foreground shadow-sm'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {anim}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Footer: Display Mode & Delete */}
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
                {!link.embed ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-muted-foreground">Display:</span>
                    <div className="flex rounded-lg p-0.5 bg-secondary border border-border">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          onUpdate({ ...link, display: 'card' });
                        }}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                          link.display !== 'icon'
                            ? 'bg-background text-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        Card
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          onUpdate({ ...link, display: 'icon' });
                        }}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                          link.display === 'icon'
                            ? 'bg-background text-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        Icon
                      </button>
                    </div>
                  </div>
                ) : (
                  <span className="text-xs font-medium text-emerald-500 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
                    Player Mode Active
                  </span>
                )}

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.preventDefault();
                    onDelete();
                  }}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 px-2.5 text-xs"
                >
                  <Trash2 size={14} aria-hidden="true" />
                  <span>Delete</span>
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Reorder.Item>
  );
}
