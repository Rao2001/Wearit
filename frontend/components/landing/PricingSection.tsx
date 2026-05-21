'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Check, Zap, Building2 } from 'lucide-react';

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: '/month',
    description: 'Perfect for trying it out.',
    icon: Zap,
    features: [
      '5 try-ons per month',
      'Standard resolution snapshots',
      'Basic garment extraction',
      'Camera overlay',
    ],
    missing: ['HD snapshots', 'Unlimited try-ons', 'Save & share history', 'API access'],
    cta: 'Get Started Free',
    href: '/dashboard',
    highlighted: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$9.99',
    period: '/month',
    description: 'For the serious fashion lover.',
    icon: Zap,
    features: [
      'Unlimited try-ons',
      'HD snapshot downloads',
      'Full try-on history',
      'Save & share to Instagram',
      'Priority AI processing',
      'Advanced garment fit controls',
    ],
    missing: ['API access', 'White-label'],
    cta: 'Start Pro',
    href: '/api/checkout?plan=pro',
    highlighted: true,
  },
  {
    id: 'business',
    name: 'Business',
    price: '$49',
    period: '/month',
    description: 'Embed WearIt in your store.',
    icon: Building2,
    features: [
      'Everything in Pro',
      'REST API access',
      'Embeddable widget (iframe/JS)',
      'Custom branding',
      'Analytics dashboard',
      'Dedicated support',
      'White-label option',
    ],
    missing: [],
    cta: 'Contact Sales',
    href: 'mailto:business@wearit.ai',
    highlighted: false,
  },
];

export default function PricingSection() {
  return (
    <section id="pricing" className="py-32">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-gold text-sm font-medium tracking-widest uppercase mb-4">Pricing</p>
          <h2 className="section-title mb-4">Simple, transparent pricing.</h2>
          <p className="section-subtitle max-w-md mx-auto">
            Start free. Upgrade when you fall in love with it.
          </p>
        </motion.div>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`relative rounded-2xl p-8 flex flex-col ${
                plan.highlighted
                  ? 'bg-gold/5 border-2 border-gold/50 shadow-xl shadow-gold/10'
                  : 'glass-card'
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gold px-4 py-1 rounded-full text-background text-xs font-bold uppercase tracking-wide">
                  Most Popular
                </div>
              )}

              <div className="mb-6">
                <p className="text-muted text-sm mb-1">{plan.name}</p>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-4xl font-bold text-cream">{plan.price}</span>
                  <span className="text-muted text-sm">{plan.period}</span>
                </div>
                <p className="text-muted text-sm mt-2">{plan.description}</p>
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-cream/80">
                    <Check className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
                {plan.missing.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-muted line-through">
                    <span className="w-4 h-4 flex-shrink-0 mt-0.5 text-center text-xs">—</span>
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href={plan.href}
                id={`pricing-cta-${plan.id}`}
                className={plan.highlighted ? 'btn-gold text-center text-sm' : 'btn-outline text-center text-sm'}
              >
                {plan.cta}
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Guarantee */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-muted text-sm mt-10"
        >
          🔒 No credit card required for Free tier · Cancel anytime · 7-day money-back guarantee
        </motion.p>
      </div>
    </section>
  );
}
