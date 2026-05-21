'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { Camera, Trash2, Tag } from 'lucide-react';
import { useRouter } from 'next/navigation';

export interface Garment {
  id: string;
  extracted_url: string;
  garment_type: string;
  dominant_color: string;
  created_at: string;
}

interface GarmentCardProps {
  garment: Garment;
  onDelete?: (id: string) => void;
}

export default function GarmentCard({ garment, onDelete }: GarmentCardProps) {
  const router = useRouter();

  const handleTryOn = () => {
    // Pass garment to try-on page via URL param
    router.push(`/try-on?garmentId=${garment.id}&garmentUrl=${encodeURIComponent(garment.extracted_url)}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card overflow-hidden group hover:border-gold/20 transition-colors"
    >
      {/* Image */}
      <div className="relative aspect-[3/4] bg-surface/50 overflow-hidden">
        <Image
          src={garment.extracted_url}
          alt={garment.garment_type}
          fill
          className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
          unoptimized
        />
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button
            id={`try-on-btn-${garment.id}`}
            onClick={handleTryOn}
            className="btn-gold flex items-center gap-2 text-sm"
          >
            <Camera className="w-4 h-4" />
            Try On
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Tag className="w-3.5 h-3.5 text-gold" />
              <span className="text-cream text-sm font-medium capitalize">{garment.garment_type}</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full border border-white/20"
                style={{ backgroundColor: garment.dominant_color }}
              />
              <span className="text-muted text-xs">{garment.dominant_color}</span>
            </div>
          </div>
          {onDelete && (
            <button
              onClick={() => onDelete(garment.id)}
              className="text-muted hover:text-red-400 transition-colors p-1"
              aria-label="Delete garment"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          onClick={handleTryOn}
          className="mt-3 w-full btn-outline text-xs py-2 flex items-center justify-center gap-2"
        >
          <Camera className="w-3.5 h-3.5" />
          Try On Now
        </button>
      </div>
    </motion.div>
  );
}
