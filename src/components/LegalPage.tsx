import React from 'react';
import { ArrowLeft, Shield, FileText } from 'lucide-react';
import ThemeToggleButton from './ThemeToggleButton';
import { Button } from './ui/button';

interface LegalPageProps {
  type: 'privacy' | 'terms';
}

export default function LegalPage({ type }: LegalPageProps) {
  const isPrivacy = type === 'privacy';

  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col">
      {/* Header */}
      <header className="sticky top-3 z-40 px-3 sm:px-6">
        <div className="max-w-4xl mx-auto h-14 px-3 sm:px-4 rounded-2xl border border-border/80 bg-background/80 backdrop-blur-xl shadow-sm flex items-center justify-between gap-3">
          <a href="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/favicon.png"
              alt="LinkFlow Logo"
              className="w-8 h-8 rounded-xl border border-border object-cover"
            />
            <span className="font-extrabold text-base sm:text-lg tracking-tight text-foreground">
              LinkFlow
            </span>
          </a>

          <div className="flex items-center gap-2">
            <ThemeToggleButton className="h-9 rounded-full" />
            <Button asChild variant="outline" size="sm" className="h-9 rounded-full text-xs">
              <a href="/">
                <ArrowLeft size={14} aria-hidden="true" />
                <span>Back to Home</span>
              </a>
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="p-6 sm:p-8 rounded-3xl border border-border bg-secondary/25 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-border">
            <div className="w-11 h-11 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              {isPrivacy ? <Shield size={20} aria-hidden="true" /> : <FileText size={20} aria-hidden="true" />}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
                {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Last updated: {new Date().getFullYear()} • LinkFlow
              </p>
            </div>
          </div>

          {isPrivacy ? (
            <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
              <section className="space-y-1.5">
                <h2 className="text-sm font-bold text-foreground">1. Information We Collect</h2>
                <p>
                  When you sign in with Google via Firebase Authentication, we collect your basic profile information (display name, email address, and profile photo) along with the links, Flow Card details, and appearance settings you configure for your LinkFlow page.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-sm font-bold text-foreground">2. How We Use Your Data</h2>
                <p>
                  Your public profile details (bio, links, themes, and optional Flow Card) are displayed on your public LinkFlow URL. Your login email, email subscribers, and collab inquiries are kept private and are never exposed on public API endpoints.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-sm font-bold text-foreground">3. Analytics &amp; Caching</h2>
                <p>
                  We record aggregate profile views, traffic sources (such as Instagram, QR Code, or Direct), and link click counts to power your Analytics dashboard. Public profiles may be temporarily cached in Upstash Redis for fast delivery and are invalidated immediately when you update or delete your profile.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-sm font-bold text-foreground">4. Data Control &amp; Deletion</h2>
                <p>
                  You can update your profile, reset analytics, or permanently delete your account and all associated data at any time from the Settings tab. For privacy questions, contact{' '}
                  <a href="mailto:rupambairagya08@gmail.com" className="text-primary hover:underline font-medium">
                    rupambairagya08@gmail.com
                  </a>.
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
              <section className="space-y-1.5">
                <h2 className="text-sm font-bold text-foreground">1. Acceptance of Terms</h2>
                <p>
                  By accessing or creating a page on LinkFlow, you agree to be bound by these Terms &amp; Conditions and all applicable laws.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-sm font-bold text-foreground">2. User Content &amp; Acceptable Use</h2>
                <p>
                  You retain ownership of the links, text, media embeds, and Flow Card details you publish. You agree not to post malicious links, phishing URLs, spam, or unlawful content.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-sm font-bold text-foreground">3. Service Availability</h2>
                <p>
                  LinkFlow is provided &ldquo;as is&rdquo; free of charge. We reserve the right to enforce rate limits or suspend accounts that abuse the platform or violate these terms.
                </p>
              </section>

              <section className="space-y-1.5">
                <h2 className="text-sm font-bold text-foreground">4. Contact</h2>
                <p>
                  For support or questions regarding these terms, reach out to{' '}
                  <a href="mailto:rupambairagya08@gmail.com" className="text-primary hover:underline font-medium">
                    rupambairagya08@gmail.com
                  </a>.
                </p>
              </section>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6 px-4 text-center text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span>&copy; {new Date().getFullYear()} LinkFlow</span>
          <span className="opacity-40">•</span>
          <a href="/terms" className="hover:text-foreground hover:underline">Terms &amp; Conditions</a>
          <span className="opacity-40">•</span>
          <a href="/privacy" className="hover:text-foreground hover:underline">Privacy Policy</a>
        </div>
      </footer>
    </div>
  );
}
