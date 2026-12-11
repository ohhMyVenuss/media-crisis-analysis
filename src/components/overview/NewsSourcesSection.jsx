import { useState } from 'react';
import { Newspaper, ShieldCheck } from 'lucide-react';
import { NEWS_SOURCES } from '../../data/newsSources';
import { useScrollReplay } from '../../hooks/useScrollReplay';

function SourceLogoCell({ source }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(source.logoSrc) && !imgFailed;

  return (
    <div className="group flex flex-col items-center justify-center border-b border-r border-[#E2E8F0] bg-white px-5 py-7 text-center transition-colors duration-200 hover:bg-[#F8FAFC]">
      <div className="flex h-9 items-center justify-center">
        {showImage ? (
          <img
            src={source.logoSrc}
            alt={source.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className={`${source.heightClass || 'h-7'} w-auto object-contain opacity-75 grayscale transition-all duration-200 group-hover:opacity-100 group-hover:grayscale-0`}
          />
        ) : (
          <span
            className={`select-none text-[#475569] transition-colors duration-200 group-hover:text-[#123458] ${
              source.wordmarkStyle || 'font-heading text-lg font-bold'
            }`}
          >
            {source.name}
          </span>
        )}
      </div>

      <span className="mt-2 font-mono text-[11px] text-[#475569]/80 transition-colors duration-200 group-hover:text-[#4E8D9C]">
        {source.domain}
      </span>
      <span className="mt-1 rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[10px] font-medium text-[#475569] transition-colors duration-200 group-hover:bg-[#4E8D9C]/15 group-hover:text-[#123458]">
        {source.category}
      </span>
    </div>
  );
}

export function NewsSourcesSection() {
  const { ref: sectionRef, isVisible, reducedMotion } = useScrollReplay(0.15);

  const revealStyle = reducedMotion
    ? undefined
    : isVisible
      ? {
          transitionDuration: '600ms',
          transitionDelay: '0ms',
          transitionTimingFunction: 'ease-out',
        }
      : {
          transitionDuration: '0ms',
          transitionDelay: '0ms',
        };

  return (
    <section
      ref={sectionRef}
      aria-label="Nguồn báo chí chính thống đang thu thập"
      className="border-y border-[#E2E8F0] bg-white py-16 md:py-20"
    >
      <div
        style={revealStyle}
        className={`mx-auto max-w-7xl px-4 transition-[opacity,transform] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none sm:px-6 lg:px-8 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        {/* Header */}
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
            NGUỒN TIN CHÍNH THỐNG
          </p>
          <h2 className="mt-2 text-balance font-heading text-2xl font-bold tracking-tight text-[#123458] md:text-3xl">
            Tổng hợp đa luồng từ các cơ quan báo chí uy tín
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#475569] md:text-base">
            Mỗi bản tin đều được đối chiếu nguồn gốc, lọc trùng lặp và kiểm chứng chéo trước khi
            phát cảnh báo.
          </p>
        </div>

        {/* Editorial Logo Cloud Grid */}
        <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border-l border-t border-[#E2E8F0]">
          <div className="grid grid-cols-2 sm:grid-cols-4">
            {NEWS_SOURCES.map((source) => (
              <SourceLogoCell key={source.id} source={source} />
            ))}
          </div>
        </div>

        {/* Trust strip */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#475569]">
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#85C79A]" aria-hidden="true" />
            <span>Đồng bộ tự động mỗi 5 phút</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#4E8D9C]" strokeWidth={1.75} aria-hidden="true" />
            <span>Chỉ thu thập nguồn báo chí chính thống</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Newspaper className="h-3.5 w-3.5 text-[#C18652]" strokeWidth={1.75} aria-hidden="true" />
            <span>Phân loại Đô thị &amp; Thương hiệu song song</span>
          </span>
        </div>
      </div>
    </section>
  );
}
