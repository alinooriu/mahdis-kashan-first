import {useState, type FC, type FormEvent} from 'react';
import {Check, Ruler, ShoppingCart, X} from 'lucide-react';
import {formatToman} from '../data/carpets';
import type {Carpet} from '../types/carpet';
import {CarpetImage} from './CarpetImage';

interface CustomOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCustomCarpet: (customCarpet: Carpet) => void;
}

const PATTERN_OPTIONS = [
  {
    id: 'laki',
    name: 'طرح لاکی کلاسیک کاشان',
    image: '/src/assets/images/carpet_kashan_crimson_1797497240830.jpg',
    palette: 'لاکی، سرمه‌ای و کرم',
  },
  {
    id: 'afshan',
    name: 'طرح افشان عاجی و فیروزه',
    image: '/src/assets/images/carpet_isfahan_ivory_1797497241145.jpg',
    palette: 'عاجی، فیروزه‌ای و طلایی',
  },
  {
    id: 'kheshti',
    name: 'طرح خشتی باغی کلکسیونی',
    image: '/src/assets/images/carpet_bakhtiari_garden_1797497240460.jpg',
    palette: 'آجری، یشمی و سرمه‌ای',
  },
  {
    id: 'olive',
    name: 'طرح ترنج زیتونی مدرن',
    image: '/src/assets/images/carpet_tabriz_medallion_1797497240498.jpg',
    palette: 'سبز زیتونی و گل‌بهی',
  },
];

export const CustomOrderModal: FC<CustomOrderModalProps> = ({
  isOpen,
  onClose,
  onAddCustomCarpet,
}) => {
  const [selectedPatternId, setSelectedPatternId] = useState(PATTERN_OPTIONS[0].id);
  const [widthCm, setWidthCm] = useState(220);
  const [lengthCm, setLengthCm] = useState(320);
  const [reed, setReed] = useState<'۱۲۰۰ شانه' | '۱۵۰۰ شانه'>('۱۲۰۰ شانه');
  const [note, setNote] = useState('');
  const [added, setAdded] = useState(false);

  if (!isOpen) return null;

  const pattern =
    PATTERN_OPTIONS.find((p) => p.id === selectedPatternId) ?? PATTERN_OPTIONS[0];
  const safeWidth = Math.max(60, Math.min(600, Number(widthCm) || 100));
  const safeLength = Math.max(80, Math.min(800, Number(lengthCm) || 150));
  const areaSqm = Number(((safeWidth * safeLength) / 10000).toFixed(2));
  const pricePerSqm = reed === '۱۵۰۰ شانه' ? 5400000 : 4600000;
  const totalPrice = Math.round(areaSqm * pricePerSqm);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const customCarpet: Carpet = {
      id: `custom-${Date.now()}`,
      sku: `MK-C${Math.floor(100 + Math.random() * 899)}`,
      titlePrefix: 'فرش سفارشی',
      titleSuffix: pattern.name,
      category: 'فرش سفارشی',
      manufacturer: 'واحد اختصاصی کارخانه مهدیس کاشان',
      warranty: '۱۰ سال ضمانت کارخانه',
      installmentEligible: true,
      dimensionsCm: `${safeWidth.toLocaleString('fa-IR')} × ${safeLength.toLocaleString('fa-IR')}`,
      areaSqm,
      priceToman: totalPrice,
      thicknessLabel: 'ضخامت خاب',
      thicknessValue: reed === '۱۵۰۰ شانه' ? '۷ میلی‌متر' : '۸.۵ میلی‌متر',
      materialLabel: 'تراکم و الیاف',
      materialValue: `${reed} اکریلیک هیت‌ست`,
      structureLabel: 'تولیدکننده',
      structureValue: 'واحد اختصاصی مهدیس کاشان',
      densityOrGrade: `سفارش ابعاد ${areaSqm.toLocaleString('fa-IR')} مترمربع`,
      rating: 5.0,
      reviewCount: 1,
      shortStory: note.trim()
        ? `توضیحات اختصاصی مشتری: ${note.trim()}`
        : `بافت اختصاصی در پالت ${pattern.palette} به مساحت ${areaSqm.toLocaleString('fa-IR')} مترمربع.`,
      fullProvenance:
        'سفارش بافت اختصاصی در کارخانه فرش مهدیس کاشان با طرح انتخابی، ابعاد دلخواه و ضمانت‌نامه ۱۰ ساله کارخانه.',
      image: pattern.image,
      inStock: true,
      reviews: [],
    };

    onAddCustomCarpet(customCarpet);
    setAdded(true);
    window.setTimeout(() => {
      setAdded(false);
      onClose();
    }, 900);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="سفارش فرش با طرح انتخابی و ابعاد دلخواه"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2A0607]/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#F7F2E7] rounded-3xl shadow-2xl border border-[#4A0D0E]/15 grid grid-cols-1 lg:grid-cols-12"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پنجره سفارش سفارشی"
          className="absolute top-4 left-4 z-20 w-10 h-10 rounded-full bg-[#FDFBF7] border border-[#4A0D0E]/15 flex items-center justify-center text-[#6E4E46] hover:text-[#4A0D0E] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Preview Panel */}
        <div className="lg:col-span-5 bg-[#EFE6D5] p-8 flex flex-col items-center justify-center">
          <div className="w-56 aspect-[3/4] bg-[#FDFBF7] p-1.5 shadow-[0_22px_42px_-12px_rgba(74,13,14,0.28)]">
            <CarpetImage
              src={pattern.image}
              alt={pattern.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="mt-5 text-center">
            <p className="font-display text-base font-extrabold text-[#4A0D0E]">
              {pattern.name}
            </p>
            <p className="mt-1 text-xs text-[#6E4E46]">پالت رنگی: {pattern.palette}</p>
            <p className="mt-2 text-xs font-bold text-[#D97A2B] tabular-nums">
              {safeWidth.toLocaleString('fa-IR')} × {safeLength.toLocaleString('fa-IR')} سانتی‌متر ({areaSqm.toLocaleString('fa-IR')} مترمربع)
            </p>
          </div>
        </div>

        {/* Configurator Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 p-7 sm:p-9 bg-[#FDFBF7] space-y-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D97A2B]">
              <Ruler className="w-3.5 h-3.5" />
              <span>تولید اختصاصی کارخانه مهدیس کاشان</span>
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold text-[#4A0D0E]">
              سفارش فرش با طرح و ابعاد دلخواه
            </h2>
            <p className="mt-1 text-xs text-[#6E4E46]">
              هر خانه ویژگی‌های خاص خود را دارد؛ ابعاد دقیق فضای خود را وارد کنید تا هزینه و مشخصات محاسبه شود.
            </p>
          </div>

          {/* Pattern Choice */}
          <div>
            <span className="block text-xs font-bold text-[#4A0D0E] mb-2">
              ۱. انتخاب طرح پایه
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {PATTERN_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedPatternId(opt.id)}
                  className={`p-2.5 rounded-xl border text-right transition-colors cursor-pointer ${
                    selectedPatternId === opt.id
                      ? 'border-[#D97A2B] bg-[#D97A2B]/10 text-[#4A0D0E]'
                      : 'border-[#4A0D0E]/12 bg-[#F7F2E7]/60 text-[#6E4E46] hover:text-[#4A0D0E]'
                  }`}
                >
                  <p className="text-xs font-bold truncate">{opt.name}</p>
                  <p className="text-[11px] text-[#7C5C54] mt-0.5 truncate">{opt.palette}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Dimensions */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#4A0D0E] mb-1.5">
                عرض دلخواه (سانتی‌متر)
              </label>
              <input
                type="number"
                min={60}
                max={600}
                value={widthCm}
                onChange={(e) => setWidthCm(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#4A0D0E]/15 rounded-xl tabular-nums focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A0D0E] mb-1.5">
                طول دلخواه (سانتی‌متر)
              </label>
              <input
                type="number"
                min={80}
                max={800}
                value={lengthCm}
                onChange={(e) => setLengthCm(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#4A0D0E]/15 rounded-xl tabular-nums focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40"
              />
            </div>
          </div>

          {/* Reed Choice */}
          <div>
            <span className="block text-xs font-bold text-[#4A0D0E] mb-2">
              ۲. انتخاب شانه و تراکم بافت
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {(['۱۲۰۰ شانه', '۱۵۰۰ شانه'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setReed(opt)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    reed === opt
                      ? 'border-[#4A0D0E] bg-[#4A0D0E] text-[#F7F2E7]'
                      : 'border-[#4A0D0E]/15 bg-white text-[#6E4E46]'
                  }`}
                >
                  {opt} ({opt === '۱۲۰۰ شانه' ? 'متری ۴.۶ میلیون' : 'متری ۵.۴ میلیون'})
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4A0D0E] mb-1.5">
              توضیحات رنگ‌بندی یا هماهنگی با مبلمان (اختیاری)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="مثلاً: رنگ حاشیه نزدیک به کرم روشن باشد یا ریشه دستباف‌نما..."
              className="w-full px-3.5 py-2.5 text-xs bg-white border border-[#4A0D0E]/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40"
            />
          </div>

          {/* Price Summary & Submit */}
          <div className="pt-4 border-t border-[#4A0D0E]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#7C5C54]">برآورد قیمت نهایی (با ضمانت ۱۰ ساله)</p>
              <p className="font-display text-xl font-extrabold text-[#4A0D0E] tabular-nums">
                {formatToman(totalPrice)}
              </p>
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#D97A2B] hover:bg-[#BC631B] text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {added ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>به سبد خرید اضافه شد</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4" />
                  <span>افزودن فرش سفارشی به سبد</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
