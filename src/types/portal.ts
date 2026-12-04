export type TargetAudience = 'teachers' | 'students' | 'parents' | 'all';
export type PlatformStatus = 'published' | 'hidden' | 'pending';
export type SubmissionStatus = 'pending' | 'approved' | 'rejected' | 'needs_revision';
export type UserRole = 'teacher' | 'editor' | 'admin';

export interface PortalSection {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  order: number;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PortalCategory {
  id: string;
  name: string;
  sectionId: string;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PlatformItem {
  id: string;
  name: string;
  url: string;
  description: string;
  logoUrl: string;
  sectionId: string;
  sectionName: string;
  categoryId: string;
  categoryName: string;
  subject: string;
  serviceType: string;
  targetAudience: TargetAudience;
  responsibleName: string;
  status: PlatformStatus;
  isFeatured: boolean;
  isNew: boolean;
  isDemo: boolean;
  order: number;
  visitCount: number;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SubmissionItem {
  id: string;
  teacherUid: string;
  teacherName: string;
  teacherEmail: string;
  platformName: string;
  url: string;
  description: string;
  sectionId: string;
  sectionName: string;
  specialty: string;
  targetAudience: TargetAudience;
  logoUrl: string;
  status: SubmissionStatus;
  reviewNote: string;
  reviewedBy: string;
  publishedPlatformId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserAccount {
  uid: string;
  displayName: string;
  email: string;
  photoUrl: string;
  role: UserRole;
  canReviewSubmissions: boolean;
  department: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteSettings {
  schoolName: string;
  platformName: string;
  englishName: string;
  tagline: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  logoUrl: string;
  platformLogoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  contactEmail: string;
  contactPhone: string;
  location: string;
  twitterUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  footerText: string;
  updatedAt?: unknown;
}

export type ActiveView =
  | 'home'
  | 'directory'
  | 'favorites'
  | 'submit-platform'
  | 'admin';

export const AUDIENCE_LABELS: Record<TargetAudience, string> = {
  all: 'الجميع',
  teachers: 'المعلمات',
  students: 'الطالبات',
  parents: 'أولياء الأمور',
};

export const SUBMISSION_STATUS_LABELS: Record<SubmissionStatus, string> = {
  pending: 'قيد المراجعة',
  approved: 'معتمدة ومنشورة',
  rejected: 'مرفوضة',
  needs_revision: 'مطلوب تعديل',
};

export const PLATFORM_STATUS_LABELS: Record<PlatformStatus, string> = {
  published: 'منشورة',
  hidden: 'مخفية',
  pending: 'قيد المراجعة',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  teacher: 'معلمة',
  editor: 'محرر محتوى',
  admin: 'مديرة النظام',
};
