'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@clerk/nextjs';
import Navbar from '@/components/shared/Navbar';
import UploadZone from '@/components/dashboard/UploadZone';
import GarmentCard, { type Garment } from '@/components/dashboard/GarmentCard';
import TryOnWizard from '@/components/tryon/TryOnWizard';
import { supabase } from '@/lib/supabase';
import { Sparkles, Zap, Lock } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

const FREE_LIMIT = 5;

export default function DashboardPage() {
  const { userId } = useAuth();
  const [garments, setGarments]       = useState<Garment[]>([]);
  const [tryOnCount, setTryOnCount]   = useState(0);
  const [userTier, setUserTier]       = useState<'free' | 'pro' | 'business'>('free');
  const [activeTryOn, setActiveTryOn] = useState<Garment | null>(null);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    if (!userId) return;
    fetchDashboardData();
  }, [userId]);

  const fetchDashboardData = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('tier, try_on_count')
        .eq('id', userId)
        .single();

      if (profile) {
        setUserTier(profile.tier);
        setTryOnCount(profile.try_on_count);
      }

      const { data: garmentData } = await supabase
        .from('garments')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (garmentData) setGarments(garmentData);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGarmentExtracted = async (extracted: { url: string; type: string; color: string }) => {
    if (!userId) return;
    try {
      const res  = await fetch(extracted.url);
      const blob = await res.blob();
      const filename = `${userId}/${Date.now()}_extracted.png`;

      const { error: uploadError } = await supabase.storage
        .from('garments')
        .upload(filename, blob, { contentType: 'image/png' });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from('garments').getPublicUrl(filename);

      const { data: garment } = await supabase
        .from('garments')
        .insert({
          user_id:        userId,
          extracted_url:  publicUrl,
          garment_type:   extracted.type,
          dominant_color: extracted.color,
        })
        .select()
        .single();

      if (garment) setGarments(prev => [garment, ...prev]);
    } catch (err) {
      console.error('Save garment error:', err);
      const localGarment: Garment = {
        id:             Date.now().toString(),
        extracted_url:  extracted.url,
        garment_type:   extracted.type,
        dominant_color: extracted.color,
        created_at:     new Date().toISOString(),
      };
      setGarments(prev => [localGarment, ...prev]);
    }
  };

  const handleTryOn = (garment: Garment) => {
    if (userTier === 'free' && tryOnCount >= FREE_LIMIT) {
      toast.error('Free limit reached! Upgrade to Pro for unlimited try-ons.');
      return;
    }
    setActiveTryOn(garment);
  };

  const handleResultSaved = (resultUrl: string) => {
    setTryOnCount(c => c + 1);
    toast.success('Try-on saved to your history!');
  };

  const handleDelete = async (id: string) => {
    setGarments(prev => prev.filter(g => g.id !== id));
    await supabase.from('garments').delete().eq('id', id);
    toast.success('Garment removed');
  };

  const triesLeft = Math.max(0, FREE_LIMIT - tryOnCount);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 pt-24 pb-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-10"
        >
          <div>
            <h1 className="font-display text-3xl font-bold text-cream mb-1">Your Wardrobe</h1>
            <p className="text-muted text-sm">Upload clothing items and try them on with AI.</p>
          </div>

          {/* Try-on counter */}
          <div className="glass-card gold-border px-5 py-3 flex items-center gap-3">
            {userTier === 'free' ? (
              <>
                <Zap className="w-4 h-4 text-gold" />
                <div>
                  <p className="text-cream text-sm font-medium">{triesLeft} try-ons left</p>
                  <p className="text-muted text-xs">Free tier · 5/month</p>
                </div>
                <Link href="/pricing" className="btn-gold text-xs py-1.5 px-3 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Upgrade
                </Link>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-gold" />
                <div>
                  <p className="text-cream text-sm font-medium capitalize">{userTier} Plan</p>
                  <p className="text-muted text-xs">Unlimited try-ons</p>
                </div>
              </>
            )}
          </div>
        </motion.div>

        {/* Upload zone */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <UploadZone onGarmentExtracted={handleGarmentExtracted} />
        </motion.div>

        {/* Garments grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="glass-card aspect-[3/4] animate-pulse" />
            ))}
          </div>
        ) : garments.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-white/20" />
            </div>
            <p className="text-muted text-sm">No garments yet. Upload your first item above!</p>
          </div>
        ) : (
          <>
            <h2 className="font-display text-xl font-semibold text-cream mb-6">Saved Garments</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {garments.map((g, i) => (
                <motion.div
                  key={g.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => handleTryOn(g)}
                  className="cursor-pointer"
                >
                  <GarmentCard garment={g} onDelete={handleDelete} />
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* AI Try-On Wizard */}
      {activeTryOn && userId && (
        <TryOnWizard
          garmentUrl={activeTryOn.extracted_url}
          garmentType={activeTryOn.garment_type}
          garmentId={activeTryOn.id}
          userId={userId}
          onClose={() => setActiveTryOn(null)}
          onResultSaved={handleResultSaved}
        />
      )}
    </div>
  );
}
