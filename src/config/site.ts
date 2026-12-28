export type SocialPlatform = 'facebook' | 'instagram' | 'x' | 'youtube' | 'linkedin' | 'tiktok';

export interface OfficialSocialLink {
  platform: SocialPlatform;
  label: string;
  url: string;
}

/**
 * Only add verified, official EXPLORE MW social media URLs here.
 * When empty, social media icons are intentionally hidden from the public footer.
 */
export const OFFICIAL_SOCIAL_LINKS: OfficialSocialLink[] = [];
