export function PrFilterBar({
  clusters,
  statusFilter,
  onChangeStatus,
  entityFilter,
  onChangeEntity,
  severityFilter,
  onChangeSeverity,
  searchQuery,
  onChangeSearch,
  velocityOnly,
  onToggleVelocityOnly,
}) {
  const counts = {
    ALL: clusters.length,
    OPEN: clusters.filter((c) => c.workflow_status === 'OPEN').length,
    ACK: clusters.filter((c) => c.workflow_status === 'ACK').length,
    RESOLVED: clusters.filter((c) => c.workflow_status === 'RESOLVED').length,
    FALSE_POSITIVE: clusters.filter((c) => c.workflow_status === 'FALSE_POSITIVE').length,
  };

  const statusTabs = [
    { id: 'ALL', label: 'Tất cả', code: '' },
    { id: 'OPEN', label: 'Chờ tiếp nhận', code: 'OPEN' },
    { id: 'ACK', label: 'Đang xử lý', code: 'ACK' },
    { id: 'RESOLVED', label: 'Đã giải quyết', code: 'RESOLVED' },
    { id: 'FALSE_POSITIVE', label: 'Báo động giả', code: 'FALSE_POSITIVE' },
  ];

  const entityPills = [
    { id: 'ALL', label: 'Tất cả thực thể', code: '' },
    { id: 'BRAND', label: 'Thương hiệu', code: 'BRAND' },
    { id: 'COMPETITOR', label: 'Đối thủ', code: 'COMPETITOR' },
    { id: 'INDUSTRY_RISK', label: 'Rủi ro ngành', code: 'INDUSTRY_RISK' },
    { id: 'AREA', label: 'Địa bàn', code: 'AREA' },
  ];

  return (
    <section aria-label="Bộ lọc đa thực thể và trạng thái SLA" className="mx-auto max-w-7xl px-6 pb-6">
      <div className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-5">
        {/* Layer 1: SLA Lifecycle Tabs (UC-03) */}
        <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
          {statusTabs.map((tab) => {
            const isActive = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeStatus(tab.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#123458] text-white'
                    : 'bg-[#F1F5F9] text-[#475569] hover:bg-slate-200/70 hover:text-[#123458]'
                }`}
              >
                <span>{tab.label}</span>
                {tab.code && (
                  <span
                    className={`font-mono text-[10px] ${
                      isActive ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {tab.code}
                  </span>
                )}
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                    isActive ? 'bg-white/15 text-white' : 'bg-white text-[#123458]'
                  }`}
                >
                  {counts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Layer 2: Entity Pills & Severity/Search Controls (UC-01, UC-02) */}
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {entityPills.map((pill) => {
              const isActive = entityFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => onChangeEntity(pill.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'border-[#123458] bg-[#123458]/10 font-semibold text-[#123458]'
                      : 'border-slate-200 bg-white text-[#475569] hover:border-[#4E8D9C]/60'
                  }`}
                >
                  <span>{pill.label}</span>
                  {pill.code && (
                    <span className="font-mono text-[10px] text-slate-400">{pill.code}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {velocityOnly && (
              <button
                type="button"
                onClick={onToggleVelocityOnly}
                className="cursor-pointer rounded-full border border-[#4E8D9C]/40 bg-[#4E8D9C]/15 px-3 py-1.5 text-xs font-semibold text-[#123458]"
              >
                Đang lọc: Lan truyền nhanh (≥ 3 đầu báo) ×
              </button>
            )}

            <select
              aria-label="Lọc theo mức độ rủi ro"
              value={severityFilter}
              onChange={(e) => onChangeSeverity(e.target.value)}
              className="cursor-pointer rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
            >
              <option value="ALL">Mọi mức độ</option>
              <option value="HIGH">Khẩn cấp ≥ 8 (Gemini)</option>
              <option value="MEDIUM">Cảnh báo nhanh 6–7</option>
            </select>

            <input
              type="search"
              aria-label="Tìm kiếm từ khóa hoặc mã cụm sự kiện"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="Tìm từ khóa hoặc event_cluster_key..."
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-xs text-[#123458] placeholder:text-slate-400 focus:border-[#4E8D9C] focus:outline-none sm:w-64"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
