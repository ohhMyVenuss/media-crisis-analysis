import { useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  formatDisplayLocation,
  formatRelativeTime,
  getCitizenAdviceText,
  resolveCitizenCategory,
  shouldShowRiskBadge,
} from '../data/citizenNewsData';
import { loadArticleReportMarkdown } from '../services/api';

const TELEGRAM_GROUP_URL = 'https://t.me/+kCfbIT2dT5wxYjJl';

function getModalScorePill(score) {
  const num = Number(score || 0);
  if (num >= 8.5) {
    return {
      label: `${num.toFixed(1)}/10 · Rất đáng chú ý`,
      cls: 'bg-[#C18652] text-white border border-[#C18652]',
    };
  }
  return {
    label: `${num.toFixed(1)}/10 · Cần lưu ý`,
    cls: 'bg-[#4E8D9C] text-white border border-[#4E8D9C]',
  };
}

export function ArticleModal({ article, user, onClose, onChangeWorkflow }) {
  const dialogRef = useRef(null);
  const [activeTab, setActiveTab] = useState('summary');
  const [markdownText, setMarkdownText] = useState('');
  const [loadingMd, setLoadingMd] = useState(false);
  const [copied, setCopied] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const canManageWorkflow = Boolean(user && (user.role === 'admin' || user.role === 'analyst'));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (article && !dialog.open) {
      dialog.showModal();
      setActiveTab(article.cloud_verified && canManageWorkflow ? 'draft' : 'summary');
    } else if (!article && dialog.open) {
      dialog.close();
    }
  }, [article, canManageWorkflow]);

  useEffect(() => {
    if (!article || !canManageWorkflow) return;
    let cancelled = false;
    setLoadingMd(true);
    loadArticleReportMarkdown(article).then((text) => {
      if (!cancelled) {
        setMarkdownText(text);
        setLoadingMd(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [article, canManageWorkflow]);

  if (!article) {
    return <dialog ref={dialogRef} className="hidden" />;
  }

  const categoryLabel = resolveCitizenCategory(article);
  const displayLoc = formatDisplayLocation(article.location);
  const showRisk = shouldShowRiskBadge(article);
  const scorePill = showRisk ? getModalScorePill(article.crisis_score) : null;
  const publishedLabel = formatRelativeTime(article.collected_at);
  const adviceText = getCitizenAdviceText(article);

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdownText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleWorkflow = async (nextStatus) => {
    setUpdatingStatus(true);
    try {
      await onChangeWorkflow?.(article.id, nextStatus);
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="article-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        const rect = dialogRef.current?.getBoundingClientRect();
        if (!rect) return;
        const outside =
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom;
        if (outside) onClose();
      }}
      className="m-auto max-h-[90vh] w-[95%] max-w-3xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-0 text-[#123458] shadow-xl"
    >
      {/* Header Modal */}
      <div className="bg-[#123458] px-6 py-5 text-white">
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white">
              {categoryLabel}
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-200">
              {displayLoc}
            </span>
            {scorePill && (
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${scorePill.cls}`}
              >
                {scorePill.label}
              </span>
            )}
          </div>

          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Đóng chi tiết bài báo"
            className="shrink-0 cursor-pointer rounded-full border border-white/20 px-3 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-white/40 hover:text-white"
          >
            Đóng
          </button>
        </div>

        <h1
          id="article-modal-title"
          className="mt-3 font-heading text-lg font-bold leading-snug text-white md:text-xl"
        >
          {article.title}
        </h1>
      </div>

      {/* Thanh nguồn tin */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-[#F8FAFC] px-6 py-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>
            Nguồn: <strong className="font-semibold text-[#123458]">{article.source_name}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Khu vực: <strong className="font-semibold text-[#123458]">{displayLoc}</strong>
          </span>
        </div>
        <span className="font-mono tabular-nums text-slate-500">Cập nhật: {publishedLabel}</span>
      </div>

      {/* Tab chuyển đổi chỉ hiển thị khi nhân sự PR/Admin đăng nhập */}
      {canManageWorkflow && (
        <div
          className="flex border-b border-slate-200/80 px-6"
          role="tablist"
          aria-label="Chế độ xem phân tích"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'summary'}
            onClick={() => setActiveTab('summary')}
            className={`relative cursor-pointer px-4 py-3 text-xs font-semibold transition-colors ${
              activeTab === 'summary' ? 'text-[#123458]' : 'text-slate-500 hover:text-[#123458]'
            }`}
          >
            Tóm tắt &amp; Phân tích AI
            {activeTab === 'summary' && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#123458]" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'draft'}
            onClick={() => setActiveTab('draft')}
            className={`relative cursor-pointer px-4 py-3 text-xs font-semibold transition-colors ${
              activeTab === 'draft' ? 'text-[#123458]' : 'text-slate-500 hover:text-[#123458]'
            }`}
          >
            Dự thảo Thông cáo Phản hồi
            {activeTab === 'draft' && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#123458]" aria-hidden="true" />
            )}
          </button>
        </div>
      )}

      {/* Thân Modal */}
      <div className="max-h-[54vh] overflow-y-auto p-6">
        {!canManageWorkflow || activeTab === 'summary' ? (
          <div className="space-y-5">
            <div>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
                TÓM TẮT NỘI DUNG CHÍNH
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{article.summary}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[#C18652]/30 bg-[#C18652]/[0.09] p-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#123458]">
                  ĐIỂM ĐÁNG CHÚ Ý &amp; TÁC ĐỘNG
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#123458]">
                  {article.risk_summary || article.summary}
                </p>
              </div>

              <div className="rounded-2xl border border-[#4E8D9C]/30 bg-[#4E8D9C]/[0.09] p-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#123458]">
                  GỢI Ý DÀNH CHO NGƯỜI DÂN
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#123458]">{adviceText}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">
                Bản dự thảo phản hồi dành cho bộ phận Truyền thông
              </span>
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  copied
                    ? 'bg-[#85C79A]/25 text-[#123458]'
                    : 'border border-slate-200 bg-white text-[#123458] hover:bg-slate-50'
                }`}
              >
                {copied ? 'Đã sao chép' : 'Sao chép nội dung'}
              </button>
            </div>

            {loadingMd ? (
              <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200/80" />
                <div className="h-3 w-full animate-pulse rounded bg-slate-200/80" />
                <div className="h-3 w-5/6 animate-pulse rounded bg-slate-200/80" />
              </div>
            ) : (
              <div className="prose-draft rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-5">
                <Markdown remarkPlugins={[remarkGfm]}>{markdownText}</Markdown>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Chân Modal */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-[#F8FAFC] px-6 py-4">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold text-[#123458] transition-colors hover:text-[#4E8D9C]"
        >
          Mở bài báo gốc →
        </a>

        <div className="flex flex-wrap items-center gap-3">
          {canManageWorkflow && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => handleWorkflow('ACK')}
                className="cursor-pointer rounded-full border border-[#4E8D9C]/40 bg-[#4E8D9C]/15 px-3 py-1 text-xs font-semibold text-[#123458] transition-colors hover:bg-[#4E8D9C]/25 disabled:opacity-60"
              >
                Nhận xử lý
              </button>
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => handleWorkflow('RESOLVED')}
                className="cursor-pointer rounded-full border border-[#85C79A]/50 bg-[#85C79A]/25 px-3 py-1 text-xs font-semibold text-[#123458] transition-colors hover:bg-[#85C79A]/35 disabled:opacity-60"
              >
                Đã xử lý
              </button>
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => handleWorkflow('FALSE_POSITIVE')}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-60"
              >
                Báo nhầm
              </button>
            </div>
          )}

          <a
            href={TELEGRAM_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#C18652] hover:underline"
          >
            Nhận tin tương tự qua Telegram →
          </a>
        </div>
      </div>
    </dialog>
  );
}
