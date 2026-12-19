import {useState, type FC} from 'react';
import {
  ArrowDown,
  Check,
  ChevronLeft,
  Heart,
  Play,
  ShoppingCart,
  Star,
} from 'lucide-react';
import {formatToman} from '../data/carpets';
import type {Carpet} from '../types/carpet';
import {CarpetImage} from './CarpetImage';
import {
  CornerArabesqueMotif,
  HeroArabesqueBackdrop,
  OrangeFlourishOval,
} from './PersianMotifs';

interface HeroShowcaseProps {
  carpets: Carpet[];
  activeCarpet: Carpet;
  onSelectCarpet: (carpet: Carpet) => void;
  onAddToCart: (carpet: Carpet) => void;
  onToggleWishlist: (carpetId: string) => void;
  isWishlisted: boolean;
  onOpenWatchVideo: () => void;
  onInspectCarpet: (carpet: Carpet) => void;
}

export const HeroShowcase: FC<HeroShowcaseProps> = ({
  carpets,
  activeCarpet,
  onSelectCarpet,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
  onOpenWatchVideo,
  onInspectCarpet,
}) => {
  const [justAdded, setJustAdded] = useState(false);

  const featuredPool = carpets.filter((c) => c.featuredInHero === true);
  const currentIndex = featuredPool.findIndex((c) => c.id === activeCarpet.id);
  const nextCarpet =
    featuredPool[(currentIndex >= 0 ? currentIndex + 1 : 1) % featuredPool.length];

  const handleQuickAdd = () => {
    onAddToCart(activeCarpet);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  const handleScrollToCollection = () => {
    const el = document.getElementById('products');
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#F7F2E7] pt-8 pb-12 lg:pt-12 lg:pb-16"
    >
      {/* Subtle Persian arabesque corner geometry */}
      <div className="pointer-events-none absolute -bottom-16 -right-16 w-72 h-72 lg:w-96 lg:h-96">
        <CornerArabesqueMotif />
      </div>

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* Primary Column (Right in RTL): Title, Dimensions, Price, Add to cart & Watch Video */}
          <div className="lg:col-span-4 z-10 order-2 lg:order-1">
            <p className="text-xs font-bold text-[#7C5C54] mb-3">
              مهدیس کاشان؛ زیبایی انتخاب، آرامش خانه
            </p>

            <h1 className="font-display text-[2.25rem] sm:text-[2.75rem] lg:text-[3.05rem] font-extrabold leading-[1.2] tracking-tight text-[#4A0D0E]">
              <span className="relative inline-block ml-2">
                {activeCarpet.titlePrefix}
                <OrangeFlourishOval />
              </span>
              <br />
              <span>{activeCarpet.titleSuffix}</span>
            </h1>

            <p className="mt-5 text-[15px] font-medium text-[#7C5C54] tabular-nums">
              ابعاد {activeCarpet.dimensionsCm}
            </p>

            <div className="mt-2 flex flex-wrap items-baseline gap-3">
              <p className="text-[1.85rem] sm:text-[2.1rem] font-display font-extrabold text-[#4A0D0E] tabular-nums tracking-tight">
                {formatToman(activeCarpet.priceToman)}
              </p>
              {activeCarpet.installmentEligible && (
                <span className="text-xs font-semibold text-[#D97A2B]">
                  · خرید اقساطی فعال
                </span>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={handleQuickAdd}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#D97A2B] hover:bg-[#BC631B] active:scale-[0.98] text-white text-sm font-bold shadow-[0_10px_24px_-6px_rgba(217,122,43,0.45)] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D97A2B]"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" strokeWidth={2.4} />
                    <span>به سبد اضافه شد</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" strokeWidth={2.1} />
                    <span>افزودن به سبد خرید</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenWatchVideo}
                className="group inline-flex items-center gap-3 text-sm font-semibold text-[#6E4E46] hover:text-[#4A0D0E] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97A2B] rounded-full pl-2"
              >
                <span>تماشای معرفی</span>
                <span className="w-10 h-10 rounded-full border border-[#4A0D0E]/15 bg-[#FDFBF7] shadow-sm flex items-center justify-center text-[#D97A2B] group-hover:border-[#D97A2B]/50 group-hover:scale-105 transition-transform duration-150">
                  <Play className="w-3.5 h-3.5 fill-[#D97A2B]" />
                </span>
              </button>
            </div>
          </div>

          {/* Center Column: Warm Sandstone Circle + Centerpiece Carpet + Similar Carpets Floating Card */}
          <div className="lg:col-span-4 relative flex items-center justify-center py-6 lg:py-4 order-1 lg:order-2">
            {/* Botanical medallion wireframe */}
            <div className="pointer-events-none absolute w-[420px] h-[420px] sm:w-[500px] sm:h-[500px] lg:w-[540px] lg:h-[540px] -z-0">
              <HeroArabesqueBackdrop />
            </div>

            {/* Logo-inspired warm sandstone circular backdrop */}
            <div
              aria-hidden="true"
              className="absolute w-[310px] h-[310px] sm:w-[390px] sm:h-[390px] lg:w-[420px] lg:h-[420px] rounded-full bg-[#E2D3BA] transition-transform duration-300"
            />

            {/* Carpet Flat-lay Frame */}
            <button
              type="button"
              onClick={() => onInspectCarpet(activeCarpet)}
              aria-label={`بررسی جزئیات ${activeCarpet.titlePrefix} ${activeCarpet.titleSuffix}`}
              className="relative z-10 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97A2B] rounded-sm"
            >
              <div className="w-[220px] sm:w-[258px] lg:w-[274px] aspect-[3/4] bg-[#FDFBF7] p-1.5 shadow-[0_28px_50px_-14px_rgba(74,13,14,0.34)] transition-transform duration-200 group-hover:-translate-y-1">
                <CarpetImage
                  src={activeCarpet.image}
                  alt={`${activeCarpet.titlePrefix} ${activeCarpet.titleSuffix}`}
                  title={`${activeCarpet.titlePrefix} ${activeCarpet.titleSuffix}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="sr-only">مشاهده مشخصات و محاسبه اقساط</span>
            </button>

            {/* Floating "Similar Carpets" Interactive Card */}
            {nextCarpet && (
              <button
                type="button"
                onClick={() => onSelectCarpet(nextCarpet)}
                aria-label={`مشاهده ${nextCarpet.titlePrefix} ${nextCarpet.titleSuffix}`}
                className="absolute -top-1 left-0 sm:left-2 lg:-left-6 z-20 flex items-center gap-3 bg-[#FDFBF7]/95 backdrop-blur-sm border border-[#4A0D0E]/12 rounded-2xl p-2.5 pl-3.5 shadow-[0_14px_34px_-8px_rgba(74,13,14,0.16)] hover:shadow-[0_18px_38px_-8px_rgba(74,13,14,0.22)] hover:-translate-y-0.5 transition-all duration-150 cursor-pointer text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97A2B]"
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#EFE6D5] shrink-0 border border-[#4A0D0E]/10">
                  <CarpetImage
                    src={nextCarpet.image}
                    alt={nextCarpet.titlePrefix}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-medium text-[#7C5C54]">
                    فرش‌های مشابه
                  </p>
                  <p className="text-xs font-bold text-[#4A0D0E] truncate max-w-[130px]">
                    {nextCarpet.titlePrefix} {nextCarpet.titleSuffix}
                  </p>
                  <p className="text-xs font-extrabold text-[#D97A2B] tabular-nums mt-0.5">
                    {formatToman(nextCarpet.priceToman)}
                  </p>
                </div>
                <span className="w-7 h-7 rounded-full bg-[#EFE6D5] flex items-center justify-center text-[#4A0D0E] shrink-0">
                  <ChevronLeft className="w-4 h-4" />
                </span>
              </button>
            )}
          </div>

          {/* Specification Column (Left in RTL) */}
          <div className="lg:col-span-4 lg:pr-8 z-10 order-3">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-extrabold text-[#4A0D0E]">
                مشخصات محصول
              </h2>
              <button
                type="button"
                onClick={() => onToggleWishlist(activeCarpet.id)}
                aria-label={isWishlisted ? 'حذف از علاقه‌مندی‌ها' : 'ذخیره در علاقه‌مندی‌ها'}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isWishlisted
                    ? 'border-[#D97A2B]/50 bg-[#D97A2B]/12 text-[#4A0D0E]'
                    : 'border-[#4A0D0E]/15 bg-[#FDFBF7] text-[#6E4E46] hover:text-[#4A0D0E]'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    isWishlisted ? 'fill-[#D97A2B] text-[#D97A2B]' : ''
                  }`}
                />
                <span>{isWishlisted ? 'ذخیره شد' : 'نشان کردن'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onInspectCarpet(activeCarpet)}
              className="mt-2 inline-flex items-center gap-2 text-xs text-[#7C5C54] hover:text-[#4A0D0E] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-0.5 text-[#D97A2B]" aria-hidden="true">
                {Array.from({length: 5}).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-[#D97A2B] text-[#D97A2B]" />
                ))}
              </span>
              <span className="tabular-nums font-semibold">
                {activeCarpet.reviewCount.toLocaleString('fa-IR')} دیدگاه ·{' '}
                {activeCarpet.warranty}
              </span>
            </button>

            <p className="mt-4 text-sm leading-relaxed text-[#6E4E46] max-w-sm">
              {activeCarpet.shortStory}
            </p>

            <dl className="mt-6 divide-y divide-[#4A0D0E]/12 border-t border-b border-[#4A0D0E]/12 text-sm">
              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="text-[#7C5C54] font-medium">کد محصول</dt>
                <dd className="font-mono text-xs font-semibold text-[#4A0D0E] tracking-wide" dir="ltr">
                  {activeCarpet.sku}
                </dd>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="text-[#7C5C54] font-medium">
                  {activeCarpet.thicknessLabel}
                </dt>
                <dd className="font-bold text-[#4A0D0E] tabular-nums">
                  {activeCarpet.thicknessValue}
                </dd>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="text-[#7C5C54] font-medium">
                  {activeCarpet.materialLabel}
                </dt>
                <dd className="font-bold text-[#4A0D0E] text-left">
                  {activeCarpet.materialValue}
                </dd>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="text-[#7C5C54] font-medium">
                  {activeCarpet.structureLabel}
                </dt>
                <dd className="font-bold text-[#4A0D0E] text-left">
                  {activeCarpet.structureValue}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onInspectCarpet(activeCarpet)}
                className="text-xs font-bold text-[#D97A2B] hover:text-[#BC631B] transition-colors cursor-pointer"
              >
                بررسی جزئیات و محاسبه اقساط ←
              </button>
              <span className="text-xs text-[#7C5C54] tabular-nums">
                {activeCarpet.densityOrGrade}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Scroll Arrow matching screenshot */}
        <div className="mt-10 lg:mt-12 flex justify-center">
          <button
            type="button"
            onClick={handleScrollToCollection}
            aria-label="مشاهده کلکسیون محصولات"
            className="w-11 h-11 rounded-full border border-[#4A0D0E]/18 bg-[#FDFBF7] shadow-sm flex items-center justify-center text-[#4A0D0E]/75 hover:text-[#4A0D0E] hover:border-[#4A0D0E]/35 hover:translate-y-0.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97A2B]"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
