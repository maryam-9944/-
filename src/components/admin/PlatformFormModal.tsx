import React, { useMemo, useState } from 'react';
import { Eye, ImagePlus, Save, X } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { uploadLogoAsset } from '../../lib/firebase';
import {
  AUDIENCE_LABELS,
  PLATFORM_STATUS_LABELS,
  PlatformItem,
  PlatformStatus,
  TargetAudience,
} from '../../types/portal';
import { isValidHttpUrl, normalizeUrl } from '../../utils/validation';
import { PlatformCard } from '../PlatformCard';

interface PlatformFormModalProps {
  editingPlatform: PlatformItem | null;
  onClose: () => void;
}

export function PlatformFormModal({ editingPlatform, onClose }: PlatformFormModalProps) {
  const { sections, categories, platforms, addPlatform, updatePlatform, showToast } = usePortal();

  const [name, setName] = useState(editingPlatform?.name || '');
  const [url, setUrl] = useState(editingPlatform?.url || '');
  const [description, setDescription] = useState(editingPlatform?.description || '');
  const [logoUrl, setLogoUrl] = useState(editingPlatform?.logoUrl || '');
  const [sectionId, setSectionId] = useState(
    editingPlatform?.sectionId || sections[0]?.id || 'sec-platforms'
  );
  const [categoryId, setCategoryId] = useState(editingPlatform?.categoryId || '');
  const [subject, setSubject] = useState(editingPlatform?.subject || '');
  const [serviceType, setServiceType] = useState(editingPlatform?.serviceType || 'منصة تعليمية');
  const [targetAudience, setTargetAudience] = useState<TargetAudience>(
    editingPlatform?.targetAudience || 'all'
  );
  const [responsibleName, setResponsibleName] = useState(editingPlatform?.responsibleName || '');
  const [status, setStatus] = useState<PlatformStatus>(editingPlatform?.status || 'published');
  const [isFeatured, setIsFeatured] = useState(editingPlatform?.isFeatured || false);
  const [isNew, setIsNew] = useState(editingPlatform?.isNew ?? true);
  const [isDemo, setIsDemo] = useState(editingPlatform?.isDemo || false);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [urlError, setUrlError] = useState('');

  const sectionCategories = useMemo(
    () => categories.filter((c) => c.sectionId === sectionId),
    [categories, sectionId]
  );

  const selectedSection = sections.find((s) => s.id === sectionId) || sections[0];
  const selectedCategory = categories.find((c) => c.id === categoryId);

  const previewPlatform: PlatformItem = {
    id: editingPlatform?.id || 'preview',
    name: name || 'اسم المنصة سيظهر هنا',
    url: url || 'https://example.com',
    description:
      description || 'وصف مختصر يوضح فائدة المنصة والخدمات التي تقدمها للمعلمات والطالبات.',
    logoUrl,
    sectionId: selectedSection?.id || '',
    sectionName: selectedSection?.name || 'القسم الرئيسي',
    categoryId: selectedCategory?.id || '',
    categoryName: selectedCategory?.name || '',
    subject: subject || 'التخصص',
    serviceType: serviceType || 'منصة تعليمية',
    targetAudience,
    responsibleName: responsibleName || 'اسم المعلمة أو الجهة',
    status,
    isFeatured,
    isNew,
    isDemo,
    order: editingPlatform?.order || platforms.length + 1,
    visitCount: editingPlatform?.visitCount || 0,
    createdBy: editingPlatform?.createdBy || '',
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('الحد الأقصى لحجم الشعار 2 ميجابايت', 'error');
      return;
    }
    setUploading(true);
    try {
      const uploaded = await uploadLogoAsset(file, 'logos');
      setLogoUrl(uploaded);
      showToast('تم رفع الشعار بنجاح', 'success');
    } catch {
      showToast('تعذر رفع الصورة. يمكنك لصق رابط مباشر للشعار.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fixedUrl = normalizeUrl(url);
    if (!isValidHttpUrl(fixedUrl)) {
      setUrlError('الرابط غير صالح. يجب أن يبدأ بـ https:// أو http://');
      return;
    }
    setUrlError('');
    if (!selectedSection) return;

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        url: fixedUrl,
        description: description.trim(),
        logoUrl: logoUrl.trim(),
        sectionId: selectedSection.id,
        sectionName: selectedSection.name,
        categoryId: selectedCategory?.id || '',
        categoryName: selectedCategory?.name || '',
        subject: subject.trim(),
        serviceType: serviceType.trim(),
        targetAudience,
        responsibleName: responsibleName.trim(),
        status,
        isFeatured,
        isNew,
        isDemo,
        order: editingPlatform?.order ?? platforms.length + 1,
      };
      if (editingPlatform) {
        await updatePlatform(editingPlatform.id, payload);
      } else {
        await addPlatform(payload);
      }
      onClose();
    } catch {
      // Errors handled via toast
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-xl">
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0F2547]">
            {editingPlatform ? `تعديل المنصة: ${editingPlatform.name}` : 'إضافة منصة جديدة'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* 12-field Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  1. اسم المنصة *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={140}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  2. رابط الموقع الإلكتروني *
                </label>
                <input
                  type="url"
                  required
                  dir="ltr"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setUrlError('');
                  }}
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 text-left"
                />
                {urlError && <p className="text-xs text-red-600 mt-1">{urlError}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                3. وصف مختصر *
              </label>
              <textarea
                required
                minLength={4}
                maxLength={600}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                4. شعار المنصة أو صورتها
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://... أو ارفعي صورة"
                  className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 text-left"
                />
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg cursor-pointer whitespace-nowrap">
                  <ImagePlus className="w-4 h-4" />
                  <span>{uploading ? 'رفع...' : 'رفع ملف'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  5. القسم الرئيسي *
                </label>
                <select
                  value={sectionId}
                  onChange={(e) => {
                    setSectionId(e.target.value);
                    setCategoryId('');
                  }}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                >
                  {sections.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  6. التصنيف الفرعي
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                >
                  <option value="">بدون تصنيف فرعي</option>
                  {sectionCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  7. المادة أو التخصص
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="مثال: العلوم، الرياضيات، عام"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  نوع الخدمة
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  placeholder="مثال: منصة تعليمية، اختبار إلكتروني"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  8. الفئة المستفيدة *
                </label>
                <select
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value as TargetAudience)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                >
                  <option value="all">{AUDIENCE_LABELS.all}</option>
                  <option value="teachers">{AUDIENCE_LABELS.teachers}</option>
                  <option value="students">{AUDIENCE_LABELS.students}</option>
                  <option value="parents">{AUDIENCE_LABELS.parents}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  9. المعلمة / الجهة المسؤولة
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={responsibleName}
                  onChange={(e) => setResponsibleName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  10. حالة المنصة *
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PlatformStatus)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                >
                  <option value="published">{PLATFORM_STATUS_LABELS.published}</option>
                  <option value="hidden">{PLATFORM_STATUS_LABELS.hidden}</option>
                  <option value="pending">{PLATFORM_STATUS_LABELS.pending}</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-700"
                />
                <span>11. تمييز المنصة</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isNew}
                  onChange={(e) => setIsNew(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-teal-700"
                />
                <span>12. اعتبارها منصة جديدة</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isDemo}
                  onChange={(e) => setIsDemo(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-slate-700"
                />
                <span>وسم كبيانات تجريبية</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-semibold text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-[#0F2547] hover:bg-blue-800 disabled:opacity-60 rounded-xl cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'جاري الحفظ...' : 'حفظ المنصة'}</span>
              </button>
            </div>
          </form>

          {/* Live Card Preview */}
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 mb-3">
              <Eye className="w-4 h-4 text-blue-700" />
              <span>معاينة بطاقة المنصة قبل النشر</span>
            </div>
            <PlatformCard
              platform={previewPlatform}
              sectionIconName={selectedSection?.iconName}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
