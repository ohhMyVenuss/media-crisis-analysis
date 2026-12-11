import { useEffect, useState } from 'react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

export function HeroRadarVisual() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <div className="flex items-center justify-center">
      <div className="h-[345px] w-full max-w-[490px] sm:h-[420px]">
        <DotLottieReact
          src="/animations/hero-social.lottie"
          loop={!prefersReducedMotion}
          autoplay={!prefersReducedMotion}
          className="h-full w-full"
        />
      </div>
    </div>
  );
}
