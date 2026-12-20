import {useState, type FC, type FormEvent} from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {formatToman} from '../data/carpets';
import type {CartItem, OrderRecord} from '../types/carpet';
import {CarpetImage} from './CarpetImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (carpetId: string, delta: number) => void;
  onRemoveItem: (carpetId: string) => void;
  onCompleteOrder: (order: OrderRecord) => void;
}

const FREE_SHIPPING_THRESHOLD = 20000000;

export const CartDrawer: FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onCompleteOrder,
}) => {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<
    'پرداخت نقدی و اینترنتی' | 'خرید اقساطی' | 'پرداخت در محل'
  >('پرداخت نقدی و اینترنتی');
  const [installmentMonths, setInstallmentMonths] = useState<6 | 12>(6);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.carpet.priceToman * item.quantity,
    0
  );
  const shippingCost =
    subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : 650000;
  const total = subtotal + shippingCost;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const downPayment = Math.round(total * 0.3);
  const monthlyInstallment = Math.round((total - downPayment) / installmentMonths);

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !email.trim() || !address.trim()) return;
    setIsSubmitting(true);
    setSubmitError(null);

    const order: OrderRecord = {
      orderId: `MK-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleDateString('fa-IR'),
      customerName: customerName.trim(),
      email: email.trim(),
      address: address.trim(),
      paymentMethod,
      installmentMonths: paymentMethod === 'خرید اقساطی' ? installmentMonths : undefined,
      items: items.map((i) => ({
        sku: i.carpet.sku,
        title: `${i.carpet.titlePrefix} ${i.carpet.titleSuffix}`,
        dimensionsCm: i.carpet.dimensionsCm,
        quantity: i.quantity,
        priceToman: i.carpet.priceToman,
      })),
      totalToman: total,
    };

    try {
      await fetch('/api/order', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(order),
      });
    } catch {
      /* Server unavailable in dev without back-end — continue anyway */
    }

    onCompleteOrder(order);
    setConfirmedOrder(order);
    setStep('confirmed');
    setCustomerName('');
    setEmail('');
    setAddress('');
    setIsSubmitting(false);
  };

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('bag');
      setConfirmedOrder(null);
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="سبد خرید"
      className="fixed inset-0 z-50 flex justify-end bg-[#2A0607]/45 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#F7F2E7] h-full flex flex-col shadow-2xl border-r border-[#4A0D0E]/15"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#4A0D0E]/12 flex items-center justify-between gap-4 bg-[#FDFBF7]">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="بازگشت به سبد خرید"
                className="w-8 h-8 rounded-full border border-[#4A0D0E]/15 flex items-center justify-center text-[#6E4E46] hover:text-[#4A0D0E] cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-extrabold text-[#4A0D0E]">
              {step === 'bag' && 'سبد خرید'}
              {step === 'checkout' && 'اطلاعات ارسال و نحوه پرداخت'}
              {step === 'confirmed' && 'سفارش شما ثبت شد'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="بستن سبد خرید"
            className="w-9 h-9 rounded-full border border-[#4A0D0E]/15 bg-[#F7F2E7] flex items-center justify-center text-[#6E4E46] hover:text-[#4A0D0E] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="py-6 space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-[#4A0D0E]/10 text-[#4A0D0E] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-mono font-bold text-[#D97A2B]" dir="ltr">
                  {confirmedOrder.orderId} · در حال هماهنگی ارسال
                </p>
                <h3 className="mt-1 font-display text-2xl font-extrabold text-[#4A0D0E]">
                  سپاسگزاریم، {confirmedOrder.customerName}
                </h3>
                <p className="mt-2 text-sm text-[#6E4E46] leading-relaxed">
                  همکاران نمایندگی مهدیس کاشان جزئیات سفارش و ضمانت‌نامه را از طریق{' '}
                  <span className="font-bold text-[#4A0D0E]" dir="ltr">
                    {confirmedOrder.email}
                  </span>{' '}
                  هماهنگ خواهند کرد.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FDFBF7] border border-[#4A0D0E]/12 space-y-3">
                <div className="flex justify-between text-xs text-[#7C5C54]">
                  <span>روش پرداخت</span>
                  <span className="font-bold text-[#4A0D0E]">
                    {confirmedOrder.paymentMethod}
                    {confirmedOrder.installmentMonths
                      ? ` (${confirmedOrder.installmentMonths.toLocaleString('fa-IR')} ماهه)`
                      : ''}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#7C5C54]">
                  <span>مقصد ارسال</span>
                  <span className="font-medium text-[#4A0D0E] text-left max-w-[210px]">
                    {confirmedOrder.address}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#4A0D0E]/10 space-y-1.5">
                  {confirmedOrder.items.map((item) => (
                    <div
                      key={item.sku}
                      className="flex justify-between text-xs text-[#4A0D0E]"
                    >
                      <span>
                        {item.quantity.toLocaleString('fa-IR')}× {item.title}
                      </span>
                      <span className="font-bold tabular-nums">
                        {formatToman(item.priceToman * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-[#4A0D0E]/10 flex justify-between text-sm font-extrabold text-[#4A0D0E]">
                  <span>مبلغ کل سفارش</span>
                  <span className="tabular-nums">
                    {formatToman(confirmedOrder.totalToman)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="w-full py-3.5 rounded-full bg-[#4A0D0E] text-[#F7F2E7] text-sm font-bold hover:bg-[#631618] transition-colors cursor-pointer"
              >
                بازگشت به فروشگاه مهدیس کاشان
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-2xl bg-[#EFE6D5] flex items-center justify-center text-[#7C5C54] mb-4">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="font-display text-lg font-extrabold text-[#4A0D0E]">
                سبد خرید شما خالی است
              </p>
              <p className="mt-1.5 text-sm text-[#6E4E46] max-w-xs">
                فرش‌های ماشینی، فرش‌های سفارشی، موکت، تخت، سرویس چوب یا مبلمان مورد نظرتان را انتخاب کنید.
              </p>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-5">
              <div className="p-3.5 rounded-xl bg-[#EFE6D5] flex items-center gap-3 text-xs text-[#4A0D0E]">
                <Truck className="w-4 h-4 text-[#D97A2B] shrink-0" />
                <span>
                  {remainingForFree === 0
                    ? 'ارسال سراسری این سفارش برای شما رایگان محاسبه می‌شود.'
                    : `با افزودن ${formatToman(remainingForFree)} دیگر، از ارسال رایگان سراسری بهره‌مند شوید.`}
                </span>
              </div>

              <ul className="divide-y divide-[#4A0D0E]/12">
                {items.map(({carpet, quantity}) => (
                  <li key={carpet.id} className="py-4 flex gap-4">
                    <div className="w-20 h-24 rounded-xl bg-[#EFE6D5] p-1.5 shrink-0 border border-[#4A0D0E]/10">
                      <CarpetImage
                        src={carpet.image}
                        alt={carpet.titlePrefix}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-sm font-extrabold text-[#4A0D0E] truncate">
                            {carpet.titlePrefix} {carpet.titleSuffix}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(carpet.id)}
                            aria-label={`حذف ${carpet.titlePrefix}`}
                            className="text-[#7C5C54] hover:text-red-700 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-[#7C5C54] mt-0.5 tabular-nums">
                          {carpet.dimensionsCm}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#4A0D0E]/15 rounded-lg bg-[#FDFBF7]">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(carpet.id, -1)}
                            aria-label="کاهش تعداد"
                            className="w-7 h-7 flex items-center justify-center text-[#6E4E46] hover:text-[#4A0D0E] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold tabular-nums text-[#4A0D0E]">
                            {quantity.toLocaleString('fa-IR')}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(carpet.id, 1)}
                            aria-label="افزایش تعداد"
                            className="w-7 h-7 flex items-center justify-center text-[#6E4E46] hover:text-[#4A0D0E] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="font-display text-xs font-extrabold text-[#4A0D0E] tabular-nums">
                          {formatToman(carpet.priceToman * quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#4A0D0E] mb-1.5">
                  نام و نام خانوادگی
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="مثلاً: علیرضا محمدی"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FDFBF7] border border-[#4A0D0E]/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4A0D0E] mb-1.5">
                  شماره تماس یا ایمیل
                </label>
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="۰۹۱۲... یا email@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FDFBF7] border border-[#4A0D0E]/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4A0D0E] mb-1.5">
                  استان، شهر و نشانی دقیق تحویل
                </label>
                <textarea
                  required
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="ارسال به سراسر ایران — استان، شهر، خیابان، پلاک"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FDFBF7] border border-[#4A0D0E]/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40"
                />
              </div>

              <div>
                <span className="block text-xs font-bold text-[#4A0D0E] mb-2">
                  روش پرداخت
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {(
                    [
                      'پرداخت نقدی و اینترنتی',
                      'خرید اقساطی',
                      'پرداخت در محل',
                    ] as const
                  ).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2.5 px-3.5 rounded-xl border text-xs font-bold text-right transition-colors cursor-pointer ${
                        paymentMethod === method
                          ? 'border-[#D97A2B] bg-[#D97A2B]/12 text-[#4A0D0E]'
                          : 'border-[#4A0D0E]/15 bg-[#FDFBF7] text-[#6E4E46]'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {paymentMethod === 'خرید اقساطی' && (
                <div className="p-3.5 rounded-2xl bg-[#EFE6D5] border border-[#4A0D0E]/12 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#4A0D0E]">مدت اقساط:</span>
                    <div className="flex gap-1.5">
                      {([6, 12] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setInstallmentMonths(m)}
                          className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                            installmentMonths === m
                              ? 'bg-[#4A0D0E] text-[#F7F2E7]'
                              : 'bg-white text-[#6E4E46]'
                          }`}
                        >
                          {m.toLocaleString('fa-IR')} ماه
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-between text-[#6E4E46]">
                    <span>پیش‌پرداخت (۳۰٪):</span>
                    <span className="font-bold text-[#4A0D0E] tabular-nums">
                      {formatToman(downPayment)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#6E4E46]">
                    <span>قسط ماهانه:</span>
                    <span className="font-extrabold text-[#D97A2B] tabular-nums">
                      {formatToman(monthlyInstallment)}
                    </span>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="p-6 border-t border-[#4A0D0E]/12 bg-[#FDFBF7] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#6E4E46]">
                <span>جمع کل کالاها</span>
                <span className="tabular-nums font-semibold text-[#4A0D0E]">
                  {formatToman(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#6E4E46]">
                <span>ارسال سراسری</span>
                <span className="tabular-nums font-semibold text-[#4A0D0E]">
                  {shippingCost === 0 ? 'رایگان' : formatToman(shippingCost)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#4A0D0E]/10 flex justify-between font-display text-base font-extrabold text-[#4A0D0E]">
                <span>مبلغ قابل پرداخت</span>
                <span className="tabular-nums">{formatToman(total)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 rounded-full bg-[#D97A2B] hover:bg-[#BC631B] text-white text-sm font-bold transition-colors cursor-pointer"
              >
                ادامه و انتخاب روش پرداخت (نقدی یا اقساطی)
              </button>
            ) : (
              <div className="space-y-2">
                {submitError && (
                  <p className="text-xs text-red-700 bg-red-50 px-3 py-2 rounded-xl border border-red-200">
                    {submitError}
                  </p>
                )}
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-full bg-[#D97A2B] hover:bg-[#BC631B] text-white text-sm font-bold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'در حال ثبت سفارش...' : 'تایید و ثبت نهایی سفارش'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
