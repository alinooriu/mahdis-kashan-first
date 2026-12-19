import type {FC} from 'react';
import {Heart, ShoppingCart, Trash2, X} from 'lucide-react';
import {formatToman} from '../data/carpets';
import type {Carpet} from '../types/carpet';
import {CarpetImage} from './CarpetImage';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedCarpets: Carpet[];
  onRemoveWishlist: (carpetId: string) => void;
  onAddToCart: (carpet: Carpet) => void;
  onInspectCarpet: (carpet: Carpet) => void;
}

export const WishlistDrawer: FC<WishlistDrawerProps> = ({
  isOpen,
  onClose,
  savedCarpets,
  onRemoveWishlist,
  onAddToCart,
  onInspectCarpet,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="فرش‌های نشان‌شده"
      className="fixed inset-0 z-50 flex justify-end bg-[#2A0607]/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#F7F2E7] h-full flex flex-col shadow-2xl border-r border-[#4A0D0E]/15"
      >
        <div className="px-6 py-5 border-b border-[#4A0D0E]/12 flex items-center justify-between gap-4 bg-[#FDFBF7]">
          <h2 className="font-display text-lg font-extrabold text-[#4A0D0E]">
            فرش‌های نشان‌شده ({savedCarpets.length.toLocaleString('fa-IR')})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن لیست علاقه‌مندی‌ها"
            className="w-9 h-9 rounded-full border border-[#4A0D0E]/15 bg-[#F7F2E7] flex items-center justify-center text-[#6E4E46] hover:text-[#4A0D0E] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {savedCarpets.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-2xl bg-[#EFE6D5] flex items-center justify-center text-[#7C5C54] mb-4">
                <Heart className="w-6 h-6" />
              </div>
              <p className="font-display text-lg font-extrabold text-[#4A0D0E]">
                هنوز فرشی نشان نکرده‌اید
              </p>
              <p className="mt-1.5 text-sm text-[#6E4E46] max-w-xs">
                با کلیک بر روی قلب روی هر فرش، می‌توانید گزینه‌های مورد نظرتان را اینجا مقایسه کنید.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#4A0D0E]/12">
              {savedCarpets.map((carpet) => (
                <li key={carpet.id} className="py-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onInspectCarpet(carpet);
                    }}
                    className="w-20 h-24 rounded-xl bg-[#EFE6D5] p-1.5 shrink-0 border border-[#4A0D0E]/10 cursor-pointer"
                  >
                    <CarpetImage
                      src={carpet.image}
                      alt={carpet.titlePrefix}
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-sm font-extrabold text-[#4A0D0E] truncate">
                          {carpet.titlePrefix} {carpet.titleSuffix}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveWishlist(carpet.id)}
                          aria-label="حذف از نشان‌شده‌ها"
                          className="text-[#7C5C54] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-[#6E4E46] mt-0.5 tabular-nums">
                        {carpet.dimensionsCm} سانتی‌متر · {formatToman(carpet.priceToman)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart(carpet);
                        onClose();
                      }}
                      className="mt-3 w-fit inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#D97A2B] hover:bg-[#BC631B] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <ShoppingCart className="w-3 h-3" />
                      <span>انتقال به سبد خرید</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
