'use client';

import Link from 'next/link';
import { useUser, UserButton, SignInButton } from '@clerk/nextjs';
import { Sparkles, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { isSignedIn } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gold/10 border border-gold/30 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
            <Sparkles className="w-4 h-4 text-gold" />
          </div>
          <span className="font-display text-xl font-bold text-cream">WearIt</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link href="/#how-it-works" className="text-muted hover:text-cream text-sm transition-colors">How it Works</Link>
          <Link href="/pricing" className="text-muted hover:text-cream text-sm transition-colors">Pricing</Link>
          <Link href="/#brands" className="text-muted hover:text-cream text-sm transition-colors">For Brands</Link>
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          {isSignedIn ? (
            <>
              <Link href="/dashboard" className="btn-outline text-sm py-2 px-4">
                Dashboard
              </Link>
              <UserButton afterSignOutUrl="/" appearance={{ baseTheme: undefined }} />
            </>
          ) : (
            <>
              <SignInButton mode="modal">
                <button className="text-muted hover:text-cream text-sm transition-colors">Sign In</button>
              </SignInButton>
              <Link href="/dashboard" className="btn-gold text-sm py-2 px-5">
                Try Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-cream p-1"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden border-t border-white/5 bg-surface px-6 py-4 flex flex-col gap-4"
          >
            <Link href="/#how-it-works" className="text-muted hover:text-cream text-sm" onClick={() => setMenuOpen(false)}>How it Works</Link>
            <Link href="/pricing" className="text-muted hover:text-cream text-sm" onClick={() => setMenuOpen(false)}>Pricing</Link>
            <Link href="/#brands" className="text-muted hover:text-cream text-sm" onClick={() => setMenuOpen(false)}>For Brands</Link>
            <hr className="border-white/10" />
            {isSignedIn ? (
              <Link href="/dashboard" className="btn-gold text-sm text-center" onClick={() => setMenuOpen(false)}>Dashboard</Link>
            ) : (
              <Link href="/dashboard" className="btn-gold text-sm text-center" onClick={() => setMenuOpen(false)}>Try Free</Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
