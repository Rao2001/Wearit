'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import Navbar from '@/components/shared/Navbar';
import TryOnWizard from '@/components/tryon/TryOnWizard';

function TryOnContent() {
  const searchParams = useSearchParams();
  const router       = useRouter();
  const { userId }   = useAuth();

  const garmentUrl  = searchParams.get('garmentUrl')  || '';
  const garmentType = searchParams.get('garmentType') || 'clothing';
  const garmentId   = searchParams.get('garmentId')   || '';

  if (!garmentUrl || !userId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted mb-4">No garment selected.</p>
          <button onClick={() => router.push('/dashboard')} className="btn-gold text-sm">
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <TryOnWizard
      garmentUrl={decodeURIComponent(garmentUrl)}
      garmentType={garmentType}
      garmentId={garmentId}
      userId={userId}
      onClose={() => router.push('/dashboard')}
    />
  );
}

export default function TryOnPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-muted">Loading try-on…</div>
        </div>
      }>
        <TryOnContent />
      </Suspense>
    </div>
  );
}
