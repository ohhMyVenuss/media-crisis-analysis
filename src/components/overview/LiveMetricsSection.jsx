import { useEffect, useRef, useState } from 'react';

const DURATION_MS = 1400;

function easeOutExpo(t) {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function formatMetricNumber(val, decimals, suffix) {
  const safeVal = Number.isFinite(val) ? val : 0;
  if (decimals > 0) {
    return `${safeVal.toFixed(decimals)}${suffix}`;
  }
  return `${Math.round(safeVal).toLocaleString('en-US')}${suffix}`;
}

export function AnimatedMetricValue({ value, decimals = 0, suffix = '' }) {
  const targetValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  const elementRef = useRef(null);
  const currentValueRef = useRef(0);
  const [hasEntered, setHasEntered] = useState(false);
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const node = elementRef.current;
    if (!node || hasEntered) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasEntered]);

  useEffect(() => {
    if (!hasEntered) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      currentValueRef.current = targetValue;
      setDisplayValue(targetValue);
      return undefined;
    }

    const startValue = currentValueRef.current;
    if (startValue === targetValue) {
      setDisplayValue(targetValue);
      return undefined;
    }

    let rafId = 0;
    let startTime = null;

    const step = (timestamp) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / DURATION_MS, 1);
      const eased = easeOutExpo(progress);
      const nextValue = startValue + (targetValue - startValue) * eased;

      currentValueRef.current = nextValue;
      setDisplayValue(nextValue);

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        currentValueRef.current = targetValue;
        setDisplayValue(targetValue);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [hasEntered, targetValue]);

  return (
    <span ref={elementRef} className="inline-block tabular-nums">
      {formatMetricNumber(hasEntered ? displayValue : 0, decimals, suffix)}
    </span>
  );
}

export function LiveMetricsSection({ summary }) {
  const metrics = [
    {
      label: 'Tổng bài đã thu thập',
      value: summary?.total_articles ?? 0,
      decimals: 0,
      suffix: '',
      sublabel: 'Báo chí chính thống',
      accent: 'text-slate-900',
    },
    {
      label: 'Cảnh báo ≥ 7 điểm',
      value: summary?.crisis_count ?? 0,
      decimals: 0,
      suffix: '',
      sublabel: 'Mức rủi ro cao',
      accent: 'text-amber-600',
    },
    {
      label: 'Tốc độ AI Local TB',
      value: summary?.avg_local_latency_sec ?? 0,
      decimals: 1,
      suffix: 's',
      sublabel: 'Ollama cục bộ',
      accent: 'text-blue-600',
    },
    {
      label: 'Thẩm định Gemini API',
      value: summary?.avg_cloud_latency_sec ?? 0,
      decimals: 1,
      suffix: 's',
      sublabel: 'Đối chiếu hai tầng',
      accent: 'text-emerald-600',
    },
  ];

  return (
    <section
      id="live-metrics"
      aria-label="Số liệu vận hành thời gian thực"
      className="border-b border-slate-200/80 bg-white py-16 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-slate-200/80">
          {metrics.map((m) => (
            <div key={m.label} className="text-left lg:px-8 first:lg:pl-0 last:lg:pr-0">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                {m.label}
              </p>
              <p
                className={`mt-2 font-mono text-4xl font-bold tracking-tight tabular-nums md:text-5xl ${m.accent}`}
              >
                <AnimatedMetricValue value={m.value} decimals={m.decimals} suffix={m.suffix} />
              </p>
              <p className="mt-1 text-xs text-slate-400">{m.sublabel}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
