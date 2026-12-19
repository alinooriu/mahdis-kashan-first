import {useState, type FC} from 'react';
import {Sparkles} from 'lucide-react';

interface CarpetImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
  objectFit?: 'cover' | 'contain';
}

export const CarpetImage: FC<CarpetImageProps> = ({
  src,
  alt,
  title,
  className = '',
  objectFit = 'cover',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F7F2E7] to-[#E2D3BA] text-[#4A0D0E] p-6 text-center ${className}`}
      >
        <Sparkles className="w-6 h-6 text-[#D97A2B] mb-2" />
        <span className="text-xs font-bold text-[#4A0D0E]">{title ?? alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`${objectFit === 'contain' ? 'object-contain' : 'object-cover'} ${className}`}
    />
  );
};
