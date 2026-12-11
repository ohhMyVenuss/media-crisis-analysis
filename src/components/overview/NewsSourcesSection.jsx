import { useState } from 'react';
import { ArrowUpRight, ExternalLink, Newspaper, ShieldCheck } from 'lucide-react';
import { NEWS_SOURCES } from '../../data/newsSources';
import { useScrollReplay } from '../../hooks/useScrollReplay';

function SourceLogoCell({ source, isActive, onSelect }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(source.logoSrc) && !imgFailed;

  return (
    <button
      type="button"
      onClick={() => onSelect(source)}
      aria-pressed={isActive}
      className={`group relative flex w-full cursor-pointer flex-col items-center justify-center border-b border-r border-[#E2E8F0] px-5 py-7 text-center transition-all duration-200 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#4E8D9C] ${
        isActive
          ? 'bg-[#4E8D9C]/[0.09] ring-1 ring-inset ring-[#123458]/40'
          : 'bg-white hover:bg-[#F8FAFC] hover:ring-1 hover:ring-inset hover:ring-[#4E8D9C]/45'
      }`}
    >
      {/* Top accent bar on hover / active */}
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[2.5px] origin-center transition-transform duration-200 ${
          isActive
            ? 'scale-x-100 bg-[#123458]'
            : 'scale-x-0 bg-[#4E8D9C] group-hover:scale-x-100'
        }`}
      />

      {/* Corner status / interaction indicator */}
      <span
        aria-hidden="true"
        className="absolute right-3 top-3 flex items-center justify-center"
      >
        {isActive ? (
          <span className="h-2 w-2 rounded-full bg-[#85C79A]" />
        ) : (
          <ArrowUpRight
            className="h-3.5 w-3.5 -translate-x-0.5 translate-y-0.5 text-[#4E8D9C] opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
            strokeWidth={1.75}
          />
        )}
      </span>

      <div className="flex h-9 items-center justify-center">
        {showImage ? (
          <img
            src={source.logoSrc}
            alt={source.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className={`${source.heightClass || 'h-7'} w-auto object-contain transition-all duration-200 ${
              isActive
                ? 'scale-[1.04] opacity-100 grayscale-0'
                : 'opacity-75 grayscale group-hover:scale-[1.04] group-hover:opacity-100 group-hover:grayscale-0'
            }`}
          />
        ) : (
          <span
            className={`select-none transition-all duration-200 ${
              isActive
                ? 'scale-[1.04] text-[#123458]'
                : 'text-[#475569] group-hover:scale-[1.04] group-hover:text-[#123458]'
            } ${source.wordmarkStyle || 'font-heading text-lg font-bold'}`}
          >
            {source.name}
          </span>
        )}
      </div>

      <span
        className={`mt-2 font-mono text-[11px] transition-colors duration-200 ${
          isActive ? 'text-[#4E8D9C]' : 'text-[#475569]/80 group-hover:text-[#4E8D9C]'
        }`}
      >
        {source.domain}
      </span>
      <span
        className={`mt-1 rounded-full px-2.5 py-0.5 text-[10px] font-medium transition-colors duration-200 ${
          isActive
            ? 'bg-[#4E8D9C]/20 text-[#123458]'
            : 'bg-[#F1F5F9] text-[#475569] group-hover:bg-[#4E8D9C]/15 group-hover:text-[#123458]'
        }`}
      >
        {source.category}
      </span>
    </button>
  );
}

export function NewsSourcesSection() {
  const { ref: sectionRef, isVisible, reducedMotion } = useScrollReplay(0.15);
  const [selectedSourceId, setSelectedSourceId] = useState(null);

  const selectedSource = NEWS_SOURCES.find((s) => s.id === selectedSourceId) || null;

  const handleSelectSource = (source) => {
    setSelectedSourceId((prev) => (prev === source.id ? null : source.id));
  };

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
          <h2 className="mt-2 text-balance font-heading text-3xl font-bold tracking-tight text-[#123458] md:text-4xl">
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
              <SourceLogoCell
                key={source.id}
                source={source}
                isActive={selectedSourceId === source.id}
                onSelect={handleSelectSource}
              />
            ))}
          </div>
        </div>

        {/* Selected source detail strip on click */}
        {selectedSource && (
          <div
            aria-live="polite"
            className="mx-auto mt-4 flex max-w-5xl flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#85C79A]" aria-hidden="true" />
              <span className="font-heading text-sm font-bold text-[#123458]">
                {selectedSource.name}
              </span>
              <span className="rounded-full bg-[#4E8D9C]/15 px-2.5 py-0.5 font-medium text-[#123458]">
                {selectedSource.category}
              </span>
              <span className="text-[#475569]">
                · Thu thập RSS tự động mỗi 5 phút
              </span>
            </div>

            <a
              href={`https://${selectedSource.domain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#123458] px-3 py-1.5 font-semibold text-white transition-colors hover:bg-[#4E8D9C]"
            >
              <span>Mở {selectedSource.domain}</span>
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        )}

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
