'use client';

import React from 'react';
import { useTheme } from '../lib/theme-context';
import { soundFx } from '../lib/sound-fx';
import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  className?: string;
  size?: 'sm' | 'md';
}

export function ThemeToggle({ className = '', size = 'md' }: ThemeToggleProps) {
  const { resolvedTheme, toggleTheme } = useTheme();

  const handleToggle = () => {
    soundFx.playClick();
    toggleTheme();
  };

  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`relative inline-flex items-center justify-center p-2 rounded-xl transition-all duration-200 active:scale-90 ${
        isDark
          ? 'bg-slate-800 text-amber-300 hover:bg-slate-700 border border-slate-700 shadow-sm'
          : 'bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 shadow-xs'
      } ${className}`}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      {isDark ? (
        <Sun className={size === 'sm' ? 'w-4 h-4' : 'w-4.5 h-4.5'} />
      ) : (
        <Moon className={size === 'sm' ? 'w-4 h-4' : 'w-4.5 h-4.5'} />
      )}
    </button>
  );
}
