import { useEffect, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { loadArticleReportMarkdown, triggerGenerateDraft } from '../../services/api';

function downloadMarkdownFile(filename, content) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function PrIncidentDrawer({ cluster, user, onClose, onUpdateWorkflow }) {
  const [activeTab, setActiveTab] = useState('ai');
  const [draftMarkdown, setDraftMarkdown] = useState('');
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [copied, setCopied] = useState(false);

  const [selectedStatus, setSelectedStatus] = useState('ACK');
  const [note, setNote] = useState('');
  const [savingSla, setSavingSla] = useState(false);
  const [slaFeedback, setSlaFeedback] = useState('');

  useEffect(() => {
    if (!cluster) return;
    setSelectedStatus(cluster.workflow_status || 'OPEN');
    setNote('');
    setSlaFeedback('');

    if (cluster.report_markdown) {
      setDraftMarkdown(cluster.report_markdown);
      setLoadingDraft(false);
    } else if (cluster.report_filename) {
      let cancelled = false;
      setLoadingDraft(true);
      loadArticleReportMarkdown(cluster).then((md) => {
        if (!cancelled) {
          setDraftMarkdown(md);
          setLoadingDraft(false);
        }
      });
      return () => {
        cancelled = true;
      };
    } else {
      setDraftMarkdown('');
      setLoadingDraft(false);
    }
    return undefined;
  }, [cluster]);

  useEffect(() => {
    if (!cluster) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cluster, onClose]);

  if (!cluster) return null;

  const isHigh = Number(cluster.brand_relevance || 0) >= 8;
  const reportFileName = cluster.report_filename || `crisis_article_${cluster.id}.md`;

  const handleCopyDraft = async () => {
    if (!draftMarkdown) return;
    try {
      await navigator.clipboard.writeText(draftMarkdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard error
    }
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

  const handleSaveSla = async (e) => {
    e.preventDefault();
    setSavingSla(true);
    setSlaFeedback('');
    try {
      await onUpdateWorkflow(cluster.id, selectedStatus, note.trim());
      setNote('');
      setSlaFeedback(`Đã cập nhật trạng thái sang ${selectedStatus} bởi ${user?.username}.`);
    } finally {
      setSavingSla(false);
    }
  };

  const workflowChoices = [
    { id: 'OPEN', label: 'Chờ tiếp nhận', code: 'OPEN' },
    { id: 'ACK', label: 'Đang xử lý', code: 'ACK' },
    { id: 'RESOLVED', label: 'Đã giải quyết', code: 'RESOLVED' },
    { id: 'FALSE_POSITIVE', label: 'Báo động giả', code: 'FALSE_POSITIVE' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#123458]/35 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="pr-drawer-title"
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl"
      >
        {/* Header (#123458) */}
        <div className="bg-[#123458] px-6 py-5 text-white">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[11px] text-slate-300">
                {cluster.event_cluster_key}
              </span>
              {isHigh ? (
                <span className="rounded-full border border-[#C18652]/60 bg-[#C18652] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {Number(cluster.brand_relevance).toFixed(1)}/10 · Gemini Verified
                </span>
              ) : (
                <span className="rounded-full border border-[#4E8D9C]/60 bg-[#4E8D9C] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {Number(cluster.brand_relevance).toFixed(1)}/10 · Cảnh báo nhanh
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/10"
            >
              Đóng ×
            </button>
          </div>

          <h2 id="pr-drawer-title" className="mt-2.5 font-heading text-lg font-bold leading-snug text-white">
            {cluster.title}
          </h2>
        </div>

        {/* 3 Business Tabs */}
        <div
          role="tablist"
          aria-label="Chi tiết hồ sơ khủng hoảng"
          className="flex flex-wrap sm:flex-nowrap items-center gap-x-5 gap-y-1 border-b border-slate-200 bg-[#F8FAFC] px-6 text-[11px] sm:text-xs font-semibold"
        >
          {[
            { id: 'ai', label: '1. Thẩm định & Lan truyền' },
            { id: 'draft', label: '2. Dự thảo Thông cáo' },
            { id: 'sla', label: '3. Điều phối SLA' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative shrink-0 cursor-pointer whitespace-nowrap py-3.5 transition-colors ${
                  active ? 'text-[#123458]' : 'text-[#475569] hover:text-[#123458]'
                }`}
              >
                <span>{tab.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#123458]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* TAB 1: Thẩm định AI & Chuỗi Lan truyền (UC-02, UC-06) */}
          {activeTab === 'ai' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-5">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#123458]">
                    Nhận định Tóm tắt Hệ thống
                  </span>
                  {cluster.cloud_verified && (
                    <span className="rounded-full border border-[#C18652]/40 bg-[#C18652]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#123458]">
                      Đã thẩm định chéo Gemini API
                    </span>
                  )}
                </div>
                <p className="text-sm leading-relaxed text-[#475569]">{cluster.ai_summary}</p>

                {cluster.gemini_assessment && (
                  <div className="mt-4 rounded-xl border border-[#C18652]/35 bg-white p-4">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C18652]">
                      Phân tích Rủi ro &amp; Xác thực (Gemini)
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#123458]">
                      {cluster.gemini_assessment}
                    </p>
                  </div>
                )}

                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-200/80 pt-3 text-xs sm:grid-cols-3">
                  <div>
                    <span className="block text-slate-400">Đối tượng liên quan</span>
                    <strong className="text-[#123458]">{cluster.target_entity || 'Chưa rõ'}</strong>
                  </div>
                  <div>
                    <span className="block text-slate-400">Địa bàn</span>
                    <strong className="text-[#123458]">{cluster.location}</strong>
                  </div>
                  <div>
                    <span className="block text-slate-400">Từ khóa khớp</span>
                    <strong className="font-mono text-[#4E8D9C]">{cluster.matched_keyword}</strong>
                  </div>
                </div>
              </div>

              {/* Media Velocity Timeline (UC-06) */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-heading text-sm font-bold text-[#123458]">
                    Dòng thời gian Các đầu báo trong Cụm ({cluster.articles_in_cluster?.length || cluster.media_velocity})
                  </h3>
                  <span className="font-mono text-xs text-[#4E8D9C] tabular-nums">
                    Media Velocity: {cluster.media_velocity} đầu báo
                  </span>
                </div>

                <div className="space-y-3 border-l-2 border-slate-200 pl-4">
                  {(cluster.articles_in_cluster || []).map((art, idx) => (
                    <div
                      key={art.id || idx}
                      className="rounded-xl border border-slate-200/80 bg-white p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-[#4E8D9C] tabular-nums">
                            {art.published_time}
                          </span>
                          <span className="font-bold text-[#123458]">{art.source_name}</span>
                          {idx === 0 && (
                            <span className="rounded bg-[#F1F5F9] px-2 py-0.5 font-mono text-[10px] text-[#475569]">
                              Khởi phát
                            </span>
                          )}
                        </div>
                        <a
                          href={art.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#4E8D9C] hover:text-[#123458] hover:underline"
                        >
                          Mở bài gốc →
                        </a>
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-[#123458]">{art.title}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Kho Dự thảo Thông cáo & Bằng chứng (UC-04) */}
          {activeTab === 'draft' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] px-4 py-3">
                <span className="truncate font-mono text-[11px] text-slate-500">
                  /srv/news_cluster/reports/{reportFileName}
                </span>

                {draftMarkdown && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        copied
                          ? 'bg-[#85C79A] text-[#123458]'
                          : 'bg-[#123458] text-white hover:bg-[#4E8D9C]'
                      }`}
                    >
                      {copied ? 'Đã sao chép' : 'Sao chép toàn bộ dự thảo'}
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadMarkdownFile(reportFileName, draftMarkdown)}
                      className="cursor-pointer rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#123458] hover:bg-slate-50"
                    >
                      Tải file .md
                    </button>
                  </div>
                )}
              </div>

              {loadingDraft ? (
                <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-6">
                  <div className="h-4 w-2/3 rounded bg-slate-200" />
                  <div className="h-3 w-full rounded bg-slate-200" />
                  <div className="h-3 w-4/5 rounded bg-slate-200" />
                </div>
              ) : draftMarkdown ? (
                <div className="prose-draft rounded-2xl border border-slate-200/80 bg-white p-6">
                  <Markdown remarkPlugins={[remarkGfm]}>{draftMarkdown}</Markdown>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-8 text-center">
                  <p className="font-heading text-sm font-bold text-[#123458]">
                    Sự vụ mức 6–7 chưa tự động sinh tệp dự thảo (.md)
                  </p>
                  <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#475569]">
                    Theo chính sách tiết kiệm quota, chỉ ca ≥ 8.0 điểm mới tự kích hoạt Gemini API. Bạn có thể bấm nút bên dưới để yêu cầu soạn dự thảo ngay.
                  </p>
                  <button
                    type="button"
                    disabled={generatingDraft}
                    onClick={handleGenerateDraft}
                    className="mt-4 cursor-pointer rounded-full bg-[#123458] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4E8D9C] disabled:opacity-60"
                  >
                    {generatingDraft ? 'Đang tạo dự thảo...' : 'Kích hoạt tạo dự thảo ngay →'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Điều phối & Nhật ký SLA (UC-03) */}
          {activeTab === 'sla' && (
            <div className="space-y-6">
              <form onSubmit={handleSaveSla} className="space-y-4 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#123458]">
                  Chuyển trạng thái Vòng đời Sự vụ
                </p>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {workflowChoices.map((choice) => {
                    const active = selectedStatus === choice.id;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => setSelectedStatus(choice.id)}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#123458] bg-[#123458] text-white'
                            : 'border-slate-200 bg-white text-[#123458] hover:border-[#4E8D9C]'
                        }`}
                      >
                        <span>{choice.label}</span>
                        <span className={`font-mono text-[10px] ${active ? 'text-slate-300' : 'text-slate-400'}`}>
                          {choice.code}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label htmlFor="sla-note-input" className="mb-1.5 block text-xs font-semibold text-[#123458]">
                    Ghi chú điều phối / Lý do báo động giả
                  </label>
                  <textarea
                    id="sla-note-input"
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Nhập hướng xử lý, đầu mối phối hợp hoặc lý do gắn nhãn FALSE_POSITIVE..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
                  />
                </div>

                {slaFeedback && (
                  <div
                    role="status"
                    className="rounded-xl bg-[#85C79A]/30 px-3.5 py-2 text-xs font-semibold text-[#123458]"
                  >
                    {slaFeedback}
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingSla}
                    className="cursor-pointer rounded-full bg-[#123458] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4E8D9C] disabled:opacity-60"
                  >
                    {savingSla ? 'Đang lưu...' : 'Lưu cập nhật trạng thái'}
                  </button>
                </div>
              </form>

              {/* SLA History Table */}
              <div>
                <h3 className="mb-3 font-heading text-sm font-bold text-[#123458]">
                  Nhật ký Thay đổi Trạng thái SLA
                </h3>
                <div className="overflow-hidden rounded-2xl border border-slate-200/80">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F1F5F9] text-[11px] font-semibold uppercase tracking-wide text-[#475569]">
                      <tr>
                        <th className="px-4 py-2.5">Thời gian</th>
                        <th className="px-4 py-2.5">Người thực hiện</th>
                        <th className="px-4 py-2.5">Trạng thái</th>
                        <th className="px-4 py-2.5">Ghi chú</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {(cluster.sla_history || []).map((log, i) => (
                        <tr key={i}>
                          <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-500">
                            {log.time}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#123458]">
                            {log.actor}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-[#4E8D9C]">
                            {log.action}
                          </td>
                          <td className="px-4 py-3 text-[#475569]">{log.note || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
