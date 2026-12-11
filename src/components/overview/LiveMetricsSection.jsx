import { useEffect, useRef, useState } from 'react';
import { useScrollReplay } from '../../hooks/useScrollReplay';

const DURATION_MS = 1350;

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

export function AnimatedMetricValue({
  value,
  decimals = 0,
  suffix = '',
  isVisible: controlledVisible,
  reducedMotion: controlledReducedMotion,
}) {
  const targetValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  const fallback = useScrollReplay(0.35);
  const isVisible = controlledVisible !== undefined ? controlledVisible : fallback.isVisible;
  const reducedMotion =
    controlledReducedMotion !== undefined ? controlledReducedMotion : fallback.reducedMotion;

  const currentValueRef = useRef(0);
  const [displayValue, setDisplayValue] = useState(reducedMotion ? targetValue : 0);

  useEffect(() => {
    if (!isVisible) {
      currentValueRef.current = 0;
      setDisplayValue(0);
      return undefined;
    }

    if (reducedMotion) {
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
  }, [isVisible, targetValue, reducedMotion]);

  return (
    <span
      ref={controlledVisible === undefined ? fallback.ref : undefined}
      className="inline-block tabular-nums"
    >
      {formatMetricNumber(isVisible ? displayValue : 0, decimals, suffix)}
    </span>
  );
}

export function LiveMetricsSection({ summary }) {
  const { ref: sectionRef, isVisible, reducedMotion } = useScrollReplay(0.35);

  const metrics = [
    {
      label: 'Tổng bài đã thu thập',
      value: summary?.total_articles ?? 0,
      decimals: 0,
      suffix: '',
      sublabel: 'Báo chí chính thống',
      accent: 'text-[#123458]',
    },
    {
      label: 'Cảnh báo ≥ 7 điểm',
      value: summary?.crisis_count ?? 0,
      decimals: 0,
      suffix: '',
      sublabel: 'Mức rủi ro cao',
      accent: 'text-[#C18652]',
    },
    {
      label: 'Tốc độ AI Local TB',
      value: summary?.avg_local_latency_sec ?? 0,
      decimals: 1,
      suffix: 's',
      sublabel: 'AI lọc cục bộ',
      accent: 'text-[#4E8D9C]',
    },
    {
      label: 'Thẩm định Gemini API',
      value: summary?.avg_cloud_latency_sec ?? 0,
      decimals: 1,
      suffix: 's',
      sublabel: 'Đối chiếu hai tầng',
      accent: 'text-[#123458]',
      dot: true,
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="live-metrics"
      aria-label="Số liệu vận hành thời gian thực"
      className="border-y border-[#E2E8F0] bg-white py-16 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#E2E8F0]">
          {metrics.map((m, idx) => {
            const transitionStyle = reducedMotion
              ? undefined
              : isVisible
                ? {
                    transitionDuration: '650ms',
                    transitionDelay: `${idx * 90}ms`,
                    transitionTimingFunction: 'ease-out',
                  }
                : {
                    transitionDuration: '0ms',
                    transitionDelay: '0ms',
                  };

            return (
              <div
                key={m.label}
                style={transitionStyle}
                className={`text-left transition-[opacity,transform] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none lg:px-8 first:lg:pl-0 last:lg:pr-0 ${
                  isVisible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
                }`}
              >
                <p className="text-xs font-medium uppercase tracking-wider text-[#475569]">
                  {m.label}
                </p>
                <p
                  className={`mt-2 font-mono text-4xl font-bold tracking-tight tabular-nums md:text-5xl ${m.accent}`}
                >
                  <AnimatedMetricValue
                    value={m.value}
                    decimals={m.decimals}
                    suffix={m.suffix}
                    isVisible={isVisible}
                    reducedMotion={reducedMotion}
                  />
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#475569]">
                  {m.dot && (
                    <span className="h-2 w-2 rounded-full bg-[#85C79A]" aria-hidden="true" />
                  )}
                  <span>{m.sublabel}</span>
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
