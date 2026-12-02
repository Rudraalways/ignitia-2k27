import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface FestImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function FestImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: FestImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-zinc-900 via-zinc-800 to-amber-950 flex flex-col items-center justify-center p-6 text-center text-white"
      >
        <Sparkles className="w-7 h-7 text-amber-400 mb-2" />
        <span className="font-display text-sm font-semibold tracking-tight text-zinc-100">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
