'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Camera, Sparkles, Download, Share2,
  RotateCcw, ChevronRight, CheckCircle2, AlertCircle,
  Loader2, ImageIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

// ── Types ──────────────────────────────────────────────────────
interface Props {
  garmentUrl: string;
  garmentType: string;
  garmentId?: string;
  userId: string;
  onClose: () => void;
  onResultSaved?: (resultUrl: string) => void;
}

type Step = 'garment' | 'photo' | 'result';
type ResultState = 'idle' | 'loading' | 'done' | 'error';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// ── Fake progress animation ────────────────────────────────────
function useFakeProgress(active: boolean) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!active) { setProgress(0); return; }
    setProgress(0);
    // Ramp from 0 → 88% over ~25 seconds (easing out)
    const start = Date.now();
    const DURATION = 25000;
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const t = Math.min(elapsed / DURATION, 1);
      // Ease-out cubic
      const p = 88 * (1 - Math.pow(1 - t, 3));
      setProgress(Math.round(p));
      if (t >= 1) clearInterval(timer);
    }, 200);
    return () => clearInterval(timer);
  }, [active]);
  return progress;
}

// ── Step indicator ────────────────────────────────────────────
const STEPS: { id: Step; label: string }[] = [
  { id: 'garment', label: 'Garment' },
  { id: 'photo',   label: 'Your Photo' },
  { id: 'result',  label: 'Result' },
];

function StepBar({ current }: { current: Step }) {
  const idx = STEPS.findIndex(s => s.id === current);
  return (
    <div className="flex items-center gap-0 mb-8">
      {STEPS.map((step, i) => {
        const done    = i < idx;
        const active  = i === idx;
        return (
          <div key={step.id} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                transition-all duration-300
                ${done   ? 'bg-gold text-background' :
                  active ? 'bg-gold/20 border-2 border-gold text-gold' :
                           'bg-white/5 border border-white/10 text-muted'}
              `}>
                {done ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-xs ${active ? 'text-cream' : 'text-muted'}`}>
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`
                h-px w-16 mx-2 mb-5 transition-all duration-500
                ${i < idx ? 'bg-gold' : 'bg-white/10'}
              `} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Main Wizard ───────────────────────────────────────────────
export default function TryOnWizard({
  garmentUrl, garmentType, garmentId, userId, onClose, onResultSaved,
}: Props) {
  const [step, setStep]               = useState<Step>('garment');
  const [personFile, setPersonFile]   = useState<File | null>(null);
  const [personPreview, setPersonPreview] = useState<string>('');
  const [resultState, setResultState] = useState<ResultState>('idle');
  const [resultUrl, setResultUrl]     = useState<string>('');
  const [errorMsg, setErrorMsg]       = useState('');
  const [saving, setSaving]           = useState(false);
  const [shared, setShared]           = useState(false);

  // Camera capture
  const [showCamera, setShowCamera]   = useState(false);
  const videoRef  = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const fakeProgress = useFakeProgress(resultState === 'loading');

  // ── Drag-drop state ─────────────────────────────────────────
  const [dragging, setDragging] = useState(false);

  const handleFileSelect = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }
    setPersonFile(file);
    const url = URL.createObjectURL(file);
    setPersonPreview(url);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }, [handleFileSelect]);

  // ── Camera ──────────────────────────────────────────────────
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: 'user' }, audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setShowCamera(true);
    } catch {
      toast.error('Could not access camera. Please upload a photo instead.');
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d')!;
    // Mirror for selfie feel
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], `selfie_${Date.now()}.jpg`, { type: 'image/jpeg' });
      handleFileSelect(file);
      stopCamera();
    }, 'image/jpeg', 0.92);
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setShowCamera(false);
  };

  useEffect(() => () => stopCamera(), []);

  // ── Try-On API call ─────────────────────────────────────────
  const handleTryOn = async () => {
    if (!personFile) return;
    setStep('result');
    setResultState('loading');
    setErrorMsg('');

    try {
      // Fetch garment as blob
      const garmentResp = await fetch(garmentUrl);
      const garmentBlob = await garmentResp.blob();

      const form = new FormData();
      form.append('garment',     garmentBlob, 'garment.png');
      form.append('person_photo', personFile,  personFile.name);
      form.append('category',    mapCategory(garmentType));

      const resp = await fetch(`${API_URL}/try-on`, {
        method: 'POST',
        body:   form,
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(err.detail || `API error ${resp.status}`);
      }

      const blob = await resp.blob();
      const url  = URL.createObjectURL(blob);
      setResultUrl(url);
      setResultState('done');

      // Record session in Supabase
      await supabase.from('try_on_sessions').insert({
        user_id:    userId,
        garment_id: garmentId || null,
        status:     'done',
      });

      // Increment try-on count (best-effort)
      try {
        await supabase.rpc('increment_tryon_count', { uid: userId });
      } catch { /* non-critical */ }

    } catch (e: any) {
      setResultState('error');
      setErrorMsg(e?.message || 'Something went wrong. Please try again.');
    }
  };

  // ── Save result ─────────────────────────────────────────────
  const handleSave = async () => {
    if (!resultUrl) return;
    setSaving(true);
    try {
      const blob     = await fetch(resultUrl).then(r => r.blob());
      const filename = `${userId}/results/${Date.now()}.jpg`;
      const { error } = await supabase.storage
        .from('results')
        .upload(filename, blob, { contentType: 'image/jpeg' });

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('results')
        .getPublicUrl(filename);

      await supabase.from('try_on_sessions').insert({
        user_id:    userId,
        garment_id: garmentId || null,
        result_url: publicUrl,
        status:     'done',
      });

      // Trigger download
      const a = document.createElement('a');
      a.href     = resultUrl;
      a.download = `wearit_tryon_${Date.now()}.jpg`;
      a.click();

      onResultSaved?.(publicUrl);
      toast.success('Result saved to your history!');
    } catch {
      // Download anyway even if Supabase fails
      const a = document.createElement('a');
      a.href     = resultUrl;
      a.download = `wearit_tryon_${Date.now()}.jpg`;
      a.click();
      toast.success('Downloaded!');
    } finally {
      setSaving(false);
    }
  };

  // ── Share ────────────────────────────────────────────────────
  const handleShare = async () => {
    try {
      if (navigator.share) {
        const blob = await fetch(resultUrl).then(r => r.blob());
        const file = new File([blob], 'wearit_tryon.jpg', { type: 'image/jpeg' });
        await navigator.share({ title: 'My WearIt Try-On', files: [file] });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Link copied to clipboard!');
      }
      setShared(true);
    } catch { /* user cancelled */ }
  };

  // ── Reset ────────────────────────────────────────────────────
  const resetToStart = () => {
    setStep('garment');
    setPersonFile(null);
    setPersonPreview('');
    setResultState('idle');
    setResultUrl('');
    setErrorMsg('');
    setShared(false);
  };

  // ── Render ───────────────────────────────────────────────────
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
        onClick={e => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ scale: 0.93, opacity: 0, y: 20 }}
          animate={{ scale: 1,    opacity: 1, y: 0 }}
          exit={{   scale: 0.93, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-lg bg-surface rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gold" />
              <h3 className="font-display text-lg font-semibold text-cream">AI Try-On</h3>
              <span className="text-xs text-muted capitalize bg-white/5 px-2 py-0.5 rounded-full">
                {garmentType}
              </span>
            </div>
            <button
              onClick={onClose}
              className="text-muted hover:text-cream transition-colors p-1 rounded-lg hover:bg-white/5"
              id="tryon-wizard-close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-6">
            <StepBar current={step} />

            <AnimatePresence mode="wait">

              {/* ── STEP 1: Garment Preview ───────────────── */}
              {step === 'garment' && (
                <motion.div
                  key="step-garment"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{   opacity: 0, x: -30 }}
                  transition={{ duration: 0.25 }}
                >
                  <p className="text-muted text-sm mb-4 text-center">
                    Confirm your garment looks correct before continuing.
                  </p>
                  <div className="relative bg-white/5 rounded-2xl overflow-hidden mb-6 border border-white/10">
                    {/* Checkerboard background for transparency preview */}
                    <div className="absolute inset-0 opacity-20"
                      style={{
                        backgroundImage: 'repeating-conic-gradient(#888 0% 25%, transparent 0% 50%)',
                        backgroundSize: '16px 16px',
                      }}
                    />
                    <img
                      src={garmentUrl}
                      alt="Garment preview"
                      className="relative w-full max-h-72 object-contain p-4"
                    />
                    <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                      <span className="text-xs text-white/90">Background removed</span>
                    </div>
                  </div>
                  <button
                    id="tryon-step1-continue"
                    onClick={() => setStep('photo')}
                    className="btn-gold w-full flex items-center justify-center gap-2"
                  >
                    Looks good — Continue
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </motion.div>
              )}

              {/* ── STEP 2: Upload Photo ──────────────────── */}
              {step === 'photo' && (
                <motion.div
                  key="step-photo"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{   opacity: 0, x: -30 }}
                  transition={{ duration: 0.25 }}
                >
                  <p className="text-muted text-sm mb-4 text-center">
                    Upload a full-body photo or take one with your camera.
                  </p>

                  {/* Camera view */}
                  <AnimatePresence>
                    {showCamera && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="relative bg-black rounded-2xl overflow-hidden mb-4 border border-white/10"
                      >
                        <video
                          ref={videoRef}
                          className="w-full aspect-[4/3] object-cover scale-x-[-1]"
                          playsInline muted
                        />
                        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-3">
                          <button
                            id="camera-capture-btn"
                            onClick={capturePhoto}
                            className="btn-gold px-6 py-2.5 text-sm flex items-center gap-2"
                          >
                            <Camera className="w-4 h-4" /> Capture
                          </button>
                          <button
                            onClick={stopCamera}
                            className="btn-outline px-4 py-2.5 text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Preview if photo selected */}
                  {personPreview && !showCamera ? (
                    <div className="relative rounded-2xl overflow-hidden mb-4 border border-white/10">
                      <img
                        src={personPreview}
                        alt="Your photo"
                        className="w-full max-h-64 object-cover"
                      />
                      <button
                        onClick={() => { setPersonFile(null); setPersonPreview(''); }}
                        className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm text-white p-1.5 rounded-full hover:bg-black/80 transition"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-full text-xs text-white/80">
                        ✓ Photo ready
                      </div>
                    </div>
                  ) : !showCamera && (
                    /* Drop zone */
                    <div
                      onDragOver={e => { e.preventDefault(); setDragging(true); }}
                      onDragLeave={() => setDragging(false)}
                      onDrop={onDrop}
                      className={`
                        relative border-2 border-dashed rounded-2xl p-8 mb-4 text-center
                        transition-all duration-200 cursor-pointer
                        ${dragging
                          ? 'border-gold bg-gold/5 scale-[1.01]'
                          : 'border-white/15 hover:border-gold/50 hover:bg-white/2'}
                      `}
                      onClick={() => document.getElementById('photo-file-input')?.click()}
                    >
                      <input
                        id="photo-file-input"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={e => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                      />
                      <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-3">
                        <ImageIcon className="w-7 h-7 text-muted" />
                      </div>
                      <p className="text-cream text-sm font-medium mb-1">
                        Drop your photo here
                      </p>
                      <p className="text-muted text-xs">
                        or click to browse · JPG, PNG, WEBP
                      </p>
                    </div>
                  )}

                  {/* Camera button */}
                  {!showCamera && !personPreview && (
                    <button
                      id="open-camera-btn"
                      onClick={startCamera}
                      className="btn-outline w-full flex items-center justify-center gap-2 mb-4 text-sm"
                    >
                      <Camera className="w-4 h-4" />
                      Take a Photo Instead
                    </button>
                  )}

                  <div className="flex gap-3">
                    <button
                      onClick={() => setStep('garment')}
                      className="btn-outline flex-none px-4 text-sm"
                    >
                      Back
                    </button>
                    <button
                      id="tryon-go-btn"
                      onClick={handleTryOn}
                      disabled={!personFile}
                      className="btn-gold flex-1 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Sparkles className="w-4 h-4" />
                      Try It On
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ── STEP 3: Result ────────────────────────── */}
              {step === 'result' && (
                <motion.div
                  key="step-result"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{   opacity: 0, x: -30 }}
                  transition={{ duration: 0.25 }}
                >
                  {/* Loading */}
                  {resultState === 'loading' && (
                    <div className="text-center py-4">
                      {/* Animated fashion icon */}
                      <div className="relative w-24 h-24 mx-auto mb-6">
                        <div className="absolute inset-0 rounded-full border-2 border-gold/20 animate-ping" />
                        <div className="absolute inset-2 rounded-full border-2 border-gold/40 animate-spin" style={{ animationDuration: '3s' }} />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Sparkles className="w-10 h-10 text-gold animate-pulse" />
                        </div>
                      </div>

                      <h4 className="font-display text-lg font-semibold text-cream mb-2">
                        AI is styling you…
                      </h4>
                      <p className="text-muted text-sm mb-6">
                        This takes 15–30 seconds. Generating your look…
                      </p>

                      {/* Progress bar */}
                      <div className="relative bg-white/5 rounded-full h-2 mb-2 overflow-hidden">
                        <motion.div
                          className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-gold/70 to-gold"
                          style={{ width: `${fakeProgress}%` }}
                          transition={{ duration: 0.3 }}
                        />
                        {/* Shimmer */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
                      </div>
                      <p className="text-muted text-xs">{fakeProgress}%</p>

                      <div className="mt-6 flex flex-wrap justify-center gap-2">
                        {[
                          'Analyzing body shape',
                          'Fitting garment',
                          'Adding realistic shadows',
                          'Rendering final look',
                        ].map((label, i) => (
                          <span
                            key={label}
                            className="text-xs bg-white/5 text-muted px-3 py-1 rounded-full"
                            style={{
                              animationDelay: `${i * 0.5}s`,
                              opacity: fakeProgress > i * 22 ? 1 : 0.3,
                              transition: 'opacity 0.5s',
                            }}
                          >
                            {label}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Error */}
                  {resultState === 'error' && (
                    <div className="text-center py-4">
                      <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="w-8 h-8 text-red-400" />
                      </div>
                      <h4 className="font-display text-lg font-semibold text-cream mb-2">
                        Something went wrong
                      </h4>
                      <p className="text-muted text-sm mb-6 leading-relaxed max-w-xs mx-auto">
                        {errorMsg}
                      </p>
                      <div className="flex gap-3 justify-center">
                        <button onClick={resetToStart} className="btn-outline flex items-center gap-2 text-sm">
                          <RotateCcw className="w-4 h-4" /> Try Again
                        </button>
                        <button onClick={handleTryOn} className="btn-gold flex items-center gap-2 text-sm">
                          <Loader2 className="w-4 h-4" /> Retry
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Success */}
                  {resultState === 'done' && resultUrl && (
                    <div>
                      <div className="relative rounded-2xl overflow-hidden mb-5 border border-gold/20 shadow-lg shadow-gold/5">
                        <img
                          src={resultUrl}
                          alt="AI Try-On Result"
                          className="w-full max-h-80 object-contain bg-black"
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
                          <Sparkles className="w-3.5 h-3.5 text-gold" />
                          <span className="text-xs text-white/90 font-medium">AI Generated</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <button
                          id="tryon-save-btn"
                          onClick={handleSave}
                          disabled={saving}
                          className="btn-gold flex items-center justify-center gap-2 text-sm col-span-1"
                        >
                          {saving
                            ? <Loader2 className="w-4 h-4 animate-spin" />
                            : <Download className="w-4 h-4" />
                          }
                          Save
                        </button>
                        <button
                          id="tryon-share-btn"
                          onClick={handleShare}
                          className="btn-outline flex items-center justify-center gap-2 text-sm col-span-1"
                        >
                          {shared
                            ? <CheckCircle2 className="w-4 h-4 text-green-400" />
                            : <Share2 className="w-4 h-4" />
                          }
                          Share
                        </button>
                        <button
                          id="tryon-another-btn"
                          onClick={resetToStart}
                          className="btn-outline flex items-center justify-center gap-2 text-sm col-span-1"
                        >
                          <RotateCcw className="w-4 h-4" />
                          Again
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ── Helper ────────────────────────────────────────────────────
function mapCategory(type: string): string {
  const t = type.toLowerCase();
  if (t.includes('pant') || t.includes('jean') || t.includes('skirt') || t.includes('short')) {
    return 'lowerbody';
  }
  if (t.includes('dress') || t.includes('jumpsuit') || t.includes('suit')) {
    return 'dress';
  }
  return 'upperbody';
}
