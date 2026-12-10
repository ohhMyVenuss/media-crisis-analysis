import { AlertOctagon, AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';

export function CrisisScoreBadge({ score, workflowStatus }) {
  if (workflowStatus === 'FALSE_POSITIVE') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 border border-slate-200">
        <Info className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
        <span className="font-mono tabular-nums">{score}/10</span>
        <span>Báo nhầm</span>
      </span>
    );
  }

  const num = Number(score || 0);
  if (num >= 8) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800 border border-red-200">
        <AlertOctagon className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
        <span className="font-mono tabular-nums">{num}/10</span>
        <span>Khẩn cấp</span>
      </span>
    );
  }
  if (num >= 6) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-800 border border-orange-200">
        <AlertTriangle className="h-3.5 w-3.5 text-orange-600" aria-hidden="true" />
        <span className="font-mono tabular-nums">{num}/10</span>
        <span>Cảnh báo cao</span>
      </span>
    );
  }
  if (num >= 4) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-800 border border-blue-200">
        <ShieldAlert className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
        <span className="font-mono tabular-nums">{num}/10</span>
        <span>Theo dõi</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800 border border-green-200">
      <CheckCircle2 className="h-3.5 w-3.5 text-green-600" aria-hidden="true" />
      <span className="font-mono tabular-nums">{num}/10</span>
      <span>Ổn định</span>
    </span>
  );
}

export function WorkflowBadge({ status }) {
  const map = {
    OPEN: { label: 'Chờ xử lý', cls: 'bg-amber-100 text-amber-900 border-amber-200' },
    ACK: { label: 'Đang xác minh', cls: 'bg-blue-100 text-blue-800 border-blue-200' },
    RESOLVED: { label: 'Đã xử lý', cls: 'bg-green-100 text-green-800 border-green-200' },
    FALSE_POSITIVE: { label: 'Báo động giả', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  };
  const item = map[status] || map.OPEN;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${item.cls}`}>
      {item.label}
    </span>
  );
}

export function ChannelBadge({ channel }) {
  const map = {
    BOTH: { label: 'PR + Đô thị', cls: 'bg-purple-100 text-purple-800 border-purple-200' },
    BRAND_PR: { label: 'Thương hiệu PR', cls: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
    URBAN_SAFETY: { label: 'An toàn Đô thị', cls: 'bg-amber-100 text-amber-900 border-amber-200' },
    NONE: { label: 'Tin thường', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  };
  const item = map[channel] || map.NONE;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${item.cls}`}>
      {item.label}
    </span>
  );
}
