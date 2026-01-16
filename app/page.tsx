'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/store';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const { user } = useAppStore();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    // Simulate simple splash delay
    const timer = setTimeout(() => {
      if (user.onboardingCompleted) {
        router.push('/dashboard');
      } else {
        router.push('/onboarding');
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [isClient, user.onboardingCompleted, router]);

  if (!isClient) return null; // Avoid hydration mismatch

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--finmate-primary)] text-white">
      <div className="flex flex-col items-center space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">Finmate</h1>
        <p className="text-stone-300">Your AI Financial Co-Pilot</p>
        <Loader2 className="h-6 w-6 animate-spin text-[var(--finmate-accent)]" />
      </div>
    </div>
  );
}
