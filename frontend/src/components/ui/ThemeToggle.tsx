'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';

type Props = {
  variant?: 'icon' | 'floating' | 'pill';
  className?: string;
};

export default function ThemeToggle({ variant = 'floating', className }: Props) {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';

  if (variant === 'icon' || variant === 'pill') {
    return (
      <button
        onClick={toggle}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={isDark ? 'Light mode' : 'Dark mode'}
        className={cn(
          'inline-flex items-center justify-center rounded-lg border transition-colors',
          variant === 'pill' ? 'h-9 gap-2 px-3' : 'h-9 w-9',
          isDark
            ? 'border-slate-700 bg-slate-900 text-yellow-300 hover:bg-slate-800'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
          className,
        )}
      >
        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        {variant === 'pill' && <span className="text-xs font-medium">{isDark ? 'Light' : 'Dark'}</span>}
      </button>
    );
  }

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={cn(
        'fixed bottom-5 left-5 z-[9998] inline-flex h-11 w-11 items-center justify-center rounded-full border shadow-lg transition hover:scale-105',
        isDark
          ? 'border-slate-700 bg-slate-900 text-yellow-300 hover:bg-slate-800'
          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
        className,
      )}
    >
      {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}
