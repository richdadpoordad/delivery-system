'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Container from '@/components/ui/Container';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';

const navLinks = [
  { label: 'Home',         href: '/'             },
  { label: 'Categories',   href: '#food-types'   },
  { label: 'Features',     href: '#features'     },
  { label: 'How it Works', href: '#how-it-works'  },
  { label: 'Payments',     href: '#payments'      },
  { label: 'FAQ',          href: '#faq'           },
  { label: 'Contact',      href: '#contact'       },
];

export default function Navbar() {
  const [open,     setOpen]     = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => {
    if (window.innerWidth >= 768) setOpen(false);
  }, []);

  return (
    <header className={cn(
      'sticky top-0 z-50 w-full transition-all duration-300',
      scrolled
        ? isDark
          ? 'bg-black/95 backdrop-blur-md shadow-lg shadow-black/40 border-b border-white/8'
          : 'bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-200'
        : isDark
          ? 'bg-black/80 backdrop-blur-sm border-b border-transparent'
          : 'bg-white/80 backdrop-blur-sm border-b border-transparent',
    )}>
      <Container>
        <nav className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className={cn(
              'w-9 h-9 rounded-xl flex items-center justify-center text-lg font-bold shadow-sm transition-transform duration-200 group-hover:scale-105',
              isDark ? 'bg-white text-black' : 'bg-black text-white',
            )}>
              🍇
            </div>
            <span className={cn(
              'font-display font-bold text-lg tracking-tight transition-colors',
              isDark ? 'text-white' : 'text-gray-900',
            )}>
              Berry <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>Delivery</span>
            </span>
          </Link>

          {/* Desktop links */}
          <ul className="hidden md:flex items-center gap-7 list-none m-0 p-0">
            {navLinks.map(link => {
              const isExternal = link.href.startsWith('/');
              return (
                <li key={link.href}>
                  {isExternal ? (
                    <Link href={link.href} className={cn(
                      'text-sm font-medium transition-all duration-200 relative group',
                      isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-black',
                    )}>
                      {link.label}
                      <span className={cn('absolute -bottom-1 left-0 w-0 h-0.5 rounded-full transition-all duration-300 group-hover:w-full', isDark ? 'bg-white' : 'bg-black')} />
                    </Link>
                  ) : (
                    <a href={link.href} className={cn(
                      'text-sm font-medium transition-all duration-200 relative group',
                      isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-black',
                    )}>
                      {link.label}
                      <span className={cn('absolute -bottom-1 left-0 w-0 h-0.5 rounded-full transition-all duration-300 group-hover:w-full', isDark ? 'bg-white' : 'bg-black')} />
                    </a>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-3">
            {/* Theme toggle */}
            <ThemeToggle />

            <Link href="/login" className={cn(
              'inline-flex items-center h-9 px-4 rounded-xl border text-sm font-medium transition-all duration-200',
              isDark
                ? 'border-white/20 text-gray-300 hover:border-white/50 hover:text-white'
                : 'border-gray-300 text-gray-700 hover:border-gray-500 hover:text-black',
            )}>
              Log in
            </Link>

            <Link href="/register" className={cn(
              'inline-flex items-center gap-1.5 h-9 px-4 rounded-xl text-sm font-bold transition-all duration-200 shadow-sm hover:shadow-md active:scale-95',
              isDark
                ? 'bg-white text-black hover:bg-gray-100'
                : 'bg-black text-white hover:bg-gray-900',
            )}>
              <span>🚀</span> Get Started
            </Link>
          </div>

          {/* Mobile: toggle + hamburger */}
          <div className="md:hidden flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
              className={cn(
                'p-2 rounded-lg transition-colors',
                isDark
                  ? 'text-gray-400 hover:text-white hover:bg-white/10'
                  : 'text-gray-600 hover:text-black hover:bg-gray-100',
              )}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {open
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/>}
              </svg>
            </button>
          </div>
        </nav>
      </Container>

      {/* Mobile menu */}
      <div className={cn(
        'md:hidden overflow-hidden transition-all duration-300',
        open ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0',
      )}>
        <Container>
          <div className={cn(
            'pb-5 pt-2 border-t space-y-1',
            isDark ? 'border-white/10' : 'border-gray-100',
          )}>
            {navLinks.map(link => {
              const isPage = link.href.startsWith('/');
              return isPage ? (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors',
                    isDark ? 'text-gray-300 hover:text-white hover:bg-white/10' : 'text-gray-600 hover:text-black hover:bg-gray-100',
                  )}
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors',
                    isDark ? 'text-gray-300 hover:text-white hover:bg-white/10' : 'text-gray-600 hover:text-black hover:bg-gray-100',
                  )}
                >
                  {link.label}
                </a>
              );
            })}

            <div className={cn('pt-3 border-t flex flex-col gap-2', isDark ? 'border-white/10' : 'border-gray-100')}>
              <Link href="/login" onClick={() => setOpen(false)}
                className={cn(
                  'w-full py-2.5 rounded-xl text-sm font-semibold text-center border transition-colors',
                  isDark ? 'border-white/20 text-white hover:bg-white/10' : 'border-gray-300 text-gray-800 hover:bg-gray-50',
                )}>
                Log in
              </Link>
              <Link href="/register" onClick={() => setOpen(false)}
                className={cn(
                  'w-full py-2.5 rounded-xl text-sm font-bold text-center transition-colors',
                  isDark ? 'bg-white text-black hover:bg-gray-100' : 'bg-black text-white hover:bg-gray-900',
                )}>
                🚀 Get Started
              </Link>
            </div>
          </div>
        </Container>
      </div>
    </header>
  );
}
