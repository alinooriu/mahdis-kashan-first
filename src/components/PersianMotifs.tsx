import type {FC} from 'react';

export const HeroArabesqueBackdrop: FC = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 800 800"
    fill="none"
    className="pointer-events-none select-none w-full h-full"
  >
    <g stroke="#4A0D0E" strokeWidth="1.15" opacity="0.16">
      <circle cx="400" cy="400" r="355" strokeDasharray="4 6" />
      <circle cx="400" cy="400" r="310" />
      <circle cx="400" cy="400" r="245" strokeDasharray="2 5" />
      {Array.from({length: 16}).map((_, idx) => {
        const angle = (idx * 360) / 16;
        return (
          <g key={idx} transform={`rotate(${angle} 400 400)`}>
            <path d="M400 72 C422 128, 434 176, 400 228 C366 176, 378 128, 400 72 Z" />
            <path d="M400 112 C414 152, 418 184, 400 218 C382 184, 386 152, 400 112 Z" />
            <circle cx="400" cy="60" r="4" />
          </g>
        );
      })}
    </g>
  </svg>
);

export const CornerArabesqueMotif: FC = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 320 320"
    fill="none"
    className="pointer-events-none select-none w-full h-full"
  >
    <g stroke="#4A0D0E" strokeWidth="1" opacity="0.14">
      <circle cx="40" cy="280" r="210" />
      <circle cx="40" cy="280" r="165" strokeDasharray="3 5" />
      {Array.from({length: 12}).map((_, idx) => {
        const angle = -90 + idx * 15;
        return (
          <g key={idx} transform={`rotate(${angle} 40 280)`}>
            <path d="M40 90 C54 130, 58 165, 40 205 C22 165, 26 130, 40 90 Z" />
          </g>
        );
      })}
    </g>
  </svg>
);

export const OrangeFlourishOval: FC = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 260 76"
    fill="none"
    className="pointer-events-none absolute -inset-x-3 -inset-y-1.5 w-[calc(100%+1.5rem)] h-[calc(100%+0.75rem)]"
    preserveAspectRatio="none"
  >
    <path
      d="M14 42 C10 16, 76 5, 146 7 C216 9, 250 25, 246 45 C242 64, 178 70, 108 68 C42 66, 11 54, 19 32"
      stroke="#D97A2B"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M28 69 C88 73, 168 72, 226 65"
      stroke="#D97A2B"
      strokeWidth="1.6"
      strokeLinecap="round"
      opacity="0.7"
    />
  </svg>
);
