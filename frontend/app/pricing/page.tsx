import Navbar from '@/components/shared/Navbar';
import PricingSection from '@/components/landing/PricingSection';
import Footer from '@/components/shared/Footer';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pricing — WearIt',
  description: 'Simple, transparent pricing. Start free with 5 try-ons, upgrade to Pro for unlimited.',
};

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-16">
        <PricingSection />
      </div>
      <Footer />
    </div>
  );
}
