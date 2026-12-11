import { useEffect, useRef } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  FileText,
  MapPin,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { useScrollReplay } from '../../hooks/useScrollReplay';

const CITIZEN_BENEFITS = [
  {
    icon: MapPin,
    text: 'Lọc tức thời các điểm nóng theo Tỉnh/Thành phố hoặc tuyến đường lớn.',
  },
  {
    icon: BookmarkCheck,
    text: 'Tự động ghi nhớ khu vực quen thuộc ngay trên trình duyệt của bạn.',
  },
  {
    icon: Send,
    text: 'Nhận tin cảnh báo sớm đúng tuyến đường qua Telegram.',
  },
];

const PR_BENEFITS = [
  {
    icon: ShieldAlert,
    text: 'Theo dõi cảnh báo theo bộ từ khóa thương hiệu và ngưỡng rủi ro riêng.',
  },
  {
    icon: FileText,
    text: 'Có sẵn dự thảo thông cáo phản hồi do AI soạn thảo để rút ngắn thời gian xử lý.',
  },
  {
    icon: CheckCircle2,
    text: 'Quản lý vòng đời sự cố rõ ràng từ lúc tiếp nhận đến khi hoàn tất.',
  },
];

function RevealRow({ children, className = '' }) {
  const { ref, isVisible, reducedMotion } = useScrollReplay(0.15);

  const style = reducedMotion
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
    <div ref={ref} className={className}>
      <div
        style={style}
        className={`transition-[opacity,transform] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        {children}
      </div>
    </div>
  );
}

function LoopingAnimationVideo({ src, title }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof window === 'undefined') return undefined;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPlayback = () => {
      if (mq.matches) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    };

    syncPlayback();
    mq.addEventListener('change', syncPlayback);
    return () => mq.removeEventListener('change', syncPlayback);
  }, []);

  return (
    <video
      ref={videoRef}
      src={src}
      aria-label={title}
      autoPlay
      loop
      muted
      playsInline
      className="h-auto w-full max-w-[380px] rounded-2xl object-contain mix-blend-multiply"
    />
  );
}

export function DualChannelShowcase({ user, onSelectView, onOpenLogin }) {
  return (
    <section className="bg-[#F8FAFC] py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header section */}
        <div className="mx-auto mb-16 max-w-2xl text-center md:mb-24">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C18652]">
            PHÂN LUỒNG CẢNH BÁO
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#123458] md:text-4xl">
            Đối tượng chúng tôi hướng đến
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">
            Mỗi bản tin được AI phân tích đồng thời địa bàn sự cố và mức độ ảnh hưởng thương hiệu để
            đưa đúng thông tin đến đúng người.
          </p>
        </div>

        {/* Hàng 1: Người dân phổ thông (Hình trái - Chữ phải) */}
        <RevealRow>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
            {/* Cột trái (6 cột - Khối minh họa) */}
            <div className="lg:col-span-6">
              <div className="relative flex items-center justify-center rounded-3xl border border-[#C18652]/25 bg-[#C18652]/[0.08] p-6 pb-16 md:p-10 md:pb-16">
                <LoopingAnimationVideo
                  src="/animations/Mobile%20Notification.mp4"
                  title="Minh họa nhận thông báo cảnh báo đô thị trên điện thoại"
                />

                <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-2xl border border-[#C18652]/30 bg-white/95 px-3.5 py-2 text-xs text-[#123458] shadow-sm backdrop-blur-sm">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-[#C18652] animate-pulse motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  <span>Cập nhật tuyến đường · Thông báo nhanh qua Telegram</span>
                </div>
              </div>
            </div>

            {/* Cột phải (6 cột - Nội dung thân thiện) */}
            <div className="lg:col-span-6">
              <span className="inline-block rounded-full bg-[#C18652]/15 px-3.5 py-1 text-xs font-medium text-[#123458]">
                Công khai · Không cần tài khoản
              </span>

              <h3 className="mt-4 font-heading text-2xl font-bold tracking-tight text-[#123458] md:text-3xl">
                Người dân mong muốn biết về tin tức khu vực sinh sống
              </h3>

              <p className="mt-3 leading-relaxed text-[#475569]">
                Tra cứu nhanh các điểm cháy nổ, tai nạn giao thông, ngập lụt hay sự cố an toàn theo
                đúng tỉnh thành và tuyến đường bạn quan tâm.
              </p>

              <ul className="mt-6 space-y-3">
                {CITIZEN_BENEFITS.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#C18652]/15 text-[#C18652]">
                      <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="pt-0.5 text-sm leading-relaxed text-[#475569]">{text}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => onSelectView('urban')}
                className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#C18652] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#C18652]/90"
              >
                <span>Truy cập Radar Đô thị</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>
        </RevealRow>

        {/* Hàng 2: Phòng Truyền thông (PR) & Ban Lãnh đạo (Chữ trái - Hình phải trên Desktop) */}
        <RevealRow className="mt-20 md:mt-28">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
            {/* Cột minh họa (6 cột - Mobile trên, Desktop phải) */}
            <div className="lg:col-span-6 lg:order-2">
              <div className="relative flex items-center justify-center rounded-3xl border border-[#4E8D9C]/25 bg-[#4E8D9C]/[0.09] p-6 pb-16 md:p-10 md:pb-16">
                <LoopingAnimationVideo
                  src="/animations/Business%20Analytics.mp4"
                  title="Minh họa phân tích dữ liệu và phản hồi khủng hoảng truyền thông"
                />

                <div className="absolute bottom-4 right-4 flex items-center gap-2 rounded-2xl border border-[#4E8D9C]/30 bg-white/95 px-3.5 py-2 text-xs text-[#123458] shadow-sm backdrop-blur-sm">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-[#4E8D9C] animate-pulse motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  <span>Dự thảo phản hồi AI · Sẵn sàng phê duyệt</span>
                </div>
              </div>
            </div>

            {/* Cột chữ (6 cột - Mobile dưới, Desktop trái) */}
            <div className="lg:col-span-6 lg:order-1">
              <span className="inline-block rounded-full bg-[#4E8D9C]/15 px-3.5 py-1 text-xs font-medium text-[#123458]">
                Không gian nội bộ · Phân quyền bảo mật
              </span>

              <h3 className="mt-4 font-heading text-2xl font-bold tracking-tight text-[#123458] md:text-3xl">
                Phòng Truyền thông (PR) &amp; Ban Lãnh đạo các tổ chức
              </h3>

              <p className="mt-3 leading-relaxed text-[#475569]">
                Phát hiện sớm thảo luận bất lợi nhắm vào thương hiệu, sản phẩm hoặc ngành nghề trọng
                điểm để chủ động ứng phó trước khi tin lan rộng.
              </p>

              <ul className="mt-6 space-y-3">
                {PR_BENEFITS.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#4E8D9C]/15 text-[#4E8D9C]">
                      <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="pt-0.5 text-sm leading-relaxed text-[#475569]">{text}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => (user ? onSelectView('pr') : onOpenLogin())}
                className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#123458] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#4E8D9C]"
              >
                <span>Mở Bảng điều hành PR</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>
        </RevealRow>
      </div>
    </section>
  );
}
