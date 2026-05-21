'use client';

import { motion } from 'framer-motion';
import { Upload, Cpu, Camera } from 'lucide-react';

const steps = [
  {
    number: '01',
    icon: Upload,
    title: 'Upload Any Garment',
    description:
      'Drag & drop a screenshot from Instagram, Pinterest, or any brand website. Paste a URL or take a photo.',
    detail: 'Supports JPG, PNG, WebP, HEIC',
  },
  {
    number: '02',
    icon: Cpu,
    title: 'AI Extracts the Clothing',
    description:
      'Our AI instantly removes the background, identifies the garment type, color, texture, and fit.',
    detail: 'Powered by rembg + CLIP',
  },
  {
    number: '03',
    icon: Camera,
    title: 'Try It On with AI',
    description:
      'Upload your photo or take a selfie. Our OOTDiffusion AI generates a photorealistic image of you wearing the garment in seconds.',
    detail: 'Save, share, or shop it',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-32 relative">
      {/* Background line */}
      <div className="absolute left-1/2 top-40 bottom-40 w-px bg-gradient-to-b from-transparent via-gold/20 to-transparent hidden md:block" />

      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <p className="text-gold text-sm font-medium tracking-widest uppercase mb-4">How it Works</p>
          <h2 className="section-title mb-4">Three steps to your<br />perfect outfit.</h2>
          <p className="section-subtitle max-w-lg mx-auto">
            From screenshot to styled — in under 10 seconds.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((step, i) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.15 }}
            >
              <div className="glass-card p-8 h-full hover:border-gold/30 transition-colors group">
                {/* Number + icon */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="step-badge group-hover:bg-gold/20 transition-colors">
                    {step.number}
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-gold/5 border border-gold/20 flex items-center justify-center group-hover:bg-gold/15 transition-colors">
                    <step.icon className="w-5 h-5 text-gold" />
                  </div>
                </div>

                {/* Scan animation on step 2 */}
                {i === 1 && (
                  <div className="relative h-1 bg-white/5 rounded-full mb-6 overflow-hidden">
                    <motion.div
                      className="absolute inset-y-0 left-0 bg-gradient-to-r from-gold/0 via-gold to-gold/0"
                      animate={{ x: ['-100%', '200%'] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                      style={{ width: '50%' }}
                    />
                  </div>
                )}

                <h3 className="font-display text-xl font-semibold text-cream mb-3">{step.title}</h3>
                <p className="text-muted text-sm leading-relaxed mb-4">{step.description}</p>
                <p className="text-gold/70 text-xs font-medium">{step.detail}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Connector arrows — desktop only */}
        <div className="hidden md:flex justify-between mt-8 px-[calc(33%-2rem)]">
          {[0, 1].map((i) => (
            <div key={i} className="text-gold/30 text-2xl">→</div>
          ))}
        </div>
      </div>
    </section>
  );
}
