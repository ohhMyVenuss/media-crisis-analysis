import { useEffect, useState } from 'react';
import { adminRequest } from '../../services/api';

const GROUP_LABELS = [
  { code: 'BRAND', label: 'Thương hiệu' },
  { code: 'COMPETITOR', label: 'Đối thủ' },
  { code: 'INDUSTRY_RISK', label: 'Rủi ro ngành' },
  { code: 'AREA', label: 'Địa bàn' },
];

export function PrKeywordsDrawer({ open, user, keywords, onChangeKeywords, onClose }) {
  const isAdmin = user?.role === 'admin';
  const [newKeyword, setNewKeyword] = useState('');
  const [newGroup, setNewGroup] = useState('BRAND');
  const [newThreshold, setNewThreshold] = useState(7);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const notify = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 2500);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!isAdmin || !newKeyword.trim()) return;
    const payload = {
      keyword: newKeyword.trim(),
      keyword_type: newGroup,
      threshold: Number(newThreshold),
      weight: Number(newThreshold) >= 8 ? 5 : 4,
      is_active: true,
    };
    await adminRequest('/api/admin/keywords', 'POST', payload);
    onChangeKeywords((prev) => [...prev, { id: Date.now(), ...payload }]);
    setNewKeyword('');
    notify(`Đã thêm từ khóa "${payload.keyword}" (${newGroup}).`);
  };

  const handleToggle = async (kw) => {
    if (!isAdmin) return;
    const nextState = !kw.is_active;
    await adminRequest(`/api/admin/keywords/${kw.id}`, 'PUT', { is_active: nextState });
    onChangeKeywords((prev) =>
      prev.map((item) => (item.id === kw.id ? { ...item, is_active: nextState } : item))
    );
  };

  const handleDelete = async (id) => {
    if (!isAdmin) return;
    await adminRequest(`/api/admin/keywords/${id}`, 'DELETE');
    onChangeKeywords((prev) => prev.filter((item) => item.id !== id));
    notify('Đã xóa từ khóa giám sát.');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-[#123458]/35" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="keywords-drawer-title"
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl"
      >
        <div className="bg-[#123458] px-6 py-5 text-white">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#85C79A]">
              UC-01 · WATCH_KEYWORDS
            </span>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-white hover:bg-white/10"
            >
              Đóng ×
            </button>
          </div>
          <h2 id="keywords-drawer-title" className="mt-2 font-heading text-lg font-bold">
            Danh mục Từ khóa Giám sát Đa thực thể ({keywords.length})
          </h2>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
          {isAdmin ? (
            <form onSubmit={handleAdd} className="space-y-3 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4">
              <p className="text-xs font-bold text-[#123458]">Thêm từ khóa giám sát mới</p>
              <div className="grid gap-2.5 sm:grid-cols-12">
                <input
                  type="text"
                  required
                  aria-label="Tên từ khóa mới"
                  placeholder="vd: tên thương hiệu, đối thủ..."
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#123458] sm:col-span-5"
                />
                <select
                  aria-label="Nhóm thực thể"
                  value={newGroup}
                  onChange={(e) => setNewGroup(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-[#123458] sm:col-span-3"
                >
                  {GROUP_LABELS.map((g) => (
                    <option key={g.code} value={g.code}>
                      {g.label} ({g.code})
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Ngưỡng điểm kích hoạt"
                  value={newThreshold}
                  onChange={(e) => setNewThreshold(Number(e.target.value))}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 font-mono text-xs text-[#123458] sm:col-span-2"
                >
                  {[6, 7, 8, 9, 10].map((v) => (
                    <option key={v} value={v}>
                      ≥ {v}đ
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-[#123458] px-3 py-2 text-xs font-semibold text-white hover:bg-[#4E8D9C] sm:col-span-2"
                >
                  Thêm
                </button>
              </div>
              {feedback && (
                <p className="rounded-lg bg-[#85C79A]/25 px-3 py-1.5 text-xs font-semibold text-[#123458]">
                  {feedback}
                </p>
              )}
            </form>
          ) : (
            <div className="rounded-2xl border border-[#4E8D9C]/35 bg-[#4E8D9C]/10 px-4 py-3 text-xs font-medium text-[#123458]">
              Chế độ xem · Chỉ Quản trị viên mới có quyền chỉnh sửa danh sách từ khóa
            </div>
          )}

          {/* 4 Groups */}
          {GROUP_LABELS.map((group) => {
            const list = keywords.filter((k) => k.keyword_type === group.code);
            return (
              <div key={group.code} className="rounded-2xl border border-slate-200/80 bg-white p-4">
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-heading text-sm font-bold text-[#123458]">{group.label}</span>
                    <span className="font-mono text-[10px] text-slate-400">{group.code}</span>
                  </div>
                  <span className="font-mono text-xs text-[#475569] tabular-nums">{list.length} mục</span>
                </div>

                {list.length === 0 ? (
                  <p className="text-xs text-slate-400">Chưa có từ khóa nào trong nhóm này.</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {list.map((kw) => (
                      <li key={kw.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              kw.is_active ? 'bg-[#85C79A]' : 'bg-slate-300'
                            }`}
                            aria-hidden="true"
                          />
                          <span className={`font-semibold ${kw.is_active ? 'text-[#123458]' : 'text-slate-400 line-through'}`}>
                            {kw.keyword}
                          </span>
                          <span className="rounded bg-[#F1F5F9] px-2 py-0.5 font-mono text-[10px] text-[#475569] tabular-nums">
                            Ngưỡng ≥ {kw.threshold || 7}đ
                          </span>
                        </div>

                        {isAdmin && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggle(kw)}
                              className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                kw.is_active
                                  ? 'bg-[#85C79A]/30 text-[#123458]'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {kw.is_active ? 'Đang bật' : 'Tạm tắt'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(kw.id)}
                              className="cursor-pointer rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-[#475569] hover:border-[#C18652] hover:text-[#123458]"
                            >
                              Xóa
                            </button>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
