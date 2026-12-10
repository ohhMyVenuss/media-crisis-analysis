import { ArrowRight, Building2, Clock, MapPin, Radio } from 'lucide-react';

const FALLBACK_LIVE_FEED = [
  {
    id: 412,
    title: 'Hơn 50 công nhân nhập viện nghi ngộ độc thực phẩm tại khu công nghiệp',
    crisis_score: 9.2,
    alert_channel: 'BOTH',
    location: 'Đồng Nai',
    collected_at: '2026-12-10T16:45:00+07:00',
  },
  {
    id: 398,
    title: 'Lan truyền tin đồn sai sự thật về lỗi bảo mật ứng dụng ngân hàng số',
    crisis_score: 8.1,
    alert_channel: 'BRAND_PR',
    location: 'TP.HCM',
    collected_at: '2026-12-10T16:12:00+07:00',
  },
  {
    id: 392,
    title: 'Triều cường kết hợp mưa lớn gây ngập sâu nhiều tuyến đường giờ tan tầm',
    crisis_score: 6.4,
    alert_channel: 'URBAN_SAFETY',
    location: 'TP.HCM',
    collected_at: '2026-12-10T15:40:00+07:00',
  },
];

function formatTimeHHMM(isoStr) {
  if (!isoStr) return 'Vừa xong';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return 'Vừa xong';
  return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

function getChannelLabel(channel) {
  const map = {
    BOTH: 'PR + Đô thị',
    BRAND_PR: 'Thương hiệu PR',
    URBAN_SAFETY: 'An toàn Đô thị',
    NONE: 'Tin theo dõi',
  };
  return map[channel] || 'Cảnh báo';
}

function getSeverityAccent(score) {
  const n = Number(score || 0);
  if (n >= 8) {
    return {
      border: 'border-l-rose-500',
      badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    };
  }
  if (n >= 6.5) {
    return {
      border: 'border-l-amber-500',
      badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    };
  }
  return {
    border: 'border-l-blue-400',
    badge: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  };
}

export function HeroRadarSection({ summary, articles, user, onSelectView, onOpenLogin, onSelectArticle }) {
  const feedItems = (() => {
    const crisisList = (articles || []).filter((a) => Number(a.crisis_score || 0) >= 6);
    if (crisisList.length >= 3) return crisisList.slice(0, 3);
    if (crisisList.length > 0) {
      const ids = new Set(crisisList.map((a) => a.id));
      return [...crisisList, ...FALLBACK_LIVE_FEED.filter((f) => !ids.has(f.id))].slice(0, 3);
    }
    return FALLBACK_LIVE_FEED;
  })();

  const metrics = [
    { label: 'Tổng bài đã thu thập', value: summary.total_articles, accent: 'text-white' },
    { label: 'Cảnh báo ≥ 7 điểm', value: summary.crisis_count, accent: 'text-amber-400' },
    { label: 'Tốc độ AI Local TB', value: `${summary.avg_local_latency_sec}s`, accent: 'text-blue-300' },
    { label: 'Thẩm định Gemini API', value: `${summary.avg_cloud_latency_sec}s`, accent: 'text-emerald-300' },
  ];

  return (
    <section className="relative overflow-hidden bg-[#090F1C] text-white">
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
        className="pointer-events-none absolute -right-24 -top-20 h-[540px] w-[540px] opacity-[0.07]"
        fill="none"
      >
        <circle cx="300" cy="300" r="80" stroke="#94A3B8" strokeWidth="1" />
        <circle cx="300" cy="300" r="150" stroke="#94A3B8" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="300" cy="300" r="220" stroke="#94A3B8" strokeWidth="1" />
        <circle cx="300" cy="300" r="290" stroke="#94A3B8" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="300" y1="0" x2="300" y2="600" stroke="#94A3B8" strokeWidth="0.75" />
        <line x1="0" y1="300" x2="600" y2="300" stroke="#94A3B8" strokeWidth="0.75" />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left: 7 columns */}
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-200">
              <Radio className="h-3.5 w-3.5 text-emerald-400" strokeWidth={1.75} aria-hidden="true" />
              <span>Thu thập báo chí tự động mỗi 5 phút · AI Dual-Verification</span>
            </div>

            <h1 className="font-heading text-3xl font-bold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
              Cảnh báo sớm Sự cố Đô thị &amp; Khủng hoảng Truyền thông{' '}
              <span className="text-amber-400">Thời gian thực</span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-300">
              Tự động tổng hợp đa luồng báo chí chính thống, đánh giá rủi ro hai tầng bằng AI và định tuyến cảnh báo
              chính xác cho người dân lẫn bộ phận truyền thông.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelectView('urban')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors duration-150 hover:bg-amber-400"
              >
                <MapPin className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Mở Radar Đô thị</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => (user ? onSelectView('pr') : onOpenLogin())}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-white/[0.03] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/10"
              >
                <Building2 className="h-4 w-4 text-blue-400" strokeWidth={1.75} aria-hidden="true" />
                <span>{user ? 'Vào Không gian Giám sát PR' : 'Đăng nhập Bộ phận PR / Admin'}</span>
              </button>
            </div>
          </div>

          {/* Right: 5 columns - LiveCrisisFeedPreview */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-white/10 bg-[#111A2E] p-4 sm:p-5">
              <div className="mb-3.5 flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />
                  <span className="font-heading text-xs font-semibold uppercase tracking-[0.12em] text-slate-200">
                    Luồng Cảnh báo Trực tiếp
                  </span>
                </div>
                <span className="font-mono text-[11px] text-slate-400">Top 3 mới nhất</span>
              </div>

              <div className="space-y-3">
                {feedItems.map((item) => {
                  const accent = getSeverityAccent(item.crisis_score);
                  const scoreDisplay = Number(item.crisis_score || 0).toFixed(1);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectArticle(item)}
                      className={`w-full cursor-pointer rounded-lg border border-white/10 border-l-4 ${accent.border} bg-[#090F1C]/80 p-3.5 text-left transition-colors duration-150 hover:border-white/20 hover:bg-[#090F1C]`}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${accent.badge}`}
                          >
                            {scoreDisplay}/10
                          </span>
                          <span className="rounded bg-white/5 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                            {getChannelLabel(item.alert_channel)}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-slate-400">
                          <Clock className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                          {formatTimeHHMM(item.collected_at)}
                        </span>
                      </div>

                      <p className="line-clamp-2 text-xs font-semibold leading-snug text-slate-100">
                        {item.title}
                      </p>

                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-slate-400" strokeWidth={1.75} aria-hidden="true" />
                          {item.location || 'Toàn quốc'}
                        </span>
                        <span className="font-medium text-amber-400">Xem chi tiết &rarr;</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Hero: 4-Column MetricsStrip */}
      <div className="relative border-t border-white/10 bg-white/[0.03]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-white/10 px-4 sm:px-6 lg:grid-cols-4 lg:divide-x lg:divide-y-0 lg:px-8">
          {metrics.map((m) => (
            <div key={m.label} className="px-4 py-4 sm:px-6">
              <p className="text-xs font-medium text-slate-400">{m.label}</p>
              <p className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${m.accent}`}>
                {m.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
