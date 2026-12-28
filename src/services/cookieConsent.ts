export type CookieCategory = 'necessary' | 'preferences' | 'analytics' | 'marketing';

export interface CookieConsentState {
  version: 1;
  updatedAt: string;
  necessary: true;
  preferences: boolean;
  analytics: boolean;
  marketing: boolean;
}

export const COOKIE_CONSENT_STORAGE_KEY = 'explore_mw_cookie_consent_v1';

export const COOKIE_CATEGORY_META: Record<
  CookieCategory,
  { label: string; description: string; required: boolean }
> = {
  necessary: {
    label: 'Strictly necessary',
    description:
      'Required for core website operation, navigation, saved places, trip planning storage, and remembering your cookie choices.',
    required: true,
  },
  preferences: {
    label: 'Preferences',
    description:
      'Remembers optional interface settings such as preferred map views or filter choices between visits.',
    required: false,
  },
  analytics: {
    label: 'Analytics',
    description:
      'Helps us understand how visitors explore destinations and guides using aggregate usage statistics. Not loaded before you opt in.',
    required: false,
  },
  marketing: {
    label: 'Marketing',
    description:
      'Used to measure referral campaigns or display relevant external travel promotions. Not loaded before you opt in.',
    required: false,
  },
};

export function normalizeConsent(
  partial: Partial<Pick<CookieConsentState, 'preferences' | 'analytics' | 'marketing'>>
): CookieConsentState {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    necessary: true,
    preferences: Boolean(partial.preferences),
    analytics: Boolean(partial.analytics),
    marketing: Boolean(partial.marketing),
  };
}

export function loadCookieConsent(): CookieConsentState | null {
  try {
    const raw = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    if (parsed.version !== 1) return null;
    return {
      version: 1,
      updatedAt:
        typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      necessary: true,
      preferences: Boolean(parsed.preferences),
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
    };
  } catch {
    return null;
  }
}

export function saveCookieConsent(
  partial: Partial<Pick<CookieConsentState, 'preferences' | 'analytics' | 'marketing'>>
): CookieConsentState {
  const next = normalizeConsent(partial);
  try {
    localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or restricted browsing mode errors
  }
  return next;
}

export function acceptAllCookies(): CookieConsentState {
  return saveCookieConsent({
    preferences: true,
    analytics: true,
    marketing: true,
  });
}

export function rejectNonEssentialCookies(): CookieConsentState {
  return saveCookieConsent({
    preferences: false,
    analytics: false,
    marketing: false,
  });
}

export function hasConsentFor(
  consent: CookieConsentState | null,
  category: CookieCategory
): boolean {
  if (category === 'necessary') return true;
  if (!consent) return false;
  return Boolean(consent[category]);
}

/**
 * Guard for any future optional tracking or third-party scripts.
 * Guarantees non-essential code never executes prior to explicit visitor consent.
 */
export function runWithCookieConsent(
  consent: CookieConsentState | null,
  category: Exclude<CookieCategory, 'necessary'>,
  callback: () => void
): boolean {
  if (!hasConsentFor(consent, category)) {
    return false;
  }
  callback();
  return true;
}
