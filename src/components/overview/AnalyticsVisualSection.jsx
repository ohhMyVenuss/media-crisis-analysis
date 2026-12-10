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

function CustomTrendTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-white/10 bg-[#0F172A] px-3.5 py-2.5 text-xs text-white shadow-lg">
      <p className="mb-1.5 font-mono font-semibold text-slate-300">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-slate-200">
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

export function AnalyticsVisualSection({ summary }) {
  const neg = Number(summary?.sentiment_breakdown?.negative ?? 28);
  const neu = Number(summary?.sentiment_breakdown?.neutral ?? 54);
  const pos = Number(summary?.sentiment_breakdown?.positive ?? 18);

  const maxLocationCount = Math.max(...DEMO_LOCATION_STATS.map((l) => l.count), 1);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
            PHÂN TÍCH DỮ LIỆU THỜI GIAN THỰC
          </p>
          <h2 className="mt-1.5 font-heading text-2xl font-bold tracking-tight text-slate-900">
            Biến động tin tức, sắc thái và điểm nóng theo địa bàn
          </h2>
        </div>
      </div>

      {/* Stacked Sentiment Bar */}
      <div className="mb-6 rounded-xl border border-slate-200/80 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <span className="font-heading text-sm font-bold text-slate-900">
            Phân bổ Sắc thái Báo chí Toàn cụm
          </span>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" aria-hidden="true" />
              <span>Tiêu cực</span>
              <strong className="font-mono text-rose-700">{neg}%</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" aria-hidden="true" />
              <span>Trung lập</span>
              <strong className="font-mono text-slate-800">{neu}%</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
              <span>Tích cực</span>
              <strong className="font-mono text-emerald-700">{pos}%</strong>
            </span>
          </div>
        </div>

        <div
          className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100"
          role="img"
          aria-label={`Tiêu cực ${neg}%, Trung lập ${neu}%, Tích cực ${pos}%`}
        >
          <div style={{ width: `${neg}%` }} className="bg-rose-500 transition-all duration-300" />
          <div style={{ width: `${neu}%` }} className="bg-slate-300 transition-all duration-300" />
          <div style={{ width: `${pos}%` }} className="bg-emerald-500 transition-all duration-300" />
        </div>
      </div>

      {/* 12-Col Analytics Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Dual Y-Axis Chart (7 cols) */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-base font-bold text-slate-900">
                Xu hướng Tin tức &amp; Ca Khủng hoảng theo Giờ
              </h3>
              <p className="text-xs text-slate-500">Trục trái: Tổng tin · Trục phải: Ca khủng hoảng ≥ 7đ</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-xs bg-blue-500/40 border border-blue-600" aria-hidden="true" />
                Tổng tin
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-600" aria-hidden="true" />
                Khủng hoảng
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={DEMO_TREND_SERIES} margin={{ top: 10, right: 6, left: -14, bottom: 0 }}>
                <defs>
                  <linearGradient id="dualTotalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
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
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  allowDecimals={false}
                  domain={[0, 8]}
                  tick={{ fontSize: 12, fill: '#E11D48' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTrendTooltip />} />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="total"
                  name="Tổng bài thu thập"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fill="url(#dualTotalGrad)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="crisis"
                  name="Ca khủng hoảng (≥7)"
                  stroke="#E11D48"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#E11D48', stroke: '#FFFFFF', strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Ranked Horizontal Progress List (5 cols) */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-base font-bold text-slate-900">
                Top Địa bàn Cảnh báo
              </h3>
              <p className="text-xs text-slate-500">Xếp hạng mật độ sự cố theo tỉnh thành</p>
            </div>
            <span className="font-mono text-xs text-slate-500">Top 05</span>
          </div>

          <div className="space-y-4 pt-1">
            {DEMO_LOCATION_STATS.map((loc, index) => {
              const rank = String(index + 1).padStart(2, '0');
              const pct = Math.round((loc.count / maxLocationCount) * 100);
              const barColor =
                index === 0 ? 'bg-rose-600' : index <= 2 ? 'bg-amber-500' : 'bg-slate-400';

              return (
                <div key={loc.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold tabular-nums text-slate-400">
                        {rank}
                      </span>
                      <span className="font-semibold text-slate-900">{loc.name}</span>
                    </div>
                    <span className="font-mono text-xs font-semibold tabular-nums text-slate-700">
                      {loc.count} vụ
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full ${barColor} transition-all duration-300`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
