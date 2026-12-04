import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Check,
  Database,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FolderTree,
  ImagePlus,
  Inbox,
  Layers,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Sparkles,
  Star,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { OFFICIAL_PLATFORM_LOGO_PATH, OFFICIAL_SCHOOL_LOGO_PATH } from '../../data/defaults';
import { uploadLogoAsset } from '../../lib/firebase';
import {
  AUDIENCE_LABELS,
  PLATFORM_STATUS_LABELS,
  PlatformItem,
  PortalSection,
  ROLE_LABELS,
  SUBMISSION_STATUS_LABELS,
  SiteSettings,
  SubmissionItem,
  UserRole,
} from '../../types/portal';
import { AVAILABLE_SECTION_ICONS, SectionIcon } from '../SectionIcon';
import { PlatformFormModal } from './PlatformFormModal';

type AdminTab = 'analytics' | 'platforms' | 'submissions' | 'sections' | 'users' | 'settings';

export function AdminDashboard() {
  const {
    user,
    isAdmin,
    isEditor,
    canReview,
    sections,
    categories,
    platforms,
    submissions,
    usersList,
    siteSettings,
    seedInitialData,
    clearDemoPlatforms,
    deletePlatform,
    togglePlatformStatus,
    updatePlatform,
    reorderPlatforms,
    addSection,
    updateSection,
    deleteSection,
    reorderSections,
    addCategory,
    updateCategory,
    deleteCategory,
    reviewSubmission,
    updateUserRole,
    updateSiteSettings,
    showToast,
  } = usePortal();

  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');

  // Platform modal & confirmation state
  const [platformModalOpen, setPlatformModalOpen] = useState(false);
  const [editingPlatform, setEditingPlatform] = useState<PlatformItem | null>(null);
  const [confirmDeletePlat, setConfirmDeletePlat] = useState<PlatformItem | null>(null);
  const [confirmClearDemo, setConfirmClearDemo] = useState(false);

  // Submission review state
  const [submissionFilter, setSubmissionFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'needs_revision'>('pending');
  const [reviewingSub, setReviewingSub] = useState<SubmissionItem | null>(null);
  const [reviewNote, setReviewNote] = useState('');

  // Section & Category form state
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [secName, setSecName] = useState('');
  const [secDesc, setSecDesc] = useState('');
  const [secIcon, setSecIcon] = useState('Globe');
  const [secActive, setSecActive] = useState(true);
  const [confirmDeleteSec, setConfirmDeleteSec] = useState<PortalSection | null>(null);

  const [newCatName, setNewCatName] = useState('');
  const [newCatSectionId, setNewCatSectionId] = useState(sections[0]?.id || 'sec-platforms');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  // Site settings draft state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(siteSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingLogoType, setUploadingLogoType] = useState<'school' | 'platform' | null>(null);

  // Sync settingsDraft when opening settings tab
  const handleSelectTab = (tab: AdminTab) => {
    if (tab === 'settings') {
      setSettingsDraft(siteSettings);
    }
    setActiveTab(tab);
  };

  // KPI metrics
  const stats = useMemo(() => {
    const published = platforms.filter((p) => p.status === 'published').length;
    const hidden = platforms.filter((p) => p.status === 'hidden').length;
    const pendingSubs = submissions.filter((s) => s.status === 'pending').length;
    const totalVisits = platforms.reduce((sum, p) => sum + (p.visitCount || 0), 0);
    const demoCount = platforms.filter((p) => p.isDemo).length;
    return {
      totalPlatforms: platforms.length,
      published,
      hidden,
      pendingSubs,
      totalSubmissions: submissions.length,
      totalSections: sections.length,
      totalVisits,
      demoCount,
    };
  }, [platforms, submissions, sections]);

  const filteredSubmissions = useMemo(() => {
    if (submissionFilter === 'all') return submissions;
    return submissions.filter((s) => s.status === submissionFilter);
  }, [submissions, submissionFilter]);

  if (!user || (!isAdmin && !isEditor)) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-700 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 mb-2">
            صفحة محمية للإدارة
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            هذه اللوحة مخصصة لمديرة النظام ومحرري المحتوى المخولين فقط. إذا كنتِ مسؤولة البوابة، يرجى تسجيل الدخول بالحساب الإداري المعتمد.
          </p>
        </div>
      </main>
    );
  }

  const movePlatform = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= platforms.length) return;
    const copy = [...platforms];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    reorderPlatforms(copy.map((p) => p.id));
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    reorderSections(copy.map((s) => s.id));
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secName.trim()) return;
    if (editingSectionId) {
      const existing = sections.find((s) => s.id === editingSectionId);
      await updateSection(editingSectionId, {
        name: secName.trim(),
        slug: existing?.slug || `sec-${Date.now().toString(36)}`,
        description: secDesc.trim(),
        iconName: secIcon,
        order: existing?.order || sections.length + 1,
        isActive: secActive,
      });
    } else {
      await addSection({
        name: secName.trim(),
        slug: `sec-${Date.now().toString(36)}`,
        description: secDesc.trim(),
        iconName: secIcon,
        order: sections.length + 1,
        isActive: secActive,
      });
    }
    setEditingSectionId(null);
    setSecName('');
    setSecDesc('');
    setSecIcon('Globe');
    setSecActive(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim() || !newCatSectionId) return;
    if (editingCatId) {
      await updateCategory(editingCatId, newCatName.trim(), newCatSectionId);
    } else {
      await addCategory(newCatName.trim(), newCatSectionId);
    }
    setEditingCatId(null);
    setNewCatName('');
  };

  const handleLogoUploadSettings = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'school' | 'platform'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogoType(target);
    try {
      const url = await uploadLogoAsset(file, 'school');
      setSettingsDraft((prev) =>
        target === 'school' ? { ...prev, logoUrl: url } : { ...prev, platformLogoUrl: url }
      );
      showToast('تم رفع الشعار الجديد. لا تنسي الضغط على حفظ الإعدادات.', 'success');
    } catch {
      showToast('تعذر رفع الصورة. يمكنك إدخال رابط الصورة مباشرة.', 'error');
    } finally {
      setUploadingLogoType(null);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await updateSiteSettings(settingsDraft);
    } finally {
      setSavingSettings(false);
    }
  };

  const sidebarTabs: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number; adminOnly?: boolean }[] = [
    { id: 'analytics', label: 'لوحة الإحصائيات', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'platforms', label: 'إدارة المنصات', icon: <Layers className="w-4 h-4" />, badge: stats.totalPlatforms },
    { id: 'submissions', label: 'طلبات المعلمات', icon: <Inbox className="w-4 h-4" />, badge: stats.pendingSubs },
    { id: 'sections', label: 'الأقسام والتصنيفات', icon: <FolderTree className="w-4 h-4" />, adminOnly: true },
    { id: 'users', label: 'المستخدمون والصلاحيات', icon: <Users className="w-4 h-4" />, adminOnly: true },
    { id: 'settings', label: 'إعدادات البوابة', icon: <Settings className="w-4 h-4" />, adminOnly: true },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Sidebar Navigation (240px-260px) */}
        <aside className="w-full lg:w-64 shrink-0 bg-white border border-slate-200 rounded-xl p-3 space-y-1">
          <div className="px-3 py-2.5 border-b border-slate-100 mb-2">
            <div className="font-display text-sm font-bold text-[#0F2547]">
              لوحة التحكم الإدارية
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              {isAdmin ? ROLE_LABELS.admin : ROLE_LABELS.editor}
            </div>
          </div>

          {sidebarTabs
            .filter((t) => !t.adminOnly || isAdmin)
            .map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTab(tab.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F2547] text-white'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {tab.icon}
                    <span>{tab.label}</span>
                  </span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span
                      className={`font-tabular text-xs px-1.5 py-0.5 rounded ${
                        active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* TAB 1: ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-100">
                  <div>
                    <h1 className="font-display text-xl font-bold text-[#0F2547]">
                      إحصائيات بوابة لُباب الرقمية
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                      مؤشرات حية ومباشرة من قاعدة البيانات لمتابعة المنصات والطلبات
                    </p>
                  </div>

                  {isAdmin && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={seedInitialData}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        <Database className="w-3.5 h-3.5" />
                        <span>تهيئة البيانات الأساسية</span>
                      </button>
                      {stats.demoCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setConfirmClearDemo(true)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>حذف التجريبية ({stats.demoCount})</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-tabular text-2xl font-bold text-[#0F2547]">
                      {stats.totalPlatforms}
                    </div>
                    <div className="text-xs text-slate-600 mt-1">إجمالي المنصات</div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-tabular text-2xl font-bold text-teal-700">
                      {stats.published}
                    </div>
                    <div className="text-xs text-slate-600 mt-1">المنصات المنشورة</div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-tabular text-2xl font-bold text-amber-700">
                      {stats.pendingSubs}
                    </div>
                    <div className="text-xs text-slate-600 mt-1">طلبات قيد المراجعة</div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-tabular text-2xl font-bold text-slate-700">
                      {stats.hidden}
                    </div>
                    <div className="text-xs text-slate-600 mt-1">منصات مخفية</div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-tabular text-2xl font-bold text-blue-700">
                      {stats.totalSections}
                    </div>
                    <div className="text-xs text-slate-600 mt-1">الأقسام</div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-tabular text-2xl font-bold text-[#0F2547]">
                      {stats.totalVisits}
                    </div>
                    <div className="text-xs text-slate-600 mt-1">إجمالي الزيارات</div>
                  </div>
                </div>
              </div>

              {/* Latest Platforms & Top Visits */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <h2 className="font-display text-base font-bold text-slate-900 mb-4">
                    أحدث الإضافات في البوابة
                  </h2>
                  <div className="divide-y divide-slate-100">
                    {platforms.slice(0, 6).map((p) => (
                      <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 truncate">
                            {p.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {p.sectionName} · {PLATFORM_STATUS_LABELS[p.status]}
                          </div>
                        </div>
                        <span className="font-tabular text-xs font-semibold text-slate-600 shrink-0">
                          {p.visitCount} زيارة
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <h2 className="font-display text-base font-bold text-slate-900 mb-4">
                    آخر طلبات المعلمات
                  </h2>
                  {submissions.length === 0 ? (
                    <p className="text-sm text-slate-500 py-8 text-center">
                      لا توجد طلبات مسجلة حاليًا.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {submissions.slice(0, 6).map((sub) => (
                        <div key={sub.id} className="py-3 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-slate-900 truncate">
                              {sub.platformName}
                            </div>
                            <div className="text-xs text-slate-500">
                              {sub.teacherName} · {sub.sectionName}
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-blue-700 shrink-0">
                            {SUBMISSION_STATUS_LABELS[sub.status]}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PLATFORMS MANAGEMENT */}
          {activeTab === 'platforms' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-100">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0F2547]">
                    إدارة المنصات والخدمات ({platforms.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    إضافة، تعديل، إخفاء مؤقت، تمييز، وإعادة ترتيب المنصات مع معاينة البطاقة
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingPlatform(null);
                    setPlatformModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-[#0F2547] hover:bg-blue-800 rounded-xl cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة منصة جديدة</span>
                </button>
              </div>

              {platforms.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                  <p className="text-sm font-semibold text-slate-700 mb-2">
                    لا توجد منصات مضافة بعد
                  </p>
                  <p className="text-xs text-slate-500">
                    اضغطي على «إضافة منصة جديدة» لإضافة أول منصة للبوابة.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs text-slate-500">
                        <th className="py-3 px-2 font-semibold">الترتيب</th>
                        <th className="py-3 px-3 font-semibold">المنصة</th>
                        <th className="py-3 px-3 font-semibold">القسم</th>
                        <th className="py-3 px-3 font-semibold">الفئة</th>
                        <th className="py-3 px-3 font-semibold">الحالة</th>
                        <th className="py-3 px-3 font-semibold">الزيارات</th>
                        <th className="py-3 px-3 font-semibold">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {platforms.map((plat, idx) => (
                      <tr key={plat.id} className="hover:bg-slate-50/75">
                        <td className="py-3 px-2 whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => movePlatform(idx, -1)}
                              disabled={idx === 0}
                              title="تحريك لأعلى"
                              className="p-1 rounded border border-slate-200 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => movePlatform(idx, 1)}
                              disabled={idx === platforms.length - 1}
                              title="تحريك لأسفل"
                              className="p-1 rounded border border-slate-200 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-3 min-w-[200px]">
                          <div className="font-bold text-slate-900">{plat.name}</div>
                          <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                            {plat.responsibleName && <span>{plat.responsibleName}</span>}
                            {plat.isDemo && <span className="text-amber-700">(تجريبية)</span>}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap">
                          {plat.sectionName}
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap">
                          {AUDIENCE_LABELS[plat.targetAudience]}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`text-xs font-bold ${
                              plat.status === 'published'
                                ? 'text-teal-700'
                                : plat.status === 'hidden'
                                  ? 'text-slate-500'
                                  : 'text-amber-700'
                            }`}
                          >
                            {PLATFORM_STATUS_LABELS[plat.status]}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-tabular text-xs text-slate-700 whitespace-nowrap">
                          {plat.visitCount}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                updatePlatform(plat.id, { ...plat, isFeatured: !plat.isFeatured })
                              }
                              title={plat.isFeatured ? 'إلغاء التمييز' : 'تمييز المنصة'}
                              className={`p-1.5 rounded-lg border cursor-pointer ${
                                plat.isFeatured
                                  ? 'border-amber-300 bg-amber-50 text-amber-600'
                                  : 'border-slate-200 text-slate-400 hover:text-amber-600'
                              }`}
                            >
                              <Star className={`w-4 h-4 ${plat.isFeatured ? 'fill-amber-500' : ''}`} />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                updatePlatform(plat.id, { ...plat, isNew: !plat.isNew })
                              }
                              title={plat.isNew ? 'إزالة شارة جديد' : 'تحديد كمنصة جديدة'}
                              className={`p-1.5 rounded-lg border cursor-pointer ${
                                plat.isNew
                                  ? 'border-teal-300 bg-teal-50 text-teal-700'
                                  : 'border-slate-200 text-slate-400 hover:text-teal-700'
                              }`}
                            >
                              <Sparkles className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => togglePlatformStatus(plat)}
                              title={plat.status === 'published' ? 'إخفاء مؤقت' : 'إعادة نشر'}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                              {plat.status === 'published' ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4 text-teal-700" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingPlatform(plat);
                                setPlatformModalOpen(true);
                              }}
                              title="تعديل"
                              className="p-1.5 rounded-lg border border-slate-200 text-blue-700 hover:bg-blue-50 cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>

                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePlat(plat)}
                                title="حذف"
                                className="p-1.5 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: TEACHER SUBMISSIONS REVIEW */}
          {activeTab === 'submissions' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0F2547]">
                    طلبات مشاركة المعلمات ({submissions.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    مراجعة المنصات المقترحة من المعلمات والموافقة عليها للنشر التلقائي أو طلب تعديلها
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
                  {(['pending', 'needs_revision', 'approved', 'rejected', 'all'] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setSubmissionFilter(st)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                          submissionFilter === st
                            ? 'bg-white text-[#0F2547] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {st === 'all' ? 'الكل' : SUBMISSION_STATUS_LABELS[st]}
                      </button>
                    )
                  )}
                </div>
              </div>

              {filteredSubmissions.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  لا توجد طلبات في هذا التصنيف حاليًا.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredSubmissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="font-display text-base font-bold text-slate-900">
                            {sub.platformName}
                          </h3>
                          <span className="text-xs font-bold text-blue-700">
                            {SUBMISSION_STATUS_LABELS[sub.status]}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2">
                          <span className="font-semibold text-slate-700">{sub.teacherName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{sub.sectionName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{sub.specialty}</span>
                          <span aria-hidden="true">·</span>
                          <span>{AUDIENCE_LABELS[sub.targetAudience]}</span>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {sub.description}
                        </p>
                        {sub.reviewNote && (
                          <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
                            ملاحظة المراجعة: {sub.reviewNote}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                          href={sub.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
                        >
                          <span>معاينة</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>

                        {canReview && (
                          <button
                            type="button"
                            onClick={() => {
                              setReviewingSub(sub);
                              setReviewNote(sub.reviewNote || '');
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#0F2547] hover:bg-blue-800 rounded-lg cursor-pointer"
                          >
                            <span>مراجعة واتخاذ قرار</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: SECTIONS & CATEGORIES */}
          {activeTab === 'sections' && isAdmin && (
            <div className="space-y-6">
              {/* Sections Management */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="font-display text-lg font-bold text-[#0F2547] mb-4">
                  إدارة الأقسام الرئيسية ({sections.length})
                </h2>

                <form
                  onSubmit={handleSaveSection}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                >
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      اسم القسم *
                    </label>
                    <input
                      type="text"
                      required
                      value={secName}
                      onChange={(e) => setSecName(e.target.value)}
                      placeholder="مثال: بوابة الأولمبياد العلمي"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      وصف مختصر
                    </label>
                    <input
                      type="text"
                      value={secDesc}
                      onChange={(e) => setSecDesc(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      الأيقونة
                    </label>
                    <select
                      value={secIcon}
                      onChange={(e) => setSecIcon(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    >
                      {AVAILABLE_SECTION_ICONS.map((ic) => (
                        <option key={ic.name} value={ic.name}>
                          {ic.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2 flex items-center gap-2">
                    <button
                      type="submit"
                      className="w-full py-2 px-3 text-xs font-bold text-white bg-[#0F2547] hover:bg-blue-800 rounded-lg cursor-pointer"
                    >
                      {editingSectionId ? 'تحديث' : 'إضافة قسم'}
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-slate-100">
                  {sections.map((sec, idx) => (
                    <div key={sec.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveSection(idx, -1)}
                            disabled={idx === 0}
                            className="p-1 border border-slate-200 rounded disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, 1)}
                            disabled={idx === sections.length - 1}
                            className="p-1 border border-slate-200 rounded disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#0F2547] flex items-center justify-center shrink-0">
                          <SectionIcon name={sec.iconName} className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900">
                            {sec.name}{' '}
                            {!sec.isActive && (
                              <span className="text-xs text-red-600">(مخفي)</span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 truncate">{sec.description}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            updateSection(sec.id, { ...sec, isActive: !sec.isActive })
                          }
                          className="p-1.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 cursor-pointer"
                          title={sec.isActive ? 'إخفاء القسم' : 'إظهار القسم'}
                        >
                          {sec.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSectionId(sec.id);
                            setSecName(sec.name);
                            setSecDesc(sec.description);
                            setSecIcon(sec.iconName);
                            setSecActive(sec.isActive);
                          }}
                          className="p-1.5 border border-slate-200 rounded-lg text-blue-700 hover:bg-blue-50 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSec(sec)}
                          className="p-1.5 border border-slate-200 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Categories Management */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="font-display text-lg font-bold text-[#0F2547] mb-4">
                  إدارة التصنيفات الفرعية ({categories.length})
                </h2>

                <form
                  onSubmit={handleSaveCategory}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                >
                  <div className="sm:col-span-5">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      اسم التصنيف *
                    </label>
                    <input
                      type="text"
                      required
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="مثال: المختبرات التفاعلية"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      القسم المرتبط *
                    </label>
                    <select
                      value={newCatSectionId}
                      onChange={(e) => setNewCatSectionId(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    >
                      {sections.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full py-2 px-3 text-xs font-bold text-white bg-[#0F2547] hover:bg-blue-800 rounded-lg cursor-pointer"
                    >
                      {editingCatId ? 'تحديث' : 'إضافة'}
                    </button>
                  </div>
                </form>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {categories.map((cat) => {
                    const parentName =
                      sections.find((s) => s.id === cat.sectionId)?.name || 'قسم محذوف';
                    return (
                      <div
                        key={cat.id}
                        className="border border-slate-200 rounded-lg p-3 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 truncate">
                            {cat.name}
                          </div>
                          <div className="text-xs text-slate-500 truncate">{parentName}</div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCatId(cat.id);
                              setNewCatName(cat.name);
                              setNewCatSectionId(cat.sectionId);
                            }}
                            className="p-1.5 text-blue-700 hover:bg-blue-50 rounded cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCategory(cat.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: USERS & ROLES */}
          {activeTab === 'users' && isAdmin && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="font-display text-xl font-bold text-[#0F2547] mb-2">
                إدارة المستخدمين والصلاحيات ({usersList.length})
              </h2>
              <p className="text-xs text-slate-500 mb-5">
                تحكمي في أدوار المسجلات (معلمة، محرر محتوى، مديرة النظام) وصلاحية مراجعة الطلبات
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-right text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-3 px-3 font-semibold">الاسم</th>
                      <th className="py-3 px-3 font-semibold">البريد الإلكتروني</th>
                      <th className="py-3 px-3 font-semibold">الدور</th>
                      <th className="py-3 px-3 font-semibold">مراجعة الطلبات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {usersList.map((u) => (
                      <tr key={u.uid}>
                        <td className="py-3 px-3 font-semibold text-slate-900">
                          {u.displayName}
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-600" dir="ltr">
                          {u.email}
                        </td>
                        <td className="py-3 px-3">
                          <select
                            value={u.role}
                            onChange={(e) =>
                              updateUserRole(
                                u.uid,
                                e.target.value as UserRole,
                                u.canReviewSubmissions,
                                u.department
                              )
                            }
                            className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                          >
                            <option value="teacher">{ROLE_LABELS.teacher}</option>
                            <option value="editor">{ROLE_LABELS.editor}</option>
                            <option value="admin">{ROLE_LABELS.admin}</option>
                          </select>
                        </td>
                        <td className="py-3 px-3">
                          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={u.role === 'admin' ? true : u.canReviewSubmissions}
                              disabled={u.role !== 'editor'}
                              onChange={(e) =>
                                updateUserRole(
                                  u.uid,
                                  u.role,
                                  e.target.checked,
                                  u.department
                                )
                              }
                              className="w-4 h-4 rounded border-slate-300"
                            />
                            <span>
                              {u.role === 'admin'
                                ? 'مفعلة تلقائيًا'
                                : u.role === 'editor'
                                  ? 'السماح بمراجعة الطلبات'
                                  : 'غير متاح للمعلمة'}
                            </span>
                          </label>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: SITE SETTINGS */}
          {activeTab === 'settings' && isAdmin && (
            <form
              onSubmit={handleSaveSettings}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-6"
            >
              <div className="border-b border-slate-100 pb-4">
                <h2 className="font-display text-xl font-bold text-[#0F2547]">
                  إعدادات وهوية البوابة
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  تعديل شعار المدرسة وشعار منصة لُباب والعبارات الترحيبية والألوان ومعلومات التواصل والتذييل
                </p>
              </div>

              {/* Logos Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800">
                      شعار المدرسة الرسمي (أعلى البوابة)
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setSettingsDraft((p) => ({ ...p, logoUrl: OFFICIAL_SCHOOL_LOGO_PATH }))
                      }
                      className="inline-flex items-center gap-1 text-xs text-blue-700 hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      استعادة الشعار الرسمي
                    </button>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-center h-24">
                    <img
                      src={settingsDraft.logoUrl || OFFICIAL_SCHOOL_LOGO_PATH}
                      alt="معاينة شعار المدرسة"
                      referrerPolicy="no-referrer"
                      className="max-h-20 w-auto object-contain"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={settingsDraft.logoUrl}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, logoUrl: e.target.value }))
                      }
                      className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-left"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-white border border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50">
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>{uploadingLogoType === 'school' ? '...' : 'تغيير'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleLogoUploadSettings(e, 'school')}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800">
                      شعار منصة لُباب الرقمية
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setSettingsDraft((p) => ({
                          ...p,
                          platformLogoUrl: OFFICIAL_PLATFORM_LOGO_PATH,
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs text-blue-700 hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      استعادة شعار لُباب
                    </button>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-center h-24">
                    <img
                      src={settingsDraft.platformLogoUrl || OFFICIAL_PLATFORM_LOGO_PATH}
                      alt="معاينة شعار منصة لُباب"
                      referrerPolicy="no-referrer"
                      className="max-h-20 w-auto object-contain"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={settingsDraft.platformLogoUrl}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, platformLogoUrl: e.target.value }))
                      }
                      className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-left"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-white border border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50">
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>{uploadingLogoType === 'platform' ? '...' : 'تغيير'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleLogoUploadSettings(e, 'platform')}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    اسم المنصة المختصر
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsDraft.platformName}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, platformName: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    اسم البوابة الرسمي
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsDraft.schoolName}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, schoolName: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    الاسم الإنجليزي
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={settingsDraft.englishName}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, englishName: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg text-left"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  الشعار اللفظي (Tagline)
                </label>
                <input
                  type="text"
                  required
                  value={settingsDraft.tagline}
                  onChange={(e) =>
                    setSettingsDraft((p) => ({ ...p, tagline: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  العبارة الترحيبية الرئيسية
                </label>
                <input
                  type="text"
                  required
                  value={settingsDraft.welcomeTitle}
                  onChange={(e) =>
                    setSettingsDraft((p) => ({ ...p, welcomeTitle: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  العبارة التعريفية
                </label>
                <textarea
                  rows={2}
                  required
                  value={settingsDraft.welcomeSubtitle}
                  onChange={(e) =>
                    setSettingsDraft((p) => ({ ...p, welcomeSubtitle: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              {/* Colors */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    اللون الرئيسي (كحلي)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={settingsDraft.primaryColor}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, primaryColor: e.target.value }))
                      }
                      className="h-10 w-12 rounded border border-slate-300 cursor-pointer"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={settingsDraft.primaryColor}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, primaryColor: e.target.value }))
                      }
                      className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono text-left"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    اللون الثانوي (أزرق)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={settingsDraft.secondaryColor}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, secondaryColor: e.target.value }))
                      }
                      className="h-10 w-12 rounded border border-slate-300 cursor-pointer"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={settingsDraft.secondaryColor}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, secondaryColor: e.target.value }))
                      }
                      className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono text-left"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    اللون المميز (تركوازي)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={settingsDraft.accentColor}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, accentColor: e.target.value }))
                      }
                      className="h-10 w-12 rounded border border-slate-300 cursor-pointer"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={settingsDraft.accentColor}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, accentColor: e.target.value }))
                      }
                      className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono text-left"
                    />
                  </div>
                </div>
              </div>

              {/* Contact & Footer */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    البريد الإلكتروني الرسمي
                  </label>
                  <input
                    type="email"
                    dir="ltr"
                    value={settingsDraft.contactEmail}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, contactEmail: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg text-left"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    رقم الهاتف
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={settingsDraft.contactPhone}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, contactPhone: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg text-left"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    الموقع / المديرية
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.location}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, location: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  نص التذييل (Footer)
                </label>
                <input
                  type="text"
                  required
                  value={settingsDraft.footerText}
                  onChange={(e) =>
                    setSettingsDraft((p) => ({ ...p, footerText: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#0F2547] hover:bg-blue-800 disabled:opacity-60 rounded-xl cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingSettings ? 'جاري الحفظ...' : 'حفظ إعدادات البوابة'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Platform Add/Edit Modal */}
      {platformModalOpen && (
        <PlatformFormModal
          editingPlatform={editingPlatform}
          onClose={() => {
            setPlatformModalOpen(false);
            setEditingPlatform(null);
          }}
        />
      )}

      {/* Submission Review Modal */}
      {reviewingSub && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0F2547]">
              مراجعة طلب: {reviewingSub.platformName}
            </h3>
            <div className="text-xs text-slate-600 space-y-1 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div>المعلمة: {reviewingSub.teacherName}</div>
              <div>القسم: {reviewingSub.sectionName} · {reviewingSub.specialty}</div>
              <div className="truncate" dir="ltr">
                {reviewingSub.url}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ملاحظات المراجعة للمعلمة (اختياري عند القبول، ومهم عند الرفض أو التعديل)
              </label>
              <textarea
                rows={3}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="اكتبي ملاحظاتك أو سبب القرار..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReviewingSub(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg cursor-pointer"
              >
                إغلاق
              </button>
              <button
                type="button"
                onClick={async () => {
                  await reviewSubmission(reviewingSub, 'rejected', reviewNote);
                  setReviewingSub(null);
                }}
                className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" />
                رفض الطلب
              </button>
              <button
                type="button"
                onClick={async () => {
                  await reviewSubmission(reviewingSub, 'needs_revision', reviewNote);
                  setReviewingSub(null);
                }}
                className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                طلب تعديل
              </button>
              <button
                type="button"
                onClick={async () => {
                  await reviewSubmission(reviewingSub, 'approved', reviewNote);
                  setReviewingSub(null);
                }}
                className="inline-flex items-center gap-1 px-4 py-2 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                اعتماد ونشر في البوابة
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialogs (No window.confirm) */}
      {confirmDeletePlat && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-slate-900">تأكيد حذف المنصة</h3>
            <p className="text-sm text-slate-600">
              هل أنتِ متأكدة من حذف منصة «{confirmDeletePlat.name}» نهائيًا؟ لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeletePlat(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deletePlatform(confirmDeletePlat.id);
                  setConfirmDeletePlat(null);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
              >
                نعم، حذف المنصة
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteSec && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-slate-900">تأكيد حذف القسم</h3>
            <p className="text-sm text-slate-600">
              هل تريدين حذف قسم «{confirmDeleteSec.name}»؟ يفضل إخفاء القسم إذا كانت هناك منصات مرتبطة به.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteSec(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteSection(confirmDeleteSec.id);
                  setConfirmDeleteSec(null);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
              >
                تأكيد الحذف
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmClearDemo && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-slate-900">
              حذف المنصات التجريبية
            </h3>
            <p className="text-sm text-slate-600">
              سيتم حذف جميع المنصات الموسومة كبيانات تجريبية ({stats.demoCount} منصة) مع الإبقاء على المنصات الفعلية والأقسام.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmClearDemo(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={async () => {
                  await clearDemoPlatforms();
                  setConfirmClearDemo(false);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
              >
                حذف التجريبية
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
