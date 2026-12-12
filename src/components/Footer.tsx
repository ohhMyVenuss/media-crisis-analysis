import { useState } from 'react';
import {
  Check,
  Copy,
  Cpu,
  ExternalLink,
  Network,
  Radar,
  Server,
  ShieldCheck,
} from 'lucide-react';

interface FooterProps {
  dlqCount?: number;
  onSelectView: (view: string) => void;
}

export function Footer({ dlqCount = 0, onSelectView }: FooterProps) {
  const [copiedNtfy, setCopiedNtfy] = useState(false);
  const ntfyTopic = 'ntfy.sh/nhom7_crisis_alert_2026';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${ntfyTopic}`);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
    setCopiedNtfy(true);
    setTimeout(() => setCopiedNtfy(false), 2000);
  };

  const stackItems = [
    { icon: Server, label: '5-Node Ubuntu Cluster' },
    { icon: Network, label: 'Tailscale Mesh' },
    { icon: Cpu, label: 'Ollama Local' },
    { icon: ShieldCheck, label: 'Gemini API' },
  ];

  return (
    <footer className="border-t border-white/10 bg-[#123458] text-white">
      <div className="mx-auto max-w-6xl px-6">
        {/* Tầng 1 — Định danh, Điều hướng & Kênh Cảnh báo */}
        <div className="grid grid-cols-1 gap-10 py-14 md:py-16 lg:grid-cols-12 lg:gap-7">
          {/* Cột trái (5 cột) — Thương hiệu & Định danh Học thuật */}
          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={() => onSelectView('overview')}
              className="inline-flex cursor-pointer items-center gap-2.5 text-left transition-opacity hover:opacity-90"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C18652] text-white">
                <Radar className="h-4.5 w-4.5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="font-heading text-lg font-bold tracking-tight text-white">
                News Crisis Radar
              </span>
            </button>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
              Hệ thống Thu thập Đa luồng &amp; Cảnh báo Khủng hoảng Truyền thông, Sự cố Đô thị theo
              thời gian thực bằng AI Cục bộ.
            </p>

            <div className="mt-5 inline-flex flex-wrap items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.07] px-4 py-1.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#C18652]" aria-hidden="true" />
              <span className="text-xs font-semibold tracking-wide text-white">
                Nhóm 7 · Lớp 24JIT
              </span>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-xs text-slate-300">5-Node Ubuntu Server</span>
            </div>
          </div>

          {/* Cột giữa (3 cột) — Điều hướng & Hệ thống */}
          <div className="lg:col-span-3">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#85C79A]">
              ĐIỀU HƯỚNG
            </p>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectView('overview')}
                  className="cursor-pointer text-left transition-colors hover:text-[#4E8D9C]"
                >
                  Tổng quan nền tảng
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectView('urban')}
                  className="cursor-pointer text-left transition-colors hover:text-[#4E8D9C]"
                >
                  Radar Đô thị
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectView('pr')}
                  className="cursor-pointer text-left transition-colors hover:text-[#4E8D9C]"
                >
                  Giám sát PR &amp; Thương hiệu
                </button>
              </li>
              <li>
                <a
                  href="/health"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#4E8D9C]"
                >
                  <span>Kiểm tra trạng thái (/health)</span>
                  <ExternalLink
                    className="h-3.5 w-3.5 text-[#4E8D9C]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </a>
              </li>
            </ul>
          </div>

          {/* Cột phải (4 cột) — Kênh đẩy thông báo tức thời (ntfy) */}
          <div className="lg:col-span-4">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C18652]">
              KÊNH NHẬN CẢNH BÁO NHANH
            </p>
            <div className="rounded-2xl border border-[#4E8D9C]/30 bg-[#0D2642] p-3.5">
              <p className="text-xs leading-relaxed text-slate-300">
                Đăng ký topic dưới đây trên ứng dụng ntfy để nhận thông báo đẩy trực tiếp từ cụm
                máy chủ:
              </p>
              <div className="mt-3 flex items-center justify-between gap-1.5 rounded-xl border border-white/10 bg-[#123458] px-2.5 py-2">
                <code className="min-w-0 flex-1 select-all whitespace-nowrap font-mono text-[10.5px] text-[#C18652] lg:text-[11px]">
                  {ntfyTopic}
                </code>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label="Sao chép địa chỉ kênh ntfy"
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] transition-colors lg:px-2.5 lg:text-xs ${
                    copiedNtfy
                      ? 'bg-[#85C79A] font-semibold text-[#123458]'
                      : 'bg-white/10 font-medium text-white hover:bg-white/15'
                  }`}
                >
                  {copiedNtfy ? (
                    <>
                      <Check className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tầng 2 — Dải Kiến trúc Hạ tầng & Bản quyền */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 py-6 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs tabular-nums text-slate-300">
            {stackItems.map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5 text-[#4E8D9C]" strokeWidth={1.75} aria-hidden="true" />
                <span>{label}</span>
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5 text-[#85C79A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#85C79A]" aria-hidden="true" />
              <span>DLQ: {dlqCount} lỗi</span>
            </span>
          </div>

          <p className="text-xs text-slate-400">
            © 2026 News Crisis Radar · Phát triển bởi Nhóm 7 – Lớp 24JIT
          </p>
        </div>
      </div>
    </footer>
  );
}
