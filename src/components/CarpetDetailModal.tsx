import {useState, type FC, type FormEvent, type MouseEvent} from 'react';
import {
  Check,
  Heart,
  Ruler,
  ShoppingCart,
  Star,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {formatToman} from '../data/carpets';
import type {Carpet, CarpetReview} from '../types/carpet';
import {CarpetImage} from './CarpetImage';

interface CarpetDetailModalProps {
  carpet: Carpet | null;
  onClose: () => void;
  onAddToCart: (carpet: Carpet) => void;
  isWishlisted: boolean;
  onToggleWishlist: (carpetId: string) => void;
  onAddReview: (carpetId: string, review: CarpetReview) => void;
  onOpenCustomOrder: () => void;
}

export const CarpetDetailModal: FC<CarpetDetailModalProps> = ({
  carpet,
  onClose,
  onAddToCart,
  isWishlisted,
  onToggleWishlist,
  onAddReview,
  onOpenCustomOrder,
}) => {
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({x: 50, y: 50});
  const [justAdded, setJustAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<'specs' | 'installment' | 'reviews'>('specs');
  const [months, setMonths] = useState<6 | 12>(6);

  const [reviewerName, setReviewerName] = useState('');
  const [reviewerCity, setReviewerCity] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  if (!carpet) return null;

  const downPayment = Math.round(carpet.priceToman * 0.3);
  const monthlyPayment = Math.round((carpet.priceToman - downPayment) / months);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!zoomActive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({x, y});
  };

  const handleAdd = () => {
    if (carpet.isCustomConfigurable) {
      onClose();
      onOpenCustomOrder();
      return;
    }
    onAddToCart(carpet);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewComment.trim()) return;
    const newReview: CarpetReview = {
      id: `rev-${Date.now()}`,
      author: reviewerName.trim(),
      location: reviewerCity.trim() || 'خریدار مهدیس کاشان',
      rating: reviewRating,
      date: 'آذر ۱۴۰۵',
      comment: reviewComment.trim(),
    };
    onAddReview(carpet.id, newReview);
    setReviewerName('');
    setReviewerCity('');
    setReviewComment('');
    setReviewRating(5);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`مشخصات ${carpet.titlePrefix} ${carpet.titleSuffix}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2A0607]/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[#F7F2E7] rounded-3xl shadow-2xl border border-[#4A0D0E]/15 grid grid-cols-1 lg:grid-cols-12"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پنجره مشخصات"
          className="absolute top-4 left-4 z-20 w-10 h-10 rounded-full bg-[#FDFBF7] border border-[#4A0D0E]/15 shadow-sm flex items-center justify-center text-[#6E4E46] hover:text-[#4A0D0E] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Image & Zoom Viewport */}
        <div className="lg:col-span-6 bg-[#EFE6D5] p-8 sm:p-10 flex flex-col items-center justify-center relative min-h-[380px]">
          <div
            onMouseMove={handleMouseMove}
            onClick={() => setZoomActive((z) => !z)}
            className={`relative w-full max-w-[360px] aspect-[4/4.2] bg-[#FDFBF7] p-2 shadow-[0_24px_48px_-12px_rgba(74,13,14,0.28)] overflow-hidden ${
              zoomActive ? 'cursor-zoom-out' : 'cursor-zoom-in'
            }`}
          >
            <div
              style={{
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                transform: zoomActive ? 'scale(2.05)' : 'scale(1)',
              }}
              className="w-full h-full transition-transform duration-150 ease-out"
            >
              <CarpetImage
                src={carpet.image}
                alt={`${carpet.titlePrefix} ${carpet.titleSuffix}`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setZoomActive((z) => !z)}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FDFBF7] border border-[#4A0D0E]/15 text-xs font-semibold text-[#4A0D0E] hover:border-[#4A0D0E]/35 shadow-xs cursor-pointer"
          >
            {zoomActive ? (
              <>
                <ZoomOut className="w-3.5 h-3.5" />
                <span>بازگشت به نمای کامل</span>
              </>
            ) : (
              <>
                <ZoomIn className="w-3.5 h-3.5" />
                <span>بزرگ‌نمایی ۲ برابری جزئیات</span>
              </>
            )}
          </button>
        </div>

        {/* Purchase, Specs & Installments */}
        <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between bg-[#FDFBF7]">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#7C5C54] pl-10">
              <span className="font-bold text-[#4A0D0E]">{carpet.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono" dir="ltr">
                {carpet.sku}
              </span>
              <span aria-hidden="true">·</span>
              <span>{carpet.warranty}</span>
            </div>

            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#4A0D0E]">
              {carpet.titlePrefix} {carpet.titleSuffix}
            </h2>

            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-4">
              <p className="font-display text-2xl font-extrabold text-[#4A0D0E] tabular-nums">
                {carpet.isCustomConfigurable
                  ? 'متری ۴,۶۰۰,۰۰۰ تومان'
                  : formatToman(carpet.priceToman)}
              </p>
              <span className="text-sm font-semibold text-[#7C5C54] tabular-nums">
                {carpet.dimensionsCm}
              </span>
            </div>

            {/* Tabs */}
            <div className="mt-6 flex flex-wrap items-center gap-1 p-1 bg-[#EFE6D5] rounded-xl w-fit">
              <button
                type="button"
                onClick={() => setActiveTab('specs')}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'specs'
                    ? 'bg-[#4A0D0E] text-[#F7F2E7] shadow-xs'
                    : 'text-[#6E4E46] hover:text-[#4A0D0E]'
                }`}
              >
                مشخصات و برند
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('installment')}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'installment'
                    ? 'bg-[#4A0D0E] text-[#F7F2E7] shadow-xs'
                    : 'text-[#6E4E46] hover:text-[#4A0D0E]'
                }`}
              >
                محاسبه اقساط
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer tabular-nums ${
                  activeTab === 'reviews'
                    ? 'bg-[#4A0D0E] text-[#F7F2E7] shadow-xs'
                    : 'text-[#6E4E46] hover:text-[#4A0D0E]'
                }`}
              >
                دیدگاه‌ها ({carpet.reviewCount.toLocaleString('fa-IR')})
              </button>
            </div>

            {activeTab === 'specs' && (
              <div className="mt-5">
                <p className="text-sm leading-relaxed text-[#6E4E46]">
                  {carpet.fullProvenance}
                </p>

                <dl className="mt-5 divide-y divide-[#4A0D0E]/12 border-t border-b border-[#4A0D0E]/12 text-xs sm:text-sm">
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#7C5C54]">برند / تولیدکننده</dt>
                    <dd className="font-bold text-[#4A0D0E] text-left">
                      {carpet.manufacturer}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#7C5C54]">شانه و تراکم / مشخصه</dt>
                    <dd className="font-bold text-[#4A0D0E] tabular-nums text-left">
                      {carpet.densityOrGrade}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#7C5C54]">{carpet.materialLabel}</dt>
                    <dd className="font-bold text-[#4A0D0E] text-left">
                      {carpet.materialValue}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#7C5C54]">{carpet.thicknessLabel}</dt>
                    <dd className="font-bold text-[#4A0D0E] tabular-nums text-left">
                      {carpet.thicknessValue}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#7C5C54]">ضمانت‌نامه</dt>
                    <dd className="font-bold text-[#D97A2B] text-left">
                      {carpet.warranty}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {activeTab === 'installment' && (
              <div className="mt-5 space-y-4">
                <p className="text-sm text-[#6E4E46] leading-relaxed">
                  در نمایندگی مهدیس کاشان می‌توانید این محصول را به‌صورت اقساطی با ۳۰٪ پیش‌پرداخت و بازپرداخت ماهانه تهیه کنید.
                </p>

                <div className="flex items-center gap-2">
                  {([6, 12] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMonths(m)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        months === m
                          ? 'border-[#D97A2B] bg-[#D97A2B]/12 text-[#4A0D0E]'
                          : 'border-[#4A0D0E]/15 bg-white text-[#6E4E46]'
                      }`}
                    >
                      اقساط {m.toLocaleString('fa-IR')} ماهه
                    </button>
                  ))}
                </div>

                <div className="p-4 rounded-2xl bg-[#F7F2E7] border border-[#4A0D0E]/12 space-y-2.5 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#7C5C54]">پیش‌پرداخت (۳۰٪)</span>
                    <span className="font-bold text-[#4A0D0E] tabular-nums">
                      {formatToman(downPayment)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7C5C54]">
                      مبلغ هر قسط ({months.toLocaleString('fa-IR')} ماه)
                    </span>
                    <span className="font-extrabold text-[#D97A2B] tabular-nums">
                      {formatToman(monthlyPayment)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#4A0D0E]/10 flex justify-between text-xs text-[#6E4E46]">
                    <span>ضمانت پس از تحویل</span>
                    <span className="font-semibold text-[#4A0D0E]">{carpet.warranty}</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="mt-5 space-y-4">
                <div className="max-h-48 overflow-y-auto pl-1 space-y-3">
                  {carpet.reviews.length === 0 ? (
                    <p className="text-xs text-[#7C5C54]">
                      هنوز دیدگاهی ثبت نشده است. اولین نظر را ثبت کنید.
                    </p>
                  ) : (
                    carpet.reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-3.5 rounded-xl bg-[#F7F2E7] border border-[#4A0D0E]/10"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#4A0D0E]">
                            {rev.author} ·{' '}
                            <span className="font-normal text-[#7C5C54]">
                              {rev.location}
                            </span>
                          </span>
                          <span className="flex items-center gap-0.5 text-[#D97A2B]">
                            {Array.from({length: rev.rating}).map((_, i) => (
                              <Star key={i} className="w-3 h-3 fill-[#D97A2B] text-[#D97A2B]" />
                            ))}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-[#6E4E46] leading-relaxed">
                          {rev.comment}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={handleReviewSubmit}
                  className="pt-3 border-t border-[#4A0D0E]/12 space-y-2.5"
                >
                  <p className="text-xs font-bold text-[#4A0D0E]">
                    ثبت دیدگاه شما درباره این محصول
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      placeholder="نام شما"
                      className="px-3 py-2 text-xs bg-white border border-[#4A0D0E]/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40"
                    />
                    <input
                      type="text"
                      value={reviewerCity}
                      onChange={(e) => setReviewerCity(e.target.value)}
                      placeholder="شهر (اختیاری)"
                      className="px-3 py-2 text-xs bg-white border border-[#4A0D0E]/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#7C5C54]">امتیاز:</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        aria-label={`امتیاز ${star}`}
                        className="cursor-pointer"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            star <= reviewRating
                              ? 'fill-[#D97A2B] text-[#D97A2B]'
                              : 'text-[#4A0D0E]/20'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="نظر خود را درباره کیفیت یا رنگ‌بندی بنویسید..."
                      className="flex-1 px-3 py-2 text-xs bg-white border border-[#4A0D0E]/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-lg bg-[#4A0D0E] text-[#F7F2E7] text-xs font-bold hover:bg-[#631618] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      ارسال
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Modal Action Footer */}
          <div className="mt-8 pt-5 border-t border-[#4A0D0E]/12 flex items-center gap-3">
            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#D97A2B] hover:bg-[#BC631B] text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              {carpet.isCustomConfigurable ? (
                <>
                  <Ruler className="w-4 h-4" />
                  <span>ثبت ابعاد و طرح دلخواه</span>
                </>
              ) : justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>به سبد خرید اضافه شد</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4" />
                  <span>افزودن به سبد خرید — {formatToman(carpet.priceToman)}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleWishlist(carpet.id)}
              aria-label={isWishlisted ? 'حذف از علاقه‌مندی‌ها' : 'نشان کردن'}
              className={`w-12 h-12 rounded-full border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                isWishlisted
                  ? 'border-[#D97A2B]/50 bg-[#D97A2B]/12 text-[#D97A2B]'
                  : 'border-[#4A0D0E]/15 bg-white text-[#6E4E46] hover:text-[#4A0D0E]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#D97A2B]' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
