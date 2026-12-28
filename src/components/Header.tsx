import { Menu, Search, X } from 'lucide-react';
import { useState } from 'react';
import type { PageRoute } from '../types';

export type AppRoute = PageRoute | 'destinations';

interface HeaderProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onOpenSearch: () => void;
  savedCount: number;
  transparentOverMap?: boolean;
}

const NAV_ITEMS: { route: AppRoute; label: string }[] = [
  { route: 'explore', label: 'Explore' },
  { route: 'destinations', label: 'Destinations' },
  { route: 'experiences', label: 'Experiences' },
  { route: 'stays', label: 'Stays' },
  { route: 'planner', label: 'Plan Trip' },
  { route: 'guides', label: 'Guides' },
];

function BrandMark({ dark }: { dark: boolean }) {
  return (
    <svg
      width="34"
      height="22"
      viewBox="0 0 34 22"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M3 15L10.5 4.5L17 12L21.5 7L31 15"
        stroke={dark ? '#FFFFFF' : 'var(--color-primary)'}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 18.2C7.5 15.8 13.5 15.8 17 17.6C20.5 19.4 26.5 19.4 32 17"
        stroke={dark ? 'var(--color-primary-on-dark)' : 'var(--color-primary)'}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Header({
  activeRoute,
  onNavigate,
  onOpenSearch,
  savedCount,
  transparentOverMap = false,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        transparentOverMap
          ? 'border-b border-white/12 bg-primary-deep/85'
          : 'border-b border-slate-200 bg-white'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Mark */}
        <button
          type="button"
          onClick={() => handleNav('explore')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <BrandMark dark={transparentOverMap} />
          <span
            className={`font-display text-lg font-extrabold tracking-tight ${
              transparentOverMap ? 'text-white' : 'text-primary'
            }`}
          >
            EXPLORE{' '}
            <span className={transparentOverMap ? 'text-primary-on-dark' : 'text-primary'}>
              MW
            </span>
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            const label =
              item.route === 'planner' && savedCount > 0
                ? `${item.label} (${savedCount})`
                : item.label;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${
                  transparentOverMap
                    ? isActive
                      ? 'border-white text-white'
                      : 'border-transparent text-white/80 hover:text-white'
                    : isActive
                    ? 'border-primary text-primary'
                    : 'border-transparent text-slate-600 hover:text-primary'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Search trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search destinations"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              transparentOverMap
                ? 'text-white/90 hover:bg-white/15'
                : 'text-primary hover:bg-primary-soft'
            }`}
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg lg:hidden ${
              transparentOverMap
                ? 'text-white hover:bg-white/15'
                : 'text-primary hover:bg-primary-soft'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className={`border-t px-4 py-3 lg:hidden ${
            transparentOverMap
              ? 'border-white/15 bg-primary-deep'
              : 'border-slate-200 bg-white'
          }`}
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.route;
              const label =
                item.route === 'planner' && savedCount > 0
                  ? `${item.label} (${savedCount})`
                  : item.label;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium ${
                    transparentOverMap
                      ? isActive
                        ? 'bg-primary text-white'
                        : 'text-white/90 hover:bg-white/10'
                      : isActive
                      ? 'bg-primary-soft text-primary'
                      : 'text-slate-800 hover:bg-primary-soft/60'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
