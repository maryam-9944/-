import { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Share2,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { AUDIENCE_LABELS, PlatformItem } from '../types/portal';
import { SectionIcon } from './SectionIcon';

interface PlatformCardProps {
  platform: PlatformItem;
  sectionIconName?: string;
}

export function PlatformCard({ platform, sectionIconName = 'Globe' }: PlatformCardProps) {
  const { favorites, toggleFavorite, recordPlatformVisit, showToast } = usePortal();
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  const isFavorite = favorites.includes(platform.id);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(platform.url);
      setCopied(true);
      showToast('تم نسخ رابط المنصة بنجاح', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('تعذر نسخ الرابط تلقائيًا', 'error');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: platform.name,
          text: `${platform.name} — ${platform.description}`,
          url: platform.url,
        });
      } catch {
        // User cancelled share
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <article className="group bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between transition-colors hover:border-blue-300">
      <div>
        {/* Card Header: Logo + Title + Clean Unboxed Metadata */}
        <div className="flex items-start gap-3.5 mb-3.5">
          {platform.logoUrl && !imgError ? (
            <img
              src={platform.logoUrl}
              alt={platform.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-12 h-12 rounded-xl object-cover border border-slate-200 bg-slate-50 shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-[#0F2547] flex items-center justify-center shrink-0">
              <SectionIcon name={sectionIconName} className="w-6 h-6" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-slate-900 leading-snug line-clamp-2">
                {platform.name}
              </h3>
            </div>

            {/* Quiet unboxed metadata separated by typographic dots */}
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
              <span className="font-medium text-teal-800">{platform.sectionName}</span>
              {platform.categoryName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{platform.categoryName}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{AUDIENCE_LABELS[platform.targetAudience]}</span>
            </div>
          </div>
        </div>

        {/* Explicit semantic status markers (never hue-only, never pill sandwiches) */}
        {(platform.isNew || platform.isFeatured || platform.isDemo) && (
          <div className="mb-3 flex flex-wrap items-center gap-3 text-xs font-semibold">
            {platform.isNew && (
              <span className="inline-flex items-center gap-1 text-teal-700">
                <Sparkles className="w-3.5 h-3.5" />
                <span>جديد</span>
              </span>
            )}
            {platform.isFeatured && (
              <span className="inline-flex items-center gap-1 text-amber-700">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>منصة مميزة</span>
              </span>
            )}
            {platform.isDemo && (
              <span className="text-slate-500 font-normal">
                (بيانات تجريبية قابلة للاستبدال)
              </span>
            )}
          </div>
        )}

        {/* Description */}
        <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 mb-4">
          {platform.description}
        </p>

        {/* Subject & Responsible Teacher */}
        <div className="space-y-1 text-xs text-slate-500 mb-4 pt-3 border-t border-slate-100">
          {platform.subject && (
            <div>
              <span className="text-slate-400">التخصص / المادة: </span>
              <span className="font-medium text-slate-700">{platform.subject}</span>
            </div>
          )}
          {platform.responsibleName && (
            <div className="flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate text-slate-700">{platform.responsibleName}</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
        <a
          href={platform.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => recordPlatformVisit(platform)}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-[#0F2547] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap"
        >
          <span>زيارة المنصة</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => toggleFavorite(platform.id)}
            aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
            title={isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
            className={`w-10 h-10 inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              isFavorite
                ? 'bg-amber-50 border-amber-200 text-amber-600'
                : 'border-slate-200 text-slate-500 hover:text-amber-600 hover:border-slate-300'
            }`}
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-500' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            aria-label="نسخ رابط المنصة"
            title="نسخ الرابط"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-300 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-teal-700" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label="مشاركة رابط المنصة"
            title="مشاركة"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-300 transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
