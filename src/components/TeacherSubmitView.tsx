import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  FolderPlus,
  ImagePlus,
  LogIn,
  Send,
  XCircle,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { uploadLogoAsset } from '../lib/firebase';
import {
  AUDIENCE_LABELS,
  SUBMISSION_STATUS_LABELS,
  SubmissionItem,
  SubmissionStatus,
  TargetAudience,
} from '../types/portal';
import { isValidHttpUrl, normalizeUrl } from '../utils/validation';

export function TeacherSubmitView() {
  const {
    user,
    userProfile,
    sections,
    submissions,
    signInWithGoogle,
    submitTeacherPlatform,
    reviseTeacherSubmission,
    showToast,
  } = usePortal();

  const activeSections = sections.filter((s) => s.isActive);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [teacherName, setTeacherName] = useState('');
  const [platformName, setPlatformName] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [sectionId, setSectionId] = useState(activeSections[0]?.id || 'sec-platforms');
  const [specialty, setSpecialty] = useState('');
  const [targetAudience, setTargetAudience] = useState<TargetAudience>('students');
  const [logoUrl, setLogoUrl] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [urlError, setUrlError] = useState('');

  useEffect(() => {
    if (userProfile?.displayName && !teacherName) {
      setTeacherName(userProfile.displayName);
    }
  }, [userProfile, teacherName]);

  useEffect(() => {
    if (!sectionId && activeSections.length > 0) {
      setSectionId(activeSections[0].id);
    }
  }, [sectionId, activeSections]);

  const resetForm = () => {
    setEditingId(null);
    setPlatformName('');
    setUrl('');
    setDescription('');
    setSpecialty('');
    setTargetAudience('students');
    setLogoUrl('');
    setUrlError('');
  };

  const handleLoadRevision = (sub: SubmissionItem) => {
    setEditingId(sub.id);
    setTeacherName(sub.teacherName);
    setPlatformName(sub.platformName);
    setUrl(sub.url);
    setDescription(sub.description);
    setSectionId(sub.sectionId);
    setSpecialty(sub.specialty);
    setTargetAudience(sub.targetAudience);
    setLogoUrl(sub.logoUrl);
    setUrlError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('الحد الأقصى لحجم الشعار هو 2 ميجابايت', 'error');
      return;
    }
    setUploadingLogo(true);
    try {
      const uploaded = await uploadLogoAsset(file, 'logos');
      setLogoUrl(uploaded);
      showToast('تم رفع شعار المنصة بنجاح', 'success');
    } catch {
      showToast('تعذر رفع الصورة إلى التخزين السحابي. يمكنك لصق رابط الشعار مباشرة.', 'error');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fixedUrl = normalizeUrl(url);
    if (!isValidHttpUrl(fixedUrl)) {
      setUrlError('يرجى إدخال رابط إلكتروني صحيح يبدأ بـ https:// أو http://');
      return;
    }
    setUrlError('');

    const chosenSection =
      activeSections.find((s) => s.id === sectionId) || activeSections[0];
    if (!chosenSection) {
      showToast('يرجى اختيار القسم الرئيسي', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        teacherName: teacherName.trim(),
        platformName: platformName.trim(),
        url: fixedUrl,
        description: description.trim(),
        sectionId: chosenSection.id,
        sectionName: chosenSection.name,
        specialty: specialty.trim(),
        targetAudience,
        logoUrl: logoUrl.trim(),
      };

      if (editingId) {
        await reviseTeacherSubmission(editingId, payload);
      } else {
        await submitTeacherPlatform(payload);
      }
      resetForm();
    } catch {
      // Handled via toast in context
    } finally {
      setSubmitting(false);
    }
  };

  const renderStatusBadge = (status: SubmissionStatus) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-teal-700">
            <CheckCircle2 className="w-4 h-4" />
            {SUBMISSION_STATUS_LABELS.approved}
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700">
            <XCircle className="w-4 h-4" />
            {SUBMISSION_STATUS_LABELS.rejected}
          </span>
        );
      case 'needs_revision':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700">
            <AlertCircle className="w-4 h-4" />
            {SUBMISSION_STATUS_LABELS.needs_revision}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700">
            <Clock className="w-4 h-4" />
            {SUBMISSION_STATUS_LABELS.pending}
          </span>
        );
    }
  };

  if (!user) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto mb-5">
            <FolderPlus className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2547] mb-3">
            أضيفي منصتك إلى بوابة المدرسة
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mx-auto mb-7">
            تتيح هذه الصفحة لمعلمات مدرسة لبابة بنت الحارث إرسال منصاتهن التعليمية أو الاختبارات أو الأنشطة التفاعلية لمراجعتها واعتمادها من قبل الإدارة قبل النشر.
          </p>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-bold text-white bg-[#0F2547] hover:bg-blue-800 rounded-xl transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>تسجيل الدخول بحساب جوجل للمتابعة</span>
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2547]">
          أضيفي منصتك إلى بوابة المدرسة
        </h1>
        <p className="text-sm text-slate-600 mt-1.5">
          أرسلي بيانات منصتك أو نشاطك الرقمي وسيتم حفظ الطلب بحالة «قيد المراجعة» حتى اعتماده من الإدارة.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Submission Form */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-slate-100">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {editingId ? 'تعديل طلب منصة وإعادة إرساله' : 'نموذج اقتراح منصة جديدة'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                إلغاء التعديل
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  اسم المعلمة / الجهة المسؤولة *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  placeholder="مثال: أ. فاطمة المعمري"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  المادة أو التخصص *
                </label>
                <input
                  type="text"
                  required
                  minLength={1}
                  maxLength={120}
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="مثال: الرياضيات، الكيمياء، تقنية المعلومات"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                اسم المنصة *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={140}
                value={platformName}
                onChange={(e) => setPlatformName(e.target.value)}
                placeholder="مثال: بوابة تميز للفيزياء التفاعلية"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                رابط المنصة الإلكتروني *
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
                placeholder="https://example.com"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 text-left"
              />
              {urlError && (
                <p className="mt-1.5 text-xs font-medium text-red-600">{urlError}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  القسم الرئيسي *
                </label>
                <select
                  value={sectionId}
                  onChange={(e) => setSectionId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 bg-white"
                >
                  {activeSections.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  الفئة المستفيدة *
                </label>
                <select
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value as TargetAudience)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 bg-white"
                >
                  <option value="students">{AUDIENCE_LABELS.students}</option>
                  <option value="teachers">{AUDIENCE_LABELS.teachers}</option>
                  <option value="parents">{AUDIENCE_LABELS.parents}</option>
                  <option value="all">{AUDIENCE_LABELS.all}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                وصف المنصة وأهدافها *
              </label>
              <textarea
                required
                minLength={5}
                maxLength={600}
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="اكتبي وصفًا مختصرًا يوضح فائدة المنصة وطريقة استخدامها للطالبات أو المعلمات..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                شعار المنصة (اختياري — رابط صورة أو رفع ملف)
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  dir="ltr"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://.../logo.png"
                  className="flex-1 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 text-left"
                />
                <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg cursor-pointer whitespace-nowrap shrink-0">
                  <ImagePlus className="w-4 h-4" />
                  <span>{uploadingLogo ? 'جاري الرفع...' : 'رفع صورة'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    disabled={uploadingLogo}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting || uploadingLogo}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-bold text-white bg-[#0F2547] hover:bg-blue-800 disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'جاري الإرسال...'
                    : editingId
                      ? 'حفظ التعديل وإعادة الإرسال'
                      : 'إرسال المنصة للمراجعة'}
                </span>
              </button>
            </div>
          </form>
        </section>

        {/* Teacher's Submissions Tracker */}
        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-lg font-bold text-slate-900 pb-4 mb-4 border-b border-slate-100">
            متابعة حالة طلباتي ({submissions.length})
          </h2>

          {submissions.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              لم تقومي بإرسال أي طلبات إضافة منصات بعد. يمكنك تعبئة النموذج لإرسال أول منصة.
            </div>
          ) : (
            <div className="space-y-4">
              {submissions.map((sub) => (
                <div
                  key={sub.id}
                  className="border border-slate-200 rounded-xl p-4 space-y-2.5 bg-slate-50/50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      {sub.platformName}
                    </h3>
                    {renderStatusBadge(sub.status)}
                  </div>

                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2">
                    <span>{sub.sectionName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{sub.specialty}</span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {sub.description}
                  </p>

                  {sub.reviewNote && (
                    <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                      <span className="font-bold">ملاحظة الإدارة: </span>
                      <span>{sub.reviewNote}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                    <a
                      href={sub.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                    >
                      <span>معاينة الرابط</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    {sub.status === 'needs_revision' && (
                      <button
                        type="button"
                        onClick={() => handleLoadRevision(sub)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded-lg cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>تعديل وإعادة إرسال</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
