import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { Toaster } from 'sonner';
import './globals.css';

export const metadata: Metadata = {
  title: 'WearIt — AI Virtual Clothing Try-On',
  description:
    'Try on any clothing item from anywhere — Instagram, Pinterest, any brand site — using real-time AI on your camera. See yourself wearing it before you buy.',
  keywords: ['virtual try-on', 'AI fashion', 'clothing try-on', 'AR fashion', 'WearIt'],
  authors: [{ name: 'WearIt' }],
  openGraph: {
    title: 'WearIt — Try Before You Buy',
    description: 'AI-powered virtual clothing try-on. Upload any garment, see it on you instantly.',
    type: 'website',
    url: 'https://wearit.ai',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WearIt — Try Before You Buy',
    description: 'AI-powered virtual clothing try-on.',
  },
  manifest: '/manifest.json',
  themeColor: '#0A0A0A',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en" className="dark" suppressHydrationWarning>
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        </head>
        <body className="bg-background text-cream font-body antialiased">
          {children}
          <Toaster
            theme="dark"
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#141414',
                border: '1px solid #2A2A2A',
                color: '#F5ECD7',
              },
            }}
          />
        </body>
      </html>
    </ClerkProvider>
  );
}
