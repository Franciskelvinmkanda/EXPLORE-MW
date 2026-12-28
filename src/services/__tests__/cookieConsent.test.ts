import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  acceptAllCookies,
  COOKIE_CONSENT_STORAGE_KEY,
  hasConsentFor,
  loadCookieConsent,
  rejectNonEssentialCookies,
  runWithCookieConsent,
  saveCookieConsent,
} from '../cookieConsent';

describe('cookieConsent', () => {
  const store = new Map<string, string>();

  beforeEach(() => {
    store.clear();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
      clear: () => store.clear(),
    });
  });

  it('always treats necessary cookies as active and blocks optional categories before consent', () => {
    expect(loadCookieConsent()).toBeNull();
    expect(hasConsentFor(null, 'necessary')).toBe(true);
    expect(hasConsentFor(null, 'preferences')).toBe(false);
    expect(hasConsentFor(null, 'analytics')).toBe(false);
    expect(hasConsentFor(null, 'marketing')).toBe(false);
  });

  it('persists accept all and reject non-essential choices accurately', () => {
    const accepted = acceptAllCookies();
    expect(accepted.necessary).toBe(true);
    expect(accepted.preferences).toBe(true);
    expect(accepted.analytics).toBe(true);
    expect(accepted.marketing).toBe(true);
    expect(loadCookieConsent()).toEqual(accepted);

    const rejected = rejectNonEssentialCookies();
    expect(rejected.necessary).toBe(true);
    expect(rejected.preferences).toBe(false);
    expect(rejected.analytics).toBe(false);
    expect(rejected.marketing).toBe(false);
    expect(JSON.parse(store.get(COOKIE_CONSENT_STORAGE_KEY) || '{}').analytics).toBe(false);
  });

  it('gates non-essential callbacks behind explicit consent', () => {
    const spy = vi.fn();
    expect(runWithCookieConsent(null, 'analytics', spy)).toBe(false);
    expect(spy).not.toHaveBeenCalled();

    const custom = saveCookieConsent({ preferences: true, analytics: false, marketing: false });
    expect(runWithCookieConsent(custom, 'analytics', spy)).toBe(false);
    expect(spy).not.toHaveBeenCalled();

    expect(runWithCookieConsent(custom, 'preferences', spy)).toBe(true);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
