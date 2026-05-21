import Link from 'next/link';
import { Sparkles, Twitter, Instagram, Github } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-surface">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gold/10 border border-gold/30 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-gold" />
              </div>
              <span className="font-display text-xl font-bold text-cream">WearIt</span>
            </div>
            <p className="text-muted text-sm leading-relaxed max-w-xs">
              Try on any clothing from anywhere, instantly. AI-powered virtual try-on for the modern shopper.
            </p>
            <div className="flex items-center gap-4 mt-6">
              <a href="https://twitter.com" className="text-muted hover:text-gold transition-colors" aria-label="Twitter">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="https://instagram.com" className="text-muted hover:text-gold transition-colors" aria-label="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://github.com" className="text-muted hover:text-gold transition-colors" aria-label="GitHub">
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-cream text-sm font-semibold mb-4">Product</h4>
            <ul className="space-y-3">
              {['How it Works', 'Pricing', 'Dashboard', 'Try-On History'].map((item) => (
                <li key={item}>
                  <Link href="#" className="text-muted hover:text-cream text-sm transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Business */}
          <div>
            <h4 className="text-cream text-sm font-semibold mb-4">Business</h4>
            <ul className="space-y-3">
              {['Brand API', 'White Label', 'Affiliate Program', 'Contact'].map((item) => (
                <li key={item}>
                  <Link href="#" className="text-muted hover:text-cream text-sm transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-muted text-xs">© 2024 WearIt. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="#" className="text-muted hover:text-cream text-xs transition-colors">Privacy Policy</Link>
            <Link href="#" className="text-muted hover:text-cream text-xs transition-colors">Terms of Service</Link>
            <Link href="#" className="text-muted hover:text-cream text-xs transition-colors">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
