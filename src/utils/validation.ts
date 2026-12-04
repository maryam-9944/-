import { PlatformItem, SiteSettings, SubmissionItem } from '../types/portal';

export const LIMITS = {
  SECTION_NAME_MAX: 120,
  SECTION_DESC_MAX: 350,
  PLATFORM_NAME_MAX: 140,
  PLATFORM_URL_MAX: 500,
  PLATFORM_DESC_MAX: 600,
  LOGO_URL_MAX: 1000,
  SHORT_TEXT_MAX: 120,
  SERVICE_TYPE_MAX: 100,
  REVIEW_NOTE_MAX: 500,
};

export function isValidHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length < 8 || trimmed.length > LIMITS.PLATFORM_URL_MAX) {
    return false;
  }
  if (!/^https?:\/\//i.test(trimmed)) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function isValidHexColor(hex: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(hex.trim());
}

export function clampStr(val: string, max: number): string {
  return val.trim().slice(0, max);
}

export function sanitizeSlug(raw: string, fallbackPrefix = 'sec'): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_\-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
  if (cleaned.length >= 2) return cleaned;
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

export function sanitizePlatformPayload(
  input: Omit<PlatformItem, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'visitCount'>
) {
  return {
    name: clampStr(input.name, LIMITS.PLATFORM_NAME_MAX),
    url: clampStr(input.url, LIMITS.PLATFORM_URL_MAX),
    description: clampStr(input.description, LIMITS.PLATFORM_DESC_MAX),
    logoUrl: clampStr(input.logoUrl || '', LIMITS.LOGO_URL_MAX),
    sectionId: clampStr(input.sectionId, 128),
    sectionName: clampStr(input.sectionName, LIMITS.SECTION_NAME_MAX),
    categoryId: clampStr(input.categoryId || '', 128),
    categoryName: clampStr(input.categoryName || '', LIMITS.SHORT_TEXT_MAX),
    subject: clampStr(input.subject || '', LIMITS.SHORT_TEXT_MAX),
    serviceType: clampStr(input.serviceType || '', LIMITS.SERVICE_TYPE_MAX),
    targetAudience: input.targetAudience,
    responsibleName: clampStr(input.responsibleName || '', LIMITS.SHORT_TEXT_MAX),
    status: input.status,
    isFeatured: Boolean(input.isFeatured),
    isNew: Boolean(input.isNew),
    isDemo: Boolean(input.isDemo),
    order: Math.max(0, Math.min(100000, Math.floor(Number(input.order) || 0))),
  };
}

export function sanitizeSubmissionPayload(
  input: Pick<
    SubmissionItem,
    | 'teacherName'
    | 'platformName'
    | 'url'
    | 'description'
    | 'sectionId'
    | 'sectionName'
    | 'specialty'
    | 'targetAudience'
    | 'logoUrl'
  >
) {
  return {
    teacherName: clampStr(input.teacherName, LIMITS.SHORT_TEXT_MAX),
    platformName: clampStr(input.platformName, LIMITS.PLATFORM_NAME_MAX),
    url: clampStr(input.url, LIMITS.PLATFORM_URL_MAX),
    description: clampStr(input.description, LIMITS.PLATFORM_DESC_MAX),
    sectionId: clampStr(input.sectionId, 128),
    sectionName: clampStr(input.sectionName, LIMITS.SECTION_NAME_MAX),
    specialty: clampStr(input.specialty, LIMITS.SHORT_TEXT_MAX),
    targetAudience: input.targetAudience,
    logoUrl: clampStr(input.logoUrl || '', LIMITS.LOGO_URL_MAX),
  };
}

export function sanitizeSettingsPayload(input: SiteSettings): Omit<SiteSettings, 'updatedAt'> {
  return {
    schoolName: clampStr(input.schoolName, 140),
    platformName: clampStr(input.platformName || 'لُباب', 60),
    englishName: clampStr(input.englishName, 140),
    tagline: clampStr(input.tagline, 180),
    welcomeTitle: clampStr(input.welcomeTitle, 200),
    welcomeSubtitle: clampStr(input.welcomeSubtitle, 350),
    logoUrl: clampStr(input.logoUrl || '', LIMITS.LOGO_URL_MAX),
    platformLogoUrl: clampStr(input.platformLogoUrl || '', LIMITS.LOGO_URL_MAX),
    primaryColor: isValidHexColor(input.primaryColor) ? input.primaryColor : '#0F2547',
    secondaryColor: isValidHexColor(input.secondaryColor) ? input.secondaryColor : '#1D4ED8',
    accentColor: isValidHexColor(input.accentColor) ? input.accentColor : '#0D9488',
    contactEmail: clampStr(input.contactEmail || '', 200),
    contactPhone: clampStr(input.contactPhone || '', 60),
    location: clampStr(input.location || '', 200),
    twitterUrl: clampStr(input.twitterUrl || '', 300),
    instagramUrl: clampStr(input.instagramUrl || '', 300),
    youtubeUrl: clampStr(input.youtubeUrl || '', 300),
    footerText: clampStr(input.footerText, 300),
  };
}
