'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Link2, Loader2, Sparkles, X } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

interface UploadZoneProps {
  onGarmentExtracted: (garment: { url: string; type: string; color: string }) => void;
}

export default function UploadZone({ onGarmentExtracted }: UploadZoneProps) {
  const [uploading, setUploading] = useState(false);
  const [urlMode, setUrlMode] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [scanning, setScanning] = useState(false);

  const processImage = async (file: File) => {
    setUploading(true);
    setScanning(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await axios.post(`${apiUrl}/extract-garment`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        responseType: 'blob',
      });

      // Classify garment in parallel
      const classFormData = new FormData();
      classFormData.append('file', file);
      let garmentType = 'clothing';
      let dominantColor = 'unknown';
      try {
        const classRes = await axios.post(`${apiUrl}/classify-garment`, classFormData);
        garmentType = classRes.data.garment_type;
        dominantColor = classRes.data.dominant_color;
      } catch {
        // Non-critical — classification failure is ok
      }

      const objectUrl = URL.createObjectURL(res.data);
      onGarmentExtracted({ url: objectUrl, type: garmentType, color: dominantColor });
      toast.success(`Garment extracted! Detected: ${garmentType}`);
    } catch (err: any) {
      const status = err?.response?.status;
      const detail = err?.response?.data?.detail || '';
      if (status === 422) {
        toast.error('👤 Person detected — please upload a clothing photo only (no models or selfies)');
      } else if (status === 503) {
        toast.error('⚙️ Background removal unavailable — run: pip install "numpy<2" --force-reinstall in backend');
      } else {
        toast.error('Failed to extract garment. Is the backend running?');
      }
      console.error('[WearIt] Extract error:', status, detail);
    } finally {
      setUploading(false);
      setScanning(false);
    }
  };

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles[0]) processImage(acceptedFiles[0]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp', '.heic'] },
    maxFiles: 1,
    disabled: uploading,
  });

  const handleUrlSubmit = async () => {
    if (!urlInput.trim()) return;
    try {
      const res = await fetch(urlInput);
      const blob = await res.blob();
      const file = new File([blob], 'garment.jpg', { type: blob.type });
      processImage(file);
    } catch {
      toast.error('Could not fetch image from URL. Try downloading it first.');
    }
  };

  return (
    <div className="w-full">
      {/* Toggle */}
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => setUrlMode(false)}
          className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${!urlMode ? 'bg-gold/20 text-gold' : 'text-muted hover:text-cream'}`}
        >
          Upload File
        </button>
        <button
          onClick={() => setUrlMode(true)}
          className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${urlMode ? 'bg-gold/20 text-gold' : 'text-muted hover:text-cream'}`}
        >
          Paste URL
        </button>
      </div>

      <AnimatePresence mode="wait">
        {!urlMode ? (
          <motion.div key="dropzone" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div
              {...getRootProps()}
              id="upload-dropzone"
              className={`relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all
                ${isDragActive ? 'border-gold bg-gold/5' : 'border-white/10 hover:border-gold/40 hover:bg-white/3'}`}
            >
              <input {...getInputProps()} />

              {/* Scanning animation overlay */}
              {scanning && (
                <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                  <div className="scan-line" />
                  <div className="absolute inset-0 border-2 border-gold/30 rounded-2xl" />
                </div>
              )}

              {uploading ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-10 h-10 text-gold animate-spin" />
                  <p className="text-cream font-medium">Extracting garment…</p>
                  <p className="text-muted text-sm">AI is removing the background</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gold/10 border border-gold/20 flex items-center justify-center">
                    <Upload className="w-6 h-6 text-gold" />
                  </div>
                  <div>
                    <p className="text-cream font-medium">
                      {isDragActive ? 'Drop it here' : 'Drag & drop your clothing photo'}
                    </p>
                    <p className="text-muted text-sm mt-1">or click to browse · JPG, PNG, WebP</p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div key="urlmode" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input
                  id="url-input"
                  type="url"
                  placeholder="https://www.zara.com/product-image.jpg"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
                  className="w-full bg-surface border border-white/10 rounded-xl pl-10 pr-4 py-3 text-cream text-sm placeholder:text-muted focus:outline-none focus:border-gold/40 transition-colors"
                />
                {urlInput && (
                  <button onClick={() => setUrlInput('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-cream">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                onClick={handleUrlSubmit}
                disabled={uploading || !urlInput.trim()}
                className="btn-gold flex items-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Extract
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
