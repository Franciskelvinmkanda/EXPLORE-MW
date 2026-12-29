import { Cookie, Globe, Share2 } from 'lucide-react';
import { OFFICIAL_SOCIAL_LINKS, type OfficialSocialLink } from '../config/site';
import type { MapStageId } from '../data/malawiGeography';
import type { AppRoute } from './Header';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
  onJumpToRegion: (stageId: Exclude<MapStageId, 'overview'>) => void;
  onOpenCookiePreferences: () => void;
}

function FooterBrandMark() {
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
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 18.2C7.5 15.8 13.5 15.8 17 17.6C20.5 19.4 26.5 19.4 32 17"
        stroke="var(--color-primary-on-dark)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SocialLinkIcon({ link }: { link: OfficialSocialLink }) {
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={link.label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      {link.platform === 'youtube' || link.platform === 'x' ? (
        <Share2 className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Globe className="h-4 w-4" aria-hidden="true" />
      )}
    </a>
  );
}

export function Footer({
  onNavigate,
  onJumpToRegion,
  onOpenCookiePreferences,
}: FooterProps) {
  const year = new Date().getFullYear();

  const handleRoute = (route: AppRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full overflow-x-clip border-t border-white/15 bg-primary-deep text-white">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12 lg:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={() => handleRoute('explore')}
              className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <FooterBrandMark />
              <span className="font-display text-lg font-extrabold tracking-tight text-white">
                EXPLORE <span className="text-primary-on-dark">MW</span>
              </span>
            </button>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/80">
              A Malawi tourism discovery and travel-planning platform exploring national parks,
              lakeshore islands, highlands, and cultural heritage across all three regions.
            </p>

            {/* Social media icons are rendered only when verified official URLs are configured */}
            {OFFICIAL_SOCIAL_LINKS.length > 0 && (
              <div className="mt-5 flex items-center gap-2.5">
                {OFFICIAL_SOCIAL_LINKS.map((link) => (
                  <SocialLinkIcon key={link.platform} link={link} />
                ))}
              </div>
            )}
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-6 sm:gap-8 lg:col-span-4">
            <div>
              <h2 className="font-display text-xs font-bold tracking-wider text-primary-on-dark uppercase">
                Explore
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-white/85">
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoute('destinations')}
                    className="transition-colors hover:text-white hover:underline underline-offset-2"
                  >
                    Destinations
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoute('experiences')}
                    className="transition-colors hover:text-white hover:underline underline-offset-2"
                  >
                    Experiences
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoute('stays')}
                    className="transition-colors hover:text-white hover:underline underline-offset-2"
                  >
                    Places to Stay
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoute('planner')}
                    className="transition-colors hover:text-white hover:underline underline-offset-2"
                  >
                    Plan a Trip
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoute('guides')}
                    className="transition-colors hover:text-white hover:underline underline-offset-2"
                  >
                    Guides &amp; About
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-display text-xs font-bold tracking-wider text-primary-on-dark uppercase">
                Regions
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-white/85">
                <li>
                  <button
                    type="button"
                    onClick={() => onJumpToRegion('north')}
                    className="transition-colors hover:text-white hover:underline underline-offset-2"
                  >
                    Northern Region
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onJumpToRegion('central')}
                    className="transition-colors hover:text-white hover:underline underline-offset-2"
                  >
                    Central Region
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onJumpToRegion('south')}
                    className="transition-colors hover:text-white hover:underline underline-offset-2"
                  >
                    Southern Region
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoute('explore')}
                    className="transition-colors hover:text-white hover:underline underline-offset-2"
                  >
                    Interactive Map
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Legal & Privacy Column */}
          <div className="lg:col-span-3">
            <h2 className="font-display text-xs font-bold tracking-wider text-primary-on-dark uppercase">
              Legal &amp; Privacy
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-white/85">
              <li>
                <button
                  type="button"
                  onClick={() => handleRoute('privacy')}
                  className="transition-colors hover:text-white hover:underline underline-offset-2"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleRoute('cookies')}
                  className="transition-colors hover:text-white hover:underline underline-offset-2"
                >
                  Cookie Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleRoute('terms')}
                  className="transition-colors hover:text-white hover:underline underline-offset-2"
                >
                  Terms and Conditions
                </button>
              </li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={onOpenCookiePreferences}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <Cookie className="h-3.5 w-3.5" aria-hidden="true" />
                  Cookie Preferences
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-white/15 pt-5 text-xs text-white/75 sm:flex-row sm:items-center">
          <p>&copy; {year} EXPLORE MW. All rights reserved.</p>
          <p>Discover Malawi. Experience more.</p>
        </div>
        <p className="mt-3 max-w-5xl text-[11px] leading-relaxed text-white/65">
          Photography:
          {' '}<a className="underline underline-offset-2 hover:text-white" href="https://commons.wikimedia.org/wiki/File:Island_in_the_malawi_lake.jpg" target="_blank" rel="noreferrer">i_pinz</a>,
          {' '}<a className="underline underline-offset-2 hover:text-white" href="https://commons.wikimedia.org/wiki/File:Nyika_grassland.jpg" target="_blank" rel="noreferrer">Dr. Thomas Wagner</a>,
          {' '}<a className="underline underline-offset-2 hover:text-white" href="https://commons.wikimedia.org/wiki/File:Mount_Mulanje_(15507716559).jpg" target="_blank" rel="noreferrer">David Davies</a>,
          {' '}<a className="underline underline-offset-2 hover:text-white" href="https://commons.wikimedia.org/wiki/File:Elephants_in_Liwonde_National_Park.JPG" target="_blank" rel="noreferrer">Brian Dell</a>,
          {' '}<a className="underline underline-offset-2 hover:text-white" href="https://commons.wikimedia.org/wiki/File:Zomba_Plateau_seen_from_south.jpg" target="_blank" rel="noreferrer">Felefuchs</a>,
          {' '}<a className="underline underline-offset-2 hover:text-white" href="https://commons.wikimedia.org/wiki/File:Ilala_in_Likoma_Island.jpg" target="_blank" rel="noreferrer">Davidktorza</a>,
          {' '}<a className="underline underline-offset-2 hover:text-white" href="https://commons.wikimedia.org/wiki/File:Mumbo_Island_jetty.jpg" target="_blank" rel="noreferrer">Akerbeltz</a>,
          {' '}<a className="underline underline-offset-2 hover:text-white" href="https://commons.wikimedia.org/wiki/File:Chongoni_rock_art.jpg" target="_blank" rel="noreferrer">Malawi</a>
          {' '}and the <a className="underline underline-offset-2 hover:text-white" href="https://commons.wikimedia.org/wiki/File:Mganda_dance.jpg" target="_blank" rel="noreferrer">National Archives of Malawi</a>.
          {' '}Licence details are listed on each source page.
        </p>
      </div>
    </footer>
  );
}
