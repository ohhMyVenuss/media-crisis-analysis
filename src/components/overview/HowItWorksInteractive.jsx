import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Bot,
  Building2,
  Check,
  Copy,
  FileText,
  MapPin,
  Send,
  SlidersHorizontal,
  Tag,
} from 'lucide-react';
import { useScrollReplay } from '../../hooks/useScrollReplay';

const AUTO_ADVANCE_MS = 5500;

const ROLES_CONFIG = {
  urban: {
    label: 'Người dân & Vận tải',
    addressBar: 'radar.newscrisis.vn/do-thi',
    steps: [
      {
        id: 'u1',
        title: 'Chọn địa bàn & loại sự cố',
        desc: 'Lọc nhanh theo tỉnh thành, tuyến đường lớn và nhóm sự cố an toàn bạn cần né tránh.',
        icon: MapPin,
      },
      {
        id: 'u2',
        title: 'Ghim khu vực quen thuộc',
        desc: 'Tự động ghi nhớ tuyến đường quen thuộc ngay trên trình duyệt mà không cần tạo tài khoản.',
        icon: Bookmark,
      },
      {
        id: 'u3',
        title: 'Nhận cảnh báo đẩy Telegram',
        desc: 'Đăng ký theo dõi tuyến đường để nhận tin báo tự động ngay khi có biến động rủi ro.',
        icon: Send,
      },
    ],
  },
  pr: {
    label: 'Bộ phận PR & Quản trị',
    addressBar: 'pr.newscrisis.vn/workspace',
    steps: [
      {
        id: 'p1',
        title: 'Thiết lập từ khóa bảo vệ thương hiệu',
        desc: 'Cấu hình danh sách từ khóa nhạy cảm kèm mức độ ưu tiên để lọc đúng tin ảnh hưởng đến tổ chức.',
        icon: Tag,
      },
      {
        id: 'p2',
        title: 'Đọc dự thảo thông cáo phản hồi',
        desc: 'Xem nhanh bản dự thảo phản hồi chuẩn mực được AI gợi ý sẵn cho các sự cố nghiêm trọng.',
        icon: FileText,
      },
      {
        id: 'p3',
        title: 'Điều phối & xử lý sự cố',
        desc: 'Cập nhật trạng thái tiếp nhận, hoàn tất ngay trên màn hình hoặc điều hành qua lệnh quản trị.',
        icon: SlidersHorizontal,
      },
    ],
  },
};

const URBAN_CITY_SAMPLES = {
  'Đồng Nai': {
    route: 'Đồng Nai · Quốc lộ 51',
    score: '7.4/10 · Cảnh báo cao',
    title: 'Va chạm giữa xe tải và ôtô con tại ngã tư, ùn tắc kéo dài 3 km',
    advice: 'Khuyến nghị: Di chuyển qua tuyến tránh Biên Hòa trong 2 giờ tới.',
  },
  'TP.HCM': {
    route: 'TP.HCM · Ngã tư Thủ Đức',
    score: '7.8/10 · Cảnh báo cao',
    title: 'Mưa lớn kết hợp triều cường gây ngập sâu nhiều đoạn giờ tan tầm',
    advice: 'Khuyến nghị: Hạn chế đi qua hầm chui và các tuyến ven kênh rạch.',
  },
  'Hà Nội': {
    route: 'Hà Nội · Vành đai 3',
    score: '6.9/10 · Cần chú ý',
    title: 'Sự cố xe đầu kéo hỏng trục giữa làn cao tốc khiến dòng xe di chuyển chậm',
    advice: 'Khuyến nghị: Chuyển hướng xuống nút giao Khuất Duy Tiến để tránh ùn ứ.',
  },
};

const INITIAL_KEYWORDS = [
  { id: 'kw1', text: 'Ngộ độc thực phẩm', priority: 5, enabled: true },
  { id: 'kw2', text: 'Rò rỉ dữ liệu', priority: 5, enabled: true },
  { id: 'kw3', text: 'Thu hồi sản phẩm', priority: 4, enabled: false },
];

const PR_DRAFT_TEXT =
  'Ngay khi ghi nhận thông tin sự cố tại khu công nghiệp Đồng Nai, Ban Quản lý đã phối hợp cơ quan chức năng kiểm tra thực tế, hỗ trợ y tế kịp thời cho người lao động và thiết lập đầu mối thông tin minh bạch tới báo chí.';

const PR_STATUS_OPTIONS = [
  { id: 'ack', label: 'Tiếp nhận', activeClass: 'bg-[#4E8D9C] text-white' },
  { id: 'resolved', label: 'Đã xử lý', activeClass: 'bg-[#85C79A] text-[#123458]' },
  { id: 'false_alarm', label: 'Báo nhầm', activeClass: 'bg-[#C18652] text-white' },
];

const ADMIN_COMMANDS = ['/status', '/crisis', '/set_threshold 7'];

export function HowItWorksInteractive({ onSelectView }) {
  const { ref: sectionRef, isVisible, reducedMotion } = useScrollReplay(0.15);
  const [activeRole, setActiveRole] = useState('urban');
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);

  // Sandbox local states
  const [selectedCity, setSelectedCity] = useState('Đồng Nai');
  const [isPinnedUrban, setIsPinnedUrban] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const [keywords, setKeywords] = useState(INITIAL_KEYWORDS);
  const [incidentStatus, setIncidentStatus] = useState('ack');

  const roleConfig = ROLES_CONFIG[activeRole];
  const isUrban = activeRole === 'urban';

  // Auto-play 5.5s progress bar (pauses on hover, user click, or reduced motion)
  useEffect(() => {
    if (!isVisible) {
      if (!isLocked) {
        progressRef.current = 0;
        setProgress(0);
      }
      return undefined;
    }

    if (isHovered || isLocked || reducedMotion) {
      return undefined;
    }

    let rafId = 0;
    let lastTimestamp = null;

    const tick = (timestamp) => {
      if (lastTimestamp === null) {
        lastTimestamp = timestamp;
      }
      const delta = timestamp - lastTimestamp;
      lastTimestamp = timestamp;

      const next = progressRef.current + (delta / AUTO_ADVANCE_MS) * 100;
      if (next >= 100) {
        progressRef.current = 0;
        setProgress(0);
        setActiveStepIdx((step) => (step + 1) % 3);
        return;
      }

      progressRef.current = next;
      setProgress(next);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isVisible, isHovered, isLocked, reducedMotion, activeStepIdx, activeRole]);

  const handleRoleChange = (role) => {
    if (role === activeRole) return;
    setActiveRole(role);
    setActiveStepIdx(0);
    progressRef.current = 0;
    setProgress(0);
    setIsLocked(false);
  };

  const handleSelectStep = (idx) => {
    setIsLocked(true);
    setActiveStepIdx(idx);
    progressRef.current = 100;
    setProgress(100);
  };

  const lockOnSandboxInteract = () => {
    if (!isLocked) {
      setIsLocked(true);
      progressRef.current = 100;
      setProgress(100);
    }
  };

  const handleCopy = async (text, id) => {
    lockOnSandboxInteract();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback gracefully if clipboard API is restricted
    }
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((current) => (current === id ? '' : current));
    }, 2000);
  };

  const handleToggleKeyword = (id) => {
    lockOnSandboxInteract();
    setKeywords((prev) =>
      prev.map((kw) => (kw.id === id ? { ...kw, enabled: !kw.enabled } : kw))
    );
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

  const activeCityData = URBAN_CITY_SAMPLES[selectedCity];
  const activeKeywordsCount = keywords.filter((k) => k.enabled).length;

  return (
    <section
      ref={sectionRef}
      id="huong-dan"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="scroll-mt-20 border-t border-slate-200/70 bg-[#F8FAFC] py-20 md:py-28"
    >
      <div
        style={revealStyle}
        className={`mx-auto max-w-7xl px-4 transition-[opacity,transform] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none sm:px-6 lg:px-8 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        {/* Header */}
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
            QUY TRÌNH VẬN HÀNH
          </p>
          <h2 className="mt-2 text-balance font-heading text-3xl font-bold tracking-tight text-[#123458] md:text-4xl">
            Cách chúng tôi phục vụ đối với từng nhu cầu
          </h2>
        </div>

        {/* 12-Col Interactive Split */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Cột trái (5 cột) — Segmented Control + Accordion Stepper */}
          <div className="lg:col-span-5">
            {/* Segmented Switcher đặt ngay trên đầu cột trái */}
            <div
              role="tablist"
              aria-label="Chọn vai trò xem quy trình"
              className="mb-5 grid w-full grid-cols-2 rounded-2xl bg-slate-200/75 p-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={isUrban}
                onClick={() => handleRoleChange('urban')}
                className={`inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 py-2.5 text-xs font-medium transition-all sm:text-sm ${
                  isUrban
                    ? 'bg-[#C18652] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#123458]'
                }`}
              >
                <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Người dân &amp; Vận tải</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={!isUrban}
                onClick={() => handleRoleChange('pr')}
                className={`inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 py-2.5 text-xs font-medium transition-all sm:text-sm ${
                  !isUrban
                    ? 'bg-[#123458] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#123458]'
                }`}
              >
                <Building2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Bộ phận PR &amp; Quản trị</span>
              </button>
            </div>

            {/* Accordion Stepper + Trục nối dọc */}
            <div className="relative space-y-3">
              {/* Đường trục nối dọc mảnh xuyên tâm các badge số */}
              <div
                aria-hidden="true"
                className="absolute bottom-8 left-[38px] top-8 w-px bg-slate-200"
              />

              {roleConfig.steps.map((step, idx) => {
                const isSelected = idx === activeStepIdx;
                const stepNum = `0${idx + 1}`;
                const activeBadgeBg = isUrban ? 'bg-[#C18652] text-white' : 'bg-[#123458] text-white';
                const progressColor = isUrban ? 'bg-[#C18652]' : 'bg-[#4E8D9C]';

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => handleSelectStep(idx)}
                    aria-expanded={isSelected}
                    className={`relative w-full cursor-pointer text-left transition-all duration-200 ${
                      isSelected
                        ? 'overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_6px_24px_-8px_rgba(18,52,88,0.08)]'
                        : 'rounded-2xl px-5 py-3.5 hover:bg-slate-200/40'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold tabular-nums transition-colors duration-200 ${
                          isSelected ? activeBadgeBg : 'bg-slate-200/80 text-slate-600'
                        }`}
                      >
                        {stepNum}
                      </span>

                      <div className="min-w-0 flex-1 pt-1">
                        <h3
                          className={`font-heading text-base font-bold tracking-tight transition-colors ${
                            isSelected ? 'text-[#123458]' : 'text-slate-600'
                          }`}
                        >
                          {step.title}
                        </h3>
                        {isSelected && (
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                            {step.desc}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Auto-play progress bar ở mép dưới thẻ active */}
                    {isSelected && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[2.5px] bg-slate-100"
                      >
                        <div
                          style={{ width: `${reducedMotion || isLocked ? 100 : progress}%` }}
                          className={`h-full ${progressColor}`}
                        />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cột phải (7 cột) — Sân khấu "App Window Frame" Sandbox */}
          <div className="lg:col-span-7">
            <div
              style={{
                backgroundImage:
                  'radial-gradient(rgba(18, 52, 88, 0.06) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
              className={`relative flex min-h-[420px] flex-col justify-between rounded-3xl border p-6 transition-colors duration-300 md:p-8 ${
                isUrban
                  ? 'border-[#C18652]/25 bg-[#C18652]/[0.08]'
                  : 'border-[#4E8D9C]/25 bg-[#4E8D9C]/[0.09]'
              }`}
            >
              {/* Cửa sổ ứng dụng giả lập (App Window Frame) */}
              <div className="my-auto overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_14px_34px_-12px_rgba(18,52,88,0.12)]">
                {/* Window Chrome */}
                <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 bg-slate-50/90 px-4 py-2.5">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#C18652]/60" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#4E8D9C]/60" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#85C79A]/70" />
                  </div>
                  <span className="truncate font-mono text-[11px] text-slate-400">
                    {roleConfig.addressBar}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Tương tác thử
                  </span>
                </div>

                {/* Window Content Body */}
                <div className="p-5">
                  <div key={`${activeRole}-${activeStepIdx}`} className="sandbox-step-enter">
                    {/* URBAN - STEP 1 */}
                    {isUrban && activeStepIdx === 0 && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                          {Object.keys(URBAN_CITY_SAMPLES).map((city) => {
                            const active = selectedCity === city;
                            return (
                              <button
                                key={city}
                                type="button"
                                onClick={() => {
                                  lockOnSandboxInteract();
                                  setSelectedCity(city);
                                }}
                                aria-pressed={active}
                                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                  active
                                    ? 'bg-[#C18652] text-white'
                                    : 'bg-slate-100 text-slate-600 hover:text-[#123458]'
                                }`}
                              >
                                {city}
                              </button>
                            );
                          })}
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="rounded-full bg-[#C18652]/15 px-2.5 py-0.5 font-mono font-semibold tabular-nums text-[#123458]">
                              {activeCityData.score}
                            </span>
                            <span className="font-medium text-slate-600">
                              {activeCityData.route}
                            </span>
                          </div>
                          <p className="mt-2.5 font-heading text-sm font-bold text-[#123458]">
                            {activeCityData.title}
                          </p>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                            {activeCityData.advice}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* URBAN - STEP 2 */}
                    {isUrban && activeStepIdx === 1 && (
                      <div className="space-y-4">
                        <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="font-heading text-sm font-bold text-[#123458]">
                                Quốc lộ 51 · Đồng Nai
                              </p>
                              <p className="mt-1 text-xs text-slate-600">
                                Nhóm sự cố ưu tiên: Giao thông, Ngập lụt
                              </p>
                            </div>
                            <span className="rounded-full bg-[#C18652]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#123458]">
                              Tuyến hay đi
                            </span>
                          </div>

                          <div className="mt-4">
                            <button
                              type="button"
                              onClick={() => {
                                lockOnSandboxInteract();
                                setIsPinnedUrban((prev) => !prev);
                              }}
                              aria-pressed={isPinnedUrban}
                              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                                isPinnedUrban
                                  ? 'bg-[#85C79A]/30 text-[#123458]'
                                  : 'bg-[#123458] text-white hover:bg-[#4E8D9C]'
                              }`}
                            >
                              {isPinnedUrban ? (
                                <>
                                  <Check className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                  <span>Đã lưu trên trình duyệt</span>
                                </>
                              ) : (
                                <>
                                  <Bookmark className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                  <span>Ghim làm khu vực mặc định</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        <p className="text-xs leading-relaxed text-slate-600">
                          Không cần tạo tài khoản hay mật khẩu. Khi mở lại cổng thông tin, hệ thống
                          tự động hiển thị các tuyến đường bạn đã ghim.
                        </p>
                      </div>
                    )}

                    {/* URBAN - STEP 3 */}
                    {isUrban && activeStepIdx === 2 && (
                      <div className="space-y-3.5">
                        {/* Tin nhắn người dùng gửi lệnh */}
                        <div className="flex justify-end">
                          <div className="inline-flex items-center gap-2.5 rounded-2xl rounded-br-sm bg-[#123458] px-3.5 py-2 text-xs text-white">
                            <code className="font-mono font-medium">/theodoi Đồng Nai</code>
                            <button
                              type="button"
                              onClick={() => handleCopy('/theodoi Đồng Nai', 'tg-urban')}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/15 px-2 py-1 font-mono text-[11px] text-white transition-colors hover:bg-white/25"
                            >
                              {copiedId === 'tg-urban' ? (
                                <>
                                  <Check className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                                  <span>Đã chép</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Phản hồi từ Bot */}
                        <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-slate-50 p-3.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#123458]">
                              <Bot className="h-4 w-4 text-[#4E8D9C]" strokeWidth={1.75} aria-hidden="true" />
                              <span>News Crisis Bot</span>
                            </div>
                            <span className="rounded-full bg-[#85C79A]/25 px-2 py-0.5 text-[11px] font-semibold text-[#123458]">
                              Đang bật
                            </span>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-slate-600">
                            Đã kích hoạt theo dõi tuyến đường khu vực Đồng Nai. Hệ thống sẽ gửi cảnh
                            báo ngay khi phát hiện ùn tắc, ngập lụt hoặc tai nạn nghiêm trọng.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* PR - STEP 1 */}
                    {!isUrban && activeStepIdx === 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#123458]">
                            Bộ từ khóa giám sát thương hiệu
                          </span>
                          <span className="rounded-full bg-[#4E8D9C]/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#123458]">
                            {activeKeywordsCount}/3 từ khóa đang bật
                          </span>
                        </div>

                        <div className="space-y-2">
                          {keywords.map((kw) => (
                            <div
                              key={kw.id}
                              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-[#123458]">{kw.text}</p>
                                <div
                                  className="mt-1 flex items-center gap-1"
                                  aria-label={`Mức ưu tiên ${kw.priority} trên 5`}
                                >
                                  {[1, 2, 3, 4, 5].map((dot) => (
                                    <span
                                      key={dot}
                                      className={`h-1.5 w-1.5 rounded-full ${
                                        dot <= kw.priority
                                          ? kw.priority === 5
                                            ? 'bg-[#C18652]'
                                            : 'bg-[#4E8D9C]'
                                          : 'bg-slate-200'
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>

                              <button
                                type="button"
                                role="switch"
                                aria-checked={kw.enabled}
                                aria-label={`Bật hoặc tắt từ khóa ${kw.text}`}
                                onClick={() => handleToggleKeyword(kw.id)}
                                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
                                  kw.enabled ? 'bg-[#4E8D9C]' : 'bg-slate-200'
                                }`}
                              >
                                <span
                                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                                    kw.enabled ? 'translate-x-6' : 'translate-x-1'
                                  }`}
                                />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* PR - STEP 2 */}
                    {!isUrban && activeStepIdx === 1 && (
                      <div className="space-y-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full bg-[#C18652]/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#123458]">
                            Mức ưu tiên cao · 8.4/10
                          </span>
                          <span className="font-mono text-[11px] text-slate-400">
                            Gợi ý phản hồi nhanh
                          </span>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                          <h4 className="font-heading text-sm font-bold text-[#123458]">
                            Dự thảo thông cáo phản hồi #04
                          </h4>
                          <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                            {PR_DRAFT_TEXT}
                          </p>
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleCopy(PR_DRAFT_TEXT, 'pr-draft')}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                              copiedId === 'pr-draft'
                                ? 'bg-[#85C79A]/30 text-[#123458]'
                                : 'bg-[#123458] text-white hover:bg-[#4E8D9C]'
                            }`}
                          >
                            {copiedId === 'pr-draft' ? (
                              <>
                                <Check className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                <span>Đã sao chép</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                <span>Sao chép dự thảo</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* PR - STEP 3 */}
                    {!isUrban && activeStepIdx === 2 && (
                      <div className="space-y-4">
                        <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-heading text-sm font-bold text-[#123458]">
                              Sự cố nghi ngộ độc tại KCN Đồng Nai
                            </p>
                            <span className="rounded-full bg-[#C18652]/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#123458]">
                              9.1/10
                            </span>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-2">
                            {PR_STATUS_OPTIONS.map((opt) => {
                              const active = incidentStatus === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => {
                                    lockOnSandboxInteract();
                                    setIncidentStatus(opt.id);
                                  }}
                                  className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                    active
                                      ? opt.activeClass
                                      : 'border border-slate-200 bg-white text-slate-600 hover:text-[#123458]'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Lệnh quản trị nhanh qua Telegram
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {ADMIN_COMMANDS.map((cmd) => {
                              const copied = copiedId === cmd;
                              return (
                                <button
                                  key={cmd}
                                  type="button"
                                  onClick={() => handleCopy(cmd, cmd)}
                                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors ${
                                    copied
                                      ? 'border-[#85C79A] bg-[#85C79A]/25 text-[#123458]'
                                      : 'border-slate-200 bg-slate-50 text-[#123458] hover:border-[#4E8D9C]'
                                  }`}
                                >
                                  <span>{cmd}</span>
                                  {copied ? (
                                    <Check className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                                  ) : (
                                    <Copy className="h-3 w-3 text-slate-400" strokeWidth={1.75} aria-hidden="true" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Stage Footer */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-slate-600">
                  Bấm trực tiếp vào các tùy chọn trên để dùng thử
                </span>
                <button
                  type="button"
                  onClick={() => onSelectView(isUrban ? 'urban' : 'pr')}
                  className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#123458] transition-colors hover:text-[#4E8D9C]"
                >
                  <span>Mở tính năng thật</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
