import { useMemo } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DEMO_LOCATION_STATS, DEMO_TREND_SERIES } from '../../data/mockData';
import { useScrollReplay } from '../../hooks/useScrollReplay';

function parseTimestampAsLocal(isoStr) {
  if (!isoStr) return null;
  const raw = String(isoStr).trim();
  // Backend Python datetime.utcnow() emits naive ISO strings without 'Z'
  const hasTz = /Z|[+-]\d{2}:\d{2}$/.test(raw);
  const normalized = hasTz ? raw : `${raw}Z`;
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? null : d;
}

function buildHourlyTrendFromArticles(articles) {
  if (!Array.isArray(articles) || articles.length === 0) return [];

  const buckets = new Map();

  for (const art of articles) {
    const dt = parseTimestampAsLocal(art.collected_at) || parseTimestampAsLocal(art.published_at);
    if (!dt) continue;

    // Bucket by local hour start
    const hourDate = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), dt.getHours(), 0, 0, 0);
    const key = hourDate.getTime();
    const label = `${String(hourDate.getHours()).padStart(2, '0')}:00`;

    if (!buckets.has(key)) {
      buckets.set(key, { key, time: label, total: 0, crisis: 0 });
    }
    const entry = buckets.get(key);
    entry.total += 1;
    if (Number(art.crisis_score || 0) >= 7) {
      entry.crisis += 1;
    }
  }

  return Array.from(buckets.values())
    .sort((a, b) => a.key - b.key)
    .slice(-10)
    .map(({ time, total, crisis }) => ({ time, total, crisis }));
}

function buildLocationStatsFromArticles(articles) {
  if (!Array.isArray(articles) || articles.length === 0) return [];

  const counts = new Map();
  for (const art of articles) {
    const loc = art.location;
    if (!loc || loc === 'Không rõ') continue;

    if (!counts.has(loc)) {
      counts.set(loc, { name: loc, count: 0, crisisCount: 0 });
    }
    const item = counts.get(loc);
    item.count += 1;
    if (Number(art.crisis_score || 0) >= 4) {
      item.crisisCount += 1;
    }
  }

  return Array.from(counts.values())
    .sort((a, b) => b.crisisCount - a.crisisCount || b.count - a.count)
    .slice(0, 5)
    .map((item) => ({
      name: item.name,
      count: item.crisisCount > 0 ? item.crisisCount : item.count,
      totalMentions: item.count,
      isCrisisCount: item.crisisCount > 0,
    }));
}

function CustomTrendTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-white/15 bg-[#123458] px-3.5 py-2.5 text-xs text-white shadow-lg">
      <p className="mb-1.5 font-mono font-semibold text-[#E2E8F0]">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-[#F1F5F9]">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
              aria-hidden="true"
            />
            {entry.name}:
          </span>
          <span className="font-mono font-semibold tabular-nums text-white">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

export function AnalyticsVisualSection({ summary, articles = [], dataMode = 'demo' }) {
  const { ref: sectionRef, isVisible, reducedMotion } = useScrollReplay(0.15);
  const neg = Number(summary?.sentiment_breakdown?.negative ?? 28);
  const neu = Number(summary?.sentiment_breakdown?.neutral ?? 54);
  const pos = Number(summary?.sentiment_breakdown?.positive ?? 18);

  const liveTrendSeries = useMemo(() => buildHourlyTrendFromArticles(articles), [articles]);
  const liveLocationStats = useMemo(() => buildLocationStatsFromArticles(articles), [articles]);

  const isLiveTrend = dataMode === 'live' && liveTrendSeries.length >= 2;
  const isLiveLocation = dataMode === 'live' && liveLocationStats.length > 0;

  const trendSeries = isLiveTrend ? liveTrendSeries : DEMO_TREND_SERIES;
  const locationStats = isLiveLocation ? liveLocationStats : DEMO_LOCATION_STATS;

  const maxCrisisInTrend = Math.max(...trendSeries.map((d) => Number(d.crisis || 0)), 4);
  const maxLocationCount = Math.max(...locationStats.map((l) => l.count), 1);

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
    <section ref={sectionRef} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div
        style={revealStyle}
        className={`transition-[opacity,transform] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
            PHÂN TÍCH DỮ LIỆU THỜI GIAN THỰC
          </p>
          <h2 className="mt-2 text-balance font-heading text-3xl font-bold tracking-tight text-[#123458] md:text-4xl">
            Biến động tin tức, sắc thái và điểm nóng theo địa bàn
          </h2>
          <div className="mt-4 flex justify-center">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs tabular-nums ${
                dataMode === 'live'
                  ? 'border-[#85C79A]/50 bg-[#85C79A]/25 text-[#123458]'
                  : 'border-[#E2E8F0] bg-white text-[#475569]'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  dataMode === 'live' ? 'bg-[#85C79A]' : 'bg-[#C18652]'
                }`}
                aria-hidden="true"
              />
              <span>
                {dataMode === 'live'
                  ? `LIVE · ${articles.length} bản tin gần nhất`
                  : 'Dữ liệu Demo trực quan'}
              </span>
            </span>
          </div>
        </div>

        {/* Stacked Sentiment Bar */}
        <div className="mb-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <span className="font-heading text-sm font-bold text-[#123458]">
              Phân bổ Sắc thái Báo chí Toàn cụm
            </span>
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-[#475569]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#C18652]" aria-hidden="true" />
                <span>Tiêu cực</span>
                <strong className="font-mono text-[#123458]">{neg}%</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#475569]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E2E8F0]" aria-hidden="true" />
                <span>Trung lập</span>
                <strong className="font-mono text-[#123458]">{neu}%</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#475569]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#85C79A]" aria-hidden="true" />
                <span>Tích cực</span>
                <strong className="font-mono text-[#123458]">{pos}%</strong>
              </span>
            </div>
          </div>

          <div
            className="flex h-3 w-full overflow-hidden rounded-full bg-[#F1F5F9]"
            role="img"
            aria-label={`Tiêu cực ${neg}%, Trung lập ${neu}%, Tích cực ${pos}%`}
          >
            <div style={{ width: `${neg}%` }} className="bg-[#C18652] transition-all duration-300" />
            <div style={{ width: `${neu}%` }} className="bg-[#E2E8F0] transition-all duration-300" />
            <div style={{ width: `${pos}%` }} className="bg-[#85C79A] transition-all duration-300" />
          </div>
        </div>

        {/* 12-Col Analytics Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Dual Y-Axis Chart (7 cols) */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-heading text-base font-bold text-[#123458]">
                  Xu hướng Tin tức &amp; Ca Khủng hoảng theo Giờ
                </h3>
                <p className="text-xs text-[#475569]">
                  Trục trái: Tổng tin · Trục phải: Ca khủng hoảng ≥ 7đ
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#475569]">
                  <span
                    className="h-2.5 w-2.5 rounded-xs border border-[#4E8D9C] bg-[#4E8D9C]/30"
                    aria-hidden="true"
                  />
                  Tổng tin
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#475569]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C18652]" aria-hidden="true" />
                  Khủng hoảng
                </span>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={trendSeries} margin={{ top: 10, right: 6, left: -14, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dualTotalGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4E8D9C" stopOpacity={0.24} />
                      <stop offset="95%" stopColor="#4E8D9C" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#E2E8F0" />
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 12, fill: '#475569' }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    allowDecimals={false}
                    domain={[0, Math.ceil(maxCrisisInTrend * 1.25)]}
                    tick={{ fontSize: 12, fill: '#C18652' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTrendTooltip />} />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="total"
                    name="Tổng bài thu thập"
                    stroke="#4E8D9C"
                    strokeWidth={2}
                    fill="url(#dualTotalGrad)"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="crisis"
                    name="Ca khủng hoảng (≥7)"
                    stroke="#C18652"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#C18652', stroke: '#FFFFFF', strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Ranked Horizontal Progress List (5 cols) */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-heading text-base font-bold text-[#123458]">
                  Top Địa bàn Cảnh báo
                </h3>
                <p className="text-xs text-[#475569]">Xếp hạng mật độ sự cố theo tỉnh thành</p>
              </div>
              <span className="font-mono text-xs text-[#475569]">Top 0{locationStats.length}</span>
            </div>

            <div className="space-y-4 pt-1">
              {locationStats.map((loc, index) => {
                const rank = String(index + 1).padStart(2, '0');
                const pct = Math.round((loc.count / maxLocationCount) * 100);
                const barColor =
                  index === 0
                    ? 'bg-[#C18652]'
                    : index <= 2
                      ? 'bg-[#4E8D9C]'
                      : 'bg-[#123458]/50';

                return (
                  <div key={loc.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#475569]">
                          {rank}
                        </span>
                        <span className="font-semibold text-[#123458]">{loc.name}</span>
                      </div>
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#475569]">
                        {loc.count} vụ
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                      <div
                        style={{
                          width: isVisible ? `${pct}%` : '0%',
                          transitionDuration: reducedMotion ? '0ms' : isVisible ? '700ms' : '0ms',
                          transitionDelay: reducedMotion
                            ? '0ms'
                            : isVisible
                              ? `${index * 70}ms`
                              : '0ms',
                        }}
                        className={`h-full rounded-full ${barColor} transition-[width] ease-out`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
