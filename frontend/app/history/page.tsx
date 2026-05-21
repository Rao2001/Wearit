'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import Navbar from '@/components/shared/Navbar';
import { supabase } from '@/lib/supabase';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { Trash2, Camera, Download } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

interface TryOnSession {
  id: string;
  snapshot_url: string | null;
  result_url: string | null;
  created_at: string;
  garments: { garment_type: string; dominant_color: string } | null;
}

export default function HistoryPage() {
  const { userId } = useAuth();
  const [sessions, setSessions] = useState<TryOnSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    fetchHistory();
  }, [userId]);

  const fetchHistory = async () => {
    if (!userId) return;
    const { data } = await supabase
      .from('try_on_sessions')
      .select('id, snapshot_url, result_url, created_at, garments(garment_type, dominant_color)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    setSessions((data as unknown as TryOnSession[]) ?? []);
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    await supabase.from('try_on_sessions').delete().eq('id', id);
    toast.success('Snapshot deleted');
  };

  const handleDownload = async (url: string, id: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = `wearit-tryon-${id}.jpg`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 pt-24 pb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <h1 className="font-display text-3xl font-bold text-cream mb-1">Try-On History</h1>
          <p className="text-muted text-sm">All your saved looks in one place.</p>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array(8).fill(0).map((_, i) => (
              <div key={i} className="glass-card aspect-video animate-pulse" />
            ))}
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-24">
            <Camera className="w-12 h-12 text-white/10 mx-auto mb-4" />
            <p className="text-muted mb-4">No try-ons yet. Head to the dashboard to start!</p>
            <Link href="/dashboard" className="btn-gold text-sm">Go to Dashboard</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {sessions.map((s, i) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass-card overflow-hidden group"
              >
                <div className="relative aspect-video bg-surface/50">
                  {(s.result_url || s.snapshot_url) ? (
                    <Image
                      src={s.result_url ?? s.snapshot_url ?? ''}
                      alt="Try-on result"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Camera className="w-8 h-8 text-white/20" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <button
                      onClick={() => handleDownload(s.result_url ?? s.snapshot_url ?? '', s.id)}
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                      aria-label="Download"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(s.id)}
                      className="p-2 rounded-full bg-white/10 hover:bg-red-500/40 text-white transition-colors"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-cream text-xs font-medium capitalize">
                    {s.garments?.garment_type ?? 'Clothing'}
                  </p>
                  <p className="text-muted text-xs">
                    {new Date(s.created_at).toLocaleDateString()}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
