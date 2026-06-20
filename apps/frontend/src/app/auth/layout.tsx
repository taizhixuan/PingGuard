'use client';

import { useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function AuthLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, hydrate } = useAuthStore();

  useEffect(() => {
    hydrate();
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, hydrate, router]);

  return <>{children}</>;
}
