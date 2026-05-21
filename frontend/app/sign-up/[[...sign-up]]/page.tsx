import { SignUp } from '@clerk/nextjs';

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <SignUp
        appearance={{
          elements: {
            rootBox: 'mx-auto',
            card: 'bg-surface border border-white/10 shadow-2xl',
            headerTitle: 'text-cream font-display',
            headerSubtitle: 'text-muted',
            formButtonPrimary: 'bg-gold hover:bg-goldLight text-background font-semibold',
            formFieldInput: 'bg-background border-white/10 text-cream',
            formFieldLabel: 'text-muted',
            footerActionLink: 'text-gold hover:text-goldLight',
          },
        }}
      />
    </div>
  );
}
