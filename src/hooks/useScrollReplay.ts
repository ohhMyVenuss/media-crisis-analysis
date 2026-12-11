import { useEffect, useRef, useState } from 'react';

export function useScrollReplay<T extends HTMLElement = HTMLDivElement>(enterThreshold = 0.15) {
  const ref = useRef<T | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [isVisible, setIsVisible] = useState<boolean>(reducedMotion);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setIsVisible(true);
      return undefined;
    }

    const node = ref.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return undefined;
    }

    const thresholds = Array.from(new Set([0, 0.05, enterThreshold])).sort((a, b) => a - b);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const requiredRatio =
            entry.boundingClientRect.height > window.innerHeight * 0.85 ? 0.05 : enterThreshold;

          if (entry.isIntersecting && entry.intersectionRatio >= requiredRatio) {
            setIsVisible(true);
          } else if (!entry.isIntersecting) {
            setIsVisible(false);
          }
        }
      },
      { threshold: thresholds }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [enterThreshold, reducedMotion]);

  return {
    ref,
    isVisible: reducedMotion ? true : isVisible,
    reducedMotion,
  };
}
