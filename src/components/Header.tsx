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
      width="32"
      height="20"
      viewBox="0 0 34 22"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M3 15L10.5 4.5L17 12L21.5 7L31 15"
        stroke={dark ? '#FFFFFF' : 'var(--color-primary)'}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 18.2C7.5 15.8 13.5 15.8 17 17.6C20.5 19.4 26.5 19.4 32 17"
        stroke={dark ? '#168BFF' : 'var(--color-primary)'}
        strokeWidth="2.3"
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
      className={`fixed inset-x-0 top-0 z-50 transform-gpu transition-colors duration-200 ${
        transparentOverMap
          ? 'rounded-b-2xl border-b border-x border-[#168BFF]/25 bg-[#061B35]/88 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.28)]'
          : 'border-b border-slate-200 bg-white/95 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2.5 px-3.5 sm:h-16 sm:gap-4 sm:px-6 lg:px-8">
        {/* Brand Mark + Subtle Vertical Divider + Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('explore')}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168BFF]"
        >
          <BrandMark dark={transparentOverMap} />
          <span
            aria-hidden="true"
            className={`h-5 w-px shrink-0 ${
              transparentOverMap ? 'bg-[#168BFF]/35' : 'bg-slate-200'
            }`}
          />
          <span
            className={`font-display text-sm font-extrabold tracking-tight sm:text-base lg:text-lg ${
              transparentOverMap ? 'text-white' : 'text-primary'
            }`}
          >
            EXPLORE{' '}
            <span className={transparentOverMap ? 'text-[#168BFF]' : 'text-primary'}>MW</span>
          </span>
        </button>

        {/* Desktop Single-Line Navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-5 lg:flex xl:gap-7">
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
                className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168BFF] ${
                  transparentOverMap
                    ? isActive
                      ? 'border-[#168BFF] text-white'
                      : 'border-transparent text-slate-200 hover:text-white'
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

        {/* Search Pill & Hamburger Menu */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search Malawi destinations"
            className={`inline-flex h-9 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BFF] sm:px-3.5 ${
              transparentOverMap
                ? 'border-[#4D78A6]/55 bg-[#082B50]/85 text-slate-200 hover:border-[#168BFF]/75 hover:bg-[#082B50] hover:text-white sm:min-w-[168px]'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-primary/40 hover:bg-primary-soft hover:text-primary sm:min-w-[168px]'
            }`}
          >
            <Search
              className={`h-3.5 w-3.5 shrink-0 ${
                transparentOverMap ? 'text-slate-200' : 'text-primary'
              }`}
              aria-hidden="true"
            />
            <span className="truncate max-[380px]:hidden">Search Malawi…</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BFF] lg:hidden ${
              transparentOverMap
                ? 'border-[#4D78A6]/55 bg-[#082B50]/85 text-white hover:border-[#168BFF]/75 hover:bg-[#082B50]'
                : 'border-slate-200 bg-slate-50 text-primary hover:bg-primary-soft'
            }`}
          >
            {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className={`anim-panel-up rounded-b-2xl border-t px-3.5 py-3 lg:hidden ${
            transparentOverMap
              ? 'border-[#168BFF]/25 bg-[#061B35]/96 backdrop-blur-md'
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
                  className={`flex min-h-[44px] items-center rounded-xl px-3.5 text-left text-sm font-medium transition-colors ${
                    transparentOverMap
                      ? isActive
                        ? 'bg-[#168BFF] text-white'
                        : 'text-slate-100 hover:bg-[#082B50]'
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
