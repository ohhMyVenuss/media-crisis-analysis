import { ArrowRight, Building2, ChevronRight, MapPin, ShieldCheck } from 'lucide-react';

const KEY_LOCATIONS = ['Quốc lộ 51', 'TP.HCM', 'Hà Nội', 'Ninh Bình', 'Đồng Nai'];
const PR_WORKFLOW_STEPS = ['Phát hiện ≥ 8đ', 'Dự thảo Gemini', 'ACK', 'RESOLVED'];

export function DualChannelShowcase({ user, onSelectView, onOpenLogin }) {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
          PHÂN LUỒNG CẢNH BÁO
        </p>
        <h2 className="mt-1.5 font-heading text-2xl font-bold tracking-tight text-slate-900">
          Hai không gian riêng biệt trên một lõi AI thống nhất
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Mỗi bài báo được AI bóc tách đồng thời địa bàn sự cố và mức độ tác động thương hiệu để điều phối đúng đối tượng.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left Card: Urban Safety (Light High-Contrast) */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-6">
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                <MapPin className="h-3.5 w-3.5 text-amber-600" strokeWidth={1.75} aria-hidden="true" />
                <span>Công khai · Không cần đăng nhập</span>
              </span>
              <span className="font-mono text-xs text-slate-500">URBAN_SAFETY</span>
            </div>

            <h3 className="font-heading text-xl font-bold tracking-tight text-slate-900">
              Radar Đô thị &amp; An toàn Vận tải
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Dành cho người dân đi làm, tài xế và đội điều hành vận tải. Theo dõi tức thời các điểm cháy nổ, tai nạn
              giao thông, ngập lụt và ngộ độc thực phẩm theo đúng khu vực di chuyển.
            </p>

            {/* Key Location Signal Tags */}
            <div className="my-5 rounded-lg border border-slate-200/80 bg-slate-50 p-3.5">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Địa bàn tín hiệu trọng điểm
              </p>
              <div className="flex flex-wrap gap-2">
                {KEY_LOCATIONS.map((loc) => (
                  <span
                    key={loc}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                    {loc}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-xs text-slate-500">Lưu khu vực mặc định trên trình duyệt</span>
            <button
              type="button"
              onClick={() => onSelectView('urban')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-amber-700"
            >
              <span>Mở Radar Đô thị</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right Card: PR Crisis Monitoring (Dark Enterprise Contrast) */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0F172A] p-6 text-white">
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300">
                <ShieldCheck className="h-3.5 w-3.5 text-blue-400" strokeWidth={1.75} aria-hidden="true" />
                <span>Nội bộ · Role analyst / admin</span>
              </span>
              <span className="font-mono text-xs text-slate-400">BRAND_PR</span>
            </div>

            <h3 className="font-heading text-xl font-bold tracking-tight text-white">
              Giám sát Khủng hoảng PR &amp; Phản ứng Nhanh
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Dành cho Phòng Truyền thông và Ban Lãnh đạo. Lọc tin tiêu cực khớp từ khóa thương hiệu, thẩm định chéo và
              cung cấp sẵn Dự thảo Thông cáo phản hồi bằng AI.
            </p>

            {/* Compact Horizontal Workflow Strip */}
            <div className="my-5 rounded-lg border border-white/10 bg-white/[0.04] p-3.5">
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Chu trình xử lý sự cố khép kín
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {PR_WORKFLOW_STEPS.map((step, idx) => (
                  <div key={step} className="flex items-center gap-1.5">
                    <span
                      className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium ${
                        idx === 0
                          ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                          : idx === 1
                            ? 'border-blue-500/40 bg-blue-500/15 text-blue-300'
                            : 'border-white/15 bg-white/5 text-slate-200'
                      }`}
                    >
                      {step}
                    </span>
                    {idx < PR_WORKFLOW_STEPS.length - 1 && (
                      <ChevronRight className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-4">
            <span className="text-xs text-slate-400">Tài khoản nội bộ do Admin cấp phát</span>
            <button
              type="button"
              onClick={() => (user ? onSelectView('pr') : onOpenLogin())}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-blue-500"
            >
              <Building2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{user ? 'Mở Bảng Giám sát PR' : 'Đăng nhập PR / Admin'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
