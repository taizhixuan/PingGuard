'use client';

import { Toaster as SonnerToaster } from 'sonner';
import { useTheme } from 'next-themes';

/** Sonner toaster that follows the active app theme. */
export function Toaster() {
  const { resolvedTheme } = useTheme();
  return (
    <SonnerToaster
      theme={(resolvedTheme as 'light' | 'dark') ?? 'dark'}
      richColors
      closeButton
      position="top-right"
    />
  );
}
