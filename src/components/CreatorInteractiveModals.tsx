import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Lock,
  Unlock,
  Coffee,
  Copy,
  Check,
  ExternalLink,
  MessageSquare,
  Send,
  Trash2,
  Inbox,
  RefreshCw,
} from 'lucide-react';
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

/* 1. PIN Gate Modal for Locked Links */
export function PinGateModal({
  isOpen,
  username,
  linkId,
  linkTitle,
  onClose,
  onUnlock,
}: {
  isOpen: boolean;
  username: string;
  linkId: string;
  linkTitle: string;
  onClose: () => void;
  onUnlock: (unlockedUrl: string) => void;
}) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError('');
      setIsVerifying(false);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim() || !username || !linkId) return;
    setIsVerifying(true);
    setError('');
    try {
      const res = await fetch(
        `/api/profiles/${encodeURIComponent(username)}/links/${encodeURIComponent(linkId)}/unlock`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin: pin.trim() }),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.url) {
        setError(data.error || 'Incorrect PIN. Please try again.');
        return;
      }
      onUnlock(data.url);
      onClose();
    } catch {
      setError('Failed to verify PIN. Please try again.');
    } finally {
      setIsVerifying(false);
    }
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
                transition={{ duration: 0.18 }}
              />
            </DialogOverlay>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-sm pointer-events-auto"
              >
                <DialogContent className="max-w-sm p-6 text-left">
                  <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-500 mb-4">
                    <Lock size={20} aria-hidden="true" />
                  </div>
                  <DialogHeader className="mb-4">
                    <DialogTitle className="text-base font-bold text-foreground">
                      Locked Link
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground mt-1">
                      Enter the PIN to unlock <span className="font-semibold text-foreground">{linkTitle || 'this link'}</span>.
                    </DialogDescription>
                  </DialogHeader>

                  <form onSubmit={handleSubmit} className="space-y-3">
                    <input
                      type="password"
                      inputMode="numeric"
                      autoFocus
                      value={pin}
                      onChange={(e) => {
                        setPin(e.target.value);
                        setError('');
                      }}
                      placeholder="Enter PIN..."
                      className="w-full h-11 px-4 rounded-xl bg-background border border-border text-sm font-semibold tracking-widest text-foreground placeholder:text-muted-foreground placeholder:tracking-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    {error && (
                      <p className="text-xs text-destructive font-medium">{error}</p>
                    )}
                    <Button type="submit" disabled={isVerifying} className="w-full h-11 rounded-xl text-xs font-semibold">
                      <Unlock size={15} aria-hidden="true" />
                      <span>{isVerifying ? 'Verifying...' : 'Unlock & Open'}</span>
                    </Button>
                  </form>
                </DialogContent>
              </motion.div>
            </div>
          </DialogPortal>
        )}
      </AnimatePresence>
    </Dialog>
  );
}

/* 2. UPI Tip / Support Me Modal */
export function UpiTipModal({
  isOpen,
  onClose,
  upiId,
  label,
  displayName,
}: {
  isOpen: boolean;
  onClose: () => void;
  upiId: string;
  label: string;
  displayName: string;
}) {
  const [qrEl, setQrEl] = useState<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = useState(false);

  const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(displayName || 'Creator')}&cu=INR`;

  useEffect(() => {
    if (!isOpen || !qrEl || !upiId) return;
    QRCode.toCanvas(qrEl, upiUri, {
      width: 220,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    });
  }, [isOpen, qrEl, upiId, upiUri]);

  const handleCopy = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
                transition={{ duration: 0.18 }}
              />
            </DialogOverlay>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-sm pointer-events-auto"
              >
                <DialogContent className="max-w-sm p-6 text-left">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-500 shrink-0">
                      <Coffee size={18} aria-hidden="true" />
                    </div>
                    <div>
                      <DialogTitle className="text-base font-bold text-foreground">
                        {label || 'Support My Work'}
                      </DialogTitle>
                      <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                        Scan with any UPI app (GPay, PhonePe, Paytm)
                      </DialogDescription>
                    </div>
                  </div>

                  <div className="flex justify-center my-4">
                    <div className="p-3 rounded-2xl bg-white border border-border shadow-sm">
                      <canvas ref={setQrEl} className="rounded-xl block w-48 h-48" />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 rounded-xl bg-secondary/70 border border-border pl-3.5 pr-1.5 py-1.5 mb-3">
                    <span className="flex-1 text-xs font-mono text-foreground truncate">{upiId}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={handleCopy}
                      aria-label="Copy UPI ID"
                      className="h-8 w-8 rounded-lg shrink-0"
                    >
                      {copied ? (
                        <Check size={14} className="text-emerald-500" aria-hidden="true" />
                      ) : (
                        <Copy size={14} aria-hidden="true" />
                      )}
                    </Button>
                  </div>

                  <Button asChild className="w-full h-11 rounded-xl text-xs font-semibold">
                    <a href={upiUri}>
                      <span>Open UPI App</span>
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  </Button>
                </DialogContent>
              </motion.div>
            </div>
          </DialogPortal>
        )}
      </AnimatePresence>
    </Dialog>
  );
}

/* 3. Contact / Collab Inquiry Modal */
export function ContactInquiryModal({
  isOpen,
  onClose,
  username,
  displayName,
}: {
  isOpen: boolean;
  onClose: () => void;
  username: string;
  displayName: string;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStatus('idle');
      setErrorMsg('');
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setErrorMsg('');
    try {
      const res = await fetch(`/api/profiles/${encodeURIComponent(username)}/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setErrorMsg(data.error || 'Failed to send message.');
        return;
      }
      setStatus('success');
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setStatus('error');
      setErrorMsg('Network error. Please try again.');
    }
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
                transition={{ duration: 0.18 }}
              />
            </DialogOverlay>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-md pointer-events-auto"
              >
                <DialogContent className="max-w-md p-6 text-left">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                      <MessageSquare size={18} aria-hidden="true" />
                    </div>
                    <div>
                      <DialogTitle className="text-base font-bold text-foreground">
                        Message {displayName || `@${username}`}
                      </DialogTitle>
                      <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                        Send a collab inquiry or quick note directly
                      </DialogDescription>
                    </div>
                  </div>

                  {status === 'success' ? (
                    <div className="py-6 text-center space-y-3">
                      <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                        <Check size={22} />
                      </div>
                      <p className="text-sm font-bold text-foreground">Message Sent!</p>
                      <p className="text-xs text-muted-foreground">
                        Your inquiry has been delivered to @{username}.
                      </p>
                      <Button type="button" variant="secondary" onClick={onClose} className="mt-2">
                        Done
                      </Button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground mb-1">Your Name</label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Alex"
                          className="w-full h-10 px-3.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground mb-1">Email Address</label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="alex@example.com"
                          className="w-full h-10 px-3.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground mb-1">Message</label>
                        <textarea
                          required
                          rows={3}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Hey! Loved your work, let's collaborate..."
                          className="w-full p-3.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                        />
                      </div>
                      {errorMsg && (
                        <p className="text-xs text-destructive font-medium">{errorMsg}</p>
                      )}
                      <Button
                        type="submit"
                        disabled={status === 'submitting'}
                        className="w-full h-11 rounded-xl text-xs font-semibold"
                      >
                        <Send size={14} aria-hidden="true" />
                        <span>{status === 'submitting' ? 'Sending...' : 'Send Message'}</span>
                      </Button>
                    </form>
                  )}
                </DialogContent>
              </motion.div>
            </div>
          </DialogPortal>
        )}
      </AnimatePresence>
    </Dialog>
  );
}

/* 4. Creator Inquiries Inbox Panel (for Settings Tab) */
export function InquiriesEditorPanel({
  username,
  getAuthToken,
}: {
  username: string;
  getAuthToken: () => Promise<string>;
}) {
  const [inquiries, setInquiries] = useState<Array<{ id: string; name: string; email: string; message: string; createdAt: string }>>([]);
  const [loading, setLoading] = useState(false);

  const loadInquiries = async () => {
    if (!username) return;
    setLoading(true);
    try {
      const token = await getAuthToken();
      const res = await fetch(`/api/profiles/${encodeURIComponent(username)}/inquiries`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setInquiries(data.inquiries || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInquiries();
  }, [username]);

  const handleDelete = async (id: string) => {
    const token = await getAuthToken();
    const res = await fetch(`/api/profiles/${encodeURIComponent(username)}/inquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setInquiries((prev) => prev.filter((item) => item.id !== id));
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
          <Inbox size={14} className="text-primary" aria-hidden="true" />
          Received Inquiries ({inquiries.length})
        </span>
        <Button type="button" variant="ghost" size="sm" onClick={loadInquiries} disabled={loading} className="h-7 px-2 text-xs">
          <RefreshCw size={12} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
          <span>Refresh</span>
        </Button>
      </div>

      {inquiries.length === 0 ? (
        <p className="text-xs text-muted-foreground py-3 text-center">
          No messages yet. Visitors can message you from your public page.
        </p>
      ) : (
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {inquiries.map((item) => (
            <div key={item.id} className="p-3 rounded-xl bg-background border border-border space-y-1">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-foreground truncate">{item.name}</p>
                  <p className="text-[11px] text-primary truncate">{item.email}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(item.id)}
                  aria-label="Delete inquiry"
                  className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
                >
                  <Trash2 size={13} aria-hidden="true" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground whitespace-pre-wrap">{item.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
