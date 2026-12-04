import {
  Award,
  BookOpen,
  ClipboardCheck,
  Compass,
  FlaskConical,
  Gamepad2,
  Globe,
  GraduationCap,
  Layers,
  LayoutGrid,
  Lightbulb,
  Monitor,
  Radio,
  Sparkles,
  Users,
} from 'lucide-react';

export const AVAILABLE_SECTION_ICONS = [
  { name: 'GraduationCap', label: 'التعليم والمعلمات' },
  { name: 'Users', label: 'الطالبات والمجتمع' },
  { name: 'Globe', label: 'المنصات الإلكترونية' },
  { name: 'ClipboardCheck', label: 'الاختبارات والتقييم' },
  { name: 'Gamepad2', label: 'الألعاب التفاعلية' },
  { name: 'BookOpen', label: 'المكتبة والمصادر' },
  { name: 'Lightbulb', label: 'المبادرات والابتكار' },
  { name: 'Radio', label: 'الإعلام والإذاعة' },
  { name: 'FlaskConical', label: 'المواد والتخصصات' },
  { name: 'LayoutGrid', label: 'الخدمات الرقمية' },
  { name: 'Monitor', label: 'التقنية والحاسوب' },
  { name: 'Award', label: 'التميز والمسابقات' },
  { name: 'Compass', label: 'التوجيه والإرشاد' },
  { name: 'Layers', label: 'ملفات وموارد' },
] as const;

interface SectionIconProps {
  name: string;
  className?: string;
}

export function SectionIcon({ name, className = 'w-5 h-5' }: SectionIconProps) {
  switch (name) {
    case 'GraduationCap':
      return <GraduationCap className={className} />;
    case 'Users':
      return <Users className={className} />;
    case 'Globe':
      return <Globe className={className} />;
    case 'ClipboardCheck':
      return <ClipboardCheck className={className} />;
    case 'Gamepad2':
      return <Gamepad2 className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    case 'Lightbulb':
      return <Lightbulb className={className} />;
    case 'Radio':
      return <Radio className={className} />;
    case 'FlaskConical':
      return <FlaskConical className={className} />;
    case 'LayoutGrid':
      return <LayoutGrid className={className} />;
    case 'Monitor':
      return <Monitor className={className} />;
    case 'Award':
      return <Award className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    case 'Layers':
      return <Layers className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
