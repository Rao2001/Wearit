'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Play } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background glow */}
      <div className="absolute inset-0 bg-hero-gradient pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gold/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Floating decorative elements */}
      <motion.div
        animate={{ y: [0, -15, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-32 left-16 hidden lg:block"
      >
        <div className="glass-card p-4 gold-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-gold" />
            </div>
            <div>
              <p className="text-cream text-xs font-semibold">AI Extracted</p>
              <p className="text-muted text-xs">Silk Floral Dress</p>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 12, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute bottom-40 right-16 hidden lg:block"
      >
        <div className="glass-card p-4 gold-border">
          <p className="text-cream text-xs font-semibold mb-1">✨ Try-On Complete</p>
          <p className="text-muted text-xs">Looking great! Save or share</p>
        </div>
      </motion.div>

      {/* Main content */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 glass-card gold-border px-4 py-2 mb-8"
        >
          <Sparkles className="w-3.5 h-3.5 text-gold" />
          <span className="text-xs text-cream font-medium tracking-wide uppercase">AI-Powered Virtual Try-On</span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-display text-5xl md:text-7xl lg:text-8xl font-bold leading-[1.05] mb-6"
        >
          Try Before
          <br />
          <span className="shimmer-text">You Buy.</span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-muted text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-10"
        >
          Upload any clothing item from Instagram, Pinterest, or any brand site.
          Our AI extracts the garment and overlays it on your live camera — see it on you, instantly.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            href="/dashboard"
            id="hero-cta-primary"
            className="btn-gold flex items-center gap-2 text-base py-3.5 px-8"
          >
            Start Trying On Free
            <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            id="hero-cta-demo"
            className="btn-outline flex items-center gap-2 text-base py-3.5 px-8"
          >
            <Play className="w-4 h-4 text-gold" />
            Watch Demo
          </button>
        </motion.div>

        {/* Social proof mini */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-12 flex items-center justify-center gap-3 text-sm text-muted"
        >
          <div className="flex -space-x-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="w-7 h-7 rounded-full border-2 border-background bg-gradient-to-br from-gold/30 to-gold/10"
              />
            ))}
          </div>
          <span>
            <strong className="text-cream">12,400+</strong> try-ons this week
          </span>
          <span className="text-gold">★★★★★</span>
        </motion.div>

        {/* Hero visual: camera frame mockup */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-20 relative mx-auto max-w-2xl"
        >
          <div className="ar-frame relative aspect-video bg-surface/50 overflow-hidden">
            {/* Simulated camera view */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/20" />
            {/* Corner markers */}
            {['top-3 left-3', 'top-3 right-3', 'bottom-3 left-3', 'bottom-3 right-3'].map((pos) => (
              <div key={pos} className={`absolute ${pos} w-4 h-4 border-gold/80`}
                style={{
                  borderTopWidth: pos.includes('top') ? '2px' : '0',
                  borderBottomWidth: pos.includes('bottom') ? '2px' : '0',
                  borderLeftWidth: pos.includes('left') ? '2px' : '0',
                  borderRightWidth: pos.includes('right') ? '2px' : '0',
                }}
              />
            ))}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="w-8 h-8 text-gold animate-pulse" />
                </div>
                <p className="text-cream/60 text-sm">AR Try-On Preview</p>
              </div>
            </div>
            {/* Scan line */}
            <div className="absolute inset-0 overflow-hidden opacity-40">
              <div className="scan-line" />
            </div>
          </div>
          {/* Glow below frame */}
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-3/4 h-16 bg-gold/10 blur-2xl rounded-full" />
        </motion.div>
      </div>
    </section>
  );
}
