import { Cookie, Lock, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  COOKIE_CATEGORY_META,
  type CookieCategory,
  type CookieConsentState,
} from '../services/cookieConsent';

interface CookieConsentProps {
  consent: CookieConsentState | null;
  modalOpen: boolean;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onAcceptAll: () => void;
  onRejectNonEssential: () => void;
  onSavePreferences: (prefs: {
    preferences: boolean;
    analytics: boolean;
    marketing: boolean;
  }) => void;
  onOpenCookiePolicy: () => void;
}

const CATEGORY_ORDER: CookieCategory[] = ['necessary', 'preferences', 'analytics', 'marketing'];

export function CookieConsent({
  consent,
  modalOpen,
  onOpenModal,
  onCloseModal,
  onAcceptAll,
  onRejectNonEssential,
  onSavePreferences,
  onOpenCookiePolicy,
}: CookieConsentProps) {
  const [draft, setDraft] = useState({
    preferences: consent?.preferences ?? false,
    analytics: consent?.analytics ?? false,
    marketing: consent?.marketing ?? false,
  });

  useEffect(() => {
    if (modalOpen) {
      setDraft({
        preferences: consent?.preferences ?? false,
        analytics: consent?.analytics ?? false,
        marketing: consent?.marketing ?? false,
      });
    }
  }, [modalOpen, consent]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, onCloseModal]);

  const showBanner = consent === null && !modalOpen;

  return (
    <>
      {showBanner && (
        <div
          role="region"
          aria-label="Cookie consent"
          className="fixed inset-x-0 bottom-0 z-[70] p-3 sm:p-4"
        >
          <div className="mx-auto flex max-w-4xl flex-col gap-3 rounded-2xl border border-primary/20 bg-white p-4 shadow-[0_14px_40px_rgba(0,43,92,0.28)] sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Cookie className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                <p className="font-display font-bold text-primary">We use cookies</p>
                <p className="mt-0.5">
                  Necessary cookies keep core features like saved places and your trip plan working.
                  Optional analytics and marketing cookies stay off unless you consent.{' '}
                  <button
                    type="button"
                    onClick={onOpenCookiePolicy}
                    className="font-medium text-primary underline underline-offset-2 hover:text-primary-hover"
                  >
                    Cookie Policy
                  </button>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
              <button
                type="button"
                onClick={onOpenModal}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Manage Preferences
              </button>
              <button
                type="button"
                onClick={onRejectNonEssential}
                className="rounded-lg border border-primary/30 bg-white px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Reject Non-Essential
              </button>
              <button
                type="button"
                onClick={onAcceptAll}
                className="rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center bg-primary-deep/65 p-4"
          onClick={onCloseModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-prefs-title"
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="cookie-prefs-title"
                  className="font-display text-lg font-bold text-primary"
                >
                  Cookie Preferences
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Choose which optional cookies EXPLORE MW may use. Non-essential tracking stays
                  disabled until you opt in.
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="Close cookie preferences"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] space-y-3 overflow-y-auto px-5 py-4 sm:px-6">
              {CATEGORY_ORDER.map((category) => {
                const meta = COOKIE_CATEGORY_META[category];
                const isNecessary = category === 'necessary';
                const checked = isNecessary ? true : draft[category];

                return (
                  <div
                    key={category}
                    className={`rounded-xl border p-3.5 ${
                      isNecessary ? 'border-primary/20 bg-primary-soft/50' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-bold text-primary">
                          {meta.label}
                        </span>
                        {isNecessary && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-white">
                            <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                            Always active
                          </span>
                        )}
                      </div>

                      <label className="relative inline-flex cursor-pointer items-center">
                        <input
                          type="checkbox"
                          className="peer sr-only"
                          checked={checked}
                          disabled={isNecessary}
                          aria-label={`${meta.label} cookies`}
                          onChange={(e) => {
                            if (isNecessary) return;
                            setDraft((prev) => ({
                              ...prev,
                              [category]: e.target.checked,
                            }));
                          }}
                        />
                        <span
                          className={`h-5 w-9 rounded-full transition-colors ${
                            checked
                              ? isNecessary
                                ? 'bg-primary/60'
                                : 'bg-primary'
                              : 'bg-slate-300'
                          }`}
                        />
                        <span
                          className={`pointer-events-none absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                            checked ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </label>
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {meta.description}
                    </p>
                  </div>
                );
              })}

              <p className="pt-1 text-xs text-slate-500">
                Read the full{' '}
                <button
                  type="button"
                  onClick={() => {
                    onCloseModal();
                    onOpenCookiePolicy();
                  }}
                  className="font-medium text-primary underline underline-offset-2 hover:text-primary-hover"
                >
                  Cookie Policy
                </button>{' '}
                for storage details and how to withdraw consent at any time.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5 sm:px-6">
              <button
                type="button"
                onClick={onRejectNonEssential}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft"
              >
                Reject Non-Essential
              </button>
              <button
                type="button"
                onClick={onAcceptAll}
                className="rounded-lg border border-primary/30 bg-primary-soft px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary-muted"
              >
                Accept All
              </button>
              <button
                type="button"
                onClick={() => onSavePreferences(draft)}
                className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
