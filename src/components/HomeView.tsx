import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import {
  HERO_CAMPUS_IMAGE_PATH,
  OFFICIAL_PLATFORM_LOGO_PATH,
  STEM_BANNER_IMAGE_PATH,
  TEACHERS_BANNER_IMAGE_PATH,
} from '../data/defaults';
import { ActiveView } from '../types/portal';
import { PlatformCard } from './PlatformCard';
import { SectionIcon } from './SectionIcon';

interface HomeViewProps {
  onNavigate: (view: ActiveView) => void;
  onSearchSubmit: (query: string, sectionId?: string) => void;
}

export function HomeView({ onNavigate, onSearchSubmit }: HomeViewProps) {
  const { sections, categories, publishedPlatforms, siteSettings, dataLoading } = usePortal();
  const [heroSearch, setHeroSearch] = useState('');

  const sectionIconMap = useMemo(() => {
    const map = new Map<string, string>();
    sections.forEach((s) => map.set(s.id, s.iconName));
    return map;
  }, [sections]);

  const activeSections = useMemo(
    () => sections.filter((s) => s.isActive),
    [sections]
  );

  const platformCountBySection = useMemo(() => {
    const counts = new Map<string, number>();
    publishedPlatforms.forEach((p) => {
      counts.set(p.sectionId, (counts.get(p.sectionId) || 0) + 1);
    });
    return counts;
  }, [publishedPlatforms]);

  const featuredPlatforms = useMemo(() => {
    const featured = publishedPlatforms.filter((p) => p.isFeatured);
    if (featured.length >= 3) return featured.slice(0, 6);
    return [...publishedPlatforms]
      .sort((a, b) => (b.visitCount || 0) - (a.visitCount || 0))
      .slice(0, 6);
  }, [publishedPlatforms]);

  const latestPlatforms = useMemo(() => {
    const markedNew = publishedPlatforms.filter((p) => p.isNew);
    const others = publishedPlatforms.filter((p) => !p.isNew);
    return [...markedNew, ...others].slice(0, 6);
  }, [publishedPlatforms]);

  const totalVisits = useMemo(
    () => publishedPlatforms.reduce((acc, p) => acc + (p.visitCount || 0), 0),
    [publishedPlatforms]
  );

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(heroSearch.trim());
  };

  return (
    <main>
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Hero Narrative & Search */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5">
                <img
                  src={siteSettings.platformLogoUrl || OFFICIAL_PLATFORM_LOGO_PATH}
                  alt={`شعار ${siteSettings.platformName?.includes('بوابة') ? siteSettings.platformName : `بوابة ${siteSettings.platformName || 'لُباب'} الرقمية`}`}
                  referrerPolicy="no-referrer"
                  className="h-28 sm:h-32 w-auto object-contain rounded-2xl border border-slate-200 bg-white px-3 py-2 shrink-0 self-start shadow-xs"
                />
                <div>
                  <span className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2547] block">
                    {siteSettings.platformName?.includes('بوابة')
                      ? siteSettings.platformName
                      : `بوابة ${siteSettings.platformName || 'لُباب'} الرقمية`}
                  </span>
                  <span className="text-sm sm:text-base font-bold text-teal-700 block mt-0.5">
                    {siteSettings.tagline}
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-slate-600 block mt-1.5">
                    إعداد المعلمة: <strong className="font-bold text-[#0F2547]">مريم العريمي</strong>
                    <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                    مديرة المدرسة: <strong className="font-bold text-[#0F2547]">أ. عائشة العريمي</strong>
                  </span>
                </div>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-[#0F2547] leading-tight text-balance-heading mb-4">
                {siteSettings.welcomeTitle}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-7">
                {siteSettings.welcomeSubtitle}
              </p>

              {/* Prominent Search Box */}
              <form
                onSubmit={handleHeroSearch}
                className="flex flex-col sm:flex-row gap-2.5 max-w-2xl"
              >
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="ابحثي باسم المنصة، الخدمة، المادة، أو اسم المعلمة..."
                    aria-label="البحث عن منصة أو خدمة رقمية"
                    className="w-full pr-11 pl-4 py-3.5 text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3.5 text-sm font-bold text-white rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  style={{ backgroundColor: siteSettings.primaryColor || '#0F2547' }}
                >
                  بحث في الدليل
                </button>
              </form>

              <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
                <button
                  type="button"
                  onClick={() => onNavigate('directory')}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  <span>استعراض جميع المنصات</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[280px] rounded-2xl overflow-hidden border border-slate-200 bg-gradient-to-br from-[#0F2547] via-[#1D4ED8] to-[#0D9488]">
                <img
                  src={HERO_CAMPUS_IMAGE_PATH}
                  alt="رسوم كرتونية تعليمية لطالبات ومعلمات مدرسة لبابة بنت الحارث في المكتبة الرقمية"
                  referrerPolicy="no-referrer"
                  className="w-full h-full lg:h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F2547]/85 via-[#0F2547]/15 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-5 text-white">
                  <div className="text-xs font-semibold text-teal-300 mb-1">
                    {siteSettings.englishName}
                  </div>
                  <div className="font-display text-base font-bold leading-snug">
                    بيئة رقمية موحدة تجمع إبداعات معلماتنا وخدمات طالباتنا في مكان واحد
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Portal Statistics Strip */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-xl bg-slate-50 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-200">
            <div className="p-5">
              <div className="font-tabular text-2xl sm:text-3xl font-bold text-[#0F2547]">
                {dataLoading ? '—' : publishedPlatforms.length}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
                منصة وخدمة رقمية منشورة
              </div>
            </div>
            <div className="p-5">
              <div className="font-tabular text-2xl sm:text-3xl font-bold text-[#1D4ED8]">
                {activeSections.length}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
                أقسام رئيسية منظمة
              </div>
            </div>
            <div className="p-5">
              <div className="font-tabular text-2xl sm:text-3xl font-bold text-teal-700">
                {categories.length}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
                تصنيفات وتخصصات فرعية
              </div>
            </div>
            <div className="p-5">
              <div className="font-tabular text-2xl sm:text-3xl font-bold text-[#0F2547]">
                {totalVisits}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
                زيارة مسجلة للمنصات
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Portal Sections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0F2547]">
              الأقسام الرئيسية للبوابة
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              اختاري القسم المناسب للوصول المباشر إلى المنصات والأدوات التعليمية المعتمدة
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('directory')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>عرض جميع المنصات</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {activeSections.map((section) => {
            const count = platformCountBySection.get(section.id) || 0;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSearchSubmit('', section.id)}
                className="text-right bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-400 hover:bg-blue-50/25 transition-colors flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-slate-100 text-[#0F2547] group-hover:bg-[#0F2547] group-hover:text-white flex items-center justify-center transition-colors mb-3.5">
                    <SectionIcon name={section.iconName} className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-slate-900 leading-snug mb-1.5">
                    {section.name}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                    {section.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-tabular font-semibold text-teal-700">
                    {count} {count === 1 ? 'منصة' : 'منصات'}
                  </span>
                  <ArrowLeft className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-700 transition-colors" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Visual Cartoon Spotlight: Teachers & Students */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
          <button
            type="button"
            onClick={() => onSearchSubmit('', 'sec-teachers')}
            className="group relative rounded-2xl overflow-hidden border border-slate-200 bg-gradient-to-br from-[#0F2547] to-[#1D4ED8] text-right cursor-pointer aspect-[16/9]"
          >
            <img
              src={TEACHERS_BANNER_IMAGE_PATH}
              alt="رسوم كرتونية لركن المعلمات والإبداع التعليمي"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F2547]/90 via-[#0F2547]/25 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-5 text-white flex items-end justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-teal-300 block mb-1">
                  بيئة المعلمات المبدعات
                </span>
                <h3 className="font-display text-lg font-bold leading-snug">
                  بوابة المعلمات والأدوات التربوية
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-white bg-white/15 backdrop-blur-xs px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0">
                <span>استكشاف</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSearchSubmit('', 'sec-students')}
            className="group relative rounded-2xl overflow-hidden border border-slate-200 bg-gradient-to-br from-[#0F2547] to-[#0D9488] text-right cursor-pointer aspect-[16/9]"
          >
            <img
              src={STEM_BANNER_IMAGE_PATH}
              alt="رسوم كرتونية لطالبات مدرسة لبابة بنت الحارث في مختبر الأنشطة التفاعلية"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F2547]/90 via-[#0F2547]/25 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-5 text-white flex items-end justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-teal-300 block mb-1">
                  التعلّم الممتع والتفاعلي
                </span>
                <h3 className="font-display text-lg font-bold leading-snug">
                  بوابة الطالبات والأنشطة والاختبارات
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-white bg-white/15 backdrop-blur-xs px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0">
                <span>استكشاف</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Platforms Showcase or Clean Ready Empty State */}
      {!dataLoading && publishedPlatforms.length === 0 ? (
        <section className="bg-white border-y border-slate-200 py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-display text-2xl font-bold text-[#0F2547] mb-2">
              البوابة جاهزة لعرض المنصات المعتمدة
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
              ستظهر هنا المنصات المميزة وأحدث المنصات المضافة فور إضافتها من لوحة التحكم الإدارية.
            </p>
          </div>
        </section>
      ) : (
        <>
          {/* Featured & Most Used Platforms */}
          <section className="bg-white border-y border-slate-200 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 mb-1">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    <span>الاختيارات المميزة</span>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#0F2547]">
                    المنصات المميزة والأكثر استخدامًا
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('directory')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>استعراض الكل</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {featuredPlatforms.map((plat) => (
                  <PlatformCard
                    key={plat.id}
                    platform={plat}
                    sectionIconName={sectionIconMap.get(plat.sectionId)}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* Latest Added Platforms */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 mb-1">
                  <Sparkles className="w-4 h-4" />
                  <span>تحديثات مستمرة</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-[#0F2547]">
                  أحدث المنصات المضافة
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('directory')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>تصفح الدليل الكامل</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {latestPlatforms.map((plat) => (
                <PlatformCard
                  key={plat.id}
                  platform={plat}
                  sectionIconName={sectionIconMap.get(plat.sectionId)}
                />
              ))}
            </div>
          </section>
        </>
      )}

    </main>
  );
}
