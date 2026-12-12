export function PrSlaMetrics({
  clusters,
  activeStatusFilter,
  activeSeverityFilter,
  velocityOnly,
  onSelectOpen,
  onSelectGemini,
  onSelectVelocity,
  onSelectResolved,
}) {
  const totalCount = clusters.length;
  const openCount = clusters.filter((c) => c.workflow_status === 'OPEN').length;
  const geminiCount = clusters.filter((c) => c.brand_relevance >= 8).length;
  const highVelocityCount = clusters.filter((c) => c.media_velocity >= 3).length;
  const resolvedCount = clusters.filter((c) => c.workflow_status === 'RESOLVED').length;
  const resolvedPct = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;

  const cards = [
    {
      id: 'open',
      label: 'Chờ tiếp nhận',
      code: 'OPEN',
      value: openCount,
      note: 'Sự vụ chưa phân công xử lý',
      barColor: 'bg-[#C18652]',
      isActive: activeStatusFilter === 'OPEN' && !velocityOnly,
      onClick: onSelectOpen,
    },
    {
      id: 'gemini',
      label: 'Khẩn cấp · Gemini Verified',
      code: '≥ 8/10',
      value: geminiCount,
      note: 'Đã thẩm định chéo chống báo giả',
      barColor: 'bg-[#C18652]',
      isActive: activeSeverityFilter === 'HIGH' && !velocityOnly,
      onClick: onSelectGemini,
    },
    {
      id: 'velocity',
      label: 'Lan truyền nhanh',
      code: 'Media Velocity',
      value: highVelocityCount,
      note: 'Đang có nhiều tòa soạn cùng đưa tin',
      barColor: 'bg-[#4E8D9C]',
      isActive: velocityOnly,
      onClick: onSelectVelocity,
    },
    {
      id: 'resolved',
      label: 'Đã giải quyết',
      code: 'RESOLVED',
      value: `${resolvedCount} (${resolvedPct}%)`,
      note: 'Hoàn tất quy trình phản hồi',
      barColor: 'bg-[#85C79A]',
      isActive: activeStatusFilter === 'RESOLVED' && !velocityOnly,
      onClick: onSelectResolved,
    },
  ];

  return (
    <section aria-label="Chỉ số sức khỏe và áp lực SLA" className="mx-auto max-w-7xl px-6 pb-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={card.onClick}
            className={`flex cursor-pointer items-stretch gap-3.5 rounded-2xl border bg-white p-4 text-left transition-colors ${
              card.isActive
                ? 'border-[#123458] bg-[#F8FAFC]'
                : 'border-slate-200/80 hover:border-[#4E8D9C]/70'
            }`}
          >
            <span className={`w-1 shrink-0 rounded-full ${card.barColor}`} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-[#123458]">{card.label}</span>
                <span className="shrink-0 font-mono text-[10px] text-slate-400">{card.code}</span>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#123458]">
                {card.value}
              </p>
              <p className="mt-1 text-[11px] text-[#475569]">{card.note}</p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
