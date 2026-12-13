import { useMemo } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, MapPin, ShieldAlert } from 'lucide-react';
import { useScrollReplay } from '../../hooks/useScrollReplay';

interface HighSeverityAlert {
  id: number | string;
  title: string;
  score: number;
  channelType: 'urban' | 'brand';
  channelLabel: string;
  summary: string;
  callout: string;
  sourceName: string;
  locationOrKeyword: string;
  relativeTime: string;
  timestampMs: number;
}

const FALLBACK_HIGH_ALERTS: HighSeverityAlert[] = [
  {
    id: 'fallback-1',
    title: 'Hơn 50 công nhân nhập viện nghi ngộ độc thực phẩm tại khu công nghiệp Đồng Nai',
    score: 9.2,
    channelType: 'urban',
    channelLabel: 'Đô thị',
    summary:
      'Nhiều công nhân xuất hiện triệu chứng buồn nôn, đau bụng sau bữa ăn trưa. Cơ quan y tế đã phong tỏa mẫu thực phẩm và điều động xe cấp cứu.',
    callout: 'Khuyến nghị: Theo dõi thông báo từ Sở Y tế Đồng Nai và rà soát bếp ăn tập thể lân cận.',
    sourceName: 'Tuổi Trẻ',
    locationOrKeyword: 'Đồng Nai',
    relativeTime: '12 phút trước',
    timestampMs: 5,
  },
  {
    id: 'fallback-2',
    title: 'Lan truyền tin đồn sai sự thật về sự cố bảo mật ứng dụng ngân hàng số',
    score: 8.6,
    channelType: 'brand',
    channelLabel: 'Thương hiệu',
    summary:
      'Nhiều hội nhóm chia sẻ ảnh chụp màn hình chưa kiểm chứng gây tâm lý hoang mang cho khách hàng giao dịch trực tuyến.',
    callout: 'Khuyến nghị: Kích hoạt thông cáo phản hồi chính thức và đính chính trên các kênh truyền thông.',
    sourceName: 'VnExpress',
    locationOrKeyword: 'Tài chính · Ngân hàng',
    relativeTime: '28 phút trước',
    timestampMs: 4,
  },
  {
    id: 'fallback-3',
    title: 'Va chạm liên hoàn giữa xe tải và ôtô con gây ùn tắc kéo dài trên Quốc lộ 51',
    score: 8.1,
    channelType: 'urban',
    channelLabel: 'Đô thị',
    summary: 'Lưu lượng phương tiện ùn ứ hơn 4 km hướng đi Bà Rịa - Vũng Tàu vào khung giờ cao điểm.',
    callout: 'Khuyến nghị: Điều hướng qua tuyến tránh Biên Hòa hoặc cao tốc Long Thành.',
    sourceName: 'Dân Trí',
    locationOrKeyword: 'Quốc lộ 51 · Đồng Nai',
    relativeTime: '41 phút trước',
    timestampMs: 3,
  },
  {
    id: 'fallback-4',
    title: 'Khách hàng phản ánh lỗi gián đoạn thanh toán diện rộng tại hệ thống bán lẻ',
    score: 7.9,
    channelType: 'brand',
    channelLabel: 'Thương hiệu',
    summary: 'Ghi nhận gia tăng bình luận tiêu cực về thời gian hoàn tiền khi giao dịch bị treo.',
    callout: 'Khuyến nghị: Bộ phận CSKH và PR chủ động cập nhật tiến độ khắc phục.',
    sourceName: 'CafeF',
    locationOrKeyword: 'Thương mại · Bán lẻ',
    relativeTime: '1 giờ trước',
    timestampMs: 2,
  },
  {
    id: 'fallback-5',
    title: 'Mưa lớn kết hợp triều cường gây ngập sâu nhiều tuyến đường cửa ngõ TP.HCM',
    score: 7.6,
    channelType: 'urban',
    channelLabel: 'Đô thị',
    summary: 'Nước dâng cao tại khu vực Thủ Đức và Bình Thạnh khiến nhiều xe chết máy.',
    callout: 'Khuyến nghị: Hạn chế di chuyển qua các hầm chui và trục đường trũng thấp.',
    sourceName: 'Thanh Niên',
    locationOrKeyword: 'TP.HCM',
    relativeTime: '1 giờ trước',
    timestampMs: 1,
  },
];

function parseIsoUtcAware(isoStr?: string | null): number {
  if (!isoStr) return 0;
  const raw = String(isoStr).trim();
  const hasTz = /Z|[+-]\d{2}:\d{2}$/.test(raw);
  const d = new Date(hasTz ? raw : `${raw}Z`);
  return Number.isNaN(d.getTime()) ? 0 : d.getTime();
}

function formatRelativeTime(timestampMs: number): string {
  if (!timestampMs) return 'Vừa xong';
  const diffMin = Math.max(1, Math.round((Date.now() - timestampMs) / 60000));
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;
  const diffDays = Math.round(diffHours / 24);
  return `${diffDays} ngày trước`;
}

function shortenSourceName(name?: string): string {
  if (!name) return 'Báo chính thống';
  return name.split(' - ')[0].trim();
}

function mapArticleToAlert(art: any): HighSeverityAlert {
  const score = Number(art.crisis_score || 0);
  const channel = art.alert_channel || '';
  const isUrban =
    channel === 'URBAN_SAFETY' ||
    channel === 'BOTH' ||
    (art.location && art.location !== 'Không rõ' && channel !== 'BRAND_PR');
  const timestampMs =
    parseIsoUtcAware(art.collected_at) || parseIsoUtcAware(art.published_at) || Date.now();

  const locationOrKeyword =
    art.location && art.location !== 'Không rõ'
      ? art.location
      : art.target_entity || art.incident_type || 'Toàn quốc';

  return {
    id: art.id,
    title: art.title || 'Cảnh báo sự cố mức độ cao',
    score,
    channelType: isUrban ? 'urban' : 'brand',
    channelLabel: isUrban ? 'Đô thị' : 'Thương hiệu',
    summary: art.risk_summary || art.summary || 'Hệ thống AI đã ghi nhận mức độ rủi ro cao cần theo dõi.',
    callout:
      art.recommendation ||
      (isUrban
        ? `Khu vực ảnh hưởng: ${locationOrKeyword}. Theo dõi cập nhật lộ trình an toàn.`
        : 'Khuyến nghị: Kiểm tra bối cảnh bài báo và chuẩn bị thông tin phản hồi kịp thời.'),
    sourceName: shortenSourceName(art.source_name),
    locationOrKeyword,
    relativeTime: formatRelativeTime(timestampMs),
    timestampMs,
  };
}

function getScoreBadgeClass(score: number): string {
  if (score >= 8.5) {
    return 'bg-[#C18652]/20 text-[#123458] border border-[#C18652]/45 font-mono font-bold tabular-nums';
  }
  return 'bg-[#4E8D9C]/15 text-[#123458] border border-[#4E8D9C]/35 font-mono font-bold tabular-nums';
}

function getChannelPillClass(channelType: 'urban' | 'brand'): string {
  if (channelType === 'urban') {
    return 'bg-[#C18652]/12 text-[#123458]';
  }
  return 'bg-[#123458]/10 text-[#123458]';
}

export function HighSeverityAlertsSection({
  articles = [],
  dataMode = 'demo',
  loading = false,
  onSelectView,
}: {
  articles?: any[];
  dataMode?: string;
  loading?: boolean;
  onSelectView: (view: string) => void;
}) {
  const { ref: gridRef, isVisible, reducedMotion } = useScrollReplay(0.15);

  const alerts = useMemo(() => {
    const allowMock = import.meta.env.VITE_ENABLE_MOCK === 'true';
    if (!Array.isArray(articles) || articles.length === 0) {
      return allowMock && dataMode === 'demo' ? FALLBACK_HIGH_ALERTS : [];
    }

    const highList = articles
      .filter((a) => Number(a.crisis_score || 0) >= 7.5 && a.workflow_status !== 'FALSE_POSITIVE')
      .map(mapArticleToAlert)
      .sort((a, b) => b.timestampMs - a.timestampMs || b.score - a.score)
      .slice(0, 5);

    return highList;
  }, [articles, dataMode]);

  const showSkeleton = loading && (!Array.isArray(articles) || articles.length === 0);
  const leadAlert = alerts[0];
  const secondaryAlerts = alerts.slice(1, 5);

  const handleAlertClick = (alert: HighSeverityAlert) => {
    onSelectView(alert.channelType === 'urban' ? 'urban' : 'pr');
  };

  const getRevealStyle = (delayMs: number) => {
    if (reducedMotion) return undefined;
    if (isVisible) {
      return {
        transitionDuration: '500ms',
        transitionDelay: `${delayMs}ms`,
        transitionTimingFunction: 'ease-out',
      };
    }
    return {
      transitionDuration: '0ms',
      transitionDelay: '0ms',
    };
  };

  return (
    <section
      aria-label="Cảnh báo mức độ nghiêm trọng cao mới nhất"
      className="border-t border-slate-200/70 bg-[#F8FAFC] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        {/* Header Section */}
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C18652]">
            TÍN HIỆU NÓNG MỚI NHẤT
          </p>
          <h2 className="mt-2 text-balance font-heading text-3xl font-bold tracking-tight text-[#123458] md:text-4xl">
            Cảnh báo mức độ nghiêm trọng cao
          </h2>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
            <div className="flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3.5 py-1.5 text-xs text-slate-600">
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-[#85C79A] animate-pulse motion-reduce:animate-none"
                aria-hidden="true"
              />
              <span>Cập nhật tự động · Ngưỡng ≥ 7.5/10</span>
            </div>

            <button
              type="button"
              onClick={() => onSelectView('urban')}
              className="inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-[#123458] transition-colors hover:text-[#4E8D9C]"
            >
              <span>Xem tất cả cảnh báo</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Loading Skeleton State (1 + 4) */}
        {showSkeleton ? (
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12" aria-busy="true">
            <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 md:p-7 lg:col-span-5">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-36 animate-pulse rounded-full bg-slate-200/70" />
                  <div className="h-6 w-16 animate-pulse rounded-full bg-slate-200/70" />
                </div>
                <div className="h-7 w-full animate-pulse rounded-lg bg-slate-200/70" />
                <div className="h-7 w-4/5 animate-pulse rounded-lg bg-slate-200/70" />
                <div className="h-16 w-full animate-pulse rounded-xl bg-slate-200/70" />
              </div>
              <div className="mt-6 h-5 w-2/3 animate-pulse rounded bg-slate-200/70" />
            </div>

            <div className="divide-y divide-slate-200/70 overflow-hidden rounded-3xl border border-slate-200/80 bg-white lg:col-span-7">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="flex items-center justify-between gap-4 px-6 py-5">
                  <div className="flex flex-1 items-center gap-4">
                    <div className="h-10 w-1 animate-pulse rounded-full bg-slate-200/70" />
                    <div className="h-7 w-14 animate-pulse rounded-xl bg-slate-200/70" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-4/5 animate-pulse rounded bg-slate-200/70" />
                      <div className="h-3 w-1/2 animate-pulse rounded bg-slate-200/70" />
                    </div>
                  </div>
                  <div className="h-4 w-20 animate-pulse rounded bg-slate-200/70" />
                </div>
              ))}
            </div>
          </div>
        ) : alerts.length === 0 ? (
          /* Empty State */
          <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-[#85C79A]/45 bg-[#85C79A]/20 px-6 py-8 text-center text-sm font-medium text-[#123458]">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#123458]" strokeWidth={1.75} aria-hidden="true" />
            <span>Hiện chưa ghi nhận biến động nghiêm trọng mới trong 24 giờ qua</span>
          </div>
        ) : (
          /* Asymmetric 1 + 4 Grid */
          <div ref={gridRef} className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {/* Cột trái (5 cột): #1 Lead Alert */}
            {leadAlert && (
              <div
                style={getRevealStyle(0)}
                className={`h-full transition-[opacity,transform] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none lg:col-span-5 ${
                  isVisible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleAlertClick(leadAlert)}
                  className="group flex h-full w-full cursor-pointer flex-col justify-between rounded-3xl border border-[#C18652]/35 bg-white p-6 text-left shadow-[0_12px_32px_-12px_rgba(18,52,88,0.08)] transition-all duration-300 hover:border-[#C18652]/65 md:p-7"
                >
                  <div>
                    {/* Tầng trên: Metadata & Điểm số */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs ${getScoreBadgeClass(
                            leadAlert.score
                          )}`}
                        >
                          <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          <span>
                            {leadAlert.score.toFixed(1)}/10 ·{' '}
                            {leadAlert.score >= 8.5 ? 'Rất nghiêm trọng' : 'Nghiêm trọng cao'}
                          </span>
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${getChannelPillClass(
                            leadAlert.channelType
                          )}`}
                        >
                          {leadAlert.channelLabel}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-slate-400">
                        Mới nhất
                      </span>
                    </div>

                    {/* Tầng giữa: Nội dung biên tập */}
                    <h3 className="mt-5 line-clamp-3 font-heading text-xl font-bold leading-snug tracking-tight text-[#123458] transition-colors group-hover:text-[#4E8D9C] md:text-[22px]">
                      {leadAlert.title}
                    </h3>

                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
                      {leadAlert.summary}
                    </p>

                    <div className="mt-4 rounded-2xl border border-slate-200/70 bg-[#F8FAFC] px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
                      {leadAlert.callout}
                    </div>
                  </div>

                  {/* Tầng dưới: Chân thẻ */}
                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C18652]" strokeWidth={1.75} aria-hidden="true" />
                      <span className="truncate">
                        {leadAlert.sourceName} · {leadAlert.locationOrKeyword} ·{' '}
                        <span className="font-mono tabular-nums">{leadAlert.relativeTime}</span>
                      </span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#123458] transition-transform group-hover:translate-x-0.5">
                      <span>Chi tiết</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                  </div>
                </button>
              </div>
            )}

            {/* Cột phải (7 cột): Khối danh sách 4 cảnh báo tiếp theo (#2 đến #5) */}
            <div
              style={getRevealStyle(100)}
              className={`h-full transition-[opacity,transform] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none lg:col-span-7 ${
                isVisible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
              }`}
            >
              <div className="flex h-full flex-col justify-between divide-y divide-slate-200/70 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_12px_32px_-12px_rgba(18,52,88,0.06)]">
                {secondaryAlerts.map((alert) => {
                  const barColor = alert.score >= 8.5 ? 'bg-[#C18652]' : 'bg-[#4E8D9C]';
                  return (
                    <button
                      key={alert.id}
                      type="button"
                      onClick={() => handleAlertClick(alert)}
                      className="group flex w-full flex-1 cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50/90 md:px-6"
                    >
                      {/* Bên trái hàng: vạch mức độ + badge điểm */}
                      <div className="flex shrink-0 items-center gap-3.5">
                        <span
                          aria-hidden="true"
                          className={`h-10 w-1 shrink-0 rounded-full ${barColor}`}
                        />
                        <span
                          className={`w-14 shrink-0 rounded-xl py-1 text-center text-xs ${getScoreBadgeClass(
                            alert.score
                          )}`}
                        >
                          {alert.score.toFixed(1)}
                        </span>
                      </div>

                      {/* Ở giữa hàng: Tiêu đề + dòng phụ */}
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-heading text-sm font-semibold text-[#123458] transition-colors group-hover:text-[#4E8D9C] md:text-[15px]">
                          {alert.title}
                        </h3>
                        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${getChannelPillClass(
                              alert.channelType
                            )}`}
                          >
                            {alert.channelLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{alert.locationOrKeyword}</span>
                          <span aria-hidden="true">·</span>
                          <span>{alert.sourceName}</span>
                        </p>
                      </div>

                      {/* Bên phải hàng: Thời gian + mũi tên */}
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="font-mono text-xs tabular-nums text-slate-400">
                          {alert.relativeTime}
                        </span>
                        <ArrowUpRight
                          className="h-4 w-4 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-[#123458]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
