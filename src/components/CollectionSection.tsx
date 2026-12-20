import {useMemo, useState, useEffect, type FC} from 'react';
import {Check, Eye, Heart, Ruler, Search, ShoppingCart} from 'lucide-react';
import {formatToman, PRODUCT_CATEGORIES} from '../data/carpets';
import type {Carpet} from '../types/carpet';
import {CarpetImage} from './CarpetImage';

interface CollectionSectionProps {
  carpets: Carpet[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  wishlistIds: string[];
  onToggleWishlist: (carpetId: string) => void;
  onAddToCart: (carpet: Carpet) => void;
  onInspectCarpet: (carpet: Carpet) => void;
  onPreviewInHero: (carpet: Carpet) => void;
  onOpenCustomOrder: () => void;
  isLoading?: boolean;
  onSearchChange?: (query: string) => void;
}

export const CollectionSection: FC<CollectionSectionProps> = ({
  carpets,
  selectedCategory,
  onSelectCategory,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onInspectCarpet,
  onPreviewInHero,
  onOpenCustomOrder,
  isLoading = false,
  onSearchChange,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'size'>('featured');
  const [addedId, setAddedId] = useState<string | null>(null);

  /* Notify parent when search changes (for server-side filtering via API) */
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onSearchChange?.(searchQuery);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchQuery, onSearchChange]);

  const filterTabs = ['همه', ...PRODUCT_CATEGORIES];

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = carpets.filter((item) => {
      const catMatch = selectedCategory === 'همه' || item.category === selectedCategory;
      if (!catMatch) return false;
      if (!query) return true;
      return (
        item.titlePrefix.toLowerCase().includes(query) ||
        item.titleSuffix.toLowerCase().includes(query) ||
        item.sku.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.manufacturer.toLowerCase().includes(query) ||
        item.shortStory.toLowerCase().includes(query)
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.priceToman - b.priceToman);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.priceToman - a.priceToman);
    }
    if (sortBy === 'size') {
      return [...list].sort((a, b) => b.areaSqm - a.areaSqm);
    }
    return list;
  }, [carpets, selectedCategory, searchQuery, sortBy]);

  const handleCardAdd = (carpet: Carpet) => {
    if (carpet.isCustomConfigurable) {
      onOpenCustomOrder();
      return;
    }
    onAddToCart(carpet);
    setAddedId(carpet.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === carpet.id ? null : prev));
    }, 1200);
  };

  return (
    <section
      id="products"
      className="py-16 lg:py-24 border-t border-[#4A0D0E]/12 bg-[#F7F2E7]"
    >
      <div id="category" className="max-w-[1280px] mx-auto px-6 lg:px-10">
        {/* Section Header + Custom Rug CTA */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-bold text-[#D97A2B]">
              نمایندگی مهدیس کاشان و محصولات منتخب دکوراسیون منزل
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#4A0D0E] text-balance">
              دسته‌بندی کامل فرش و دکوراسیون
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenCustomOrder}
            className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-[#4A0D0E] hover:bg-[#631618] text-[#F7F2E7] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <Ruler className="w-4 h-4 text-[#D97A2B]" />
            <span>سفارش فرش با طرح و ابعاد دلخواه</span>
          </button>
        </div>

        {/* 10 Category Filter Tabs + Search & Sort */}
        <div className="mt-10 flex flex-col gap-5 pb-8 border-b border-[#4A0D0E]/12">
          <div
            role="tablist"
            aria-label="دسته‌بندی محصولات"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#EFE6D5] rounded-2xl w-full"
          >
            {filterTabs.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => onSelectCategory(category)}
                  className={`px-3 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#4A0D0E] text-[#F7F2E7] shadow-sm'
                      : 'text-[#6E4E46] hover:text-[#4A0D0E]'
                  }`}
                >
                  {category === 'همه' ? 'همه محصولات' : category}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="w-4 h-4 text-[#7C5C54] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجو در نام محصول، تولیدکننده، طرح یا کد..."
                aria-label="جستجو در محصولات"
                className="w-full pr-10 pl-4 py-2.5 text-sm bg-[#FDFBF7] border border-[#4A0D0E]/15 rounded-xl text-[#4A0D0E] placeholder:text-[#7C5C54]/70 focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40 focus:border-[#D97A2B]"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="مرتب‌سازی محصولات"
              className="px-3.5 py-2.5 text-sm font-semibold bg-[#FDFBF7] border border-[#4A0D0E]/15 rounded-xl text-[#4A0D0E] focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40 focus:border-[#D97A2B] cursor-pointer shrink-0"
            >
              <option value="featured">مرتب‌سازی: منتخب</option>
              <option value="price-asc">قیمت: از کم به زیاد</option>
              <option value="price-desc">قیمت: از زیاد به کم</option>
              <option value="size">ابعاد: بزرگ‌ترین</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({length: 6}).map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden border border-[#4A0D0E]/12 bg-[#FDFBF7] animate-pulse">
                <div className="bg-[#EFE6D5] aspect-[4/3.6]" />
                <div className="p-6 space-y-3">
                  <div className="h-3 bg-[#EFE6D5] rounded w-2/3" />
                  <div className="h-4 bg-[#EFE6D5] rounded w-full" />
                  <div className="h-3 bg-[#EFE6D5] rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-lg font-bold text-[#4A0D0E]">
              محصولی با این فیلتر یافت نشد
            </p>
            <p className="mt-1 text-sm text-[#6E4E46]">
              عبارت جستجو را تغییر دهید یا تمام ۱۰ دسته‌بندی فروشگاه را مشاهده کنید.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onSelectCategory('همه');
              }}
              className="mt-5 px-5 py-2.5 rounded-full bg-[#4A0D0E] text-[#F7F2E7] text-xs font-bold hover:bg-[#631618] transition-colors cursor-pointer"
            >
              نمایش همه محصولات
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((carpet) => {
              const saved = wishlistIds.includes(carpet.id);
              const isJustAdded = addedId === carpet.id;
              return (
                <article
                  key={carpet.id}
                  className="group flex flex-col bg-[#FDFBF7] border border-[#4A0D0E]/12 rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-16px_rgba(74,13,14,0.18)]"
                >
                  {/* Image Container */}
                  <div className="relative bg-[#EFE6D5] p-6 aspect-[4/3.6] flex items-center justify-center overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onInspectCarpet(carpet)}
                      aria-label={`بررسی ${carpet.titlePrefix} ${carpet.titleSuffix}`}
                      className="w-full h-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97A2B]"
                    >
                      <div className="w-full h-full bg-[#FDFBF7] p-1.5 shadow-[0_16px_30px_-10px_rgba(74,13,14,0.22)] transition-transform duration-300 group-hover:scale-[1.02]">
                        <CarpetImage
                          src={carpet.image}
                          alt={`${carpet.titlePrefix} ${carpet.titleSuffix}`}
                          title={`${carpet.titlePrefix} ${carpet.titleSuffix}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleWishlist(carpet.id)}
                      aria-label={saved ? 'حذف از نشان‌شده‌ها' : 'نشان کردن محصول'}
                      className="absolute top-4 left-4 w-9 h-9 rounded-full bg-[#FDFBF7]/95 border border-[#4A0D0E]/12 shadow-sm flex items-center justify-center text-[#6E4E46] hover:text-[#4A0D0E] transition-colors cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          saved ? 'fill-[#D97A2B] text-[#D97A2B]' : ''
                        }`}
                      />
                    </button>

                    <span
                      dir="ltr"
                      className="absolute top-4 right-4 font-mono text-[11px] font-semibold text-[#4A0D0E]/80 bg-[#FDFBF7]/85 px-2 py-0.5 rounded-md"
                    >
                      {carpet.sku}
                    </span>
                  </div>

                  {/* Card Body — Accurate Manufacturer Attribution + Zero-Pill Metadata */}
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#7C5C54]">
                      <span className="font-semibold text-[#4A0D0E]">{carpet.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{carpet.manufacturer}</span>
                    </div>

                    <div className="mt-2 flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-base font-extrabold text-[#4A0D0E] truncate">
                        <button
                          type="button"
                          onClick={() => onInspectCarpet(carpet)}
                          className="text-right hover:text-[#D97A2B] transition-colors cursor-pointer"
                        >
                          {carpet.titlePrefix} {carpet.titleSuffix}
                        </button>
                      </h3>
                      <span className="font-display text-sm font-extrabold text-[#4A0D0E] tabular-nums shrink-0">
                        {carpet.isCustomConfigurable
                          ? 'متری ۴.۶ م‌ت'
                          : formatToman(carpet.priceToman)}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs text-[#7C5C54] tabular-nums">
                      {carpet.dimensionsCm} · {carpet.warranty}
                    </p>

                    <p className="mt-2 text-xs text-[#6E4E46] line-clamp-2 leading-relaxed">
                      {carpet.shortStory}
                    </p>

                    <div className="mt-5 pt-4 border-t border-[#4A0D0E]/10 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onInspectCarpet(carpet)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A0D0E]/85 hover:text-[#4A0D0E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>مشاهده و اقساط</span>
                        </button>
                        {carpet.featuredInHero && (
                          <button
                            type="button"
                            onClick={() => {
                              onPreviewInHero(carpet);
                              window.scrollTo({top: 0, behavior: 'smooth'});
                            }}
                            className="text-xs font-medium text-[#7C5C54] hover:text-[#D97A2B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            نمایش بالا
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCardAdd(carpet)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                          isJustAdded
                            ? 'bg-[#4A0D0E] text-[#F7F2E7]'
                            : 'bg-[#D97A2B] hover:bg-[#BC631B] text-white'
                        }`}
                      >
                        {carpet.isCustomConfigurable ? (
                          <>
                            <Ruler className="w-3.5 h-3.5" />
                            <span>انتخاب ابعاد</span>
                          </>
                        ) : isJustAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>اضافه شد</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>افزودن به سبد</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
