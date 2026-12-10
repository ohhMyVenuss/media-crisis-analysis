import { useState } from 'react';
import {
  Bookmark,
  Bot,
  Building2,
  Check,
  Copy,
  FileText,
  Filter,
  MapPin,
  Search,
  SlidersHorizontal,
  Tag,
} from 'lucide-react';

const ROLES_CONFIG = {
  urban: {
    label: 'Người dân & Vận tải',
    accentBorder: 'border-l-amber-500',
    accentBadge: 'bg-amber-100 text-amber-900',
    steps: [
      {
        id: 'u1',
        title: 'Chọn địa bàn & loại sự cố',
        desc: 'Lọc trực tiếp theo Tỉnh/Thành phố, tuyến đường trọng điểm (vd: Quốc lộ 51) và loại hình sự cố cần tránh.',
        icon: Filter,
      },
      {
        id: 'u2',
        title: 'Ghim khu vực quen thuộc',
        desc: 'Lưu nhanh cấu hình vào trình duyệt (localStorage) để mỗi lần mở Web tự động lọc đúng tuyến đường của bạn.',
        icon: Bookmark,
      },
      {
        id: 'u3',
        title: 'Nhận cảnh báo đẩy Telegram',
        desc: 'Gửi lệnh /theodoi kèm tên tỉnh hoặc loại sự cố để Bot tự động nhắn tin ngay khi có biến động ≥ 6 điểm.',
        icon: Bot,
      },
    ],
  },
  pr: {
    label: 'Bộ phận PR & Quản trị',
    accentBorder: 'border-l-blue-600',
    accentBadge: 'bg-blue-100 text-blue-900',
    steps: [
      {
        id: 'p1',
        title: 'Thiết lập từ khóa thương hiệu',
        desc: 'Quản trị viên cấu hình danh sách watch_keywords (BRAND) cùng trọng số và ngưỡng kích hoạt cảnh báo.',
        icon: Tag,
      },
      {
        id: 'p2',
        title: 'Đọc Dự thảo Thông cáo Gemini',
        desc: 'Với các ca nghiêm trọng ≥ 8 điểm, AI tự động thẩm định chéo và xuất sẵn bản dự thảo phản hồi định dạng Markdown.',
        icon: FileText,
      },
      {
        id: 'p3',
        title: 'Điều phối & Quản trị từ xa',
        desc: 'Cập nhật trạng thái ACK / RESOLVED / Báo động giả ngay trên Web hoặc điều hành cụm qua lệnh Admin Telegram.',
        icon: SlidersHorizontal,
      },
    ],
  },
};

export function HowItWorksInteractive({ onSelectView }) {
  const [activeRole, setActiveRole] = useState('urban');
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [copiedId, setCopiedId] = useState('');

  const roleConfig = ROLES_CONFIG[activeRole];
  const currentStep = roleConfig.steps[activeStepIdx] || roleConfig.steps[0];

  const handleRoleChange = (role) => {
    setActiveRole(role);
    setActiveStepIdx(0);
  };

  const handleCopy = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section id="huong-dan" className="scroll-mt-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
            QUY TRÌNH VẬN HÀNH
          </p>
          <h2 className="mt-1.5 font-heading text-2xl font-bold tracking-tight text-slate-900">
            Cách hệ thống phục vụ từng vai trò trong 3 bước
          </h2>
        </div>

        {/* Segmented Control */}
        <div
          role="tablist"
          aria-label="Chọn vai trò xem hướng dẫn"
          className="inline-flex max-w-full overflow-x-auto rounded-xl border border-slate-200/80 bg-slate-100 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeRole === 'urban'}
            onClick={() => handleRoleChange('urban')}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors duration-150 sm:px-3.5 ${
              activeRole === 'urban'
                ? 'bg-white text-slate-900 border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapPin className="h-3.5 w-3.5 text-amber-600" strokeWidth={1.75} aria-hidden="true" />
            <span>Người dân &amp; Vận tải</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeRole === 'pr'}
            onClick={() => handleRoleChange('pr')}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors duration-150 sm:px-3.5 ${
              activeRole === 'pr'
                ? 'bg-white text-slate-900 border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="h-3.5 w-3.5 text-blue-700" strokeWidth={1.75} aria-hidden="true" />
            <span>Bộ phận PR &amp; Quản trị</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: 5 cols - 3 Interactive Steps */}
        <div className="space-y-3 lg:col-span-5">
          {roleConfig.steps.map((step, idx) => {
            const Icon = step.icon;
            const isSelected = idx === activeStepIdx;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStepIdx(idx)}
                className={`w-full cursor-pointer rounded-xl border p-4 text-left transition-colors duration-150 ${
                  isSelected
                    ? `border-slate-200/80 border-l-[3px] ${roleConfig.accentBorder} bg-white`
                    : 'border-slate-200/60 bg-slate-50/70 hover:bg-white'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      isSelected ? roleConfig.accentBadge : 'bg-slate-200/70 text-slate-600'
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 tabular-nums">
                      Bước 0{idx + 1}
                    </p>
                    <h3 className="mt-0.5 font-heading text-sm font-bold text-slate-900">{step.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{step.desc}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: 7 cols - InteractiveStage */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
              Xem trước trực quan · {currentStep.title}
            </span>
            <button
              type="button"
              onClick={() => onSelectView(activeRole === 'urban' ? 'urban' : 'pr')}
              className="cursor-pointer text-xs font-semibold text-blue-700 hover:underline"
            >
              Mở tính năng thật &rarr;
            </button>
          </div>

          {/* Dynamic Stage Content */}
          {activeRole === 'urban' && activeStepIdx === 0 && (
            <div className="space-y-4">
              <div className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-3">
                <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700">
                  <Search className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.75} aria-hidden="true" />
                  <span>Quốc lộ 51</span>
                </div>
                <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900">
                  Địa bàn: Đồng Nai
                </div>
                <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900">
                  Sự cố: Giao thông
                </div>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-amber-800">7.0/10 · Cảnh báo cao</span>
                  <span className="text-slate-600">Đồng Nai - QL51</span>
                </div>
                <p className="mt-1.5 font-heading text-sm font-bold text-slate-900">
                  Ôtô con và xe tải va chạm mạnh tại ngã tư, ùn tắc kéo dài trên Quốc lộ 51
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Khuyến nghị: Điều hướng xe tải và người dân di chuyển theo tuyến tránh trong 2 giờ tới.
                </p>
              </div>
            </div>
          )}

          {activeRole === 'urban' && activeStepIdx === 1 && (
            <div className="space-y-4">
              <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bookmark className="h-4 w-4 text-blue-700" strokeWidth={1.75} aria-hidden="true" />
                    <span className="font-heading text-sm font-bold text-slate-900">
                      Cấu hình đã lưu trên trình duyệt
                    </span>
                  </div>
                  <span className="rounded bg-blue-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-800">
                    localStorage
                  </span>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-md border border-blue-200 bg-white p-3 text-xs">
                    <p className="text-slate-500">Khu vực mặc định</p>
                    <p className="mt-0.5 font-semibold text-slate-900">Đồng Nai · TP.HCM</p>
                  </div>
                  <div className="rounded-md border border-blue-200 bg-white p-3 text-xs">
                    <p className="text-slate-500">Loại sự cố ưu tiên</p>
                    <p className="mt-0.5 font-semibold text-slate-900">Giao thông · Ngập lụt</p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-600">
                Không yêu cầu tạo tài khoản hay mật khẩu. Người dân truy cập lại trang web sẽ thấy ngay các tuyến đường đã ghim.
              </p>
            </div>
          )}

          {activeRole === 'urban' && activeStepIdx === 2 && (
            <div className="space-y-3">
              <div className="rounded-xl border border-slate-800 bg-[#090F1C] p-4 text-xs text-slate-200">
                <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="font-semibold text-white">Telegram Bot · @Nhom7CrisisBot</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('/theodoi Đồng Nai', 'tg-urban')}
                    className="inline-flex cursor-pointer items-center gap-1 rounded bg-white/10 px-2 py-1 font-mono text-[11px] text-amber-300 hover:bg-white/15"
                  >
                    {copiedId === 'tg-urban' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedId === 'tg-urban' ? 'Đã copy' : 'Copy lệnh'}</span>
                  </button>
                </div>
                <div className="space-y-2.5 font-mono">
                  <div className="ml-auto max-w-[75%] rounded-lg bg-blue-600/30 px-3 py-2 text-blue-100">
                    /theodoi Đồng Nai
                  </div>
                  <div className="max-w-[90%] rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-slate-200">
                    <p className="font-semibold text-amber-400">[CẢNH BÁO ĐÔ THỊ - ĐỒNG NAI - GIAO THÔNG]</p>
                    <p className="mt-1 font-sans text-xs text-slate-300">
                      Mức 7/10: Ùn tắc kéo dài trên Quốc lộ 51 đoạn nút giao ngã tư...
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeRole === 'pr' && activeStepIdx === 0 && (
            <div className="space-y-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="mb-2.5 text-xs font-semibold text-slate-700">
                  Từ khóa giám sát thương hiệu đang kích hoạt (watch_keywords)
                </p>
                <div className="space-y-2">
                  {[
                    { kw: 'ngộ độc thực phẩm', type: 'BRAND', w: 5 },
                    { kw: 'rò rỉ dữ liệu', type: 'BRAND', w: 5 },
                    { kw: 'thu hồi sản phẩm', type: 'BRAND', w: 4 },
                  ].map((item) => (
                    <div
                      key={item.kw}
                      className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-blue-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-blue-800">
                          {item.type}
                        </span>
                        <span className="font-semibold text-slate-900">{item.kw}</span>
                      </div>
                      <span className="font-mono text-slate-500 tabular-nums">weight={item.w}</span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-xs text-slate-600">
                Tin không khớp từ khóa hoặc không ảnh hưởng tổ chức sẽ không làm phiền kênh PR.
              </p>
            </div>
          )}

          {activeRole === 'pr' && activeStepIdx === 1 && (
            <div className="space-y-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-blue-800">
                    /srv/news_cluster/reports/crisis_article_412.md
                  </span>
                  <span className="rounded bg-rose-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-rose-800">
                    9/10 · Gemini Verified
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-900">
                  Dự thảo Thông cáo Phản hồi Nhanh (Press Response Draft)
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  &ldquo;Ngay khi ghi nhận các trường hợp công nhân có biểu hiện rối loạn tiêu hóa sau ca ăn trưa, Ban
                  Quản lý đã khẩn trương đưa người lao động tới cơ sở y tế và niêm phong mẫu lưu thực phẩm...&rdquo;
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-800 border border-blue-200">
                    1. Y tế &amp; Hỗ trợ
                  </span>
                  <span className="rounded bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-800 border border-blue-200">
                    2. Minh bạch nguồn cung
                  </span>
                  <span className="rounded bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-800 border border-blue-200">
                    3. Đầu mối phát ngôn
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeRole === 'pr' && activeStepIdx === 2 && (
            <div className="space-y-3">
              <div className="rounded-xl border border-slate-800 bg-[#090F1C] p-4 text-xs text-slate-200">
                <p className="mb-3 border-b border-white/10 pb-2 font-semibold text-white">
                  Lệnh Quản trị Telegram (TELEGRAM_ADMIN_IDS)
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {[
                    { cmd: '/status', desc: 'Kiểm tra 5 Node & DLQ' },
                    { cmd: '/crisis', desc: 'Top 5 ca nóng 24h' },
                    { cmd: '/retry_dlq', desc: 'Đẩy lại hàng đợi lỗi' },
                    { cmd: '/set_threshold 7', desc: 'Đổi ngưỡng báo động' },
                  ].map((c) => (
                    <div
                      key={c.cmd}
                      className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2"
                    >
                      <div>
                        <code className="font-mono text-amber-300">{c.cmd}</code>
                        <p className="text-[11px] text-slate-400">{c.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(c.cmd, c.cmd)}
                        aria-label={`Copy lệnh ${c.cmd}`}
                        className="cursor-pointer rounded bg-white/10 p-1.5 text-slate-300 hover:bg-white/20"
                      >
                        {copiedId === c.cmd ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
