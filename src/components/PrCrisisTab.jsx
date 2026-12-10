import { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  FileText,
  Lock,
  ShieldAlert,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { CrisisScoreBadge, WorkflowBadge } from './CrisisBadge';

export function PrCrisisTab({ articles, user, onOpenLogin, onSelectArticle, onChangeWorkflow }) {
  const [workflowFilter, setWorkflowFilter] = useState('ALL');
  const [minRelevance, setMinRelevance] = useState(0);

  const canAccessPr = user && (user.role === 'admin' || user.role === 'analyst');

  const prArticles = useMemo(() => {
    return articles.filter((a) => {
      const isPrRelevant =
        a.alert_channel === 'BRAND_PR' ||
        a.alert_channel === 'BOTH' ||
        a.brand_relevance >= 4 ||
        a.cloud_verified;
      if (!isPrRelevant) return false;
      if (workflowFilter !== 'ALL' && a.workflow_status !== workflowFilter) return false;
      if (a.brand_relevance < minRelevance) return false;
      return true;
    });
  }, [articles, workflowFilter, minRelevance]);

  const counts = useMemo(() => {
    const base = { OPEN: 0, ACK: 0, RESOLVED: 0, FALSE_POSITIVE: 0 };
    for (const a of articles) {
      if (a.alert_channel === 'BRAND_PR' || a.alert_channel === 'BOTH' || a.cloud_verified) {
        if (base[a.workflow_status] !== undefined) base[a.workflow_status] += 1;
      }
    }
    return base;
  }, [articles]);

  if (!canAccessPr) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-800">
            <Lock className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">
            Khu vực Giám sát Khủng hoảng PR Nội bộ
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
            Khu vực này chứa <strong>Dự thảo Thông cáo báo chí (.md)</strong> do Gemini API soạn thảo và bảng điều phối
            xử lý khủng hoảng tổ chức. Vui lòng đăng nhập bằng tài khoản{' '}
            <code className="font-mono font-semibold text-blue-800">analyst</code> hoặc{' '}
            <code className="font-mono font-semibold text-blue-800">admin</code> do Quản trị viên cấp.
          </p>
          <button
            type="button"
            onClick={onOpenLogin}
            className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400"
          >
            <Building2 className="h-4 w-4" aria-hidden="true" />
            <span>Đăng nhập Bộ phận PR / Admin</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-900">
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            Không gian PR &amp; Phản ứng Nhanh ({user.role})
          </span>
          <h1 className="mt-1.5 font-heading text-2xl font-bold text-slate-900">
            Giám sát Khủng hoảng Thương hiệu &amp; Dự thảo Thông cáo
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Theo dõi các tin ảnh hưởng tổ chức/ngành khớp <code className="font-mono text-xs">watch_keywords</code>, đọc
            dự thảo Gemini (.md) và cập nhật trạng thái xử lý sự cố.
          </p>
        </div>
      </div>

      {/* Workflow KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-amber-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-600">Chờ tiếp nhận (OPEN)</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-700">{counts.OPEN}</p>
        </div>
        <div className="rounded-xl border border-blue-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-600">Đang xác minh (ACK)</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-blue-700">{counts.ACK}</p>
        </div>
        <div className="rounded-xl border border-green-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-600">Đã xử lý (RESOLVED)</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-green-700">{counts.RESOLVED}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-600">Báo động giả</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-600">{counts.FALSE_POSITIVE}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'ALL', label: 'Tất cả' },
            { id: 'OPEN', label: 'Chờ xử lý' },
            { id: 'ACK', label: 'Đang xác minh' },
            { id: 'RESOLVED', label: 'Đã xử lý' },
            { id: 'FALSE_POSITIVE', label: 'Báo động giả' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setWorkflowFilter(btn.id)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                workflowFilter === btn.id
                  ? 'bg-slate-900 text-amber-400'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="pr-relevance" className="font-semibold text-slate-700">
            Liên quan thương hiệu tối thiểu:
          </label>
          <select
            id="pr-relevance"
            value={minRelevance}
            onChange={(e) => setMinRelevance(Number(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
          >
            <option value={0}>Mọi mức (0+)</option>
            <option value={4}>Trung bình trở lên (4+)</option>
            <option value={7}>Liên quan trực tiếp (7+)</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <h2 id="pr-table-caption" className="flex items-center gap-2 font-heading text-base font-bold text-slate-900">
            <ShieldAlert className="h-5 w-5 text-blue-800" aria-hidden="true" />
            <span>Hồ sơ Khủng hoảng &amp; Thông cáo Phản hồi</span>
          </h2>
          <span className="font-mono text-xs text-slate-500">{prArticles.length} hồ sơ</span>
        </div>

        {prArticles.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-600">
            Không có hồ sơ khủng hoảng nào khớp bộ lọc hiện tại.
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="pr-table-caption"
            className="table-wrapper responsive-stacked max-h-[560px]"
          >
            <table className="text-left text-sm">
              <thead className="bg-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="border-b border-slate-200 px-4 py-3">Rủi ro</th>
                  <th className="border-b border-slate-200 px-4 py-3">Đối tượng / Tin bài</th>
                  <th className="border-b border-slate-200 px-4 py-3">Liên quan PR</th>
                  <th className="border-b border-slate-200 px-4 py-3">Trạng thái</th>
                  <th className="border-b border-slate-200 px-4 py-3">Dự thảo &amp; Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {prArticles.map((art) => (
                  <tr key={art.id} className="transition-colors hover:bg-slate-50">
                    <td data-label="Rủi ro" className="whitespace-nowrap px-4 py-3.5 align-top">
                      <CrisisScoreBadge score={art.crisis_score} workflowStatus={art.workflow_status} />
                    </td>
                    <td data-label="Tin bài" className="px-4 py-3.5 align-top">
                      <p className="font-heading font-semibold text-slate-900">{art.title}</p>
                      <p className="mt-1 text-xs text-slate-600">
                        {art.target_entity ? `Đối tượng: ${art.target_entity} · ` : ''}
                        {art.source_name}
                      </p>
                    </td>
                    <td data-label="Liên quan PR" className="whitespace-nowrap px-4 py-3.5 align-top font-mono text-xs font-semibold text-blue-800">
                      {art.brand_relevance}/10
                    </td>
                    <td data-label="Trạng thái" className="whitespace-nowrap px-4 py-3.5 align-top">
                      <div className="space-y-1">
                        <WorkflowBadge status={art.workflow_status} />
                        {art.handled_by && (
                          <p className="font-mono text-[11px] text-slate-500">bởi {art.handled_by}</p>
                        )}
                      </div>
                    </td>
                    <td data-label="Thao tác" className="whitespace-nowrap px-4 py-3.5 align-top">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectArticle(art)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-800"
                        >
                          {art.cloud_verified ? (
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{art.cloud_verified ? 'Đọc Dự thảo .md' : 'Chi tiết'}</span>
                        </button>
                        <button
                          type="button"
                          title="Nhận xử lý"
                          onClick={() => onChangeWorkflow(art.id, 'ACK')}
                          className="cursor-pointer rounded-lg border border-blue-200 bg-blue-50 p-1.5 text-blue-800 hover:bg-blue-100"
                        >
                          <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          title="Đánh dấu Đã xử lý"
                          onClick={() => onChangeWorkflow(art.id, 'RESOLVED')}
                          className="cursor-pointer rounded-lg border border-green-200 bg-green-50 p-1.5 text-green-800 hover:bg-green-100"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          title="Đánh dấu Báo động giả"
                          onClick={() => onChangeWorkflow(art.id, 'FALSE_POSITIVE')}
                          className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100"
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
