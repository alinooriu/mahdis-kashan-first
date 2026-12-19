import type {FC} from 'react';
import {Play, Ruler} from 'lucide-react';
import {
  BRAND_ADVANTAGES,
  MAHDIS_LOGO_IMAGE,
  SHOWROOM_STORY_IMAGE,
} from '../data/carpets';
import {CarpetImage} from './CarpetImage';

interface StorySectionProps {
  onOpenWatchVideo: () => void;
  onOpenCustomOrder: () => void;
}

export const StorySection: FC<StorySectionProps> = ({
  onOpenWatchVideo,
  onOpenCustomOrder,
}) => {
  return (
    <section
      id="story"
      className="py-16 lg:py-24 border-t border-[#4A0D0E]/12 bg-[#EFE6D5]/65"
    >
      <div id="craftsmanship" className="max-w-[1280px] mx-auto px-6 lg:px-10">
        {/* 2-Column Editorial Brand Story Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Showroom & Heritage Visual */}
          <div className="lg:col-span-5 relative rounded-3xl overflow-hidden bg-[#4A0D0E]/10 min-h-[360px]">
            <CarpetImage
              src={SHOWROOM_STORY_IMAGE}
              alt="نمایشگاه فرش و دکوراسیون منزل مهدیس کاشان"
              title="گالری مهدیس کاشان"
              className="w-full h-full object-cover lg:h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2A0607]/85 via-[#2A0607]/20 to-transparent" />

            <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-end justify-between gap-4 text-[#F7F2E7]">
              <div>
                <p className="text-xs font-medium text-[#E2D3BA]">
                  نمایندگی رسمی مهدیس کاشان · سراسر ایران
                </p>
                <p className="mt-1 font-display text-lg font-extrabold">
                  زیبایی انتخاب، آرامش خانه
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenWatchVideo}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F7F2E7] text-[#4A0D0E] text-xs font-bold hover:bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-[#D97A2B] text-[#D97A2B]" />
                <span>معرفی فرآیند تولید</span>
              </button>
            </div>
          </div>

          {/* Exact Brand Story Prose */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="flex items-center gap-3">
              <img
                src={MAHDIS_LOGO_IMAGE}
                alt="لوگوی برند مهدیس کاشان"
                className="w-12 h-12 rounded-xl object-cover border border-[#4A0D0E]/20 shadow-xs bg-[#F7F2E7]"
              />
              <div>
                <p className="text-xs font-bold text-[#D97A2B]">
                  داستان برند مهدیس کاشان
                </p>
                <p className="text-xs text-[#6E4E46]">
                  نمایندگی فرش مهدیس کاشان و محصولات منتخب دکوراسیون منزل
                </p>
              </div>
            </div>

            <h2 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#4A0D0E] text-balance">
              زیبایی خانه، از انتخابی متفاوت آغاز می‌شود.
            </h2>

            <div className="mt-5 space-y-3.5 text-sm sm:text-[15px] text-[#5C3D36] leading-relaxed">
              <p>
                خانه جایی است که زیبایی، آرامش و خاطرات زندگی در کنار یکدیگر شکل می‌گیرند. انتخاب وسایل خانه، تنها خرید یک محصول نیست؛ انتخاب بخشی از فضایی است که هر روز در آن زندگی می‌کنیم.
              </p>
              <p>
                <strong className="font-bold text-[#4A0D0E]">مهدیس کاشان</strong> با هدف ارائه مجموعه‌ای متنوع از محصولات فرش و دکوراسیون منزل، تلاش می‌کند تجربه‌ای متفاوت از انتخاب و خرید را برای مشتریان فراهم کند. این مجموعه به‌عنوان نمایندگی فرش مهدیس کاشان، از فرش‌های ماشینی با طرح‌ها و رنگ‌بندی‌های گوناگون گرفته تا موکت، کناره، قالیچه و فرش‌های سفارشی را در اختیار مشتریان قرار می‌دهد و در کنار آن، محصولات منتخب دکوراسیون شامل تخت، سرویس چوب و مبلمان را نیز عرضه می‌کند.
              </p>
              <p>
                یکی از ویژگی‌های متمایز مهدیس کاشان، امکان سفارش فرش با طرح انتخابی و ابعاد دلخواه مشتری است. ارتباط مستقیم با کارخانه، امکان خرید اقساطی و ضمانت ۱۰ ساله محصولات فرش، بخشی از تعهد ما برای خلق فضایی زیباتر، گرم‌تر و هماهنگ‌تر با سلیقه هر خانواده است.
              </p>
            </div>

            <div className="mt-6 pt-5 border-t border-[#4A0D0E]/12 flex flex-wrap items-center justify-between gap-4">
              <p className="font-display text-base font-extrabold text-[#4A0D0E]">
                مهدیس کاشان؛ زیبایی انتخاب، آرامش خانه.
              </p>

              <button
                type="button"
                onClick={onOpenCustomOrder}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D97A2B] hover:bg-[#BC631B] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>ثبت سفارش فرش با ابعاد دلخواه</span>
              </button>
            </div>
          </div>
        </div>

        {/* 6 Competitive Advantages Grid */}
        <div className="mt-14 pt-12 border-t border-[#4A0D0E]/12">
          <div className="mb-8">
            <p className="text-xs font-bold text-[#D97A2B]">چرا مهدیس کاشان</p>
            <h3 className="mt-1 font-display text-2xl font-extrabold text-[#4A0D0E]">
              تعهد ما در کیفیت، اصالت و آرامش خرید
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {BRAND_ADVANTAGES.map((adv, idx) => (
              <div
                key={adv.title}
                className="p-6 rounded-2xl bg-[#FDFBF7] border border-[#4A0D0E]/12"
              >
                <span className="font-mono text-xs font-bold text-[#D97A2B] tabular-nums">
                  ۰{(idx + 1).toLocaleString('fa-IR')}
                </span>
                <h4 className="mt-2 font-display text-base font-extrabold text-[#4A0D0E]">
                  {adv.title}
                </h4>
                <p className="mt-2 text-xs text-[#6E4E46] leading-relaxed">
                  {adv.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
