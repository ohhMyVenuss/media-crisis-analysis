import { useEffect, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { loadDailyBriefContent } from '../../services/api';

function downloadBrief(filename, content) {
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

export function PrDailyBriefDrawer({ open, briefItem, onClose }) {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open || !briefItem) return;
    let cancelled = false;
    setLoading(true);
    loadDailyBriefContent(briefItem).then((text) => {
      if (!cancelled) {
        setContent(text);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [open, briefItem]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !briefItem) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-[#123458]/35" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="brief-drawer-title"
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl"
      >
        <div className="bg-[#123458] px-6 py-5 text-white">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#85C79A]">
              DAILY EXECUTIVE BRIEF · 07:30
            </span>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-white hover:bg-white/10"
            >
              Đóng ×
            </button>
          </div>
          <h2 id="brief-drawer-title" className="mt-2 font-heading text-lg font-bold">
            Bản tin Tổng hợp Truyền thông ({briefItem.dateLabel})
          </h2>
          <p className="mt-1 font-mono text-[11px] text-slate-300">
            /srv/news_cluster/reports/{briefItem.filename}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#F8FAFC] px-6 py-3">
          <span className="text-xs text-[#475569]">
            Báo cáo tự động tổng hợp mỗi sáng từ dữ liệu 24h qua
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                copied
                  ? 'bg-[#85C79A] text-[#123458]'
                  : 'bg-[#123458] text-white hover:bg-[#4E8D9C]'
              }`}
            >
              {copied ? 'Đã sao chép' : 'Sao chép toàn bộ Brief'}
            </button>
            <button
              type="button"
              onClick={() => downloadBrief(briefItem.filename, content)}
              className="cursor-pointer rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#123458] hover:bg-slate-50"
            >
              Tải file .md
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {loading ? (
            <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-6">
              <div className="h-4 w-2/3 rounded bg-slate-200" />
              <div className="h-3 w-full rounded bg-slate-200" />
              <div className="h-3 w-4/5 rounded bg-slate-200" />
            </div>
          ) : (
            <div className="prose-draft rounded-2xl border border-slate-200/80 bg-white p-6">
              <Markdown remarkPlugins={[remarkGfm]}>{content}</Markdown>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
