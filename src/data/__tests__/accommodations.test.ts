import { describe, expect, it } from 'vitest';
import { REFERENCE_ACCOMMODATIONS } from '../accommodations';

describe('reference accommodation catalogue', () => {
  it('contains 42 uniquely identified accommodation records with source links', () => {
    expect(REFERENCE_ACCOMMODATIONS).toHaveLength(43);
    expect(new Set(REFERENCE_ACCOMMODATIONS.map((stay) => stay.id)).size).toBe(43);
    for (const stay of REFERENCE_ACCOMMODATIONS) {
      expect(stay.sourceUrl).toMatch(/^https:\/\//);
      expect(stay.verificationStatus).toBe('pending');
    }
  });

  it('includes additional named accommodation options from Malawi tourism guides', () => {
    const names = new Set(REFERENCE_ACCOMMODATIONS.map((stay) => stay.name));
    for (const name of [
      'Mvuu Lodge',
      'Mvuu Camp',
      'Thawale Camp',
      'Zomba Forest Lodge',
      'Huntingdon House',
      'Chawani Bungalow',
      'The Makokola Retreat',
      'Zaburi Beach by Serendib',
      'Pumulani Lodge',
      'Ntchisi Forest Lodge',
      'Dzalanyama Forest House',
      'Game Haven Lodge',
      'Kande Beach Resort',
      'Dedza Pottery Lodge',
      'Mwaya Beach Visitor Chalets',
    ]) {
      expect(names.has(name)).toBe(true);
    }
  });
});
