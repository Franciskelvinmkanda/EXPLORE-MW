import { ArrowLeft, Cookie, FileText, ShieldCheck } from 'lucide-react';
import { LEGAL_PAGE_ORDER, LEGAL_POLICIES, type LegalPageId } from '../data/legalPolicies';
import type { CookieConsentState } from '../services/cookieConsent';

interface LegalPageViewProps {
  pageId: LegalPageId;
  onSelectPage: (pageId: LegalPageId) => void;
  onBackToExplore: () => void;
  onOpenCookiePreferences: () => void;
  consent: CookieConsentState | null;
}

function PolicyIcon({ id }: { id: LegalPageId }) {
  if (id === 'privacy') return <ShieldCheck className="h-4 w-4 shrink-0" />;
  if (id === 'cookies') return <Cookie className="h-4 w-4 shrink-0" />;
  return <FileText className="h-4 w-4 shrink-0" />;
}

export function LegalPageView({
  pageId,
  onSelectPage,
  onBackToExplore,
  onOpenCookiePreferences,
  consent,
}: LegalPageViewProps) {
  const policy = LEGAL_POLICIES[pageId];

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onBackToExplore}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore Malawi
        </button>

        {/* Policy Navigation Tabs */}
        <nav
          aria-label="Legal documents"
          className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-4"
        >
          {LEGAL_PAGE_ORDER.map((id) => {
            const doc = LEGAL_POLICIES[id];
            const active = id === pageId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectPage(id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-primary text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-primary/40 hover:text-primary'
                }`}
              >
                <PolicyIcon id={id} />
                {doc.shortTitle}
              </button>
            );
          })}
        </nav>

        {/* Document Card */}
        <article className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
          <header className="border-b border-slate-200 pb-6">
            <h1 className="font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
              {policy.title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {policy.summary}
            </p>
            <p className="mt-4 text-xs font-medium text-slate-500">
              Last updated: {policy.lastUpdated}
            </p>
          </header>

          <div className="mt-6 rounded-xl border border-primary/20 bg-primary-soft/60 px-4 py-3 text-xs leading-relaxed text-primary-deep">
            Sections showing bracketed text such as{' '}
            <span className="font-semibold">[Registered Legal Entity Name]</span> indicate
            operator-specific legal details to be completed before formal commercial publication.
          </div>

          <div className="mt-8 space-y-8">
            {policy.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-lg font-bold text-primary sm:text-xl">
                  {section.heading}
                </h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700">
                  {section.paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                  {section.bullets && (
                    <ul className="list-disc space-y-2 pl-5">
                      {section.bullets.map((bullet, idx) => (
                        <li key={idx}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
          </div>

          {pageId === 'cookies' && (
            <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-primary">
                    Your current cookie settings
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    {consent ? (
                      <>
                        Strictly necessary: Active · Preferences:{' '}
                        {consent.preferences ? 'Allowed' : 'Off'} · Analytics:{' '}
                        {consent.analytics ? 'Allowed' : 'Off'} · Marketing:{' '}
                        {consent.marketing ? 'Allowed' : 'Off'}
                      </>
                    ) : (
                      'No cookie preference saved yet. Optional cookies remain disabled.'
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenCookiePreferences}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                >
                  <Cookie className="h-4 w-4" />
                  Manage Preferences
                </button>
              </div>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
