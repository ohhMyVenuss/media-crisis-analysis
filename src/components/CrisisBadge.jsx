import { AlertOctagon, AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';

export function CrisisScoreBadge({ score, workflowStatus }) {
  if (workflowStatus === 'FALSE_POSITIVE') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F1F5F9] px-2.5 py-1 text-xs font-semibold text-[#475569]">
        <Info className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
        <span className="font-mono tabular-nums">{score}/10</span>
        <span>Báo nhầm</span>
      </span>
    );
  }

  const num = Number(score || 0);
  if (num >= 8) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C18652] bg-[#C18652] px-2.5 py-1 text-xs font-semibold text-white">
        <AlertOctagon className="h-3.5 w-3.5 text-white" aria-hidden="true" />
        <span className="font-mono tabular-nums">{num}/10</span>
        <span>Khẩn cấp</span>
      </span>
    );
  }
  if (num >= 6) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C18652]/40 bg-[#C18652]/15 px-2.5 py-1 text-xs font-semibold text-[#123458]">
        <AlertTriangle className="h-3.5 w-3.5 text-[#C18652]" aria-hidden="true" />
        <span className="font-mono tabular-nums">{num}/10</span>
        <span>Cảnh báo cao</span>
      </span>
    );
  }
  if (num >= 4) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4E8D9C]/40 bg-[#4E8D9C]/15 px-2.5 py-1 text-xs font-semibold text-[#123458]">
        <ShieldAlert className="h-3.5 w-3.5 text-[#4E8D9C]" aria-hidden="true" />
        <span className="font-mono tabular-nums">{num}/10</span>
        <span>Theo dõi</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#85C79A]/50 bg-[#85C79A]/25 px-2.5 py-1 text-xs font-semibold text-[#123458]">
      <CheckCircle2 className="h-3.5 w-3.5 text-[#123458]" aria-hidden="true" />
      <span className="font-mono tabular-nums">{num}/10</span>
      <span>Ổn định</span>
    </span>
  );
}

export function WorkflowBadge({ status }) {
  const map = {
    OPEN: { label: 'Chờ xử lý', cls: 'bg-[#C18652]/15 text-[#123458] border-[#C18652]/40' },
    ACK: { label: 'Đang xác minh', cls: 'bg-[#4E8D9C]/15 text-[#123458] border-[#4E8D9C]/40' },
    RESOLVED: { label: 'Đã xử lý', cls: 'bg-[#85C79A]/25 text-[#123458] border-[#85C79A]/50' },
    FALSE_POSITIVE: { label: 'Báo động giả', cls: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]' },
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
    BOTH: { label: 'PR + Đô thị', cls: 'bg-[#123458] text-white border-[#123458]' },
    BRAND_PR: { label: 'Thương hiệu PR', cls: 'bg-[#4E8D9C]/15 text-[#123458] border-[#4E8D9C]/40' },
    URBAN_SAFETY: { label: 'An toàn Đô thị', cls: 'bg-[#C18652]/15 text-[#123458] border-[#C18652]/40' },
    NONE: { label: 'Tin thường', cls: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]' },
  };
  const item = map[channel] || map.NONE;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${item.cls}`}>
      {item.label}
    </span>
  );
}
