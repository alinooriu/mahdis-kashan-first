import {useState, type FC} from 'react';
import {Heart, Menu, ShoppingBag, User, X} from 'lucide-react';
import {MAHDIS_LOGO_IMAGE} from '../data/carpets';

interface NavbarProps {
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenConcierge: () => void;
  onOpenCustomOrder: () => void;
  onSelectCategoryNav: (category: string) => void;
}

export const Navbar: FC<NavbarProps> = ({
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
  onOpenConcierge,
  onOpenCustomOrder,
  onSelectCategoryNav,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (sectionId: string, category?: string) => {
    setMobileOpen(false);
    if (category) {
      onSelectCategoryNav(category);
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F2E7]/92 backdrop-blur-md border-b border-[#4A0D0E]/12">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 h-18 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Lockup with Mahdis Kashan Logo */}
        <a
          href="#top"
          className="flex items-center gap-2.5 font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#4A0D0E] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97A2B] rounded-md"
        >
          <img
            src={MAHDIS_LOGO_IMAGE}
            alt="لوگوی مهدیس کاشان"
            className="w-9 h-9 rounded-full object-cover border border-[#4A0D0E]/20 bg-[#EFE6D5]"
          />
          <span>مهدیس کاشان</span>
        </a>

        {/* Zone 2: Persian Single-Line Navigation Links */}
        <nav
          aria-label="منوی اصلی"
          className="hidden md:flex items-center gap-9 text-sm font-semibold text-[#6E4E46]"
        >
          <a
            href="#products"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('products', 'همه');
            }}
            className="hover:text-[#4A0D0E] hover:underline underline-offset-8 decoration-[#D97A2B] transition-colors whitespace-nowrap shrink-0"
          >
            محصولات
          </a>
          <a
            href="#story"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('story');
            }}
            className="hover:text-[#4A0D0E] hover:underline underline-offset-8 decoration-[#D97A2B] transition-colors whitespace-nowrap shrink-0"
          >
            داستان برند
          </a>
          <a
            href="#category"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('products');
            }}
            className="hover:text-[#4A0D0E] hover:underline underline-offset-8 decoration-[#D97A2B] transition-colors whitespace-nowrap shrink-0"
          >
            دسته‌بندی
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenCustomOrder();
            }}
            className="hover:text-[#4A0D0E] hover:underline underline-offset-8 decoration-[#D97A2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            سفارش دلخواه
          </button>
        </nav>

        {/* Zone 3: Utility Action Cluster */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`محصولات نشان‌شده (${wishlistCount.toLocaleString('fa-IR')})`}
            className="relative w-10 h-10 rounded-full border border-[#4A0D0E]/15 bg-[#FDFBF7] flex items-center justify-center text-[#4A0D0E]/80 hover:text-[#4A0D0E] hover:border-[#4A0D0E]/35 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97A2B]"
          >
            <Heart className="w-[17px] h-[17px]" strokeWidth={1.9} />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -left-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#4A0D0E] text-[#F7F2E7] text-[10px] font-bold tabular-nums flex items-center justify-center">
                {wishlistCount.toLocaleString('fa-IR')}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`سبد خرید (${cartCount.toLocaleString('fa-IR')} مورد)`}
            className="relative w-10 h-10 rounded-full border border-[#4A0D0E]/15 bg-[#FDFBF7] flex items-center justify-center text-[#4A0D0E]/80 hover:text-[#4A0D0E] hover:border-[#4A0D0E]/35 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97A2B]"
          >
            <ShoppingBag className="w-[17px] h-[17px]" strokeWidth={1.9} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -left-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D97A2B] text-white text-[10px] font-bold tabular-nums flex items-center justify-center">
                {cartCount.toLocaleString('fa-IR')}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenConcierge}
            aria-label="سفارش‌ها و مشاوره اختصاصی"
            className="w-10 h-10 rounded-full border border-[#4A0D0E]/15 bg-[#FDFBF7] flex items-center justify-center text-[#4A0D0E]/80 hover:text-[#4A0D0E] hover:border-[#4A0D0E]/35 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97A2B]"
          >
            <User className="w-[17px] h-[17px]" strokeWidth={1.9} />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منو'}
            className="md:hidden w-10 h-10 rounded-full border border-[#4A0D0E]/15 bg-[#FDFBF7] flex items-center justify-center text-[#4A0D0E] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="منوی موبایل"
          className="md:hidden border-t border-[#4A0D0E]/12 bg-[#F7F2E7] px-6 py-4 flex flex-col gap-3 text-sm font-semibold text-[#6E4E46]"
        >
          <a
            href="#products"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('products', 'همه');
            }}
            className="py-1.5 hover:text-[#4A0D0E]"
          >
            محصولات
          </a>
          <a
            href="#story"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('story');
            }}
            className="py-1.5 hover:text-[#4A0D0E]"
          >
            داستان برند
          </a>
          <a
            href="#category"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('products');
            }}
            className="py-1.5 hover:text-[#4A0D0E]"
          >
            دسته‌بندی
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenCustomOrder();
            }}
            className="py-1.5 text-right hover:text-[#4A0D0E] cursor-pointer"
          >
            سفارش دلخواه
          </button>
        </nav>
      )}
    </header>
  );
};
