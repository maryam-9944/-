import { PlatformItem, PortalCategory, PortalSection, SiteSettings } from '../types/portal';

export const OFFICIAL_SCHOOL_LOGO_PATH = '/assets/aistudio/_________________841f06fe.png';
export const OFFICIAL_PLATFORM_LOGO_PATH =
  '/assets/aistudio/98D0666C-5235-4383-80CC-C8142637856B_945c8055.png';
export const HERO_CAMPUS_IMAGE_PATH = '/src/assets/images/cartoon_hero_digital_hub_1796355462123.jpg';
export const TEACHERS_BANNER_IMAGE_PATH = '/src/assets/images/cartoon_teachers_hub_1796355462917.jpg';
export const STEM_BANNER_IMAGE_PATH = '/src/assets/images/cartoon_students_stem_1796355463602.jpg';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  schoolName: 'بوابة لُباب الرقمية — مدرسة لبابة بنت الحارث',
  platformName: 'لُباب',
  englishName: 'Lubab Digital Portal',
  tagline: 'عالمنا الرقمي… بوابتنا إلى التميز',
  welcomeTitle: 'مرحبًا بكم في بوابة مدرسة لبابة بنت الحارث الرقمية',
  welcomeSubtitle:
    'وجهتك الموحدة لاستكشاف جميع المنصات والمواقع والخدمات الرقمية في مدرستنا',
  logoUrl: OFFICIAL_SCHOOL_LOGO_PATH,
  platformLogoUrl: OFFICIAL_PLATFORM_LOGO_PATH,
  primaryColor: '#0F2547',
  secondaryColor: '#1D4ED8',
  accentColor: '#0D9488',
  contactEmail: 'info@lubaba-school.edu.om',
  contactPhone: '+968 2554 0000',
  location: 'المديرية العامة للتعليم لمحافظة جنوب الشرقية — الصفوف (٩-١٢)',
  twitterUrl: 'https://x.com',
  instagramUrl: 'https://instagram.com',
  youtubeUrl: 'https://youtube.com',
  footerText:
    'جميع الحقوق محفوظة © بوابة لُباب الرقمية — إعداد المعلمة: مريم العريمي · مديرة المدرسة: أ. عائشة العريمي',
};

export const DEFAULT_SECTIONS: PortalSection[] = [
  {
    id: 'sec-teachers',
    name: 'بوابة المعلمات',
    slug: 'teachers-portal',
    description: 'أدوات التحضير الإلكتروني، متابعة الأداء المهني، والأنظمة المساندة للهيئة التدريسية.',
    iconName: 'GraduationCap',
    order: 1,
    isActive: true,
  },
  {
    id: 'sec-students',
    name: 'بوابة الطالبات',
    slug: 'students-portal',
    description: 'مساحة الطالبات للوصول إلى الدروس، الجداول، التوجيه المهني، والخدمات الطلابية.',
    iconName: 'Users',
    order: 2,
    isActive: true,
  },
  {
    id: 'sec-platforms',
    name: 'المنصات التعليمية',
    slug: 'learning-platforms',
    description: 'المنصات المعتمدة للتعليم الإلكتروني والتفاعل الصفي وتبادل المحتوى المعرفي.',
    iconName: 'Globe',
    order: 3,
    isActive: true,
  },
  {
    id: 'sec-quizzes',
    name: 'الاختبارات الإلكترونية وبنوك الأسئلة',
    slug: 'quizzes-banks',
    description: 'نماذج الاختبارات التفاعلية، بنوك الأسئلة، والتقييمات المرحلية والنهائية للصفوف ٩-١٢.',
    iconName: 'ClipboardCheck',
    order: 4,
    isActive: true,
  },
  {
    id: 'sec-games',
    name: 'الألعاب والأنشطة التفاعلية',
    slug: 'interactive-games',
    description: 'ألعاب تعليمية وأنشطة تفاعلية مصممة لتعزيز الفهم وإثراء الدروس اليومية.',
    iconName: 'Gamepad2',
    order: 5,
    isActive: true,
  },
  {
    id: 'sec-library',
    name: 'المكتبة الرقمية والمصادر التعليمية',
    slug: 'digital-library',
    description: 'المراجع العلمية، الكتب الإلكترونية، الأدلة الإرشادية، ومصادر التعلم المفتوحة.',
    iconName: 'BookOpen',
    order: 6,
    isActive: true,
  },
  {
    id: 'sec-initiatives',
    name: 'المبادرات والمشاريع المدرسية',
    slug: 'school-initiatives',
    description: 'مبادرات التميز الرقمي، المشاريع الابتكارية، ومسابقات الإبداع والبحث العلمي.',
    iconName: 'Lightbulb',
    order: 7,
    isActive: true,
  },
  {
    id: 'sec-media',
    name: 'الإعلام المدرسي والإذاعة',
    slug: 'school-media',
    description: 'منصات الإذاعة المدرسية، التغطيات الإعلامية، والفعاليات التربوية بالمدرسة.',
    iconName: 'Radio',
    order: 8,
    isActive: true,
  },
  {
    id: 'sec-subjects',
    name: 'مواقع التخصصات والمواد الدراسية',
    slug: 'subject-sites',
    description: 'مواقع ومختبرات المواد الدراسية: العلوم، الرياضيات، اللغات، والدراسات الاجتماعية.',
    iconName: 'FlaskConical',
    order: 9,
    isActive: true,
  },
  {
    id: 'sec-services',
    name: 'الخدمات الرقمية المدرسية',
    slug: 'digital-services',
    description: 'النماذج الإدارية، الاستبانات، حجز المرافق، والخدمات الإلكترونية للمجتمع المدرسي.',
    iconName: 'LayoutGrid',
    order: 10,
    isActive: true,
  },
];

export const DEFAULT_CATEGORIES: PortalCategory[] = [
  { id: 'cat-prep', name: 'التحضير والتخطيط', sectionId: 'sec-teachers', order: 1 },
  { id: 'cat-dev', name: 'التطوير المهني', sectionId: 'sec-teachers', order: 2 },
  { id: 'cat-study', name: 'المذاكرة والملخصات', sectionId: 'sec-students', order: 3 },
  { id: 'cat-lms', name: 'أنظمة إدارة التعلم', sectionId: 'sec-platforms', order: 4 },
  { id: 'cat-eval', name: 'الاختبارات التشخيصية', sectionId: 'sec-quizzes', order: 5 },
  { id: 'cat-gamify', name: 'التلعيب التعليمي', sectionId: 'sec-games', order: 6 },
  { id: 'cat-books', name: 'المراجع الإلكترونية', sectionId: 'sec-library', order: 7 },
  { id: 'cat-stem', name: 'العلوم والرياضيات', sectionId: 'sec-subjects', order: 8 },
  { id: 'cat-forms', name: 'النماذج والطلبات', sectionId: 'sec-services', order: 9 },
];

export const INITIAL_APPROVED_PLATFORMS: PlatformItem[] = [
  {
    id: 'plat-midad',
    name: 'مِداد',
    url: 'https://fourfold-math-journey.lovable.app',
    description:
      'نُثري التعلّم ونقيس الأثر. موقع تعليمي يضم مجموعة من الدروس والموارد والأنشطة التعليمية التفاعلية التي تجمع بين المعرفة والتفاعل والابتكار، لإثراء بيئة التعلّم وتحفيز المتعلمين بأساليب رقمية مبتكرة.',
    logoUrl: '',
    sectionId: 'sec-platforms',
    sectionName: 'المنصات التعليمية',
    categoryId: 'cat-lms',
    categoryName: 'أنظمة إدارة التعلم',
    subject: 'الرياضيات',
    serviceType: 'موقع تعليمي تفاعلي',
    targetAudience: 'all',
    responsibleName: 'إعداد المعلمة: مريم العريمي',
    status: 'published',
    isFeatured: true,
    isNew: true,
    isDemo: false,
    order: 1,
    visitCount: 0,
    createdBy: 'system',
  },
];

export const DEMO_PLATFORMS: PlatformItem[] = [];
