import {useState, useRef, useEffect, type FC, type FormEvent} from 'react';
import {CheckCircle2, Package, Send, Sparkles, X} from 'lucide-react';
import {formatToman} from '../data/carpets';
import type {OrderRecord} from '../types/carpet';

interface ConciergeModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: OrderRecord[];
}

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export const ConciergeModal: FC<ConciergeModalProps> = ({
  isOpen,
  onClose,
  orders,
}) => {
  /* Consultation form state */
  const [roomDimensions, setRoomDimensions] = useState('');
  const [colorPreference, setColorPreference] = useState('');

  /* Chat state */
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  /* Newsletter / callback state */
  const [contactEmail, setContactEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subscribeError, setSubscribeError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    chatEndRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [messages, isOpen]);

  if (!isOpen) return null;

  /* ---------------------------------------------------------------- */
  /*  AI concierge chat                                               */
  /* ---------------------------------------------------------------- */

  const sendMessage = async (e: FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {role: 'user', text};
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setChatInput('');
    setIsLoading(true);
    setChatError(null);

    try {
      /* Build history in Gemini format (exclude the latest user message) */
      const history = messages.map((m) => ({
        role: m.role,
        parts: [{text: m.text}],
      }));

      const res = await fetch('/api/concierge', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          message: text,
          roomDimensions: roomDimensions.trim() || undefined,
          colorPreference: colorPreference.trim() || undefined,
          history,
        }),
      });

      const data = (await res.json()) as {reply?: string; error?: string};

      if (!res.ok || data.error) {
        setChatError(data.error ?? 'خطا در دریافت پاسخ. لطفاً دوباره تلاش کنید.');
      } else {
        setMessages([...nextMessages, {role: 'model', text: data.reply ?? ''}]);
      }
    } catch {
      setChatError('خطا در ارتباط با سرور. اتصال اینترنت خود را بررسی کنید.');
    } finally {
      setIsLoading(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Newsletter subscribe via API                                     */
  /* ---------------------------------------------------------------- */

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!contactEmail.trim()) return;
    setSubscribeError(null);
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({contact: contactEmail.trim()}),
      });
      const data = (await res.json()) as {success?: boolean; error?: string};
      if (!res.ok || data.error) {
        setSubscribeError(data.error ?? 'خطا در ثبت درخواست.');
      } else {
        setSubscribed(true);
        setContactEmail('');
      }
    } catch {
      setSubscribeError('خطا در ارتباط با سرور.');
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Render                                                           */
  /* ---------------------------------------------------------------- */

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
        className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto bg-[#F7F2E7] rounded-3xl p-7 sm:p-8 shadow-2xl border border-[#4A0D0E]/15 flex flex-col gap-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پنجره مشاوره"
          className="absolute top-5 left-5 w-9 h-9 rounded-full border border-[#4A0D0E]/15 bg-[#FDFBF7] flex items-center justify-center text-[#6E4E46] hover:text-[#4A0D0E] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div>
          <h2 className="font-display text-2xl font-extrabold text-[#4A0D0E]">
            سفارش‌ها و مشاوره اختصاصی
          </h2>
          <p className="mt-1.5 text-sm text-[#6E4E46]">
            سفارش‌های خود را پیگیری کنید یا با مشاور هوشمند مهدیس کاشان گفتگو کنید.
          </p>
        </div>

        {/* ── Recent Orders ─────────────────────────────────────── */}
        <div>
          <h3 className="text-xs font-bold text-[#7C5C54]">سفارش‌های اخیر</h3>
          {orders.length === 0 ? (
            <div className="mt-2.5 p-4 rounded-2xl bg-[#EFE6D5] border border-[#4A0D0E]/10 flex items-center gap-3 text-xs text-[#6E4E46]">
              <Package className="w-4 h-4 text-[#7C5C54] shrink-0" />
              <span>هنوز سفارشی ثبت نشده است.</span>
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

        {/* ── AI Chat ───────────────────────────────────────────── */}
        <div className="border-t border-[#4A0D0E]/12 pt-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-4 h-4 text-[#D97A2B] shrink-0" />
            <h3 className="font-display text-base font-extrabold text-[#4A0D0E]">
              مشاور هوشمند چیدمان و فرش
            </h3>
          </div>

          {/* Context hints (optional) */}
          <div className="grid grid-cols-2 gap-2.5 mb-4">
            <div>
              <label className="block text-xs font-bold text-[#4A0D0E] mb-1">
                ابعاد فضا (اختیاری)
              </label>
              <input
                type="text"
                value={roomDimensions}
                onChange={(e) => setRoomDimensions(e.target.value)}
                placeholder="مثلاً ۴×۶ متر"
                className="w-full px-3 py-2 text-xs bg-[#FDFBF7] border border-[#4A0D0E]/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A0D0E] mb-1">
                رنگ / سبک (اختیاری)
              </label>
              <input
                type="text"
                value={colorPreference}
                onChange={(e) => setColorPreference(e.target.value)}
                placeholder="مثلاً کرم و طلایی"
                className="w-full px-3 py-2 text-xs bg-[#FDFBF7] border border-[#4A0D0E]/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40"
              />
            </div>
          </div>

          {/* Chat messages */}
          <div className="min-h-[160px] max-h-[280px] overflow-y-auto flex flex-col gap-3 p-4 rounded-2xl bg-[#FDFBF7] border border-[#4A0D0E]/12 mb-3">
            {messages.length === 0 && (
              <p className="text-xs text-[#7C5C54] text-center mt-8">
                سوال خود درباره انتخاب فرش یا ابعاد مناسب فضا را بپرسید.
              </p>
            )}
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#4A0D0E] text-[#F7F2E7] rounded-bl-sm'
                      : 'bg-[#EFE6D5] text-[#4A0D0E] rounded-br-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-[#EFE6D5] px-4 py-2.5 rounded-2xl rounded-br-sm">
                  <span className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-[#D97A2B] animate-bounce"
                        style={{animationDelay: `${i * 0.15}s`}}
                      />
                    ))}
                  </span>
                </div>
              </div>
            )}
            {chatError && (
              <p className="text-xs text-red-700 bg-red-50 px-3 py-2 rounded-xl border border-red-200">
                {chatError}
              </p>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat input */}
          <form onSubmit={sendMessage} className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={isLoading}
              placeholder="سوال خود را بنویسید..."
              aria-label="پیام به مشاور"
              className="flex-1 px-3.5 py-2.5 text-sm bg-[#FDFBF7] border border-[#4A0D0E]/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !chatInput.trim()}
              aria-label="ارسال پیام"
              className="w-10 h-10 rounded-xl bg-[#D97A2B] hover:bg-[#BC631B] flex items-center justify-center text-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* ── Newsletter / Callback ─────────────────────────────── */}
        <div className="border-t border-[#4A0D0E]/12 pt-6">
          <h3 className="font-display text-sm font-extrabold text-[#4A0D0E]">
            اطلاع‌رسانی کلکسیون‌های جدید
          </h3>
          {subscribed ? (
            <div className="mt-3 p-4 rounded-2xl bg-[#4A0D0E]/10 text-[#4A0D0E] flex items-start gap-3 text-xs leading-relaxed">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#D97A2B]" />
              <span>
                با موفقیت ثبت شدید. هنگام عرضه کلکسیون‌های جدید مطلع خواهید شد.
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="mt-3 flex gap-2">
              <input
                type="text"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="شماره تماس یا ایمیل"
                aria-label="شماره تماس یا ایمیل"
                className="flex-1 min-w-0 px-3.5 py-2.5 text-xs bg-[#FDFBF7] border border-[#4A0D0E]/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D97A2B]/40"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#D97A2B] hover:bg-[#BC631B] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                ثبت
              </button>
            </form>
          )}
          {subscribeError && (
            <p className="mt-2 text-xs text-red-700">{subscribeError}</p>
          )}
        </div>
      </div>
    </div>
  );
};
