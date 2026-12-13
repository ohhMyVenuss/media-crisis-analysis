import { SyncStatusBadge } from '../SyncStatusBadge';

function formatBriefDate(filename = '') {
  const match = String(filename).match(/(\d{4})(\d{2})(\d{2})/);
  if (!match) return filename;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function PrHeaderSection({
  user,
  activeBrandName,
  totalKeywords,
  dailyBriefs,
  selectedBriefFilename,
  onSelectBriefFilename,
  onOpenBriefDrawer,
  onOpenKeywordsDrawer,
  syncStatus,
  lastUpdatedAt,
  isRefreshing,
  onManualRefresh,
}) {
  const username = user?.username || 'pr_vietjet';
  const roleLabel = user?.role === 'admin' ? 'Quản trị viên' : 'Chuyên viên PR';
  const currentBrief =
    dailyBriefs.find((b) => b.filename === selectedBriefFilename) || dailyBriefs[0];

  return (
    <header>
      {/* Block 1: Brand Identity Header */}
      <div className="flex flex-col justify-between gap-3 pb-4 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
            KHÔNG GIAN PR THƯƠNG HIỆU · {username.toUpperCase()}
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-[#123458]">
            Giám sát Truyền thông · {activeBrandName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SyncStatusBadge
            syncStatus={syncStatus}
            lastUpdatedAt={lastUpdatedAt}
            isRefreshing={isRefreshing}
            onRetry={onManualRefresh}
          />

          <div className="flex items-center gap-2 rounded-lg border border-[#123458]/20 bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#123458]/70 shadow-[0_1px_4px_rgba(18,52,88,0.05)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#85C79A]" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-[#123458]">{username}</strong> · {roleLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenKeywordsDrawer}
            className="cursor-pointer rounded-lg border border-[#123458]/25 bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#123458] shadow-[0_1px_4px_rgba(18,52,88,0.05)] transition-colors hover:border-[#4E8D9C] hover:bg-[#123458]/[0.05]"
          >
            Từ khóa giám sát ({totalKeywords}) →
          </button>
        </div>
      </div>

      {/* Block 2: Compact 1-Line 07:30 Daily Brief Bar (UC-05) */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#4E8D9C]/40 border-l-4 border-l-[#123458] bg-[#4E8D9C]/[0.14] px-4 py-2.5 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="shrink-0 rounded-md bg-[#123458] px-2.5 py-0.5 text-[11px] font-bold text-[#FFFFFF]">
            Bản tin sáng 07:30
          </span>

          <label htmlFor="daily-brief-select" className="sr-only">
            Chọn ngày bản tin sáng
          </label>
          <select
            id="daily-brief-select"
            value={selectedBriefFilename}
            onChange={(e) => onSelectBriefFilename(e.target.value)}
            className="cursor-pointer rounded-lg border border-[#123458]/25 bg-[#FFFFFF] px-2.5 py-1 font-mono text-xs text-[#123458] focus:border-[#123458] focus:outline-none"
          >
            {dailyBriefs.map((b) => (
              <option key={b.filename} value={b.filename}>
                {formatBriefDate(b.filename)}
              </option>
            ))}
          </select>

          <p className="basis-full line-clamp-2 text-xs font-medium text-[#123458]/80 lg:basis-0 lg:flex-1 lg:truncate">
            {currentBrief?.summary ||
              'Tổng hợp diễn biến truyền thông 24h, rủi ro thương hiệu và khuyến nghị phản hồi.'}
          </p>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenBriefDrawer}
            className="cursor-pointer rounded-lg bg-[#C18652] px-3.5 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#C18652]/90"
          >
            Đọc &amp; Sao chép Brief →
          </button>
        </div>
      </div>
    </header>
  );
}
