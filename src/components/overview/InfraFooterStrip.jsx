import { useState } from 'react';
import { Check, Copy, Cpu, HardDrive, Network, Server, ShieldCheck } from 'lucide-react';

export function InfraFooterStrip({ dlqCount = 0 }) {
  const [copiedNtfy, setCopiedNtfy] = useState(false);
  const ntfyTopic = 'ntfy.sh/nhom7_crisis_alert_2026';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${ntfyTopic}`);
      setCopiedNtfy(true);
      setTimeout(() => setCopiedNtfy(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const items = [
    { icon: Server, label: '5-Node Ubuntu Cluster' },
    { icon: Network, label: 'Tailscale Mesh' },
    { icon: Cpu, label: 'Ollama Local' },
    { icon: ShieldCheck, label: 'Gemini API' },
    { icon: HardDrive, label: `DLQ: ${dlqCount} lỗi`, highlight: dlqCount === 0 },
  ];

  return (
    <section
      aria-label="Hạ tầng hệ thống và kênh cảnh báo"
      className="border-t border-white/10 bg-[#090F1C] text-slate-300"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <span
                key={item.label}
                className={`inline-flex items-center gap-1.5 font-mono tabular-nums ${
                  item.highlight ? 'text-emerald-400' : 'text-slate-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.75} aria-hidden="true" />
                <span>{item.label}</span>
              </span>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Kênh ntfy:</span>
          <code className="rounded border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-xs text-amber-300">
            {ntfyTopic}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Sao chép liên kết kênh ntfy"
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-white/10"
          >
            {copiedNtfy ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" strokeWidth={1.75} aria-hidden="true" />
                <span>Đã copy</span>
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
    </section>
  );
}
