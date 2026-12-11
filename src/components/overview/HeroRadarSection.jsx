import { ArrowDown, ArrowRight, Building2, MapPin, Radio } from 'lucide-react';
import { HeroRadarVisual } from './HeroRadarVisual';

export function HeroRadarSection({ user, onSelectView, onOpenLogin }) {
  const handleScrollToMetrics = () => {
    document.getElementById('live-metrics')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative flex min-h-[calc(100svh-64px)] flex-col justify-center overflow-hidden bg-[#123458] text-white">
      {/* Dot-grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Concentric Radar SVG shifted right */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 600"
        className="pointer-events-none absolute -right-24 -top-20 h-[540px] w-[540px] opacity-[0.12]"
        fill="none"
      >
        <circle cx="300" cy="300" r="80" stroke="#4E8D9C" strokeWidth="1" />
        <circle cx="300" cy="300" r="150" stroke="#4E8D9C" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="300" cy="300" r="220" stroke="#4E8D9C" strokeWidth="1" />
        <circle cx="300" cy="300" r="290" stroke="#4E8D9C" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="300" y1="0" x2="300" y2="600" stroke="#4E8D9C" strokeWidth="0.75" />
        <line x1="0" y1="300" x2="600" y2="300" stroke="#4E8D9C" strokeWidth="0.75" />
      </svg>

      <div className="relative mx-auto w-full max-w-7xl px-4 py-12 pb-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left: 7 columns */}
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#F1F5F9]">
              <Radio className="h-3.5 w-3.5 text-[#85C79A]" strokeWidth={1.75} aria-hidden="true" />
              <span>Thu thập báo chí tự động mỗi 5 phút · AI Dual-Verification</span>
            </div>

            <h1 className="font-heading text-3xl font-bold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
              Cảnh báo sớm nguy hiểm quanh bạn &amp; Khủng hoảng Truyền thông{' '}
              <span className="text-[#C18652]">Thời gian thực</span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[#E2E8F0]">
              Tổng hợp đa luồng báo chí chính thống, thẩm định rủi ro hai tầng bằng AI và định tuyến
              cảnh báo chính xác cho người dân lẫn bộ phận quản trị khủng hoảng.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelectView('urban')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#C18652] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#C18652]/90"
              >
                <MapPin className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Mở Radar Đô thị</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => (user ? onSelectView('pr') : onOpenLogin())}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/10"
              >
                <Building2 className="h-4 w-4 text-[#85C79A]" strokeWidth={1.75} aria-hidden="true" />
                <span>{user ? 'Vào Không gian Giám sát PR' : 'Đăng nhập Bộ phận PR / Admin'}</span>
              </button>
            </div>
          </div>

          {/* Right: 5 columns - Lottie */}
          <div className="lg:col-span-5">
            <HeroRadarVisual />
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <button
        type="button"
        onClick={handleScrollToMetrics}
        aria-label="Cuộn xuống số liệu vận hành"
        className="mx-auto mb-5 inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-[#E2E8F0] transition-colors hover:text-white lg:absolute lg:bottom-6 lg:left-1/2 lg:mb-0 lg:-translate-x-1/2"
      >
        <span>Số liệu vận hành</span>
        <ArrowDown className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
      </button>
    </section>
  );
}
