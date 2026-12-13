function formatUptime(seconds) {
  const sec = Number(seconds);
  if (!Number.isFinite(sec) || sec <= 0) return '—';
  const days = Math.floor(sec / 86400);
  const hours = Math.floor((sec % 86400) / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

function formatShortTime(isoValue) {
  if (!isoValue) return '—';
  const d = new Date(isoValue);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function MetricBar({ label, value }) {
  const hasVal = Number.isFinite(Number(value));
  const pct = hasVal ? Math.min(100, Math.max(0, Number(value))) : 0;
  const isHigh = hasVal && pct >= 80;

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-medium text-[#475569]">{label}</span>
        <span
          className={`font-mono font-bold tabular-nums ${
            isHigh ? 'text-[#C18652]' : 'text-[#123458]'
          }`}
        >
          {hasVal ? `${pct.toFixed(1)}%` : '—'}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isHigh ? 'bg-[#C18652]' : 'bg-[#4E8D9C]'
          }`}
          style={{ width: `${hasVal ? pct : 0}%` }}
        />
      </div>
    </div>
  );
}

const DEFAULT_CLUSTER_NODES = [
  { hostname: 'node1-collector', role: 'Thu thập RSS & Lọc trùng' },
  { hostname: 'node2-storage', role: 'PostgreSQL 16, Redis & NFSv4' },
  { hostname: 'node3-ai', role: 'Ollama Local & Gemini API' },
  { hostname: 'node4-gateway', role: 'FastAPI, Nginx & Telegram Bot' },
  { hostname: 'node5-monitor', role: 'Prometheus, Grafana & Loki' },
];

export function RealtimeMonitorPanel({
  monitorData,
  isRefreshing,
  health,
  isPaused,
  onTogglePause,
  onManualRefresh,
  logSource,
  onChangeLogSource,
  logNode,
  onChangeLogNode,
  logLevel,
  onChangeLogLevel,
  onRetryDlq,
  retryingDlq,
}) {
  const mode = monitorData?.mode || 'awaiting_backend';
  const isAwaitingBackend = mode === 'awaiting_backend';

  const healthNodesMap = new Map(
    (health?.nodes || []).map((n) => [String(n.hostname || n.id || '').toLowerCase(), n])
  );
  const infraNodesMap = new Map(
    (monitorData?.infra?.nodes || []).map((n) => [String(n.hostname || '').toLowerCase(), n])
  );

  const mergedNodes = DEFAULT_CLUSTER_NODES.map((base) => {
    const infraItem = infraNodesMap.get(base.hostname);
    const healthItem = healthNodesMap.get(base.hostname);
    const isUp =
      infraItem?.up !== undefined
        ? Boolean(infraItem.up)
        : String(healthItem?.status || 'online').toLowerCase() === 'online';

    return {
      ...base,
      up: isUp,
      cpu_pct: infraItem?.cpu_pct,
      ram_pct: infraItem?.ram_pct,
      disk_pct: infraItem?.disk_pct,
      uptime_sec: infraItem?.uptime_sec,
      latency_ms: healthItem?.latency_ms,
    };
  });

  const queues = monitorData?.pipeline?.queues || {
    pending: null,
    alerts: null,
    failed: health?.dlq_count ?? null,
  };
  const heartbeats = monitorData?.pipeline?.heartbeats || {};
  const dlqItems = monitorData?.pipeline?.dlq_items || [];
  const logs = monitorData?.logs || [];

  const heartbeatCards = [
    {
      key: 'node1',
      title: 'Cron Node 1 (Thu thập RSS)',
      data: heartbeats.node1,
      sub: heartbeats.node1?.fetched !== undefined ? `Đợt gần nhất: +${heartbeats.node1.fetched} bài` : 'Chu kỳ 5 phút',
    },
    {
      key: 'node3',
      title: 'AI Worker Node 3 (Ollama + Gemini)',
      data: heartbeats.node3,
      sub: heartbeats.node3?.article_id
        ? `Đang xử lý bài #${heartbeats.node3.article_id}`
        : 'Hàng đợi news:queue:pending',
    },
    {
      key: 'node4',
      title: 'Telegram Bot Node 4 (Cảnh báo 2 kênh)',
      data: heartbeats.node4,
      sub: 'Hàng đợi news:queue:alerts',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Control & Sync Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 lg:flex-row lg:items-center">
        <div className="flex items-start gap-3">
          <span
            className={`mt-1 h-8 w-1 rounded-full ${
              isPaused ? 'bg-[#C18652]' : 'bg-[#85C79A]'
            }`}
            aria-hidden="true"
          />
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
              GIÁM SÁT THỜI GIAN THỰC · CHU KỲ 5 GIÂY
            </p>
            <h2 className="mt-0.5 font-heading text-lg font-bold text-[#123458]">
              Tài nguyên 5 Node, Hàng đợi Redis &amp; Nhật ký Trực tiếp
            </h2>
            <p className="mt-1 font-mono text-[11px] tabular-nums text-[#475569]">
              Trạng thái luồng:{' '}
              <span className="font-semibold text-[#123458]">
                {isPaused
                  ? 'Đang tạm dừng cập nhật'
                  : isRefreshing
                  ? 'Đang đồng bộ...'
                  : mode === 'live'
                  ? 'Đang kết nối Node 4 & Node 5'
                  : mode === 'demo'
                  ? 'Chế độ mô phỏng cục bộ'
                  : 'Chờ Node 4 mở API /api/admin/monitor/*'}
              </span>
              {monitorData?.checkedAt ? ` · Cập nhật ${formatShortTime(monitorData.checkedAt)}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onManualRefresh}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#123458] transition-colors hover:border-[#123458]"
          >
            Làm mới ngay
          </button>
          <button
            type="button"
            onClick={onTogglePause}
            className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              isPaused
                ? 'bg-[#123458] text-white hover:bg-[#4E8D9C]'
                : 'border border-[#C18652]/40 bg-[#C18652]/15 text-[#123458] hover:bg-[#C18652]/25'
            }`}
          >
            {isPaused ? 'Tiếp tục theo dõi →' : 'Tạm dừng luồng'}
          </button>
        </div>
      </div>

      {/* Awaiting Backend Banner (safe fallback while Node 4 deploys new endpoints) */}
      {isAwaitingBackend && (
        <div
          role="status"
          className="rounded-2xl border border-[#C18652]/40 bg-[#C18652]/12 px-5 py-3.5 text-xs leading-relaxed text-[#123458]"
        >
          <span className="font-bold">Chờ ghép nối Backend Node 4:</span> Các endpoint{' '}
          <span className="font-mono font-semibold">/api/admin/monitor/infra</span>,{' '}
          <span className="font-mono font-semibold">/pipeline</span> và{' '}
          <span className="font-mono font-semibold">/logs</span> chưa phản hồi trên Node 4. Giao diện vẫn hiển thị
          trạng thái cơ bản từ <span className="font-mono">/api/health</span> và sẽ tự động nạp đầy đủ số liệu CPU, RAM,
          Disk, Redis &amp; Live Log ngay khi Node 4 triển khai xong.
        </div>
      )}

      {/* Block 1: 5-Node Infrastructure Telemetry */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-start gap-3">
            <span className="mt-1 h-8 w-1 rounded-full bg-[#4E8D9C]" aria-hidden="true" />
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
                HẠ TẦNG CỤM UBUNTU (PROMETHEUS NODE 5)
              </p>
              <h3 className="mt-0.5 font-heading text-base font-bold text-[#123458]">
                CPU, RAM, Disk &amp; Uptime 5 Máy chủ
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-semibold text-[#123458] ${
                monitorData?.infra?.nfs_ok === false ? 'bg-[#C18652]/20' : 'bg-[#85C79A]/25'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  monitorData?.infra?.nfs_ok === false ? 'bg-[#C18652]' : 'bg-[#123458]'
                }`}
                aria-hidden="true"
              />
              NFSv4 Reports:{' '}
              {monitorData?.infra?.nfs_ok === true
                ? 'Sẵn sàng đọc/ghi'
                : monitorData?.infra?.nfs_ok === false
                ? 'Lỗi Mount'
                : 'Chờ kiểm tra'}
            </span>
            <a
              href="http://100.109.49.81:3000"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#4E8D9C] transition-colors hover:text-[#123458]"
            >
              Grafana Nội bộ (Tailscale) →
            </a>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {mergedNodes.map((node) => (
            <article
              key={node.hostname}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <p className="font-mono text-xs font-bold text-[#123458]">{node.hostname}</p>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold text-[#123458] ${
                      node.up ? 'bg-[#85C79A]/25' : 'bg-[#C18652]/25'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        node.up ? 'bg-[#123458]' : 'bg-[#C18652]'
                      }`}
                      aria-hidden="true"
                    />
                    {node.up ? 'UP' : 'DOWN'}
                  </span>
                </div>
                <p className="mt-1 truncate text-[11px] text-[#475569]">{node.role}</p>

                <div className="mt-4 space-y-2.5">
                  <MetricBar label="CPU" value={node.cpu_pct} />
                  <MetricBar label="RAM" value={node.ram_pct} />
                  <MetricBar label="Disk /" value={node.disk_pct} />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-2.5 font-mono text-[10px] tabular-nums text-[#475569]">
                <span>Uptime: {formatUptime(node.uptime_sec)}</span>
                <span>{node.latency_ms !== undefined ? `${node.latency_ms}ms` : ''}</span>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Block 2: Redis Queues, Heartbeats & DLQ Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Queues & Heartbeats (6 cols) */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 lg:col-span-6">
          <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
            <span className="mt-1 h-8 w-1 rounded-full bg-[#123458]" aria-hidden="true" />
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
                HÀNG ĐỢI REDIS (NODE 2) &amp; NHỊP CHẠY PIPELINE
              </p>
              <h3 className="mt-0.5 font-heading text-base font-bold text-[#123458]">
                Lưu lượng Chờ xử lý &amp; Trạng thái Tiến trình
              </h3>
            </div>
          </div>

          {/* 3 Queue Counters */}
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
                CHỜ AI (PENDING)
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#123458]">
                {queues.pending ?? '—'}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
                CHỜ BOT (ALERTS)
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#4E8D9C]">
                {queues.alerts ?? '—'}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
                LỖI (DLQ)
              </p>
              <p
                className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
                  Number(queues.failed || 0) > 0 ? 'text-[#C18652]' : 'text-[#123458]'
                }`}
              >
                {queues.failed ?? '—'}
              </p>
            </div>
          </div>

          {/* 3 Heartbeat Rows */}
          <div className="mt-5 divide-y divide-slate-100 border-t border-slate-100">
            {heartbeatCards.map((hb) => {
              const alive = Boolean(hb.data?.alive);
              return (
                <div key={hb.key} className="flex items-center justify-between gap-3 py-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#123458]">{hb.title}</p>
                    <p className="truncate text-[11px] text-[#475569]">{hb.sub}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#123458] ${
                        alive ? 'bg-[#85C79A]/25' : 'bg-slate-100'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          alive ? 'bg-[#123458]' : 'bg-[#C18652]'
                        }`}
                        aria-hidden="true"
                      />
                      {alive ? hb.data?.state || 'ALIVE' : 'NO SIGNAL'}
                    </span>
                    <p className="mt-1 font-mono text-[10px] tabular-nums text-slate-400">
                      {formatShortTime(hb.data?.updated_at)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* DLQ Details (6 cols) */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-start gap-3">
                <span className="mt-1 h-8 w-1 rounded-full bg-[#C18652]" aria-hidden="true" />
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
                    TRUY VẾT HÀNG ĐỢI LỖI (NEWS:QUEUE:FAILED)
                  </p>
                  <h3 className="mt-0.5 font-heading text-base font-bold text-[#123458]">
                    Chi tiết Bản tin Lỗi gần nhất
                  </h3>
                </div>
              </div>

              {Number(queues.failed || 0) > 0 && (
                <button
                  type="button"
                  onClick={onRetryDlq}
                  disabled={retryingDlq}
                  className="cursor-pointer rounded-lg bg-[#C18652] px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {retryingDlq ? 'Đang đẩy lại...' : 'Đẩy lại DLQ →'}
                </button>
              )}
            </div>

            {dlqItems.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-[#F8FAFC] p-6 text-center">
                <p className="text-xs font-semibold text-[#123458]">
                  {isAwaitingBackend
                    ? 'Chưa có dữ liệu chi tiết DLQ từ Node 4'
                    : 'Hàng đợi DLQ đang trống — không có bản tin lỗi'}
                </p>
                <p className="mt-1 text-[11px] text-[#475569]">
                  Khi có lỗi phân tích AI hoặc quá hạn kết nối, nguyên nhân chi tiết sẽ hiện tại đây để Admin kiểm tra trước khi Retry.
                </p>
              </div>
            ) : (
              <div className="mt-4 max-h-60 divide-y divide-slate-100 overflow-y-auto pr-1 custom-editorial-scroll">
                {dlqItems.map((item, idx) => (
                  <div key={`${item.article_id}-${idx}`} className="py-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[#123458]">
                        article_id #{item.article_id} · {item.source_name || 'RSS'}
                      </span>
                      <span className="font-mono text-[10px] tabular-nums text-slate-400">
                        {formatShortTime(item.failed_at)}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 font-mono text-[11px] text-[#C18652]">
                      {item.error_reason || 'Unknown error'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Block 3: Live Event Tail & OS Logs Terminal */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3">
            <span className="mt-1 h-8 w-1 rounded-full bg-[#123458]" aria-hidden="true" />
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
                LIVE EVENT TAIL &amp; LOG HỆ ĐIỀU HÀNH
              </p>
              <h3 className="mt-0.5 font-heading text-base font-bold text-[#123458]">
                Luồng Nhật ký Sự kiện Trực tiếp
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              aria-label="Nguồn log"
              value={logSource}
              onChange={(e) => onChangeLogSource(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
            >
              <option value="app">Sự kiện Pipeline (Redis)</option>
              <option value="os">Log Hệ điều hành (Loki OS)</option>
            </select>

            <select
              aria-label="Lọc theo Node"
              value={logNode}
              onChange={(e) => onChangeLogNode(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
            >
              <option value="all">Tất cả 5 Node</option>
              <option value="node1-collector">node1-collector</option>
              <option value="node2-storage">node2-storage</option>
              <option value="node3-ai">node3-ai</option>
              <option value="node4-gateway">node4-gateway</option>
              <option value="node5-monitor">node5-monitor</option>
            </select>

            <select
              aria-label="Mức độ log"
              value={logLevel}
              onChange={(e) => onChangeLogLevel(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
            >
              <option value="ALL">Mọi mức độ</option>
              <option value="WARN">WARN / Khẩn cấp</option>
              <option value="ERROR">ERROR / Lỗi</option>
            </select>
          </div>
        </div>

        <div className="mt-4 h-80 overflow-y-auto rounded-2xl bg-[#123458] p-4 font-mono text-xs leading-relaxed text-white custom-editorial-scroll">
          {logs.length === 0 ? (
            <p className="text-white/60">
              {isAwaitingBackend
                ? '> Đang chờ API /api/admin/monitor/logs từ Node 4 để stream nhật ký thời gian thực...'
                : '> Không có dòng log nào khớp bộ lọc hiện tại.'}
            </p>
          ) : (
            <div className="space-y-1.5">
              {logs.map((entry, index) => {
                const lvl = String(entry.level || 'INFO').toUpperCase();
                const lvlColor =
                  lvl === 'ERROR' || lvl === 'WARN' ? 'text-[#C18652]' : 'text-[#85C79A]';
                return (
                  <div key={`${entry.ts}-${index}`} className="flex flex-wrap gap-x-2 border-b border-white/10 pb-1">
                    <span className="shrink-0 tabular-nums text-white/50">[{entry.ts || '--:--:--'}]</span>
                    <span className="shrink-0 text-[#4E8D9C]">{entry.node || 'cluster'}</span>
                    <span className={`shrink-0 font-bold ${lvlColor}`}>{lvl}</span>
                    {entry.event && <span className="shrink-0 text-white/80">{entry.event}</span>}
                    <span className="break-all text-white/95">{entry.message}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
