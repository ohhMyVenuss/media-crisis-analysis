function formatClock(dateValue) {
  if (!dateValue) return '--:--:--';
  const d = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '--:--:--';
  return d.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function SyncStatusBadge({
  syncStatus = 'live',
  lastUpdatedAt = null,
  isRefreshing = false,
  onRetry,
}) {
  const timeText = formatClock(lastUpdatedAt);

  if (syncStatus === 'reconnecting') {
    return (
      <div
        role="status"
        className="flex flex-wrap items-center gap-2 rounded-lg border border-[#C18652]/45 bg-[#C18652]/[0.14] px-3 py-1.5 text-xs text-[#123458]"
      >
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C18652]" aria-hidden="true" />
        <span className="font-mono tabular-nums">
          Đang đồng bộ lại tin mới · Giữ nguyên dữ liệu lúc {timeText}
        </span>
        {onRetry && (
          <button
            type="button"
            disabled={isRefreshing}
            onClick={onRetry}
            className="cursor-pointer font-semibold text-[#123458] underline decoration-[#123458]/40 underline-offset-2 transition-colors hover:text-[#4E8D9C] disabled:opacity-50"
          >
            {isRefreshing ? 'Đang cập nhật...' : 'Thử lại'}
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      role="status"
      className="flex items-center gap-2 rounded-lg border border-[#123458]/20 bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#123458]"
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#85C79A]" aria-hidden="true" />
      <span className="font-mono tabular-nums">
        {isRefreshing ? 'Đang cập nhật...' : `Trực tuyến · Cập nhật ${timeText}`}
      </span>
    </div>
  );
}
