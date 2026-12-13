const SLA_TABS = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'OPEN', label: 'Chờ tiếp nhận' },
  { id: 'ACK', label: 'Đang xử lý' },
  { id: 'RESOLVED', label: 'Đã giải quyết' },
  { id: 'FALSE_POSITIVE', label: 'Báo nhầm' },
];

const ENTITY_OPTIONS = [
  { id: 'ALL', label: 'Tất cả thực thể' },
  { id: 'BRAND', label: 'Thương hiệu' },
  { id: 'COMPETITOR', label: 'Đối thủ' },
  { id: 'INDUSTRY_RISK', label: 'Rủi ro ngành' },
  { id: 'AREA', label: 'Địa bàn' },
];

export function PrFilterBar({
  statusFilter,
  onChangeStatus,
  entityFilter,
  onChangeEntity,
  severityFilter,
  onChangeSeverity,
  searchQuery,
  onChangeSearch,
  countsByStatus,
}) {
  return (
    <div className="bg-[#FFFFFF]">
      {/* Tier 1: Underline Tabs for SLA Lifecycle */}
      <div
        role="tablist"
        aria-label="Lọc trạng thái xử lý"
        className="flex items-center gap-6 overflow-x-auto border-b border-[#123458]/15 bg-[#FFFFFF] px-5 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {SLA_TABS.map((tab) => {
          const active = statusFilter === tab.id;
          const count = countsByStatus[tab.id] ?? 0;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeStatus(tab.id)}
              className={`cursor-pointer whitespace-nowrap border-b-2 pb-3 text-xs transition-colors ${
                active
                  ? 'border-[#123458] font-bold text-[#123458]'
                  : 'border-transparent font-medium text-[#123458]/60 hover:border-[#123458]/30 hover:text-[#123458]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`ml-1.5 rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums ${
                  active
                    ? 'bg-[#123458] text-[#FFFFFF]'
                    : 'bg-[#123458]/[0.08] text-[#123458]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tier 2: Flat Segmented Entity Filters + Severity + Search */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#123458]/20 bg-[#123458]/[0.05] px-5 py-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {ENTITY_OPTIONS.map((ent) => {
            const active = entityFilter === ent.id;
            return (
              <button
                key={ent.id}
                type="button"
                onClick={() => onChangeEntity(ent.id)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#123458] text-[#FFFFFF]'
                    : 'border border-[#123458]/20 bg-[#FFFFFF] text-[#123458]/75 hover:border-[#4E8D9C] hover:text-[#123458]'
                }`}
              >
                {ent.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="pr-severity-filter" className="sr-only">
            Lọc mức độ rủi ro
          </label>
          <select
            id="pr-severity-filter"
            value={severityFilter}
            onChange={(e) => onChangeSeverity(e.target.value)}
            className="cursor-pointer rounded-lg border border-[#123458]/25 bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#123458] focus:border-[#123458] focus:outline-none"
          >
            <option value="ALL">Mọi mức độ</option>
            <option value="CRITICAL">Khẩn cấp ≥ 8 (Gemini Verified)</option>
            <option value="FAST">Cảnh báo nhanh 6–7</option>
          </select>

          <label htmlFor="pr-search-input" className="sr-only">
            Tìm kiếm sự vụ
          </label>
          <input
            id="pr-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="Tìm tiêu đề, từ khóa hoặc nguồn báo..."
            className="w-full rounded-lg border border-[#123458]/25 bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#123458] placeholder:text-[#123458]/45 focus:border-[#123458] focus:outline-none sm:w-64"
          />
        </div>
      </div>
    </div>
  );
}
