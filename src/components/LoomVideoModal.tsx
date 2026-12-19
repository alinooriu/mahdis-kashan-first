import {useEffect, useState, type FC} from 'react';
import {Pause, Play, RotateCcw, X} from 'lucide-react';
import {LOOM_CHAPTERS, SHOWROOM_STORY_IMAGE} from '../data/carpets';
import {CarpetImage} from './CarpetImage';

interface LoomVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoomVideoModal: FC<LoomVideoModalProps> = ({isOpen, onClose}) => {
  const [chapterIndex, setChapterIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setChapterIndex(0);
      setProgress(0);
      setIsPlaying(true);
      return;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !isPlaying) return;
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setChapterIndex((idx) => (idx + 1) % LOOM_CHAPTERS.length);
          return 0;
        }
        return prev + 2;
      });
    }, 110);
    return () => window.clearInterval(interval);
  }, [isOpen, isPlaying]);

  if (!isOpen) return null;

  const currentChapter = LOOM_CHAPTERS[chapterIndex];

  const handleSelectChapter = (idx: number) => {
    setChapterIndex(idx);
    setProgress(0);
    setIsPlaying(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="معرفی کارخانه و نمایشگاه مهدیس کاشان"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2A0607]/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl bg-[#2A0607] text-[#F7F2E7] rounded-3xl overflow-hidden shadow-2xl border border-[#F7F2E7]/15"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پنجره معرفی"
          className="absolute top-4 left-4 z-20 w-10 h-10 rounded-full bg-black/50 border border-white/15 flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Documentary Viewport */}
        <div className="relative aspect-[16/9] bg-black overflow-hidden">
          <div
            style={{
              transform: `scale(${1 + (progress / 100) * 0.06})`,
            }}
            className="w-full h-full transition-transform duration-200 ease-linear"
          >
            <CarpetImage
              src={SHOWROOM_STORY_IMAGE}
              alt="نمایشگاه و کلکسیون مهدیس کاشان"
              className="w-full h-full object-cover opacity-85"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#240506] via-[#240506]/45 to-black/20" />

          {/* Chapter Narration Overlay */}
          <div className="absolute bottom-6 left-6 right-6 sm:bottom-8 sm:left-8 sm:right-8">
            <div className="flex items-center gap-3 text-xs text-[#F3A869] font-semibold">
              <span>بخش {currentChapter.number}</span>
              <span aria-hidden="true">·</span>
              <span>{currentChapter.duration}</span>
            </div>
            <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-[#F7F2E7]">
              {currentChapter.title}
            </h3>
            <p className="mt-2 text-sm text-[#EFE6D5] max-w-2xl leading-relaxed">
              {currentChapter.summary}
            </p>
            <p className="mt-3 text-xs text-[#E2D3BA]/80">
              {currentChapter.detail}
            </p>

            {/* Playback & Scrubber Controls */}
            <div className="mt-5 flex items-center gap-4">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'توقف' : 'پخش'}
                className="w-10 h-10 rounded-full bg-[#D97A2B] hover:bg-[#BC631B] flex items-center justify-center text-white cursor-pointer shrink-0 transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4 fill-white" />
                )}
              </button>

              <div className="flex-1 grid grid-cols-4 gap-2">
                {LOOM_CHAPTERS.map((ch, idx) => {
                  const isCurrent = idx === chapterIndex;
                  const fillPct = idx < chapterIndex ? 100 : isCurrent ? progress : 0;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleSelectChapter(idx)}
                      className="text-right group cursor-pointer"
                    >
                      <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
                        <div
                          style={{width: `${fillPct}%`}}
                          className="h-full bg-[#D97A2B] transition-[width] duration-100"
                        />
                      </div>
                      <span
                        className={`mt-1.5 block text-[11px] truncate ${
                          isCurrent
                            ? 'text-white font-bold'
                            : 'text-[#E2D3BA]/70 group-hover:text-white'
                        }`}
                      >
                        {ch.number}. {ch.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => handleSelectChapter(0)}
                aria-label="پخش از ابتدا"
                className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-[#E2D3BA] hover:text-white cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
