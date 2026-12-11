import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileText,
  Layers,
  Newspaper,
  Radio,
  Send,
} from 'lucide-react';
import { useScrollReplay } from '../../hooks/useScrollReplay';

const SPRING_EASING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

function BentoCardShell({ children, index, isVisible, reducedMotion, className = '' }) {
  const style = reducedMotion
    ? undefined
    : isVisible
      ? {
          transitionDuration: '650ms',
          transitionDelay: `${index * 120}ms`,
          transitionTimingFunction: SPRING_EASING,
        }
      : {
          transitionDuration: '0ms',
          transitionDelay: '0ms',
        };

  return (
    <div
      style={style}
      className={`h-full transition-[opacity,transform] motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:opacity-100 motion-reduce:transition-none ${
        isVisible ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-10 scale-[0.92] opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

function MiniUiPop({ children, index, isVisible, reducedMotion }) {
  const style = reducedMotion
    ? undefined
    : isVisible
      ? {
          transitionDuration: '550ms',
          transitionDelay: `${index * 120 + 180}ms`,
          transitionTimingFunction: SPRING_EASING,
        }
      : {
          transitionDuration: '0ms',
          transitionDelay: '0ms',
        };

  return (
    <div
      style={style}
      className={`mt-6 transition-[opacity,transform] motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:opacity-100 motion-reduce:transition-none ${
        isVisible ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-6 scale-[0.90] opacity-0'
      }`}
    >
      {children}
    </div>
  );
}

export function CoreFeaturesBento() {
  const { ref: gridRef, isVisible, reducedMotion } = useScrollReplay(0.15);

  return (
    <section className="overflow-visible border-y border-[#E2E8F0] bg-white py-20 md:py-28">
      <div className="mx-auto max-w-7xl overflow-visible px-4 sm:px-6 lg:px-8">
        {/* Header section */}
        <div className="mx-auto mb-14 max-w-2xl text-center md:mb-16">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
            NĂNG LỰC CỐT LÕI
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#123458] md:text-4xl">
            Giá trị chúng tôi cung cấp
          </h2>
          <p className="mt-3 leading-relaxed text-[#475569]">
            Từ thu thập tin tức tự động đến phân tích rủi ro và hỗ trợ phản hồi, tất cả vận hành
            liền mạch trên một nền tảng duy nhất.
          </p>
        </div>

        {/* Asymmetric Bento Grid: 12 columns, 2 rows */}
        <div
          ref={gridRef}
          className="mx-auto grid max-w-6xl grid-cols-1 gap-6 overflow-visible lg:grid-cols-12"
        >
          {/* HÀNG 1 - Thẻ 1 (7 cột): Navy (#123458) */}
          <BentoCardShell
            index={0}
            isVisible={isVisible}
            reducedMotion={reducedMotion}
            className="lg:col-span-7"
          >
            <article className="group flex h-full flex-col justify-between rounded-3xl border border-[#123458]/20 bg-[#123458]/[0.05] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#123458]/35 md:p-8">
              <div>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#123458] text-white">
                  <Layers className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-heading text-xl font-bold tracking-tight text-[#123458]">
                  Chấm điểm rủi ro chính xác hai tầng
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  Kết hợp bộ lọc tốc độ cao và bước đối chiếu chéo để phân loại đúng sự cố nghiêm
                  trọng, giảm thiểu tin nhiễu.
                </p>
              </div>

              <MiniUiPop index={0} isVisible={isVisible} reducedMotion={reducedMotion}>
                <div className="rounded-2xl border border-[#123458]/20 bg-white p-4 shadow-xs transition-all duration-300 group-hover:-translate-y-1 group-hover:scale-[1.015]">
                  <div className="flex flex-col items-stretch justify-between gap-2 sm:flex-row sm:items-center sm:gap-1.5">
                    <div className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2 text-xs font-medium text-[#475569] sm:justify-start">
                      <Newspaper className="h-3.5 w-3.5 shrink-0 text-[#475569]" strokeWidth={1.75} aria-hidden="true" />
                      <span className="whitespace-nowrap">Tin báo mới</span>
                    </div>

                    <ArrowRight
                      className="mx-auto h-4 w-4 shrink-0 rotate-90 text-[#4E8D9C] sm:mx-0 sm:rotate-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />

                    <div className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#4E8D9C]/35 bg-[#4E8D9C]/15 px-2.5 py-2 text-xs font-medium text-[#123458] sm:justify-start">
                      <Cpu className="h-3.5 w-3.5 shrink-0 text-[#4E8D9C]" strokeWidth={1.75} aria-hidden="true" />
                      <span className="whitespace-nowrap">AI Sàng lọc &amp; Đối chiếu</span>
                    </div>

                    <ArrowRight
                      className="mx-auto h-4 w-4 shrink-0 rotate-90 text-[#4E8D9C] sm:mx-0 sm:rotate-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />

                    <div className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C18652]/40 bg-[#C18652]/15 px-2.5 py-2 font-mono text-xs font-semibold tabular-nums text-[#123458] sm:justify-start">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#C18652]" strokeWidth={1.75} aria-hidden="true" />
                      <span className="whitespace-nowrap">8.6 / 10 · Rủi ro cao</span>
                    </div>
                  </div>
                </div>
              </MiniUiPop>
            </article>
          </BentoCardShell>

          {/* HÀNG 1 - Thẻ 2 (5 cột): Bronze (#C18652) */}
          <BentoCardShell
            index={1}
            isVisible={isVisible}
            reducedMotion={reducedMotion}
            className="lg:col-span-5"
          >
            <article className="group flex h-full flex-col justify-between rounded-3xl border border-[#C18652]/25 bg-[#C18652]/[0.09] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#C18652]/45 md:p-8">
              <div>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#C18652] text-white">
                  <Send className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-heading text-xl font-bold tracking-tight text-[#123458]">
                  Cảnh báo nhanh qua Telegram
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  Gửi thông báo ngay khi phát hiện sự cố quanh tuyến đường hoặc từ khóa bạn đăng ký
                  theo dõi.
                </p>
              </div>

              <MiniUiPop index={1} isVisible={isVisible} reducedMotion={reducedMotion}>
                <div className="rounded-2xl border border-[#C18652]/25 bg-white p-4 shadow-xs transition-all duration-300 group-hover:-translate-y-1 group-hover:scale-[1.015]">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Send className="h-3.5 w-3.5 text-[#C18652]" strokeWidth={1.75} aria-hidden="true" />
                      <span className="text-xs font-semibold text-[#123458]">News Crisis Bot</span>
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-[#475569]">
                      Vừa xong
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-[#475569]">
                    <span className="mr-1.5 inline-block rounded-md border border-[#C18652]/30 bg-[#C18652]/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#123458]">
                      Đô thị · 8.4/10
                    </span>
                    Ghi nhận sự cố ngập sâu và ùn tắc trên Quốc lộ 51, khu vực Đồng Nai.
                  </p>

                  <div className="mt-2.5">
                    <span className="inline-block rounded-md bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11px] font-medium text-[#123458]">
                      /theodoi Đồng Nai
                    </span>
                  </div>
                </div>
              </MiniUiPop>
            </article>
          </BentoCardShell>

          {/* HÀNG 2 - Thẻ 3 (4 cột): Sage (#85C79A) */}
          <BentoCardShell
            index={2}
            isVisible={isVisible}
            reducedMotion={reducedMotion}
            className="lg:col-span-4"
          >
            <article className="group flex h-full flex-col justify-between rounded-3xl border border-[#85C79A]/45 bg-[#85C79A]/[0.14] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#85C79A]/70">
              <div>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#85C79A] text-[#123458]">
                  <Radio className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-heading text-xl font-bold tracking-tight text-[#123458]">
                  Cập nhật liên tục mỗi 5 phút
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  Tự động tổng hợp đa luồng báo chí chính thống 24/7 để không bỏ lỡ diễn biến mới.
                </p>
              </div>

              <MiniUiPop index={2} isVisible={isVisible} reducedMotion={reducedMotion}>
                <div className="rounded-2xl border border-[#85C79A]/45 bg-white p-3.5 shadow-xs transition-all duration-300 group-hover:-translate-y-1 group-hover:scale-[1.015]">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full bg-[#85C79A] animate-pulse motion-reduce:animate-none"
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold text-[#123458]">Đang quét tự động</span>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-[#475569]">24/7</span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {['+14 tin Đô thị', '+9 tin Kinh tế'].map((chip) => (
                      <span
                        key={chip}
                        className="rounded-full bg-[#85C79A]/25 px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums text-[#123458]"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              </MiniUiPop>
            </article>
          </BentoCardShell>

          {/* HÀNG 2 - Thẻ 4 (4 cột): Teal (#4E8D9C) */}
          <BentoCardShell
            index={3}
            isVisible={isVisible}
            reducedMotion={reducedMotion}
            className="lg:col-span-4"
          >
            <article className="group flex h-full flex-col justify-between rounded-3xl border border-[#4E8D9C]/25 bg-[#4E8D9C]/[0.09] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#4E8D9C]/45">
              <div>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#4E8D9C] text-white">
                  <FileText className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-heading text-xl font-bold tracking-tight text-[#123458]">
                  Soạn sẵn dự thảo phản hồi PR
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  Tự động gợi ý khung thông cáo chuẩn mực cho các tình huống rủi ro cao để đội ngũ
                  kịp thời rà soát.
                </p>
              </div>

              <MiniUiPop index={3} isVisible={isVisible} reducedMotion={reducedMotion}>
                <div className="rounded-2xl border border-[#4E8D9C]/25 bg-white p-3.5 shadow-xs transition-all duration-300 group-hover:-translate-y-1 group-hover:scale-[1.015]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#123458]">
                      Dự thảo #04
                    </span>
                    <span className="shrink-0 rounded-full bg-[#85C79A]/25 px-2 py-0.5 text-[11px] font-medium text-[#123458]">
                      Sẵn sàng duyệt
                    </span>
                  </div>

                  <div className="mt-3 flex items-end justify-between gap-3">
                    <div className="flex-1 space-y-1.5" aria-hidden="true">
                      <div className="h-2 w-full rounded-full bg-[#F1F5F9]" />
                      <div className="h-2 w-[82%] rounded-full bg-[#F1F5F9]" />
                    </div>
                    <span className="shrink-0 rounded-lg bg-[#4E8D9C] px-2.5 py-1 text-[11px] font-semibold text-white">
                      Phê duyệt
                    </span>
                  </div>
                </div>
              </MiniUiPop>
            </article>
          </BentoCardShell>

          {/* HÀNG 2 - Thẻ 5 (4 cột): Neutral Slate + Navy (#F1F5F9 / #123458) */}
          <BentoCardShell
            index={4}
            isVisible={isVisible}
            reducedMotion={reducedMotion}
            className="lg:col-span-4"
          >
            <article className="group flex h-full flex-col justify-between rounded-3xl border border-[#E2E8F0] bg-[#F1F5F9] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#4E8D9C]/40">
              <div>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#123458] text-white">
                  <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-heading text-xl font-bold tracking-tight text-[#123458]">
                  Theo dõi xử lý khép kín
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  Kiểm soát rõ trạng thái từng sự cố từ lúc tiếp nhận đến khi đóng hoàn toàn, tránh
                  sót việc.
                </p>
              </div>

              <MiniUiPop index={4} isVisible={isVisible} reducedMotion={reducedMotion}>
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-xs transition-all duration-300 group-hover:-translate-y-1 group-hover:scale-[1.015]">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="whitespace-nowrap rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                      Tiếp nhận
                    </span>

                    <span className="h-px flex-1 bg-[#E2E8F0]" aria-hidden="true" />

                    <span className="whitespace-nowrap rounded-full border border-[#C18652]/35 bg-[#C18652]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#123458]">
                      Đang xử lý
                    </span>

                    <span className="h-px flex-1 bg-[#E2E8F0]" aria-hidden="true" />

                    <span className="whitespace-nowrap rounded-full bg-[#85C79A]/25 px-2 py-0.5 text-[11px] font-medium text-[#123458]">
                      Hoàn tất
                    </span>
                  </div>
                </div>
              </MiniUiPop>
            </article>
          </BentoCardShell>
        </div>
      </div>
    </section>
  );
}
