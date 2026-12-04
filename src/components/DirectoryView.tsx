import { useMemo, useState } from 'react';
import { FilterX, Search, SlidersHorizontal } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { AUDIENCE_LABELS, TargetAudience } from '../types/portal';
import { PlatformCard } from './PlatformCard';

interface DirectoryViewProps {
  initialSearch?: string;
  initialSectionId?: string;
}

export function DirectoryView({
  initialSearch = '',
  initialSectionId = 'all',
}: DirectoryViewProps) {
  const { sections, categories, publishedPlatforms, dataLoading } = usePortal();

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedSection, setSelectedSection] = useState(initialSectionId);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedAudience, setSelectedAudience] = useState<'all' | TargetAudience>('all');
  const [selectedServiceType, setSelectedServiceType] = useState('all');
  const [onlyFeatured, setOnlyFeatured] = useState(false);

  const activeSections = useMemo(
    () => sections.filter((s) => s.isActive),
    [sections]
  );

  const sectionIconMap = useMemo(() => {
    const map = new Map<string, string>();
    sections.forEach((s) => map.set(s.id, s.iconName));
    return map;
  }, [sections]);

  const availableCategories = useMemo(() => {
    if (selectedSection === 'all') return categories;
    return categories.filter((c) => c.sectionId === selectedSection);
  }, [categories, selectedSection]);

  const serviceTypes = useMemo(() => {
    const set = new Set<string>();
    publishedPlatforms.forEach((p) => {
      if (p.serviceType) set.add(p.serviceType);
    });
    return Array.from(set);
  }, [publishedPlatforms]);

  const filteredPlatforms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedPlatforms.filter((plat) => {
      if (selectedSection !== 'all' && plat.sectionId !== selectedSection) return false;
      if (selectedCategory !== 'all' && plat.categoryId !== selectedCategory) return false;
      if (selectedAudience !== 'all' && plat.targetAudience !== selectedAudience) return false;
      if (selectedServiceType !== 'all' && plat.serviceType !== selectedServiceType) return false;
      if (onlyFeatured && !plat.isFeatured) return false;

      if (!q) return true;
      const haystack = [
        plat.name,
        plat.description,
        plat.responsibleName,
        plat.subject,
        plat.sectionName,
        plat.categoryName,
        plat.serviceType,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [
    publishedPlatforms,
    searchQuery,
    selectedSection,
    selectedCategory,
    selectedAudience,
    selectedServiceType,
    onlyFeatured,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedSection !== 'all' ||
    selectedCategory !== 'all' ||
    selectedAudience !== 'all' ||
    selectedServiceType !== 'all' ||
    onlyFeatured;

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedSection('all');
    setSelectedCategory('all');
    setSelectedAudience('all');
    setSelectedServiceType('all');
    setOnlyFeatured(false);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2547]">
          دليل المنصات والخدمات الرقمية
        </h1>
        <p className="text-sm text-slate-600 mt-1.5">
          تصفحي جميع المنصات التعليمية والتفاعلية في بوابة لُباب الرقمية مع البحث الفوري والتصفية المتعددة
        </p>
      </div>

      {/* Search & Multi-Filter Toolbar */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحثي باسم المنصة، الوصف، المعلمة، أو التخصص..."
              aria-label="بحث متقدم في المنصات"
              className="w-full pr-10 pl-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedSection}
              onChange={(e) => {
                setSelectedSection(e.target.value);
                setSelectedCategory('all');
              }}
              aria-label="تصفية حسب القسم"
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-blue-600"
            >
              <option value="all">جميع الأقسام ({activeSections.length})</option>
              {activeSections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedAudience}
              onChange={(e) => setSelectedAudience(e.target.value as 'all' | TargetAudience)}
              aria-label="تصفية حسب الفئة المستفيدة"
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-blue-600"
            >
              <option value="all">جميع الفئات</option>
              <option value="teachers">{AUDIENCE_LABELS.teachers}</option>
              <option value="students">{AUDIENCE_LABELS.students}</option>
              <option value="parents">{AUDIENCE_LABELS.parents}</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedServiceType}
              onChange={(e) => setSelectedServiceType(e.target.value)}
              aria-label="تصفية حسب نوع الخدمة"
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-blue-600"
            >
              <option value="all">كل أنواع الخدمات</option>
              {serviceTypes.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sub-categories + Quick Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 ml-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              التصنيف:
            </span>
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#0F2547] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              الكل
            </button>
            {availableCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-[#0F2547] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyFeatured}
                onChange={(e) => setOnlyFeatured(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-700"
              />
              <span>المميزة فقط</span>
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <FilterX className="w-3.5 h-3.5" />
                <span>إعادة ضبط</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-5 text-sm text-slate-600">
        <div>
          عدد النتائج:{' '}
          <span className="font-tabular font-bold text-[#0F2547]">
            {filteredPlatforms.length}
          </span>{' '}
          منصة
        </div>
      </div>

      {/* Results Grid or Empty State */}
      {dataLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-64 bg-white border border-slate-200 rounded-xl p-5 animate-pulse"
            />
          ))}
        </div>
      ) : publishedPlatforms.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-4">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
            لا توجد منصات مضافة حتى الآن
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            ستظهر هنا جميع المنصات فور إضافتها من لوحة الإدارة أو اعتمادها من طلبات المعلمات.
          </p>
        </div>
      ) : filteredPlatforms.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-4">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
            لا توجد منصات مطابقة لخيارات البحث الحالية
          </h3>
          <p className="text-sm text-slate-600 mb-5 max-w-md mx-auto">
            جربي استخدام كلمات بحث أخرى أو مسح الفلاتر النشطة لاستعراض جميع المنصات المتاحة في البوابة.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 text-sm font-bold text-white bg-[#0F2547] hover:bg-blue-800 rounded-xl transition-colors cursor-pointer"
          >
            عرض جميع المنصات
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPlatforms.map((plat) => (
            <PlatformCard
              key={plat.id}
              platform={plat}
              sectionIconName={sectionIconMap.get(plat.sectionId)}
            />
          ))}
        </div>
      )}
    </main>
  );
}
