export function PrSlaMetrics({
  openCount,
  oldestOpenWaitTime,
  criticalVerifiedCount,
  highVelocityCount,
  resolvedCount,
  totalCount,
  resolvedPercent,
  activeStatusFilter,
  activeSeverityFilter,
  activeVelocityOnly,
  onQuickFilter,
}) {
  const items = [
    {
      id: 'open',
      label: 'Chờ tiếp nhận',
      value: openCount,
      sub: oldestOpenWaitTime ? `Lâu nhất: ${oldestOpenWaitTime}` : 'Không có ca tồn',
      dotCls: 'bg-[#C18652]',
      cellTint:
        openCount > 0
          ? 'border-t-[3px] border-t-[#C18652] bg-[#C18652]/[0.09] hover:bg-[#C18652]/[0.14]'
          : 'border-t-[3px] border-t-[#C18652] bg-[#FFFFFF] hover:bg-[#123458]/[0.04]',
      numCls: openCount > 0 ? 'text-[#C18652]' : 'text-[#123458]',
      isActive: activeStatusFilter === 'OPEN' && !activeVelocityOnly,
      onClick: () => onQuickFilter({ status: 'OPEN', severity: 'ALL', velocityOnly: false }),
    },
    {
      id: 'critical',
      label: 'Khẩn cấp · Đã thẩm định AI',
      value: criticalVerifiedCount,
      sub: 'Mức ≥ 8/10 qua đối chiếu Gemini',
      dotCls: 'bg-[#123458]',
      cellTint: 'border-t-[3px] border-t-[#123458] bg-[#123458]/[0.05] hover:bg-[#123458]/[0.09]',
      numCls: 'text-[#123458]',
      isActive: activeSeverityFilter === 'CRITICAL',
      onClick: () => onQuickFilter({ status: 'ALL', severity: 'CRITICAL', velocityOnly: false }),
    },
    {
      id: 'velocity',
      label: 'Lan truyền nhanh',
      value: highVelocityCount,
      sub: 'Cụm ≥ 3 đầu báo trong 2–3 giờ',
      dotCls: 'bg-[#4E8D9C]',
      cellTint: 'border-t-[3px] border-t-[#4E8D9C] bg-[#4E8D9C]/[0.10] hover:bg-[#4E8D9C]/[0.15]',
      numCls: 'text-[#4E8D9C]',
      isActive: activeVelocityOnly,
      onClick: () => onQuickFilter({ status: 'ALL', severity: 'ALL', velocityOnly: true }),
    },
    {
      id: 'sla',
      label: 'Hiệu suất SLA hôm nay',
      value: `${resolvedPercent}%`,
      extra: `(${resolvedCount}/${totalCount})`,
      sub: 'Đã hoàn tất quy trình xử lý',
      dotCls: 'bg-[#85C79A]',
      cellTint: 'border-t-[3px] border-t-[#85C79A] bg-[#85C79A]/[0.20] hover:bg-[#85C79A]/[0.28]',
      numCls: 'text-[#123458]',
      isActive: activeStatusFilter === 'RESOLVED',
      onClick: () => onQuickFilter({ status: 'RESOLVED', severity: 'ALL', velocityOnly: false }),
    },
  ];

  return (
    <section
      aria-label="Chỉ số vận hành SLA"
      className="mt-4 grid grid-cols-2 divide-y divide-[#123458]/15 overflow-hidden rounded-2xl border border-[#123458]/20 bg-[#FFFFFF] shadow-[0_2px_10px_-3px_rgba(18,52,88,0.08)] lg:grid-cols-4 lg:divide-x lg:divide-y-0"
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={item.onClick}
          className={`cursor-pointer px-5 py-3.5 text-left transition-colors ${item.cellTint} ${
            item.isActive ? 'ring-2 ring-inset ring-[#123458]/45' : ''
          }`}
        >
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 shrink-0 rounded-full ${item.dotCls}`} aria-hidden="true" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#123458]/75">
              {item.label}
            </span>
          </div>

          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className={`font-mono text-xl font-bold tabular-nums ${item.numCls}`}>
              {item.value}
            </span>
            {item.extra && (
              <span className="font-mono text-xs tabular-nums text-[#123458]/60">
                {item.extra}
              </span>
            )}
          </div>

          <p className="mt-0.5 text-[11px] leading-snug text-[#123458]/70 lg:truncate">{item.sub}</p>
        </button>
      ))}
    </section>
  );
}
