'use client';

import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';

const testimonials = [
  {
    name: 'Sophia M.',
    role: 'Fashion Blogger',
    quote: 'I tried on 30 outfits in 5 minutes without leaving my bed. Absolute game changer.',
    stars: 5,
  },
  {
    name: 'James R.',
    role: 'Online Shopper',
    quote: 'Returned way fewer clothes after using WearIt. The AR overlay is shockingly accurate.',
    stars: 5,
  },
  {
    name: 'Aria K.',
    role: 'Style Influencer',
    quote: 'My followers love the try-on snaps I share. WearIt is the tool I never knew I needed.',
    stars: 5,
  },
];

const brandNames = ['ZARA', 'ASOS', 'H&M', 'Revolve', 'Nordstrom', 'Farfetch'];

export default function SocialProof() {
  return (
    <section id="brands" className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-24"
        >
          {[
            { value: '500K+', label: 'Try-Ons Completed' },
            { value: '98%', label: 'Accuracy Rate' },
            { value: '< 3s', label: 'Processing Time' },
            { value: '4.9★', label: 'User Rating' },
          ].map((stat) => (
            <div key={stat.label} className="glass-card p-6 text-center gold-border">
              <p className="font-display text-3xl font-bold text-gold mb-1">{stat.value}</p>
              <p className="text-muted text-sm">{stat.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Testimonials */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <p className="text-gold text-sm font-medium tracking-widest uppercase mb-4">Testimonials</p>
          <h2 className="section-title">Loved by fashion lovers.</h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-24">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6 relative"
            >
              <Quote className="w-8 h-8 text-gold/20 absolute top-4 right-4" />
              <div className="flex gap-1 mb-4">
                {Array(t.stars).fill(0).map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-gold text-gold" />
                ))}
              </div>
              <p className="text-cream/80 text-sm leading-relaxed mb-5">&ldquo;{t.quote}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold/30 to-gold/10 border border-gold/20" />
                <div>
                  <p className="text-cream text-sm font-semibold">{t.name}</p>
                  <p className="text-muted text-xs">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Brand logos */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <p className="text-muted text-sm mb-8">Compatible with items from your favourite brands</p>
          <div className="flex flex-wrap items-center justify-center gap-8">
            {brandNames.map((brand) => (
              <span key={brand} className="font-display text-xl font-bold text-white/15 hover:text-white/30 transition-colors cursor-default tracking-wide">
                {brand}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
