'use client';

import React from 'react';
import HelixChronoMatrix from '@/components/ui/helix-chrono-matrix';

// ONLY DEFAULT EXPORT WILL BE TREATED AS A DEMO
export default function DemoOne() {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-white dark:bg-black transition-colors duration-300">
      <HelixChronoMatrix headline="VERICRED" />
    </div>
  );
}
