import { useMemo } from 'react';
import { Star } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { ActiveView } from '../types/portal';
import { PlatformCard } from './PlatformCard';

interface FavoritesViewProps {
  onNavigate: (view: ActiveView) => void;
}

export function FavoritesView({ onNavigate }: FavoritesViewProps) {
  const { publishedPlatforms, favorites, sections, user } = usePortal();

  const sectionIconMap = useMemo(() => {
    const map = new Map<string, string>();
    sections.forEach((s) => map.set(s.id, s.iconName));
    return map;
  }, [sections]);

  const favoritePlatforms = useMemo(
    () => publishedPlatforms.filter((p) => favorites.includes(p.id)),
    [publishedPlatforms, favorites]
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2547]">
          المنصات المفضلة
        </h1>
        <p className="text-sm text-slate-600 mt-1.5">
          {user
            ? 'قائمتك الشخصية المحفوظة في حسابك للوصول السريع إلى منصاتك اليومية'
            : 'قائمة المنصات المميزة المحفوظة على متصفحك الحالي (سجّلي الدخول لمزامنتها عبر أجهزتك)'}
        </p>
      </div>

      {favoritePlatforms.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <Star className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900 mb-2">
            لا توجد منصات في المفضلة بعد
          </h2>
          <p className="text-sm text-slate-600 mb-5 max-w-md mx-auto">
            اضغطي على أيقونة النجمة في أي بطاقة منصة لإضافتها هنا والوصول إليها بسرعة في أي وقت.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('directory')}
            className="px-5 py-2.5 text-sm font-bold text-white bg-[#0F2547] hover:bg-blue-800 rounded-xl transition-colors cursor-pointer"
          >
            تصفح دليل المنصات
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {favoritePlatforms.map((plat) => (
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
