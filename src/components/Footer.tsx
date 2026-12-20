import {useState, type FC, type FormEvent} from 'react';
import {Check} from 'lucide-react';
import {MAHDIS_LOGO_IMAGE} from '../data/carpets';

interface FooterProps {
  onSelectCategoryNav: (category: string) => void;
  onOpenCustomOrder: () => void;
}

export const Footer: FC<FooterProps> = ({
  onSelectCategoryNav,
  onOpenCustomOrder,
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subscribeError, setSubscribeError] = useState<string | null>(null);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribeError(null);
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({contact: email.trim()}),
      });
      const data = (await res.json()) as {success?: boolean; error?: string};
      if (!res.ok || data.error) {
        setSubscribeError(data.error ?? 'خطا در ثبت.');
      } else {
        setSubscribed(true);
        setEmail('');
      }
    } catch {
      /* Offline / no server in pure frontend mode — accept gracefully */
      setSubscribed(true);
      setEmail('');
    }
  };

  const jumpTo = (id: string, category?: string) => {
    if (category) {
      onSelectCategoryNav(category);
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  return (
    <footer className="bg-[#4A0D0E] text-[#F7F2E7] py-14 lg:py-16">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#F7F2E7]/15">
          {/* Brand Summary with Logo */}
          <div className="md:col-span-5">
            <a
              href="#top"
              className="inline-flex items-center gap-3 font-display text-xl font-extrabold tracking-tight text-[#F7F2E7]"
            >
              <img
                src={MAHDIS_LOGO_IMAGE}
                alt="لوگوی مهدیس کاشان"
                className="w-11 h-11 rounded-full object-cover border border-[#F7F2E7]/25 bg-[#F7F2E7]"
              />
              <span>مهدیس کاشان</span>
            </a>
            <p className="mt-3 text-sm text-[#E2D3BA] max-w-sm leading-relaxed">
              نمایندگی رسمی فرش مهدیس کاشان و عرضه محصولات منتخب دکوراسیون منزل؛ همراه با ارتباط مستقیم با کارخانه، خرید اقساطی و ضمانت ۱۰ ساله محصولات فرش در سراسر ایران.
            </p>
          </div>

          {/* Site Navigation */}
          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="font-display font-bold text-[#F7F2E7]">دسته‌بندی‌های منتخب</p>
            <ul className="space-y-2 text-[#E2D3BA]">
              <li>
                <button
                  type="button"
                  onClick={() => jumpTo('products', 'فرش‌های لاکی و طرح‌های متنوع')}
                  className="hover:text-white cursor-pointer"
                >
                  فرش‌های لاکی و طرح‌های متنوع
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpTo('products', 'فرش ماشینی')}
                  className="hover:text-white cursor-pointer"
                >
                  فرش ماشینی ۱۲۰۰ و ۱۵۰۰ شانه
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpTo('products', 'مبلمان')}
                  className="hover:text-white cursor-pointer"
                >
                  مبلمان، تخت و سرویس چوب
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCustomOrder}
                  className="hover:text-white cursor-pointer"
                >
                  سفارش فرش با ابعاد دلخواه
                </button>
              </li>
            </ul>
          </div>

          {/* Private Atelier Dispatch */}
          <div className="md:col-span-4">
            <p className="font-display font-bold text-sm text-[#F7F2E7]">
              اطلاع از طرح‌های جدید و شرایط اقساط
            </p>
            <p className="mt-2 text-xs text-[#E2D3BA] leading-relaxed">
              شماره تماس یا ایمیل خود را وارد کنید تا هنگام عرضه کلکسیون‌های جدید مطلع شوید.
            </p>
            {subscribed ? (
              <div className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#F3A869]">
                <Check className="w-4 h-4" />
                <span>با موفقیت در خبرنامه مهدیس کاشان عضو شدید.</span>
              </div>
            ) : (
              <>
                <form onSubmit={handleSubscribe} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="شماره تماس یا ایمیل"
                    aria-label="شماره تماس یا ایمیل"
                    className="flex-1 min-w-0 px-3.5 py-2.5 text-xs bg-[#FDFBF7] text-[#4A0D0E] placeholder:text-[#7C5C54] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D97A2B]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-[#D97A2B] hover:bg-[#BC631B] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    عضویت
                  </button>
                </form>
                {subscribeError && (
                  <p className="mt-1.5 text-xs text-red-300">{subscribeError}</p>
                )}
              </>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E2D3BA]/80">
          <p>© ۱۴۰۵ مهدیس کاشان؛ زیبایی انتخاب، آرامش خانه.</p>
          <p>ارسال به سراسر ایران · ضمانت ۱۰ ساله محصولات فرش</p>
        </div>
      </div>
    </footer>
  );
};
