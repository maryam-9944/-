import { Mail, MapPin, Phone } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { OFFICIAL_PLATFORM_LOGO_PATH } from '../data/defaults';
import { ActiveView } from '../types/portal';

interface FooterProps {
  onNavigate: (view: ActiveView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { siteSettings } = usePortal();

  return (
    <footer className="bg-[#0F2547] text-slate-200 mt-16 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-white/10">
          {/* Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="bg-white rounded-xl px-2.5 py-1.5 shrink-0">
                <img
                  src={siteSettings.platformLogoUrl || OFFICIAL_PLATFORM_LOGO_PATH}
                  alt={`شعار ${siteSettings.platformName || 'لُباب'}`}
                  referrerPolicy="no-referrer"
                  className="h-14 w-auto object-contain"
                />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  {siteSettings.schoolName}
                </h3>
                <p className="text-xs text-teal-300 font-medium mt-1">{siteSettings.tagline}</p>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-sm">
              {siteSettings.welcomeSubtitle}
            </p>
            <p className="text-xs font-semibold text-teal-300 leading-relaxed">
              إعداد المعلمة: مريم العريمي · مديرة المدرسة: أ. عائشة العريمي
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-sm font-bold text-white mb-4">روابط سريعة</h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('home');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  الصفحة الرئيسية
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('directory');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  دليل جميع المنصات
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('favorites');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  المنصات المفضلة
                </button>
              </li>
            </ul>
          </div>

          {/* Official Contact */}
          <div>
            <h4 className="font-display text-sm font-bold text-white mb-4">التواصل الرسمي</h4>
            <ul className="space-y-3 text-sm text-slate-300">
              {siteSettings.location && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-teal-400 mt-0.5 shrink-0" />
                  <span>{siteSettings.location}</span>
                </li>
              )}
              {siteSettings.contactEmail && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-teal-400 shrink-0" />
                  <a
                    href={`mailto:${siteSettings.contactEmail}`}
                    className="hover:text-white transition-colors"
                    dir="ltr"
                  >
                    {siteSettings.contactEmail}
                  </a>
                </li>
              )}
              {siteSettings.contactPhone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-teal-400 shrink-0" />
                  <span dir="ltr" className="font-tabular">
                    {siteSettings.contactPhone}
                  </span>
                </li>
              )}
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-semibold text-teal-300">
              {siteSettings.twitterUrl && (
                <a
                  href={siteSettings.twitterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  منصة إكس
                </a>
              )}
              {siteSettings.instagramUrl && (
                <a
                  href={siteSettings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  إنستغرام
                </a>
              )}
              {siteSettings.youtubeUrl && (
                <a
                  href={siteSettings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  يوتيوب المدرسة
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>{siteSettings.footerText}</p>
          <p>{siteSettings.englishName}</p>
        </div>
      </div>
    </footer>
  );
}
