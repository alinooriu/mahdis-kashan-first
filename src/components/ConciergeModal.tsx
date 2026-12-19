import {useState, type FC, type FormEvent} from 'react';
import {CheckCircle2, Package, X} from 'lucide-react';
import {formatToman} from '../data/carpets';
import type {OrderRecord} from '../types/carpet';

interface ConciergeModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: OrderRecord[];
}

export const ConciergeModal: FC<ConciergeModalProps> = ({
  isOpen,
  onClose,
  orders,
}) => {
  const [roomDimensions, setRoomDimensions] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactEmail.trim()) return;
    setSubmitted(true);
    setRoomDimensions('');
    setContactEmail('');
    setNotes('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="سفارش‌ها و مشاوره اختصاصی"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2A0607]/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg max-h-[88vh] overflow-y-auto bg-[#F7F2E7] rounded-3xl p-7 sm:p-8 shadow-2xl border border-[#4A0D0E]/15"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پنجره مشاوره"
          className="absolute top-5 left-5 w-9 h-9 rounded-full border border-[#4A0D0E]/15 bg-[#FDFBF7] flex items-center justify-center text-[#6E4E46] hover:text-[#4A0D0E] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <h2 className="font-display text-2xl font-extrabold text-[#4A0D0E]">
          سفارش‌ها و مشاوره اختصاصی
        </h2>
        <p className="mt-1.5 text-sm text-[#6E4E46]">
          سفارش‌های ثبت‌شده خود را پیگیری کنید یا برای انتخاب ابعاد مناسب فضا از کارشناسان مهدیس کاشان مشاوره بگیرید.
        </p>

        {/* Recent Orders */}
        <div className="mt-6">
          <h3 className="text-xs font-bold text-[#7C5C54]">سفارش‌های اخیر</h3>
          {orders.length === 0 ? (
            <div className="mt-2.5 p-4 rounded-2xl bg-[#EFE6D5] border border-[#4A0D0E]/10 flex items-center gap-3 text-xs text-[#6E4E46]">
              <Package className="w-4 h-4 text-[#7C5C54] shrink-0" />
              <span>هنوز سفارشی در این نشست ثبت نشده است.</span>
            </div>
          ) : (
            <div className="mt-2.5 space-y-2.5">
              {orders.map((ord) => (
                <div
                  key={ord.orderId}
                  className="p-4 rounded-2xl bg-[#FDFBF7] border border-[#4A0D0E]/12"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#D97A2B]" dir="ltr">
                      {ord.orderId}
                    </span>
                    <span className="text-[#7C5C54]">{ord.createdAt}</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#4A0D0E]">
                    {ord.items
                      .map((i) => `${i.quantity.toLocaleString('fa-IR')}× ${i.title}`)
                      .join('، ')}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-xs text-[#7C5C54]">
                    <span>{ord.paymentMethod}</span>
                    <span className="font-extrabold text-[#4A0D0E] tabular-nums">
                      {formatToman(ord.totalToman)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Room Sizing Consultation */}
        <div className="mt-7 pt-6 border-t border-[#4A0D0E]/12">
          <h3 className="font-display text-base font-extrabold text-[#4A0D0E]">
            درخواست مشاوره چیدمان و انتخاب ابعاد
          </h3>
          {submitted ? (
            <div className="mt-3 p-4 rounded-2xl bg-[#4A0D0E]/10 text-[#4A0D0E] flex items-start gap-3 text-xs leading-relaxed">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#D97A2B]" />
              <span>
                درخواست شما با موفقیت ثبت شد. کارشناس فرش مهدیس کاشان پیشنهادهای متناسب با فضای منزل شما را ارسال خواهد کرد.
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-3 space-y-3">
              <input
                type="text"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="شماره تماس یا ایمیل شما"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FDFBF7] border border-[#4A0D0E]/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40"
              />
              <input
                type="text"
                value={roomDimensions}
                onChange={(e) => setRoomDimensions(e.target.value)}
                placeholder="ابعاد فضا یا مبلمان (مثلاً پذیرایی ۴×۶ متر)"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FDFBF7] border border-[#4A0D0E]/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40"
              />
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="طیف رنگی یا طرح مدنظر (اختیاری)"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FDFBF7] border border-[#4A0D0E]/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#4A0D0E] hover:bg-[#631618] text-[#F7F2E7] text-xs font-bold transition-colors cursor-pointer"
              >
                ثبت درخواست مشاوره رایگان
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
