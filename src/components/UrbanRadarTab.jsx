import { useEffect, useMemo, useState } from 'react';
import { BookmarkCheck, Check, Copy, MapPin, RefreshCw, Search, ShieldAlert, SlidersHorizontal } from 'lucide-react';
import { ChannelBadge, CrisisScoreBadge } from './CrisisBadge';

const SAVED_FILTER_KEY = 'nhom7_urban_saved_filters';

export function UrbanRadarTab({
  articles,
  summary,
  loading,
  error,
  onRefresh,
  onSelectArticle,
  autoRefresh,
  onToggleAutoRefresh,
}) {
  const [selectedLocation, setSelectedLocation] = useState('ALL');
  const [selectedIncident, setSelectedIncident] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedTg, setCopiedTg] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVED_FILTER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.location) setSelectedLocation(parsed.location);
        if (parsed.incident) setSelectedIncident(parsed.incident);
      }
    } catch {
      // Ignore storage read failure
    }
  }, []);

  const locations = useMemo(() => {
    const set = new Set(articles.map((a) => a.location).filter((loc) => loc && loc !== 'Không rõ'));
    return ['ALL', ...Array.from(set)];
  }, [articles]);

  const incidentTypes = useMemo(() => {
    const base = ['Cháy nổ', 'Giao thông', 'Ngập lụt', 'Y tế - Ngộ độc', 'An ninh - Lừa đảo', 'Khác'];
    const extras = articles.map((a) => a.incident_type).filter(Boolean);
    return ['ALL', ...Array.from(new Set([...base, ...extras]))];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      if (selectedLocation !== 'ALL' && a.location !== selectedLocation) return false;
      if (selectedIncident !== 'ALL' && a.incident_type !== selectedIncident) return false;
      if (q) {
        const hay = `${a.title} ${a.summary} ${a.location} ${a.source_name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [articles, selectedLocation, selectedIncident, searchQuery]);

  const hotUrbanAlerts = useMemo(
    () =>
      filteredArticles
        .filter((a) => a.crisis_score >= 6 && (a.alert_channel === 'URBAN_SAFETY' || a.alert_channel === 'BOTH'))
        .slice(0, 4),
    [filteredArticles]
  );

  const handleSaveDefaultFilter = () => {
    try {
      localStorage.setItem(
        SAVED_FILTER_KEY,
        JSON.stringify({ location: selectedLocation, incident: selectedIncident })
      );
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } catch {
      // Ignore storage write failure
    }
  };

  const telegramCmd =
    selectedLocation !== 'ALL' ? `/theodoi ${selectedLocation}` : '/theodoi Giao thông';

  const handleCopyTelegram = async () => {
    try {
      await navigator.clipboard.writeText(telegramCmd);
      setCopiedTg(true);
      setTimeout(() => setCopiedTg(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Refresh Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            Truy cập công khai (Public Radar)
          </span>
          <h1 className="mt-1.5 font-heading text-2xl font-bold text-slate-900">
            Radar Sự cố Đô thị, Cháy nổ &amp; Giao thông theo Địa bàn
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Cập nhật tự động từ báo chí chính thống, bóc tách địa điểm và mức độ nghiêm trọng cho người dân &amp; đội vận tải.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={onToggleAutoRefresh}
              className="h-4 w-4 rounded border-slate-300 text-blue-700"
            />
            <span>Tự làm mới (30s)</span>
          </label>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Error Fallback Banner (Never show blank white screen) */}
      {error && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950"
        >
          <span>
            <strong>Chế độ Demo:</strong> {error}
          </span>
          <button
            type="button"
            onClick={onRefresh}
            className="cursor-pointer rounded-md bg-amber-500 px-3 py-1 font-semibold text-slate-950 hover:bg-amber-400"
          >
            Thử kết nối lại
          </button>
        </div>
      )}

      {/* KPI Row (4 cards max) */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-600">Tổng tin theo dõi</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {loading ? '—' : summary.total_articles}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-600">Cảnh báo Đô thị</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-orange-600">
            {loading ? '—' : summary.urban_alert_count}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-600">Tin khớp bộ lọc hiện tại</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-blue-800">
            {filteredArticles.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-600">Chờ AI xử lý</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-700">
            {loading ? '—' : summary.pending_count}
          </p>
        </div>
      </div>

      {/* Filter Bar + Save to localStorage + Telegram Quick Subscribe */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <label htmlFor="urban-search" className="mb-1 block text-xs font-semibold text-slate-700">
              Tìm tuyến đường / từ khóa sự cố
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
              <input
                id="urban-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="vd: Quốc lộ 51, ngập, ngộ độc..."
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="urban-location" className="mb-1 block text-xs font-semibold text-slate-700">
              Tỉnh / Thành phố / Địa bàn
            </label>
            <select
              id="urban-location"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
            >
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc === 'ALL' ? 'Tất cả địa bàn' : loc}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="urban-incident" className="mb-1 block text-xs font-semibold text-slate-700">
              Loại sự cố
            </label>
            <select
              id="urban-incident"
              value={selectedIncident}
              onChange={(e) => setSelectedIncident(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
            >
              {incidentTypes.map((t) => (
                <option key={t} value={t}>
                  {t === 'ALL' ? 'Mọi loại sự cố' : t}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end md:col-span-2">
            <button
              type="button"
              onClick={handleSaveDefaultFilter}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-blue-800 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-900 transition-colors hover:bg-blue-100"
            >
              {savedNotice ? (
                <>
                  <BookmarkCheck className="h-4 w-4 text-green-700" aria-hidden="true" />
                  <span>Đã lưu khu vực</span>
                </>
              ) : (
                <>
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  <span>Lưu mặc định</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
          <span>
            Muốn nhận tin đẩy tự động qua Telegram đúng khu vực đang chọn? Nhắn lệnh cho Bot:
          </span>
          <button
            type="button"
            onClick={handleCopyTelegram}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-slate-900 px-2.5 py-1 font-mono text-xs text-amber-300 hover:bg-slate-800"
          >
            <span>{telegramCmd}</span>
            {copiedTg ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Hot Urban Alerts */}
      {hotUrbanAlerts.length > 0 && (
        <section aria-label="Điểm nóng sự cố đô thị">
          <h2 className="mb-3 flex items-center gap-2 font-heading text-base font-bold text-slate-900">
            <ShieldAlert className="h-5 w-5 text-orange-600" aria-hidden="true" />
            <span>Điểm nóng Sự cố cần chú ý di chuyển</span>
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {hotUrbanAlerts.map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => onSelectArticle(art)}
                className="flex cursor-pointer flex-col justify-between rounded-xl border border-orange-200 bg-white p-4 text-left shadow-xs transition-shadow hover:border-orange-400 hover:shadow-md"
              >
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <CrisisScoreBadge score={art.crisis_score} workflowStatus={art.workflow_status} />
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
                      <MapPin className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                      {art.location}
                    </span>
                  </div>
                  <h3 className="font-heading text-sm font-bold text-slate-900">{art.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{art.recommendation}</p>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>{art.incident_type}</span>
                  <span className="font-semibold text-blue-700">Xem chi tiết &rarr;</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Responsive Table (Skeleton or Data) */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <h2 id="urban-table-caption" className="font-heading text-base font-bold text-slate-900">
            Bảng tin Thời gian thực theo Địa bàn
          </h2>
          <span className="font-mono text-xs text-slate-500">{filteredArticles.length} bản tin</span>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-12 w-full animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-600">
            Không có bài báo nào khớp bộ lọc hiện tại. Thử chọn lại <strong>Tất cả địa bàn</strong> hoặc xóa ô tìm kiếm.
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="urban-table-caption"
            className="table-wrapper responsive-stacked max-h-[540px]"
          >
            <table className="text-left text-sm">
              <thead className="bg-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="border-b border-slate-200 px-4 py-3">Mức độ</th>
                  <th className="border-b border-slate-200 px-4 py-3">Địa bàn</th>
                  <th className="border-b border-slate-200 px-4 py-3">Loại sự cố</th>
                  <th className="border-b border-slate-200 px-4 py-3">Tiêu đề &amp; Tóm tắt rủi ro</th>
                  <th className="border-b border-slate-200 px-4 py-3">Luồng</th>
                  <th className="border-b border-slate-200 px-4 py-3">Nguồn</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredArticles.map((art) => (
                  <tr
                    key={art.id}
                    onClick={() => onSelectArticle(art)}
                    className="cursor-pointer transition-colors hover:bg-blue-50/50"
                  >
                    <td data-label="Mức độ" className="whitespace-nowrap px-4 py-3.5 align-top">
                      <CrisisScoreBadge score={art.crisis_score} workflowStatus={art.workflow_status} />
                    </td>
                    <td data-label="Địa bàn" className="whitespace-nowrap px-4 py-3.5 align-top font-medium text-slate-900">
                      {art.location}
                    </td>
                    <td data-label="Loại sự cố" className="whitespace-nowrap px-4 py-3.5 align-top text-slate-700">
                      {art.incident_type}
                    </td>
                    <td data-label="Tiêu đề" className="px-4 py-3.5 align-top">
                      <p className="font-heading font-semibold text-slate-900">{art.title}</p>
                      <p className="mt-1 text-xs text-slate-600">{art.risk_summary}</p>
                    </td>
                    <td data-label="Luồng" className="whitespace-nowrap px-4 py-3.5 align-top">
                      <ChannelBadge channel={art.alert_channel} />
                    </td>
                    <td data-label="Nguồn" className="whitespace-nowrap px-4 py-3.5 align-top text-xs text-slate-600">
                      {art.source_name}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
