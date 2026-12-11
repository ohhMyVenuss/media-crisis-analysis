import { useEffect, useState } from 'react';
import {
  Plus,
  RefreshCw,
  RotateCcw,
  Server,
  Settings,
  ShieldAlert,
  Tag,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { adminRequest, loadAdminResources } from '../services/api';

export function AdminTab({ user, health, summary, onOpenLogin }) {
  const [sources, setSources] = useState([]);
  const [keywords, setKeywords] = useState([]);
  const [settings, setSettings] = useState({
    crisis_alert_threshold: '7',
    cloud_verify_threshold: '8',
    collector_interval_min: '5',
  });
  const [users, setUsers] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');

  // Forms
  const [newRssName, setNewRssName] = useState('');
  const [newRssUrl, setNewRssUrl] = useState('');
  const [newKeyword, setNewKeyword] = useState('');
  const [newKwWeight, setNewKwWeight] = useState(4);
  const [newKwType, setNewKwType] = useState('BRAND');
  const [newUsername, setNewUsername] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserRole, setNewUserRole] = useState('analyst');

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (!isAdmin) return;
    loadAdminResources()
      .then((res) => {
        setSources(res.sources);
        setKeywords(res.keywords);
        setSettings(res.settings);
        setUsers(res.users);
      })
      .catch(() => {});
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#C18652]/40 bg-white p-8 shadow-sm">
          <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-[#C18652]" aria-hidden="true" />
          <h1 className="font-heading text-xl font-bold text-[#123458]">
            Chỉ Quản trị viên (role: admin) mới được truy cập
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Tài khoản <code className="font-mono">{user ? user.role : 'public'}</code> bị giới hạn quyền thay đổi hạ tầng,
            nguồn RSS, từ khóa và ngưỡng báo động (tránh leo thang đặc quyền).
          </p>
          {!user && (
            <button
              type="button"
              onClick={onOpenLogin}
              className="mt-5 cursor-pointer rounded-lg bg-[#C18652] px-5 py-2 text-sm font-semibold text-white hover:bg-[#C18652]/90"
            >
              Đăng nhập Admin
            </button>
          )}
        </div>
      </div>
    );
  }

  const notify = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleAddSource = async (e) => {
    e.preventDefault();
    if (!newRssName.trim() || !newRssUrl.trim()) return;
    await adminRequest('/api/admin/sources', 'POST', { name: newRssName.trim(), rss_url: newRssUrl.trim() });
    setSources((prev) => [
      ...prev,
      { id: Date.now(), name: newRssName.trim(), rss_url: newRssUrl.trim(), is_active: true },
    ]);
    setNewRssName('');
    setNewRssUrl('');
    notify('Đã thêm nguồn RSS mới.');
  };

  const handleDeleteSource = async (id) => {
    await adminRequest(`/api/admin/sources/${id}`, 'DELETE');
    setSources((prev) => prev.filter((s) => s.id !== id));
    notify('Đã xóa nguồn RSS.');
  };

  const handleAddKeyword = async (e) => {
    e.preventDefault();
    if (!newKeyword.trim()) return;
    const payload = {
      keyword: newKeyword.trim(),
      weight: Number(newKwWeight),
      keyword_type: newKwType,
    };
    await adminRequest('/api/admin/keywords', 'POST', payload);
    setKeywords((prev) => [...prev, { id: Date.now(), ...payload, is_active: true }]);
    setNewKeyword('');
    notify(`Đã thêm từ khóa (${newKwType}).`);
  };

  const handleDeleteKeyword = async (id) => {
    await adminRequest(`/api/admin/keywords/${id}`, 'DELETE');
    setKeywords((prev) => prev.filter((k) => k.id !== id));
    notify('Đã xóa từ khóa.');
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await adminRequest('/api/admin/settings', 'PUT', settings);
    notify('Đã cập nhật ngưỡng hệ thống.');
  };

  const handleRetryDlq = async () => {
    await adminRequest('/api/admin/dlq/retry', 'POST');
    notify('Đã gửi lệnh đẩy lại toàn bộ bản tin từ DLQ sang hàng đợi xử lý.');
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUsername.trim() || newUserPass.length < 6) return;
    await adminRequest('/api/admin/users', 'POST', {
      username: newUsername.trim(),
      password: newUserPass,
      role: newUserRole,
    });
    setUsers((prev) => [
      ...prev,
      {
        id: Date.now(),
        username: newUsername.trim(),
        role: newUserRole,
        created_at: new Date().toISOString(),
      },
    ]);
    setNewUsername('');
    setNewUserPass('');
    notify(`Đã cấp tài khoản ${newUsername.trim()} (${newUserRole}).`);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#123458] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#C18652]">
            <Settings className="h-3.5 w-3.5" aria-hidden="true" />
            Admin Control Panel
          </span>
          <h1 className="mt-1.5 font-heading text-2xl font-bold text-[#123458]">
            Quản trị Hạ tầng 5 Node, Từ khóa &amp; Phân quyền
          </h1>
        </div>

        <button
          type="button"
          onClick={handleRetryDlq}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#C18652]/40 bg-[#C18652]/15 px-4 py-2 text-xs font-semibold text-[#123458] hover:bg-[#C18652]/25"
        >
          <RotateCcw className="h-4 w-4 text-[#C18652]" aria-hidden="true" />
          <span>Retry DLQ ({summary.dlq_count} tin lỗi)</span>
        </button>
      </div>

      {statusMsg && (
        <div role="status" className="rounded-xl border border-[#85C79A]/50 bg-[#85C79A]/25 px-4 py-2.5 text-sm font-medium text-[#123458]">
          {statusMsg}
        </div>
      )}

      {/* 1. 5-Node Health Matrix */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <h2 className="mb-4 flex items-center gap-2 font-heading text-base font-bold text-[#123458]">
          <Server className="h-5 w-5 text-[#4E8D9C]" aria-hidden="true" />
          <span>Trạng thái Cụm 5 Node Ubuntu</span>
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {health.nodes.map((node) => (
            <div key={node.id} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#123458]">{node.hostname}</span>
                <span className="rounded-full bg-[#85C79A]/25 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#123458]">
                  {node.status.toUpperCase()}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#475569]">{node.role}</p>
              <p className="mt-2 font-mono text-[11px] text-[#475569]">
                {node.ip} · {node.latency_ms}ms
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Settings + Create Analyst User */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSaveSettings} className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <h2 className="mb-4 flex items-center gap-2 font-heading text-base font-bold text-[#123458]">
            <RefreshCw className="h-5 w-5 text-[#4E8D9C]" aria-hidden="true" />
            <span>Ngưỡng Báo động &amp; Chu kỳ Thu thập</span>
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="set-alert" className="mb-1 block text-xs font-semibold text-[#475569]">
                Ngưỡng bắn Telegram (1-10)
              </label>
              <input
                id="set-alert"
                type="number"
                min={1}
                max={10}
                value={settings.crisis_alert_threshold}
                onChange={(e) => setSettings({ ...settings, crisis_alert_threshold: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm text-[#123458]"
              />
            </div>
            <div>
              <label htmlFor="set-cloud" className="mb-1 block text-xs font-semibold text-[#475569]">
                Ngưỡng gọi Gemini (1-10)
              </label>
              <input
                id="set-cloud"
                type="number"
                min={1}
                max={10}
                value={settings.cloud_verify_threshold}
                onChange={(e) => setSettings({ ...settings, cloud_verify_threshold: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm text-[#123458]"
              />
            </div>
            <div>
              <label htmlFor="set-interval" className="mb-1 block text-xs font-semibold text-[#475569]">
                Chu kỳ Cron (phút)
              </label>
              <input
                id="set-interval"
                type="number"
                min={1}
                max={60}
                value={settings.collector_interval_min}
                onChange={(e) => setSettings({ ...settings, collector_interval_min: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm text-[#123458]"
              />
            </div>
          </div>
          <button
            type="submit"
            className="mt-4 cursor-pointer rounded-lg bg-[#123458] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4E8D9C]"
          >
            Lưu cấu hình
          </button>
        </form>

        {/* Create Analyst Account */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <h2 className="mb-4 flex items-center gap-2 font-heading text-base font-bold text-[#123458]">
            <Users className="h-5 w-5 text-[#4E8D9C]" aria-hidden="true" />
            <span>Cấp tài khoản Chuyên viên PR (Không mở tự đăng ký)</span>
          </h2>
          <form onSubmit={handleCreateUser} className="grid gap-2 sm:grid-cols-4">
            <input
              type="text"
              required
              minLength={3}
              aria-label="Tên đăng nhập mới"
              placeholder="Username"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#123458]"
            />
            <input
              type="password"
              required
              minLength={6}
              aria-label="Mật khẩu mới"
              placeholder="Mật khẩu (>=6)"
              value={newUserPass}
              onChange={(e) => setNewUserPass(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#123458]"
            />
            <select
              aria-label="Vai trò tài khoản"
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-xs text-[#123458]"
            >
              <option value="analyst">analyst (PR)</option>
              <option value="admin">admin</option>
            </select>
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#C18652] px-3 py-2 text-xs font-semibold text-white hover:bg-[#C18652]/90"
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cấp TK</span>
            </button>
          </form>

          <div className="mt-3 flex flex-wrap gap-2">
            {users.map((u) => (
              <span
                key={u.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 font-mono text-xs text-[#475569]"
              >
                <strong className="text-[#123458]">{u.username}</strong>
                <span className="rounded bg-[#4E8D9C]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#123458]">
                  {u.role}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 3. CRUD Keywords & RSS Sources */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Watch Keywords */}
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <h2 className="mb-3 flex items-center gap-2 font-heading text-base font-bold text-[#123458]">
            <Tag className="h-5 w-5 text-[#4E8D9C]" aria-hidden="true" />
            <span>Từ khóa Theo dõi (BRAND / AREA)</span>
          </h2>
          <form onSubmit={handleAddKeyword} className="mb-4 flex flex-wrap gap-2">
            <input
              type="text"
              required
              aria-label="Từ khóa mới"
              placeholder="vd: ngộ độc, Quốc lộ 51..."
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              className="min-w-[160px] flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#123458]"
            />
            <select
              aria-label="Phân loại từ khóa"
              value={newKwType}
              onChange={(e) => setNewKwType(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-xs text-[#123458]"
            >
              <option value="BRAND">BRAND (PR)</option>
              <option value="AREA">AREA (Đô thị)</option>
            </select>
            <input
              type="number"
              min={1}
              max={5}
              aria-label="Trọng số 1 đến 5"
              value={newKwWeight}
              onChange={(e) => setNewKwWeight(e.target.value)}
              className="w-16 rounded-lg border border-[#E2E8F0] px-2.5 py-2 font-mono text-xs text-[#123458]"
            />
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#123458] px-3 py-2 text-xs font-semibold text-white hover:bg-[#4E8D9C]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Thêm</span>
            </button>
          </form>

          <ul className="divide-y divide-[#F1F5F9]">
            {keywords.map((kw) => (
              <li key={kw.id} className="flex items-center justify-between py-2 text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      kw.keyword_type === 'AREA'
                        ? 'bg-[#C18652]/15 text-[#123458]'
                        : 'bg-[#4E8D9C]/15 text-[#123458]'
                    }`}
                  >
                    {kw.keyword_type || 'BRAND'}
                  </span>
                  <span className="font-medium text-[#123458]">{kw.keyword}</span>
                  <span className="font-mono text-[#475569]">w={kw.weight}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteKeyword(kw.id)}
                  aria-label={`Xóa từ khóa ${kw.keyword}`}
                  className="cursor-pointer rounded p-1 text-[#475569] hover:bg-[#C18652]/15 hover:text-[#C18652]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* RSS Sources */}
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <h2 className="mb-3 font-heading text-base font-bold text-[#123458]">
            Nguồn báo RSS (Node 1 quét mỗi {settings.collector_interval_min} phút)
          </h2>
          <form onSubmit={handleAddSource} className="mb-4 flex flex-wrap gap-2">
            <input
              type="text"
              required
              aria-label="Tên nguồn báo"
              placeholder="Tên báo"
              value={newRssName}
              onChange={(e) => setNewRssName(e.target.value)}
              className="w-36 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#123458]"
            />
            <input
              type="url"
              required
              aria-label="URL RSS"
              placeholder="https://.../rss"
              value={newRssUrl}
              onChange={(e) => setNewRssUrl(e.target.value)}
              className="min-w-[180px] flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#123458]"
            />
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#123458] px-3 py-2 text-xs font-semibold text-white hover:bg-[#4E8D9C]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Thêm</span>
            </button>
          </form>

          <ul className="divide-y divide-[#F1F5F9]">
            {sources.map((src) => (
              <li key={src.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#123458]">{src.name}</p>
                  <p className="truncate font-mono text-[11px] text-[#475569]">{src.rss_url}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteSource(src.id)}
                  aria-label={`Xóa nguồn ${src.name}`}
                  className="cursor-pointer rounded p-1 text-[#475569] hover:bg-[#C18652]/15 hover:text-[#C18652]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
