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
      <div className="h-[380px] w-full max-w-[540px] sm:h-[470px] lg:scale-110">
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
