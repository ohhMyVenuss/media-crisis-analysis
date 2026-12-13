import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { loadArticleReportMarkdown, triggerGenerateDraft } from '../../services/api';
import { formatRelativeTime } from './PrClusterQueue';

const ENTITY_LABELS = {
  BRAND: 'Thương hiệu',
  COMPETITOR: 'Đối thủ',
  INDUSTRY_RISK: 'Rủi ro ngành',
  AREA: 'Địa bàn',
};

function formatHandledAt(raw) {
  if (!raw) return '';
  const str = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}T/.test(str)) {
    const iso = str.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(str) ? str : `${str}Z`;
    const d = new Date(iso);
    if (!Number.isNaN(d.getTime())) {
      const hhmm = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      const ddmm = d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
      return `${hhmm} · ${ddmm}`;
    }
  }
  return str;
}

export function PrCaseInspector({
  cluster,
  user,
  mobileOpen,
  onCloseMobile,
  onUpdateWorkflow,
}) {
  const [activeTab, setActiveTab] = useState('ai');
  const [draftMarkdown, setDraftMarkdown] = useState('');
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState('');
  const [savingSla, setSavingSla] = useState(false);
  const [slaFeedback, setSlaFeedback] = useState('');

  useEffect(() => {
    if (!cluster) return;
    setActiveTab('ai');
    setNote('');
    setSlaFeedback('');
    setCopied(false);

    if (cluster.report_markdown) {
      setDraftMarkdown(cluster.report_markdown);
      setLoadingDraft(false);
    } else if (Number(cluster.brand_relevance || 0) >= 8 || cluster.cloud_verified) {
      setLoadingDraft(true);
      loadArticleReportMarkdown(cluster)
        .then((md) => setDraftMarkdown(md || ''))
        .finally(() => setLoadingDraft(false));
    } else {
      setDraftMarkdown('');
      setLoadingDraft(false);
    }
  }, [cluster?.event_cluster_key]);

  if (!cluster) {
    return (
      <div className="hidden flex-1 flex-col items-center justify-center bg-[#123458]/[0.06] p-10 text-center lg:col-span-7 lg:flex">
        <div className="rounded-xl border border-[#123458]/20 bg-[#FFFFFF] p-8 shadow-[0_2px_8px_-3px_rgba(18,52,88,0.08)]">
          <p className="font-heading text-base font-bold text-[#123458]">
            Chọn một sự vụ ở hàng đợi bên trái để xử lý
          </p>
          <p className="mt-1 text-xs text-[#123458]/70">
            Toàn bộ đánh giá AI, dòng thời gian đầu báo, dự thảo thông cáo và nhật ký SLA sẽ hiển thị trực tiếp tại đây.
          </p>
        </div>
      </div>
    );
  }

  const score = Number(cluster.brand_relevance || 0);
  const isHigh = score >= 8;
  const isResolved = cluster.workflow_status === 'RESOLVED';
  const isFalsePositive = cluster.workflow_status === 'FALSE_POSITIVE';
  const entityVi = ENTITY_LABELS[cluster.entity_type] || 'Thương hiệu';
  const velocity = Number(cluster.media_velocity || cluster.articles_in_cluster?.length || 1);
  const reportFileName = cluster.report_filename || `crisis_article_${cluster.id}.md`;
  const timeline = cluster.articles_in_cluster || [
    {
      id: cluster.id,
      source_name: cluster.lead_source,
      published_time: formatRelativeTime(cluster.collected_at),
      title: cluster.title,
      url: cluster.url || '#',
    },
  ];

  // Strictly solid flat tint header (NO gradients)
  const headerSurfaceCls = isResolved
    ? 'bg-[#85C79A]/[0.24] border-b border-[#85C79A]/55'
    : isFalsePositive
      ? 'bg-[#123458]/[0.08] border-b border-[#123458]/20'
      : isHigh
        ? 'bg-[#C18652]/[0.14] border-b border-[#C18652]/40'
        : 'bg-[#4E8D9C]/[0.14] border-b border-[#4E8D9C]/40';

  const handleQuickStatus = async (nextStatus) => {
    setSavingSla(true);
    setSlaFeedback('');
    try {
      await onUpdateWorkflow(cluster.id, nextStatus, '');
    } finally {
      setSavingSla(false);
    }
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    setSavingSla(true);
    setSlaFeedback('');
    try {
      await onUpdateWorkflow(cluster.id, cluster.workflow_status || 'ACK', note.trim());
      setNote('');
      setSlaFeedback(`Đã ghi nhận nhật ký xử lý bởi ${user?.username || 'Chuyên viên PR'}.`);
    } finally {
      setSavingSla(false);
    }
  };

  const handleCopyDraft = async () => {
    if (!draftMarkdown) return;
    try {
      await navigator.clipboard.writeText(draftMarkdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadDraft = () => {
    if (!draftMarkdown) return;
    const blob = new Blob([draftMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = reportFileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerateDraft = async () => {
    setGeneratingDraft(true);
    try {
      const md = await triggerGenerateDraft(cluster);
      setDraftMarkdown(md);
    } finally {
      setGeneratingDraft(false);
    }
  };

  const inspectorBody = (
    <div className="flex h-full min-h-0 flex-col bg-[#123458]/[0.06]">
      {/* Mobile back bar */}
      {mobileOpen && (
        <div className="flex shrink-0 items-center justify-between border-b border-[#123458]/20 bg-[#FFFFFF] px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={onCloseMobile}
            className="cursor-pointer rounded-lg border border-[#123458]/25 bg-[#123458]/[0.05] px-3 py-1.5 text-xs font-semibold text-[#123458]"
          >
            ← Quay lại danh sách
          </button>
          <span className="rounded-md border border-[#C18652]/50 bg-[#C18652]/20 px-2 py-0.5 font-mono text-[11px] font-bold text-[#123458]">
            {score.toFixed(1)}/10
          </span>
        </div>
      )}

      {/* 1. Flat Tinted Case Header */}
      <div className={`shrink-0 ${headerSurfaceCls} px-6 py-5`}>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            {isHigh ? (
              <span className="rounded-full border border-[#C18652]/45 bg-[#C18652]/20 px-2.5 py-0.5 font-semibold text-[#123458]">
                Khẩn cấp · Đã thẩm định Gemini
              </span>
            ) : (
              <span className="rounded-full border border-[#4E8D9C]/40 bg-[#4E8D9C]/20 px-2.5 py-0.5 font-semibold text-[#123458]">
                Cảnh báo nhanh
              </span>
            )}
            <span className="rounded-full border border-[#123458]/20 bg-[#FFFFFF] px-2.5 py-0.5 font-medium text-[#123458]">
              {entityVi}
            </span>
            <span className="font-mono text-[#123458]/60">
              {formatRelativeTime(cluster.collected_at)}
            </span>
          </div>

          <span className="font-mono text-[10px] text-[#123458]/55">
            cluster: {cluster.event_cluster_key}
          </span>
        </div>

        <h2 className="mt-2.5 font-heading text-lg font-bold leading-snug text-[#123458]">
          {cluster.title}
        </h2>
      </div>

      {/* 2. Distinct Flat SLA Action Strip */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#123458]/20 bg-[#123458]/[0.05] px-6 py-3">
        <div className="text-xs text-[#123458]/70">
          {cluster.handled_by ? (
            <span>
              Phụ trách: <strong className="font-semibold text-[#123458]">{cluster.handled_by}</strong>
              {cluster.handled_at ? ` · ${formatHandledAt(cluster.handled_at)}` : ''}
            </span>
          ) : (
            <span>Chưa phân công người xử lý</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {cluster.workflow_status === 'OPEN' && (
            <>
              <button
                type="button"
                disabled={savingSla}
                onClick={() => handleQuickStatus('ACK')}
                className="cursor-pointer rounded-lg bg-[#123458] px-3.5 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#4E8D9C] disabled:opacity-60"
              >
                Nhận xử lý
              </button>
              <button
                type="button"
                disabled={savingSla}
                onClick={() => handleQuickStatus('FALSE_POSITIVE')}
                className="cursor-pointer rounded-lg border border-[#123458]/30 bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#123458] transition-colors hover:border-[#C18652] hover:bg-[#C18652]/15 disabled:opacity-60"
              >
                Báo nhầm
              </button>
            </>
          )}

          {cluster.workflow_status === 'ACK' && (
            <>
              <button
                type="button"
                disabled={savingSla}
                onClick={() => handleQuickStatus('RESOLVED')}
                className="cursor-pointer rounded-lg bg-[#85C79A] px-3.5 py-1.5 text-xs font-bold text-[#123458] transition-colors hover:bg-[#85C79A]/85 disabled:opacity-60"
              >
                Đánh dấu đã giải quyết
              </button>
              <button
                type="button"
                disabled={savingSla}
                onClick={() => handleQuickStatus('FALSE_POSITIVE')}
                className="cursor-pointer rounded-lg border border-[#123458]/30 bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#123458] transition-colors hover:border-[#C18652] hover:bg-[#C18652]/15 disabled:opacity-60"
              >
                Báo nhầm
              </button>
            </>
          )}

          {(cluster.workflow_status === 'RESOLVED' ||
            cluster.workflow_status === 'FALSE_POSITIVE') && (
            <button
              type="button"
              disabled={savingSla}
              onClick={() => handleQuickStatus('OPEN')}
              className="cursor-pointer rounded-lg border border-[#123458]/30 bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#123458] transition-colors hover:border-[#123458] hover:bg-[#123458]/[0.06] disabled:opacity-60"
            >
              Mở lại hồ sơ
            </button>
          )}
        </div>
      </div>

      {/* 3. Detail Tab Bar */}
      <div
        role="tablist"
        aria-label="Chi tiết hồ sơ sự vụ"
        className="flex shrink-0 items-center gap-6 overflow-x-auto border-b border-[#123458]/20 bg-[#FFFFFF] px-6 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {[
          { id: 'ai', label: `Thẩm định & Chuỗi đầu báo (${velocity})` },
          { id: 'draft', label: 'Dự thảo Thông cáo (.md)' },
          { id: 'sla', label: 'Nhật ký SLA' },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`cursor-pointer whitespace-nowrap border-b-2 pb-3 text-xs transition-colors ${
                active
                  ? 'border-[#123458] font-bold text-[#123458]'
                  : 'border-transparent font-medium text-[#123458]/60 hover:border-[#123458]/30 hover:text-[#123458]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 4. Flat Layered Content Body */}
      <div className="custom-editorial-scroll min-h-0 flex-1 space-y-4 overflow-y-auto scroll-smooth overscroll-y-contain bg-[#123458]/[0.06] p-5 pb-10 pr-2 md:p-6 md:pb-10">
        {activeTab === 'ai' && (
          <>
            {/* Card 1: AI Risk Assessment */}
            <div className="overflow-hidden rounded-xl border border-[#123458]/20 bg-[#FFFFFF] shadow-[0_2px_8px_-3px_rgba(18,52,88,0.08)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#123458]/15 bg-[#123458]/[0.05] px-5 py-3">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#123458]">
                  ĐÁNH GIÁ RỦI RO THƯƠNG HIỆU
                </span>
                <span className="rounded-md border border-[#123458]/20 bg-[#FFFFFF] px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[#123458]">
                  {score.toFixed(1)} / 10
                </span>
              </div>

              <div className="p-5">
                <p className="text-sm leading-relaxed text-[#123458]/85">
                  {cluster.ai_summary || 'Chưa có tóm tắt rủi ro chi tiết.'}
                </p>

                {cluster.gemini_assessment && (
                  <div className="mt-4 rounded-xl border border-[#C18652]/45 border-l-4 border-l-[#C18652] bg-[#C18652]/[0.14] p-4 text-xs leading-relaxed text-[#123458]">
                    <p className="font-bold">Đối chiếu xác thực Gemini API</p>
                    <p className="mt-1 text-[#123458]/90">{cluster.gemini_assessment}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Card 2: Media Velocity Timeline */}
            <div className="overflow-hidden rounded-xl border border-[#123458]/20 bg-[#FFFFFF] shadow-[0_2px_8px_-3px_rgba(18,52,88,0.08)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4E8D9C]/35 bg-[#4E8D9C]/[0.14] px-5 py-3 text-[#123458]">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em]">
                  TỐC ĐỘ LAN TRUYỀN (MEDIA VELOCITY)
                </span>
                <span className="font-mono text-xs font-bold tabular-nums">
                  {velocity} đầu báo trong 2–3 giờ
                </span>
              </div>

              <div className="p-5">
                <div className="ml-2 space-y-3 border-l border-[#123458]/20 pl-4">
                  {timeline.map((art, idx) => (
                    <div
                      key={`${art.id}-${idx}`}
                      className="relative rounded-xl border border-[#123458]/15 bg-[#123458]/[0.03] p-3.5"
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[21px] top-4 h-2 w-2 rounded-full ${
                          idx === 0 ? 'bg-[#C18652]' : 'bg-[#4E8D9C]'
                        }`}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#123458]">{art.source_name}</span>
                        <span className="font-mono text-[11px] tabular-nums text-[#123458]/55">
                          {art.published_time}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#123458]/80">{art.title}</p>
                      {art.url && art.url !== '#' && (
                        <a
                          href={art.url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-block text-xs font-semibold text-[#4E8D9C] hover:text-[#123458]"
                        >
                          Mở bài gốc →
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'draft' && (
          <div className="overflow-hidden rounded-xl border border-[#123458]/20 bg-[#FFFFFF] shadow-[0_2px_8px_-3px_rgba(18,52,88,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#123458]/20 bg-[#123458]/[0.08] px-5 py-3.5">
              <span className="font-mono text-[11px] font-medium text-[#123458]">
                /srv/news_cluster/reports/{reportFileName}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!draftMarkdown}
                  onClick={handleCopyDraft}
                  className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                    copied
                      ? 'bg-[#85C79A] text-[#123458]'
                      : 'bg-[#123458] text-[#FFFFFF] hover:bg-[#4E8D9C]'
                  }`}
                >
                  {copied ? 'Đã sao chép' : 'Sao chép dự thảo'}
                </button>

                <button
                  type="button"
                  disabled={!draftMarkdown}
                  onClick={handleDownloadDraft}
                  className="cursor-pointer rounded-lg border border-[#123458]/25 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#123458] transition-colors hover:bg-[#123458]/[0.05] disabled:opacity-50"
                >
                  Tải file .md
                </button>
              </div>
            </div>

            {loadingDraft ? (
              <div className="p-8 text-center text-xs text-[#123458]/65">
                Đang tải bản dự thảo từ kho lưu trữ...
              </div>
            ) : draftMarkdown ? (
              <div className="prose prose-sm max-w-none space-y-3 p-5 text-sm leading-relaxed text-[#123458]/85 md:p-6">
                <ReactMarkdown>{draftMarkdown}</ReactMarkdown>
              </div>
            ) : (
              <div className="p-8 text-center">
                <p className="font-heading text-sm font-bold text-[#123458]">
                  Sự vụ mức cảnh báo nhanh (6–7 điểm) chưa tự sinh dự thảo
                </p>
                <p className="mt-1 text-xs text-[#123458]/70">
                  Hệ thống tự động xuất bản dự thảo thông cáo (.md) cho các sự vụ đạt ngưỡng ≥ 8/10. Bạn có thể kích hoạt soạn thảo bổ sung ngay tại đây.
                </p>
                <button
                  type="button"
                  disabled={generatingDraft}
                  onClick={handleGenerateDraft}
                  className="mt-4 cursor-pointer rounded-lg bg-[#123458] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#4E8D9C] disabled:opacity-60"
                >
                  {generatingDraft ? 'Đang soạn thảo...' : 'Yêu cầu soạn thảo bổ sung →'}
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'sla' && (
          <>
            {/* Note Form Card */}
            <form
              onSubmit={handleSaveNote}
              className="overflow-hidden rounded-xl border border-[#123458]/20 bg-[#FFFFFF] shadow-[0_2px_8px_-3px_rgba(18,52,88,0.08)]"
            >
              <div className="border-b border-[#123458]/15 bg-[#123458]/[0.05] px-5 py-3">
                <label
                  htmlFor="pr-sla-note"
                  className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#123458]"
                >
                  Ghi chú điều phối nội bộ / Lý do báo nhầm
                </label>
              </div>

              <div className="p-5">
                <textarea
                  id="pr-sla-note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Nhập kết quả xác minh, đầu mối phản hồi hoặc lý do đánh dấu báo nhầm..."
                  className="w-full rounded-xl border border-[#123458]/25 bg-[#FFFFFF] px-3 py-2 text-xs text-[#123458] placeholder:text-[#123458]/45 focus:border-[#123458] focus:outline-none"
                />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  {slaFeedback ? (
                    <span className="text-xs font-medium text-[#4E8D9C]">{slaFeedback}</span>
                  ) : (
                    <span className="text-[11px] text-[#123458]/55">
                      Lưu kèm tài khoản {user?.username || 'chuyên viên'} và thời gian thực.
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={savingSla || !note.trim()}
                    className="cursor-pointer rounded-lg bg-[#123458] px-4 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#4E8D9C] disabled:opacity-50"
                  >
                    {savingSla ? 'Đang lưu...' : 'Lưu ghi chú'}
                  </button>
                </div>
              </div>
            </form>

            {/* SLA History Card */}
            <div className="overflow-hidden rounded-xl border border-[#123458]/20 bg-[#FFFFFF] shadow-[0_2px_8px_-3px_rgba(18,52,88,0.08)]">
              <div className="border-b border-[#123458]/15 bg-[#123458]/[0.05] px-5 py-3">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#123458]">
                  LỊCH SỬ TRUY VẾT SLA
                </p>
              </div>

              <div className="divide-y divide-[#123458]/10 px-5 py-2">
                {(cluster.sla_history || []).map((entry, idx) => (
                  <div key={idx} className="flex flex-wrap items-start justify-between gap-2 py-3 text-xs">
                    <div>
                      <span className="font-semibold text-[#123458]">{entry.actor}</span>
                      <span className="mx-1.5 text-[#123458]/30">·</span>
                      <span className="font-mono text-[11px] font-semibold text-[#4E8D9C]">
                        {entry.action}
                      </span>
                      {entry.note && (
                        <p className="mt-0.5 text-[#123458]/75">{entry.note}</p>
                      )}
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-[#123458]/55">
                      {entry.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop right column */}
      <div className="hidden lg:col-span-7 lg:flex lg:h-full lg:min-h-0 lg:flex-col">{inspectorBody}</div>

      {/* Mobile/Tablet Slide-over Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Chi tiết sự vụ PR"
          className="fixed inset-0 z-50 bg-[#FFFFFF] lg:hidden"
        >
          {inspectorBody}
        </div>
      )}
    </>
  );
}
