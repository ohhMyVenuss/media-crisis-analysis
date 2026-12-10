import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  BellRing,
  Bot,
  Building2,
  Check,
  Copy,
  Cpu,
  Database,
  FileText,
  Globe,
  HardDrive,
  MapPin,
  Radar,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { DEMO_LOCATION_STATS, DEMO_TREND_SERIES } from '../data/mockData';
import { CrisisScoreBadge } from './CrisisBadge';

export function OverviewSection({
  summary,
  health,
  articles,
  onSelectView,
  onOpenLogin,
  onSelectArticle,
  user,
}) {
  const [copiedCmd, setCopiedCmd] = useState('');

  const handleCopy = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCmd(id);
      setTimeout(() => setCopiedCmd(''), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const pipelineSteps = [
    {
      node: 'Node 1',
      title: 'Thu thập RSS đa luồng',
      desc: 'Cron 5 phút/lần quét 15+ báo lớn, lọc trùng SHA-256 qua SQLite.',
      icon: Globe,
      badge: 'node1-collector',
    },
    {
      node: 'Node 2',
      title: 'Lưu trữ & Hàng đợi DLQ',
      desc: 'PostgreSQL 16 + Redis Queue + NFS chia sẻ (/srv/news_cluster).',
      icon: Database,
      badge: 'node2-storage',
    },
    {
      node: 'Node 3',
      title: 'AI Cục bộ & Gemini',
      desc: 'Ollama 3B chấm điểm & địa bàn; Gemini thẩm định & soạn .md (>=8).',
      icon: Cpu,
      badge: 'node3-ai',
    },
    {
      node: 'Node 4',
      title: 'Web Portal & Bot 2 chiều',
      desc: 'Nginx + FastAPI Docker + Cloudflare Tunnel + Telegram & ntfy.',
      icon: Server,
      badge: 'node4-gateway',
    },
    {
      node: 'Node 5',
      title: 'Giám sát & An ninh',
      desc: 'Prometheus, Grafana, Loki gom log 5 node & Audit Kali Linux.',
      icon: ShieldCheck,
      badge: 'node5-monitor',
    },
  ];

  const featuredDemoArticles = articles.filter((a) => a.crisis_score >= 7).slice(0, 3);

  return (
    <div className="space-y-12 pb-12">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 py-14 text-white sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #3b82f6 0%, transparent 45%), radial-gradient(circle at 80% 70%, #f59e0b 0%, transparent 40%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-200">
                <Radar className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <span>Cụm 5 Máy chủ Ubuntu Server · Tailscale Mesh · AI Cục bộ</span>
              </div>

              <h1 className="font-heading text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-[2.6rem]">
                Cảnh báo sớm Sự cố Đô thị &amp; Khủng hoảng Truyền thông Thời gian thực
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-300">
                Hệ thống tự động thu thập tin tức báo chí mỗi 5 phút, sử dụng mô hình ngôn ngữ cục bộ{' '}
                <strong className="text-white">Ollama (crisis-analyzer)</strong> kết hợp thẩm định chéo{' '}
                <strong className="text-white">Gemini API</strong> để phân luồng cảnh báo cho hai đối tượng:{' '}
                <span className="text-amber-300">Người dân / Vận tải</span> và{' '}
                <span className="text-blue-300">Bộ phận PR / Quản trị tổ chức</span>.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectView('urban')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-sm transition-colors duration-200 hover:bg-amber-400"
                >
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span>Mở Radar Đô thị (Công khai)</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => (user ? onSelectView('pr') : onOpenLogin())}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-600 bg-slate-800/80 px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:border-slate-400 hover:bg-slate-800"
                >
                  <Building2 className="h-4 w-4 text-blue-400" aria-hidden="true" />
                  <span>{user ? 'Vào Không gian Giám sát PR' : 'Đăng nhập Bộ phận PR / Admin'}</span>
                </button>
              </div>
            </div>

            {/* Live Hero Telemetry Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-700/80 bg-slate-800/70 p-6 shadow-xl backdrop-blur-xs">
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-heading text-sm font-semibold text-slate-100">
                    Số liệu Vận hành Trực quan
                  </span>
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-xs text-emerald-300">
                    DLQ: {summary.dlq_count} lỗi
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-3.5">
                    <p className="text-xs text-slate-400">Tổng bài đã thu thập</p>
                    <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-white">
                      {summary.total_articles}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-3.5">
                    <p className="text-xs text-slate-400">Cảnh báo (&ge; 7 điểm)</p>
                    <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-amber-400">
                      {summary.crisis_count}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-3.5">
                    <p className="text-xs text-slate-400">Tốc độ AI Local TB</p>
                    <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-blue-300">
                      {summary.avg_local_latency_sec}s
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-3.5">
                    <p className="text-xs text-slate-400">Thẩm định Gemini API</p>
                    <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-emerald-300">
                      {summary.avg_cloud_latency_sec}s
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-700 pt-3 text-xs text-slate-300">
                  <span>Kênh đẩy cảnh báo nhanh:</span>
                  <a
                    href="https://ntfy.sh/nhom7_crisis_alert_2026"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-amber-300 underline hover:text-amber-200"
                  >
                    ntfy.sh/nhom7_crisis_alert_2026
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Path Selection: Đối tượng sử dụng ("Bạn là ai?") */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="font-heading text-2xl font-bold text-slate-900">
            1. Đối tượng sử dụng &amp; Phân luồng Dịch vụ
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Hệ thống dùng chung 1 lõi thu thập &amp; suy luận AI nhưng tách rạch ròi 2 trải nghiệm để không gây nhiễu thông tin.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Persona A: Urban Safety */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-md">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-lg bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                  <MapPin className="h-4 w-4 text-amber-700" aria-hidden="true" />
                  <span>Công khai · Không cần tài khoản</span>
                </span>
                <span className="font-mono text-xs text-slate-500">channel: URBAN_SAFETY</span>
              </div>
              <h3 className="font-heading text-lg font-bold text-slate-900">
                Người dân đi làm, Tài xế &amp; Đội điều hành Vận tải
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Tra cứu nhanh các điểm <strong>cháy nổ, tai nạn giao thông, ngập lụt, ngộ độc thực phẩm</strong> theo đúng
                Tỉnh/Thành phố hoặc tuyến đường (Quốc lộ 51, TP.HCM, Hà Nội, Ninh Bình...).
              </p>
              <ul className="mt-4 space-y-1.5 text-sm text-slate-700">
                <li>• Lưu khu vực quen thuộc ngay trên trình duyệt (<code className="font-mono text-xs">localStorage</code>).</li>
                <li>• Nhận thông báo tức thời đúng tuyến đường qua Telegram <code className="font-mono text-xs">/theodoi</code>.</li>
              </ul>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onSelectView('urban')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-amber-500 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-900 transition-colors hover:bg-amber-100"
              >
                <span>Truy cập Radar Đô thị ngay</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Persona B: PR Crisis */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-md">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-lg bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-900">
                  <ShieldCheck className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  <span>Phân quyền · Role: analyst / admin</span>
                </span>
                <span className="font-mono text-xs text-slate-500">channel: BRAND_PR</span>
              </div>
              <h3 className="font-heading text-lg font-bold text-slate-900">
                Phòng Truyền thông (PR), Ban Lãnh đạo &amp; Quản trị viên
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Phát hiện sớm tin xấu nhắm vào thương hiệu, sản phẩm, cơ quan hoặc ngành nghề trọng điểm; truy cập{' '}
                <strong>Dự thảo Thông cáo phản hồi (.md)</strong> do Gemini soạn thảo.
              </p>
              <ul className="mt-4 space-y-1.5 text-sm text-slate-700">
                <li>• Quy trình xử lý khép kín: <em>Nhận xử lý (ACK) → Đã xong (RESOLVED) / Báo nhầm</em>.</li>
                <li>• Tài khoản nội bộ được Admin cấp phát — không mở tự đăng ký công khai.</li>
              </ul>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => (user ? onSelectView('pr') : onOpenLogin())}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-blue-800 bg-blue-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-900"
              >
                <span>{user ? 'Mở Bảng điều hành PR' : 'Đăng nhập để xem Demo PR'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Kiến trúc 5 Node & Luồng xử lý End-to-End */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-bold text-slate-900">
              2. Kiến trúc Cụm 5 Máy chủ Ubuntu &amp; Luồng Vận hành
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Mỗi Node đảm nhiệm một mắt xích độc lập qua mạng riêng ảo Tailscale Mesh VPN (<code className="font-mono text-xs">100.64.0.0/10</code>).
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-xs text-slate-700">
            <HardDrive className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
            <span>NFS SetGID 2770 · umask 0002</span>
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {pipelineSteps.map((step, idx) => {
            const Icon = step.icon;
            const nodeStatus = health.nodes?.find((n) => n.hostname === step.badge);
            return (
              <div
                key={step.node}
                className="relative rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-800">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-green-800">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-600" aria-hidden="true" />
                    {nodeStatus?.status === 'online' ? 'ONLINE' : 'READY'}
                  </span>
                </div>
                <p className="font-mono text-xs font-semibold text-blue-700">
                  0{idx + 1}. {step.node}
                </p>
                <h3 className="mt-1 font-heading text-sm font-bold text-slate-900">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{step.desc}</p>
                <p className="mt-3 border-t border-slate-100 pt-2 font-mono text-[11px] text-slate-500">
                  {step.badge}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Hướng dẫn sử dụng cụ thể (Step-by-step Onboarding) */}
      <section id="huong-dan" className="scroll-mt-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="mb-6">
            <h2 className="font-heading text-2xl font-bold text-slate-900">
              3. Hướng dẫn Sử dụng Nhanh (3 Bước)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Làm theo đúng quy trình dưới đây để khai thác tối đa Web Portal và Telegram Bot cảnh báo.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Guide Citizen */}
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="flex items-center gap-2 font-heading text-base font-bold text-slate-900">
                <BellRing className="h-5 w-5 text-amber-600" aria-hidden="true" />
                <span>Dành cho Người dân &amp; Vận tải (Công khai)</span>
              </h3>
              <ol className="space-y-3 text-sm text-slate-700">
                <li>
                  <strong>Bước 1 — Lọc theo tuyến đường / tỉnh thành:</strong> Vào tab{' '}
                  <button
                    type="button"
                    onClick={() => onSelectView('urban')}
                    className="cursor-pointer font-semibold text-blue-700 underline"
                  >
                    Radar Đô thị
                  </button>
                  , chọn địa bàn (vd: <em>Đồng Nai, TP.HCM</em>) và loại sự cố cần theo dõi.
                </li>
                <li>
                  <strong>Bước 2 — Lưu bộ lọc cá nhân:</strong> Bấm nút <em>&ldquo;Lưu khu vực mặc định&rdquo;</em> để lần
                  sau mở trang tự động lọc sẵn, không cần đăng ký tài khoản.
                </li>
                <li>
                  <strong>Bước 3 — Nhận cảnh báo đẩy qua Telegram / ntfy:</strong> Gửi lệnh sau tới Bot Telegram của
                  nhóm để chỉ nhận tin đúng khu vực bạn quan tâm:
                </li>
              </ol>

              <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-300 bg-slate-900 px-3.5 py-2.5 text-xs text-slate-100">
                <code className="font-mono">/theodoi Đồng Nai</code>
                <button
                  type="button"
                  onClick={() => handleCopy('/theodoi Đồng Nai', 'cmd-urban')}
                  className="inline-flex cursor-pointer items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[11px] text-amber-300 hover:bg-slate-700"
                >
                  {copiedCmd === 'cmd-urban' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedCmd === 'cmd-urban' ? 'Đã copy' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* Guide PR / Admin */}
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="flex items-center gap-2 font-heading text-base font-bold text-slate-900">
                <FileText className="h-5 w-5 text-blue-700" aria-hidden="true" />
                <span>Dành cho Bộ phận PR &amp; Quản trị viên</span>
              </h3>
              <ol className="space-y-3 text-sm text-slate-700">
                <li>
                  <strong>Bước 1 — Cấu hình từ khóa nhạy cảm (Admin):</strong> Đăng nhập tài khoản <code className="font-mono text-xs">admin</code>, vào{' '}
                  <em>Quản trị</em> thêm từ khóa thương hiệu (<code className="font-mono text-xs">BRAND</code>) và ngưỡng báo động.
                </li>
                <li>
                  <strong>Bước 2 — Mở Dự thảo Thông cáo từ Gemini (Analyst/Admin):</strong> Với tin mức &ge; 8, bấm vào bài ở tab{' '}
                  <em>Giám sát PR</em> để đọc hoặc copy bản dự thảo <code className="font-mono text-xs">.md</code> từ kho NFS.
                </li>
                <li>
                  <strong>Bước 3 — Cập nhật vòng đời sự cố &amp; Quản trị qua Telegram:</strong> Bấm{' '}
                  <em>Nhận xử lý / Đã xử lý / Báo động giả</em> hoặc dùng các lệnh Admin trên Telegram:
                </li>
              </ol>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-300 bg-slate-900 px-3.5 py-2.5 text-xs text-slate-100">
                <span className="inline-flex items-center gap-2 font-mono">
                  <Bot className="h-4 w-4 text-blue-400" aria-hidden="true" />
                  <span>/status · /crisis · /retry_dlq · /set_threshold 7</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('/status', 'cmd-admin')}
                  className="inline-flex cursor-pointer items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[11px] text-amber-300 hover:bg-slate-700"
                >
                  {copiedCmd === 'cmd-admin' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedCmd === 'cmd-admin' ? 'Đã copy' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Demo Kết quả Trực quan (Charts + Sample Cards) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-bold text-slate-900">
              4. Demo Kết quả Phân tích Trực quan
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Biểu đồ xu hướng bài báo theo thời gian thực và top các địa bàn đang ghi nhận cảnh báo cao.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-900">
            <Sparkles className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <span>Sắc thái: {summary.sentiment_breakdown.negative}% Tiêu cực · {summary.sentiment_breakdown.neutral}% Trung lập · {summary.sentiment_breakdown.positive}% Tích cực</span>
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Trend Chart */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-base font-bold text-slate-900">
                Xu hướng Tin tức &amp; Ca Khủng hoảng theo Giờ
              </h3>
              <span className="font-mono text-xs text-slate-500">Tổng tin vs Điểm &ge; 7</span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={DEMO_TREND_SERIES} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="time" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      borderColor: '#E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="total"
                    name="Tổng bài thu thập"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#totalGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="crisis"
                    name="Ca khủng hoảng (>=7)"
                    stroke="#DC2626"
                    strokeWidth={2.5}
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Location Bar Chart */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-base font-bold text-slate-900">
                Top Địa bàn Cảnh báo
              </h3>
              <span className="font-mono text-xs text-slate-500">Theo location</span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DEMO_LOCATION_STATS} layout="vertical" margin={{ top: 4, right: 16, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis dataKey="name" type="category" width={78} tick={{ fontSize: 12, fill: '#0F172A' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      borderColor: '#E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" name="Số sự cố" fill="#1E40AF" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Sample Interactive Cards */}
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {featuredDemoArticles.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => onSelectArticle(art)}
              className="flex cursor-pointer flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left shadow-xs transition-shadow duration-200 hover:border-blue-300 hover:shadow-md"
            >
              <div>
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <CrisisScoreBadge score={art.crisis_score} workflowStatus={art.workflow_status} />
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-600">
                    <MapPin className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                    {art.location}
                  </span>
                </div>
                <h3 className="font-heading text-sm font-bold leading-snug text-slate-900">
                  {art.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {art.risk_summary}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="font-medium text-slate-700">{art.source_name}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-blue-700">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  Xem phân tích
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
