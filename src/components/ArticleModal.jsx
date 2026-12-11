import { useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  MapPin,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { loadArticleReportMarkdown } from '../services/api';
import { ChannelBadge, CrisisScoreBadge, WorkflowBadge } from './CrisisBadge';

export function ArticleModal({ article, user, onClose, onChangeWorkflow }) {
  const dialogRef = useRef(null);
  const [activeTab, setActiveTab] = useState('summary');
  const [markdownText, setMarkdownText] = useState('');
  const [loadingMd, setLoadingMd] = useState(false);
  const [copied, setCopied] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const canManageWorkflow = user && (user.role === 'admin' || user.role === 'analyst');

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
      await onChangeWorkflow(article.id, nextStatus);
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
      className="m-auto max-h-[90vh] w-[95%] max-w-3xl overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-0 text-[#123458] shadow-xl"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-white/15 bg-[#123458] px-6 py-4 text-white">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-slate-300">#{article.id}</span>
            <CrisisScoreBadge score={article.crisis_score} workflowStatus={article.workflow_status} />
            <ChannelBadge channel={article.alert_channel} />
            {canManageWorkflow && <WorkflowBadge status={article.workflow_status} />}
          </div>
          <h1 id="article-modal-title" className="font-heading text-base font-bold leading-snug sm:text-lg">
            {article.title}
          </h1>
        </div>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          aria-label="Đóng chi tiết bài báo"
          className="cursor-pointer rounded-lg p-1.5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Meta strip */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-2.5 text-xs text-[#475569]">
        <span>
          Nguồn: <strong className="text-[#123458]">{article.source_name}</strong>
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-[#4E8D9C]" aria-hidden="true" />
          Địa bàn: <strong className="text-[#123458]">{article.location}</strong>
        </span>
        <span>
          Sự cố: <strong className="text-[#123458]">{article.incident_type}</strong>
        </span>
        <span className="inline-flex items-center gap-1 font-mono">
          <Clock className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
          Local: {article.ai_latency_sec || 0}s
          {article.cloud_verified ? ` · Gemini: ${article.cloud_latency_sec || 0}s` : ''}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#E2E8F0] px-6" role="tablist" aria-label="Chi tiết phân tích">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'summary'}
          onClick={() => setActiveTab('summary')}
          className={`relative cursor-pointer px-4 py-3 text-sm font-semibold transition-colors ${
            activeTab === 'summary' ? 'text-[#123458]' : 'text-[#475569] hover:text-[#123458]'
          }`}
        >
          Phân tích AI Cục bộ (Ollama)
          {activeTab === 'summary' && (
            <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#123458]" aria-hidden="true" />
          )}
        </button>
        {canManageWorkflow && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'draft'}
            onClick={() => setActiveTab('draft')}
            className={`relative flex cursor-pointer items-center gap-1.5 px-4 py-3 text-sm font-semibold transition-colors ${
              activeTab === 'draft' ? 'text-[#123458]' : 'text-[#475569] hover:text-[#123458]'
            }`}
          >
            <FileText className="h-4 w-4 text-[#C18652]" aria-hidden="true" />
            <span>Dự thảo Thông cáo (.md)</span>
            {activeTab === 'draft' && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#123458]" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {/* Body */}
      <div className="max-h-[52vh] overflow-y-auto px-6 py-5">
        {activeTab === 'summary' ? (
          <div className="space-y-4">
            <div>
              <h2 className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#475569]">
                Tóm tắt nội dung báo chí
              </h2>
              <p className="text-sm leading-relaxed text-[#475569]">{article.summary}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#C18652]/35 bg-[#C18652]/10 p-4">
                <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#123458]">
                  Nhận định rủi ro (Ollama)
                </h3>
                <p className="text-sm leading-relaxed text-[#123458]">{article.risk_summary}</p>
              </div>
              <div className="rounded-xl border border-[#4E8D9C]/35 bg-[#4E8D9C]/10 p-4">
                <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#123458]">
                  Khuyến nghị ứng phó nhanh
                </h3>
                <p className="text-sm leading-relaxed text-[#123458]">{article.recommendation}</p>
              </div>
            </div>

            {article.target_entity && (
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm">
                <span className="text-[#475569]">Đối tượng / Thực thể liên quan: </span>
                <strong className="text-[#123458]">{article.target_entity}</strong>
                <span className="ml-3 font-mono text-xs text-[#475569]">
                  (Brand relevance: {article.brand_relevance}/10)
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#475569]">
                <FileText className="h-4 w-4 text-[#4E8D9C]" aria-hidden="true" />
                /srv/news_cluster/reports/crisis_article_{article.id}.md
              </span>
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#123458] hover:bg-[#F8FAFC]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#4E8D9C]" aria-hidden="true" />
                    <span>Đã sao chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sao chép Markdown</span>
                  </>
                )}
              </button>
            </div>

            {loadingMd ? (
              <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-[#E2E8F0]" />
                <div className="h-3 w-full animate-pulse rounded bg-[#E2E8F0]" />
                <div className="h-3 w-5/6 animate-pulse rounded bg-[#E2E8F0]" />
              </div>
            ) : (
              <div className="prose-draft rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                <Markdown remarkPlugins={[remarkGfm]}>{markdownText}</Markdown>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-3.5">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#123458] hover:text-[#4E8D9C] hover:underline"
        >
          <span>Mở bài báo gốc</span>
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>

        {canManageWorkflow && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={updatingStatus}
              onClick={() => handleWorkflow('ACK')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#4E8D9C]/40 bg-[#4E8D9C]/15 px-3 py-1.5 text-xs font-semibold text-[#123458] hover:bg-[#4E8D9C]/25 disabled:opacity-60"
            >
              <UserCheck className="h-3.5 w-3.5 text-[#4E8D9C]" aria-hidden="true" />
              <span>Nhận xử lý</span>
            </button>
            <button
              type="button"
              disabled={updatingStatus}
              onClick={() => handleWorkflow('RESOLVED')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#85C79A]/50 bg-[#85C79A]/25 px-3 py-1.5 text-xs font-semibold text-[#123458] hover:bg-[#85C79A]/35 disabled:opacity-60"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-[#123458]" aria-hidden="true" />
              <span>Đã xử lý</span>
            </button>
            <button
              type="button"
              disabled={updatingStatus}
              onClick={() => handleWorkflow('FALSE_POSITIVE')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-60"
            >
              <XCircle className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
              <span>Báo động giả</span>
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
