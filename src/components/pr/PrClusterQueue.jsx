const ENTITY_LABELS = {
  BRAND: 'Thương hiệu',
  COMPETITOR: 'Đối thủ',
  INDUSTRY_RISK: 'Rủi ro ngành',
  AREA: 'Địa bàn',
};

const WORKFLOW_META = {
  OPEN: {
    label: 'Chờ tiếp nhận',
    badgeCls: 'bg-[#C18652]/20 text-[#123458]',
  },
  ACK: {
    label: 'Đang xử lý',
    badgeCls: 'bg-[#4E8D9C]/20 text-[#123458]',
  },
  RESOLVED: {
    label: 'Đã giải quyết',
    badgeCls: 'bg-[#85C79A]/35 text-[#123458]',
  },
  FALSE_POSITIVE: {
    label: 'Báo nhầm',
    badgeCls: 'bg-[#123458]/10 text-[#123458]/75',
  },
};

export function formatRelativeTime(isoValue) {
  if (!isoValue) return 'Vừa ghi nhận';
  const ts = new Date(isoValue).getTime();
  if (Number.isNaN(ts)) return 'Vừa ghi nhận';
  const diffMin = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (diffMin < 1) return 'Vừa xong';
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.round(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  const diffDay = Math.round(diffHour / 24);
  return `${diffDay} ngày trước`;
}

export function PrClusterQueue({
  clusters,
  selectedClusterKey,
  onSelectCluster,
  pendingNewCount,
  onApplyPendingRefresh,
}) {
  return (
    <div className="custom-editorial-scroll flex flex-col space-y-2.5 bg-[#123458]/[0.05] p-3 pb-6 lg:col-span-5 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:scroll-smooth lg:overscroll-y-contain lg:border-r lg:border-[#123458]/20">
      {pendingNewCount > 0 && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#4E8D9C]/40 bg-[#4E8D9C]/[0.14] px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-[#123458]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C18652]" aria-hidden="true" />
            <span>Có {pendingNewCount} sự vụ mới vừa phát sinh</span>
          </div>
          <button
            type="button"
            onClick={onApplyPendingRefresh}
            className="cursor-pointer rounded-lg bg-[#123458] px-3 py-1 text-[11px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#4E8D9C]"
          >
            Bấm để tải
          </button>
        </div>
      )}

      {clusters.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#123458]/25 bg-[#FFFFFF] p-10 text-center">
          <p className="font-heading text-sm font-bold text-[#123458]">
            Không ghi nhận sự vụ truyền thông liên quan đến hồ sơ thương hiệu
          </p>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#123458]/65">
            Hiện không có bài báo nào khớp với Thương hiệu, Đối thủ hoặc Rủi ro ngành trong bộ lọc này. Các tin tức xã hội không liên quan đã được tự động loại bỏ.
          </p>
        </div>
      ) : (
        clusters.map((cluster) => {
          const isSelected = cluster.event_cluster_key === selectedClusterKey;
          const score = Number(cluster.brand_relevance || 0);
          const isHigh = score >= 8;
          const isDone =
            cluster.workflow_status === 'RESOLVED' ||
            cluster.workflow_status === 'FALSE_POSITIVE';
          const workflow = WORKFLOW_META[cluster.workflow_status] || WORKFLOW_META.OPEN;
          const entityVi = ENTITY_LABELS[cluster.entity_type] || 'Thương hiệu';
          const velocity = Number(cluster.media_velocity || 1);
          const hasDraft = Boolean(
            cluster.report_filename || cluster.report_markdown || isHigh
          );

          const scoreBadgeCls = isHigh
            ? 'border border-[#C18652]/50 bg-[#C18652]/20 text-[#123458]'
            : 'border border-[#4E8D9C]/45 bg-[#4E8D9C]/20 text-[#123458]';

          const leftBarCls = isDone
            ? 'bg-[#123458]/25'
            : isHigh
              ? 'bg-[#C18652]'
              : 'bg-[#4E8D9C]';

          return (
            <button
              key={cluster.event_cluster_key}
              type="button"
              onClick={() => onSelectCluster(cluster)}
              className={`relative w-full cursor-pointer overflow-hidden rounded-xl p-4 pl-5 text-left transition-colors ${
                isSelected
                  ? 'border border-[#123458]/50 border-l-4 border-l-[#123458] bg-[#4E8D9C]/[0.16] shadow-[0_4px_12px_-4px_rgba(18,52,88,0.16)]'
                  : 'border border-[#123458]/18 bg-[#FFFFFF] hover:border-[#4E8D9C]'
              }`}
            >
              {!isSelected && (
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 w-[3px] ${leftBarCls}`}
                />
              )}

              {/* Row 1: Risk Score Box, Status Badge & Relative Time */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold tabular-nums ${scoreBadgeCls}`}
                  >
                    {score.toFixed(1)}/10
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${workflow.badgeCls}`}
                  >
                    {workflow.label}
                  </span>
                </div>

                <span className="font-mono text-[11px] tabular-nums text-[#123458]/50">
                  {formatRelativeTime(cluster.collected_at)}
                </span>
              </div>

              {/* Row 2: Title */}
              <h3 className="mt-2.5 line-clamp-2 font-heading text-sm font-bold leading-snug text-[#123458]">
                {cluster.title}
              </h3>

              {/* Row 3: Entity Context, Media Velocity & Draft Ready */}
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="truncate text-[#123458]/70">
                  {entityVi} · &ldquo;{cluster.matched_keyword}&rdquo; · {cluster.lead_source}
                </span>

                <div className="flex shrink-0 items-center gap-2.5">
                  <span
                    className={`font-mono tabular-nums ${
                      velocity >= 3 ? 'font-bold text-[#C18652]' : 'text-[#123458]/60'
                    }`}
                  >
                    {velocity} báo
                  </span>
                  {hasDraft && (
                    <span className="font-sans font-semibold text-[#4E8D9C]">
                      Dự thảo sẵn sàng
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })
      )}
    </div>
  );
}
