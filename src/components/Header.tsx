import { useState } from 'react';
import {
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { OFFICIAL_PLATFORM_LOGO_PATH, OFFICIAL_SCHOOL_LOGO_PATH } from '../data/defaults';
import { ActiveView, ROLE_LABELS } from '../types/portal';

interface HeaderProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
}

export function Header({ activeView, onNavigate }: HeaderProps) {
  const {
    user,
    userProfile,
    isAdmin,
    isEditor,
    siteSettings,
    favorites,
    signInWithGoogle,
    signOutUser,
  } = usePortal();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: ActiveView; label: string; badge?: number }[] = [
    { id: 'home', label: 'الرئيسية' },
    { id: 'directory', label: 'دليل المنصات' },
    { id: 'favorites', label: 'المفضلة', badge: favorites.length > 0 ? favorites.length : undefined },
  ];

  if (isEditor || isAdmin) {
    navItems.push({ id: 'admin', label: 'لوحة الإدارة' });
  }

  const handleNavClick = (view: ActiveView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-white border-b border-slate-200 border-t-4 border-t-[#0F2547]">
      {/* Official School Header Crest Banner (Large, Centered & Prominent at Top) */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center justify-center lg:justify-start w-full md:flex-1">
            <img
              src={siteSettings.logoUrl || OFFICIAL_SCHOOL_LOGO_PATH}
              alt="المديرية العامة للتعليم لمحافظة جنوب الشرقية — مدرسة لبابة بنت الحارث للبنات الصفوف (٩-١٢)"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = OFFICIAL_SCHOOL_LOGO_PATH;
              }}
              className="w-full max-w-[460px] h-auto sm:w-auto sm:h-36 md:h-40 lg:h-44 xl:h-48 sm:max-w-full object-contain"
            />
          </div>
          <div className="hidden lg:flex flex-col items-end text-left shrink-0 border-r border-slate-200 pr-6">
            <span className="text-xs font-semibold text-teal-700 tracking-wide">
              {siteSettings.englishName}
            </span>
            <span className="font-display text-base font-bold text-[#0F2547] mt-1">
              {siteSettings.tagline}
            </span>
          </div>
        </div>
      </div>

      {/* Main 3-Zone Sticky Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Platform Brand Mark (Lubab - Clear & Un-squished) */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 text-right whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 rounded-lg"
          >
            <img
              src={siteSettings.platformLogoUrl || OFFICIAL_PLATFORM_LOGO_PATH}
              alt={`شعار ${siteSettings.platformName?.includes('بوابة') ? siteSettings.platformName : `بوابة ${siteSettings.platformName || 'لُباب'} الرقمية`}`}
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = OFFICIAL_PLATFORM_LOGO_PATH;
              }}
              className="h-14 sm:h-16 w-auto object-contain rounded-lg bg-white border border-slate-200 px-1.5 py-0.5 shrink-0"
            />
            <span className="font-display text-lg sm:text-xl font-extrabold text-[#0F2547] whitespace-nowrap shrink-0">
              {siteSettings.platformName?.includes('بوابة')
                ? siteSettings.platformName
                : `بوابة ${siteSettings.platformName || 'لُباب'} الرقمية`}
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="التنقل الرئيسي">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#1D4ED8]'
                      : 'text-slate-600 hover:text-[#0F2547]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="mr-1.5 text-xs font-tabular text-teal-700">
                      ({item.badge})
                    </span>
                  )}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-[#1D4ED8]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Auth / Account Action */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {user ? (
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-2 text-right px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'المستخدمة'}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-full object-cover"
                    />
                  ) : (
                    <UserIcon className="w-4 h-4 text-slate-600" />
                  )}
                  <div className="leading-tight">
                    <div className="text-xs font-bold text-slate-900 max-w-[130px] truncate">
                      {userProfile?.displayName || user.displayName || 'مستخدمة'}
                    </div>
                    <div className="text-[11px] text-teal-700 font-medium flex items-center gap-1">
                      {(isAdmin || isEditor) && <ShieldCheck className="w-3 h-3" />}
                      <span>
                        {isAdmin
                          ? ROLE_LABELS.admin
                          : isEditor
                            ? ROLE_LABELS.editor
                            : ROLE_LABELS.teacher}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={signOutUser}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  خروج
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs hover:opacity-95"
                style={{ backgroundColor: siteSettings.primaryColor || '#0F2547' }}
              >
                <LogIn className="w-4 h-4" />
                تسجيل الدخول
              </button>
            )}
          </div>

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="lg:hidden p-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-right px-4 py-3 rounded-lg text-sm font-semibold flex items-center justify-between cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 text-blue-800'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="text-xs font-tabular text-teal-700">{item.badge}</span>
                  )}
                </button>
              );
            })}
            <div className="pt-3 border-t border-slate-100">
              {user ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs">
                    <div className="font-bold text-slate-900">
                      {userProfile?.displayName || user.displayName}
                    </div>
                    <div className="text-teal-700">
                      {isAdmin ? ROLE_LABELS.admin : isEditor ? ROLE_LABELS.editor : ROLE_LABELS.teacher}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={signOutUser}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 rounded-lg cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    خروج
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    signInWithGoogle();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-white rounded-lg cursor-pointer"
                  style={{ backgroundColor: siteSettings.primaryColor || '#0F2547' }}
                >
                  <LogIn className="w-4 h-4" />
                  تسجيل الدخول بحساب جوجل
                </button>
              )}
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
