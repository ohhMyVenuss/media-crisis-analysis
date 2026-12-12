const ENTITY_META = {
  BRAND: { label: 'Thương hiệu', code: 'BRAND', cls: 'bg-[#123458]/10 text-[#123458]' },
  COMPETITOR: { label: 'Đối thủ', code: 'COMPETITOR', cls: 'bg-[#4E8D9C]/15 text-[#123458]' },
  INDUSTRY_RISK: { label: 'Rủi ro ngành', code: 'INDUSTRY_RISK', cls: 'bg-[#C18652]/15 text-[#123458]' },
  AREA: { label: 'Địa bàn', code: 'AREA', cls: 'bg-slate-100 text-[#123458]' },
};

const WORKFLOW_META = {
  OPEN: {
    label: 'Chờ tiếp nhận',
    code: 'OPEN',
    cls: 'bg-[#C18652]/15 text-[#123458] border border-[#C18652]/40',
  },
  ACK: {
    label: 'Đang xử lý',
    code: 'ACK',
    cls: 'bg-[#4E8D9C]/15 text-[#123458] border border-[#4E8D9C]/40',
  },
  RESOLVED: {
    label: 'Đã giải quyết',
    code: 'RESOLVED',
    cls: 'bg-[#85C79A]/30 text-[#123458] border border-[#85C79A]/60',
  },
  FALSE_POSITIVE: {
    label: 'Báo động giả',
    code: 'FALSE_POSITIVE',
    cls: 'bg-slate-100 text-slate-600 border border-slate-200',
  },
};

export function PrClusterQueue({
  clusters,
  onSelectCluster,
  onQuickAck,
  pendingNewCount,
  onApplyFreshData,
}) {
  return (
    <section aria-label="Hàng đợi sự vụ gom cụm" className="mx-auto max-w-7xl px-6 pb-20">
      {/* Silent Polling Fresh Incidents Banner */}
      {pendingNewCount > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#4E8D9C]/40 bg-[#4E8D9C]/10 px-4 py-2.5 text-xs text-[#123458]">
          <div className="flex items-center gap-2 font-medium">
            <span className="h-2 w-2 rounded-full bg-[#4E8D9C]" aria-hidden="true" />
            <span>Có {pendingNewCount} sự vụ mới vừa được ghi nhận</span>
          </div>
          <button
            type="button"
            onClick={onApplyFreshData}
            className="cursor-pointer font-semibold text-[#123458] underline hover:text-[#4E8D9C]"
          >
            Bấm để làm mới danh sách →
          </button>
        </div>
      )}

      {clusters.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-12 text-center">
          <p className="font-heading text-base font-bold text-[#123458]">
            Không có cụm sự vụ nào khớp bộ lọc hiện tại
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Thử chuyển lại tab &ldquo;Tất cả&rdquo; hoặc xóa từ khóa tìm kiếm để xem toàn bộ hồ sơ.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {clusters.map((cluster) => {
            const score = Number(cluster.brand_relevance || 0);
            const isHigh = score >= 8;
            const entity = ENTITY_META[cluster.entity_type] || ENTITY_META.BRAND;
            const workflow = WORKFLOW_META[cluster.workflow_status] || WORKFLOW_META.OPEN;
            const velocity = Number(cluster.media_velocity || 1);
            const filledBars = Math.min(5, Math.max(1, velocity));
            const velocityColor = velocity >= 4 ? 'bg-[#C18652]' : 'bg-[#4E8D9C]';

            return (
              <article
                key={cluster.event_cluster_key}
                onClick={() => onSelectCluster(cluster)}
                className="group grid cursor-pointer grid-cols-1 items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 transition-all hover:border-[#4E8D9C]/70 lg:grid-cols-12"
              >
                {/* Col 1: brand_relevance & Classification */}
                <div className="lg:col-span-2">
                  <div className="font-mono text-xl font-bold tabular-nums text-[#123458]">
                    {score.toFixed(1)} <span className="text-xs font-normal text-slate-400">/ 10</span>
                  </div>
                  <div className="mt-1.5">
                    {isHigh ? (
                      <span className="inline-block rounded-full border border-[#C18652]/45 bg-[#C18652]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#123458]">
                        Khẩn cấp · Gemini Verified
                      </span>
                    ) : (
                      <span className="inline-block rounded-full border border-[#4E8D9C]/35 bg-[#4E8D9C]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#123458]">
                        Cảnh báo nhanh
                      </span>
                    )}
                  </div>
                </div>

                {/* Col 2: Title & Entity Tags */}
                <div className="lg:col-span-5">
                  <h3 className="line-clamp-2 font-heading text-base font-bold text-[#123458] transition-colors group-hover:text-[#4E8D9C]">
                    {cluster.title}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${entity.cls}`}>
                      <span>{entity.label}</span>
                      <span className="font-mono text-[10px] text-slate-500">· {entity.code}</span>
                    </span>
                    <span className="text-[#475569]">
                      Từ khóa: <strong className="font-medium text-[#123458]">&ldquo;{cluster.matched_keyword}&rdquo;</strong>
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="text-slate-500">Khởi phát: {cluster.lead_source}</span>
                  </div>
                </div>

                {/* Col 3: Media Velocity (UC-06) */}
                <div className="lg:col-span-2">
                  <div className="font-mono text-sm font-bold tabular-nums text-[#123458]">
                    {velocity} đầu báo
                  </div>
                  <p className="text-[11px] text-slate-500">trong 2–3 giờ qua</p>
                  <div className="mt-2 flex items-center gap-1" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 w-4 rounded-full ${
                          idx <= filledBars ? velocityColor : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Col 4: SLA Status, Traceability & Quick Action */}
                <div className="flex flex-col justify-between gap-2 lg:col-span-3 lg:items-end">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${workflow.cls}`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#123458]" aria-hidden="true" />
                    <span>{workflow.label}</span>
                    <span className="font-mono text-[10px] text-slate-500">· {workflow.code}</span>
                  </span>

                  {cluster.handled_by && (
                    <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                      Xử lý bởi {cluster.handled_by} · {cluster.handled_at || 'Vừa xong'}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                    {cluster.workflow_status === 'OPEN' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickAck(cluster);
                        }}
                        className="cursor-pointer rounded-full bg-[#123458] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#4E8D9C]"
                      >
                        Nhận xử lý (ACK)
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCluster(cluster);
                      }}
                      className="cursor-pointer text-xs font-semibold text-[#123458] transition-colors group-hover:text-[#4E8D9C]"
                    >
                      Mở hồ sơ →
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
