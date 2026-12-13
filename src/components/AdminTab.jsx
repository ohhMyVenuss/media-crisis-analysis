import { useEffect, useMemo, useRef, useState } from 'react';
import { DEMO_KEYWORDS, DEMO_SETTINGS, DEMO_SOURCES, DEMO_USERS } from '../data/mockData';
import { PR_DEMO_CLUSTERS } from '../data/prMockData';
import { useResilientPolling } from '../hooks/useResilientPolling';
import {
  adminRequest,
  loadAdminRealtimeMonitor,
  loadAdminResources,
  loadClusterSnapshot,
} from '../services/api';
import { RealtimeMonitorPanel } from './admin/RealtimeMonitorPanel';

const KEYWORD_GROUPS = [
  {
    code: 'BRAND',
    label: 'Thương hiệu',
    badgeCls: 'bg-[#123458]/10 text-[#123458] border border-[#123458]/20',
    defaultWeight: 5,
  },
  {
    code: 'COMPETITOR',
    label: 'Đối thủ cạnh tranh',
    badgeCls: 'bg-[#4E8D9C]/15 text-[#123458] border border-[#4E8D9C]/30',
    defaultWeight: 3,
  },
  {
    code: 'INDUSTRY_RISK',
    label: 'Rủi ro ngành',
    badgeCls: 'bg-[#C18652]/15 text-[#123458] border border-[#C18652]/35',
    defaultWeight: 4,
  },
  {
    code: 'AREA',
    label: 'Địa bàn trọng điểm',
    badgeCls: 'bg-[#85C79A]/25 text-[#123458] border border-[#85C79A]/50',
    defaultWeight: 3,
  },
];

const GROUP_MAP = Object.fromEntries(KEYWORD_GROUPS.map((g) => [g.code, g]));

function formatSyncTime(date = new Date()) {
  return date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function formatSignalTime(isoValue) {
  if (!isoValue) return 'Chưa có biến động';
  const d = new Date(isoValue);
  if (Number.isNaN(d.getTime())) return 'Chưa có biến động';
  const hhmm = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const ddmm = d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
  return `${hhmm} · ${ddmm}`;
}

export function AdminTab({ user, health, summary, articles = [], onOpenLogin, onNavigatePr }) {
  const [activeSection, setActiveSection] = useState('infra');
  const [sources, setSources] = useState([]);
  const [keywords, setKeywords] = useState([]);
  const [settings, setSettings] = useState({
    crisis_alert_threshold: '7',
    cloud_verify_threshold: '8',
    collector_interval_min: '5',
  });
  const [users, setUsers] = useState([]);
  const [fetchedArticles, setFetchedArticles] = useState([]);
  const [dataMode, setDataMode] = useState(import.meta.env.VITE_ENABLE_MOCK === 'true' ? 'demo' : 'live');
  const [lastSyncedTime, setLastSyncedTime] = useState(() => formatSyncTime());
  const [retryingDlq, setRetryingDlq] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Account + 4-group onboarding form
  const [newUsername, setNewUsername] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserRole, setNewUserRole] = useState('analyst');
  const [includeKeywordsOnCreate, setIncludeKeywordsOnCreate] = useState(true);
  const [batchKeywords, setBatchKeywords] = useState({
    BRAND: '',
    COMPETITOR: '',
    INDUSTRY_RISK: '',
    AREA: '',
  });
  const [creatingUser, setCreatingUser] = useState(false);

  // Single keyword CRUD form & filter
  const [kwGroupFilter, setKwGroupFilter] = useState('ALL');
  const [newKeyword, setNewKeyword] = useState('');
  const [newKwWeight, setNewKwWeight] = useState(5);
  const [newKwType, setNewKwType] = useState('BRAND');

  // RSS form
  const [newRssName, setNewRssName] = useState('');
  const [newRssUrl, setNewRssUrl] = useState('');

  // Realtime Monitor state
  const [isMonitorPaused, setIsMonitorPaused] = useState(false);
  const [logSource, setLogSource] = useState('app');
  const [logNode, setLogNode] = useState('all');
  const [logLevel, setLogLevel] = useState('ALL');

  const keywordInputRef = useRef(null);
  const tabsAnchorRef = useRef(null);
  const isAdmin = user?.role === 'admin';
  const allowMock = import.meta.env.VITE_ENABLE_MOCK === 'true';

  const { data: adminResources, syncStatus: adminSyncStatus } = useResilientPolling({
    cacheKey: `ncr_admin_resources_${user?.username || 'admin'}`,
    fetcher: (signal) => loadAdminResources(signal),
    intervalMs: 45000,
    timeoutMs: 13000,
    enabled: isAdmin,
    getSignature: (res) =>
      `${res?.keywords?.length ?? 0}:${res?.sources?.length ?? 0}:${res?.users?.length ?? 0}`,
    initialFallbackData: allowMock
      ? {
          mode: 'demo',
          sources: DEMO_SOURCES,
          keywords: DEMO_KEYWORDS,
          settings: DEMO_SETTINGS,
          users: DEMO_USERS,
        }
      : undefined,
  });

  const {
    data: monitorData,
    syncStatus: monitorSyncStatus,
    isRefreshing: isMonitorRefreshing,
    manualRefresh: manualRefreshMonitor,
  } = useResilientPolling({
    cacheKey: `ncr_admin_monitor_${user?.username || 'admin'}_${logSource}_${logNode}_${logLevel}`,
    fetcher: (signal) =>
      loadAdminRealtimeMonitor({
        source: logSource,
        node: logNode,
        level: logLevel,
        limit: 50,
        signal,
      }),
    intervalMs: 5000,
    timeoutMs: 8000,
    enabled: isAdmin && activeSection === 'monitor' && !isMonitorPaused,
  });

  useEffect(() => {
    if (!adminResources) return;
    setDataMode(adminResources.mode || 'live');
    setSources(adminResources.sources || []);
    setKeywords(adminResources.keywords || []);
    if (adminResources.settings) {
      setSettings(adminResources.settings);
    }
    setUsers(adminResources.users || []);
    setLastSyncedTime(formatSyncTime());
  }, [adminResources]);

  // Silent parallel fetch of articles if parent hasn't populated them yet
  useEffect(() => {
    if (!isAdmin || (articles && articles.length > 0)) return;
    loadClusterSnapshot({ limit: 100 })
      .then((snap) => {
        if (snap?.articles?.length) {
          setFetchedArticles(snap.articles);
        }
      })
      .catch(() => {});
  }, [isAdmin, articles]);

  const effectiveArticles = useMemo(() => {
    if (articles && articles.length > 0) return articles;
    if (fetchedArticles.length > 0) return fetchedArticles;
    return allowMock ? PR_DEMO_CLUSTERS : [];
  }, [articles, fetchedArticles, allowMock]);

  // Extract independent Brand Profiles directly from BRAND keywords in watch_keywords
  const brandList = useMemo(
    () =>
      keywords.filter((k) => (k.keyword_type || 'BRAND').toUpperCase() === 'BRAND'),
    [keywords]
  );

  // Compute per-brand metrics client-side (zero backend change)
  const brandProfiles = useMemo(() => {
    const nowMs = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    return brandList.map((brand) => {
      const needle = String(brand.keyword || '').trim().toLowerCase();
      const matched = needle
        ? effectiveArticles.filter((item) => {
            const matchedKw = String(item.matched_keyword || '').toLowerCase();
            const matchedKws = Array.isArray(item.matched_keywords)
              ? item.matched_keywords.join(' ').toLowerCase()
              : '';
            const entity = String(item.target_entity || '').toLowerCase();
            const title = String(item.title || '').toLowerCase();
            const summaryText = String(item.summary || item.ai_summary || item.risk_summary || '').toLowerCase();
            return (
              matchedKw.includes(needle) ||
              matchedKws.includes(needle) ||
              entity.includes(needle) ||
              title.includes(needle) ||
              summaryText.includes(needle)
            );
          })
        : [];

      let matched24h = 0;
      let highSeverityCount = 0;
      let latestMs = 0;
      let latestIso = null;

      for (const item of matched) {
        const ts = item.collected_at ? new Date(item.collected_at).getTime() : 0;
        if (ts > 0 && nowMs - ts <= dayMs) {
          matched24h += 1;
        }
        const severity = Number(item.brand_relevance ?? item.crisis_score ?? 0);
        if (severity >= 8) {
          highSeverityCount += 1;
        }
        if (ts > latestMs) {
          latestMs = ts;
          latestIso = item.collected_at;
        }
      }

      // If mock timestamps are older than 24h in offline demo mode, show matched count cleanly
      if (matched.length > 0 && matched24h === 0 && dataMode !== 'live') {
        matched24h = matched.length;
      }

      return {
        ...brand,
        matched24h,
        highSeverityCount,
        latestAlertTime: latestIso ? formatSignalTime(latestIso) : 'Chưa có biến động',
      };
    });
  }, [brandList, effectiveArticles, dataMode]);

  const keywordCounts = useMemo(() => {
    const counts = { ALL: keywords.length, BRAND: 0, COMPETITOR: 0, INDUSTRY_RISK: 0, AREA: 0 };
    for (const kw of keywords) {
      const code = (kw.keyword_type || 'BRAND').toUpperCase();
      if (counts[code] !== undefined) counts[code] += 1;
    }
    return counts;
  }, [keywords]);

  const filteredKeywords = useMemo(() => {
    if (kwGroupFilter === 'ALL') return keywords;
    return keywords.filter(
      (k) => (k.keyword_type || 'BRAND').toUpperCase() === kwGroupFilter
    );
  }, [keywords, kwGroupFilter]);

  const nodesList = health?.nodes || [];
  const totalNodes = nodesList.length || 5;
  const onlineNodes = nodesList.filter(
    (n) => String(n.status || 'online').toLowerCase() === 'online'
  ).length;
  const dlqCount = Number(summary?.dlq_count ?? 0);

  const notify = (msg) => {
    setErrorMsg('');
    setStatusMsg(msg);
    setLastSyncedTime(formatSyncTime());
    setTimeout(() => setStatusMsg(''), 3500);
  };

  const notifyError = (msg) => {
    setStatusMsg('');
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 4000);
  };

  if (!isAdmin) {
    return (
      <div className="bg-[#F8FAFC] px-6 py-16">
        <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200/80 bg-white p-8 md:p-10">
          <div className="flex items-start gap-4">
            <span className="mt-1 h-12 w-1 shrink-0 rounded-full bg-[#C18652]" aria-hidden="true" />
            <div className="flex-1">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4E8D9C]">
                KHÔNG GIAN QUẢN TRỊ HỆ THỐNG · ADMIN ONLY
              </p>
              <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight text-[#123458]">
                Chỉ Quản trị viên mới được phép truy cập
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                Phiên hiện tại (<code className="font-mono text-[#123458]">{user ? `${user.username} · ${user.role}` : 'public'}</code>) bị giới hạn quyền điều chỉnh hạ tầng 5 Node, nguồn RSS, từ khóa 4 nhóm và ngưỡng cảnh báo.
              </p>
              {!user && (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="mt-6 cursor-pointer rounded-full bg-[#123458] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#4E8D9C]"
                >
                  Đăng nhập Quản trị viên →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const jumpToBrandForm = (filterOnly = false) => {
    setActiveSection('keywords');
    setNewKwType('BRAND');
    setNewKwWeight(5);
    setKwGroupFilter(filterOnly ? 'BRAND' : 'ALL');
    setTimeout(() => {
      tabsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (!filterOnly) {
        keywordInputRef.current?.focus();
      }
    }, 60);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    const cleanUser = newUsername.trim();
    if (cleanUser.length < 3 || newUserPass.length < 6) {
      notifyError('Tên đăng nhập tối thiểu 3 ký tự và mật khẩu tối thiểu 6 ký tự.');
      return;
    }

    setCreatingUser(true);
    try {
      const createdUser = await adminRequest('/api/admin/users', 'POST', {
        username: cleanUser,
        password: newUserPass,
        role: newUserRole,
      });

      setUsers((prev) => [
        ...prev,
        {
          id: createdUser?.id || Date.now(),
          username: createdUser?.username || cleanUser,
          role: createdUser?.role || newUserRole,
          created_at: createdUser?.created_at || new Date().toISOString(),
        },
      ]);

      let addedKwCount = 0;
      if (includeKeywordsOnCreate) {
        const existingSet = new Set(keywords.map((k) => k.keyword.trim().toLowerCase()));
        const pendingPayloads = [];

        for (const grp of KEYWORD_GROUPS) {
          const raw = batchKeywords[grp.code] || '';
          const parts = raw
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
          for (const term of parts) {
            if (!existingSet.has(term.toLowerCase())) {
              existingSet.add(term.toLowerCase());
              pendingPayloads.push({
                keyword: term,
                keyword_type: grp.code,
                weight: grp.defaultWeight,
                is_active: true,
              });
            }
          }
        }

        if (pendingPayloads.length > 0) {
          const newlyAdded = [];
          for (const payload of pendingPayloads) {
            const res = await adminRequest('/api/admin/keywords', 'POST', payload);
            newlyAdded.push({
              id: res?.id || Date.now() + Math.floor(Math.random() * 10000),
              ...payload,
            });
          }
          setKeywords((prev) => [...prev, ...newlyAdded]);
          addedKwCount = newlyAdded.length;
        }
      }

      setNewUsername('');
      setNewUserPass('');
      setBatchKeywords({ BRAND: '', COMPETITOR: '', INDUSTRY_RISK: '', AREA: '' });
      notify(
        addedKwCount > 0
          ? `Đã cấp tài khoản ${cleanUser} (${newUserRole}) và nạp kèm ${addedKwCount} từ khóa giám sát.`
          : `Đã cấp tài khoản ${cleanUser} (${newUserRole}).`
      );
    } catch (err) {
      notifyError(err?.message || 'Không thể tạo tài khoản mới.');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleAddKeyword = async (e) => {
    e.preventDefault();
    if (!newKeyword.trim()) return;
    const payload = {
      keyword: newKeyword.trim(),
      weight: Number(newKwWeight),
      keyword_type: newKwType,
      is_active: true,
    };
    try {
      const res = await adminRequest('/api/admin/keywords', 'POST', payload);
      setKeywords((prev) => [...prev, { id: res?.id || Date.now(), ...payload }]);
      setNewKeyword('');
      notify(`Đã thêm từ khóa "${payload.keyword}" (${payload.keyword_type}).`);
    } catch (err) {
      notifyError(err?.message || 'Không thể thêm từ khóa.');
    }
  };

  const handleToggleKeyword = async (kw) => {
    const nextState = !kw.is_active;
    try {
      await adminRequest(`/api/admin/keywords/${kw.id}`, 'PUT', { is_active: nextState });
      setKeywords((prev) =>
        prev.map((item) => (item.id === kw.id ? { ...item, is_active: nextState } : item))
      );
      notify(`Đã ${nextState ? 'bật' : 'tạm dừng'} từ khóa "${kw.keyword}".`);
    } catch (err) {
      notifyError(err?.message || 'Không thể cập nhật trạng thái từ khóa.');
    }
  };

  const handleDeleteKeyword = async (kw) => {
    try {
      await adminRequest(`/api/admin/keywords/${kw.id}`, 'DELETE');
      setKeywords((prev) => prev.filter((k) => k.id !== kw.id));
      notify(`Đã xóa từ khóa "${kw.keyword}".`);
    } catch (err) {
      notifyError(err?.message || 'Không thể xóa từ khóa.');
    }
  };

  const handleAddSource = async (e) => {
    e.preventDefault();
    if (!newRssName.trim() || !newRssUrl.trim()) return;
    const payload = { name: newRssName.trim(), rss_url: newRssUrl.trim(), is_active: true };
    try {
      const res = await adminRequest('/api/admin/sources', 'POST', payload);
      setSources((prev) => [...prev, { id: res?.id || Date.now(), ...payload }]);
      setNewRssName('');
      setNewRssUrl('');
      notify(`Đã thêm nguồn RSS "${payload.name}".`);
    } catch (err) {
      notifyError(err?.message || 'Không thể thêm nguồn RSS.');
    }
  };

  const handleDeleteSource = async (src) => {
    try {
      await adminRequest(`/api/admin/sources/${src.id}`, 'DELETE');
      setSources((prev) => prev.filter((s) => s.id !== src.id));
      notify(`Đã xóa nguồn RSS "${src.name}".`);
    } catch (err) {
      notifyError(err?.message || 'Không thể xóa nguồn RSS.');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await adminRequest('/api/admin/settings', 'PUT', settings);
      notify('Đã lưu cấu hình ngưỡng báo động & chu kỳ thu thập.');
    } catch (err) {
      notifyError(err?.message || 'Không thể lưu cấu hình hệ thống.');
    }
  };

  const handleRetryDlq = async () => {
    setRetryingDlq(true);
    try {
      await adminRequest('/api/admin/dlq/retry', 'POST');
      notify('Đã gửi lệnh đẩy lại toàn bộ bản tin từ DLQ sang hàng đợi xử lý.');
    } catch (err) {
      notifyError(err?.message || 'Không thể gửi lệnh xử lý lại DLQ.');
    } finally {
      setRetryingDlq(false);
    }
  };

  const sectionTabs = [
    { id: 'infra', label: 'Hạ tầng 5 Node', count: null },
    { id: 'monitor', label: 'Giám sát Realtime', count: null },
    { id: 'keywords', label: 'Từ khóa giám sát', count: keywords.length },
    { id: 'sources', label: 'Nguồn tin RSS', count: sources.length },
    { id: 'users', label: 'Tài khoản & Phân quyền', count: users.length },
  ];

  const brandGridCols =
    brandProfiles.length <= 2
      ? 'grid grid-cols-1 md:grid-cols-2 gap-5'
      : 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#123458]">
      <div className="mx-auto max-w-7xl px-6 pt-10">
        {/* Tier 1: Admin Header & Contextual Actions */}
        <div className="flex flex-col justify-between gap-4 pb-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4E8D9C]">
              KHÔNG GIAN QUẢN TRỊ HỆ THỐNG
            </p>
            <h1 className="mt-1.5 font-heading text-2xl font-bold tracking-tight text-[#123458] md:text-3xl">
              Trung tâm Quản trị Hệ thống
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* 1. Connection Status */}
            <span className="flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  adminSyncStatus === 'reconnecting'
                    ? 'bg-[#C18652]'
                    : dataMode === 'live'
                      ? 'bg-[#85C79A]'
                      : 'bg-[#C18652]'
                }`}
                aria-hidden="true"
              />
              <span>
                {adminSyncStatus === 'reconnecting'
                  ? 'Đang đồng bộ lại dữ liệu'
                  : dataMode === 'live'
                    ? 'Cụm máy chủ · Trực tuyến'
                    : 'Chế độ dự phòng cục bộ'}
              </span>
            </span>

            {/* 2. Admin Session */}
            <span className="rounded-full border border-slate-200/80 bg-white px-3.5 py-1.5 text-xs text-slate-600">
              <strong className="font-semibold text-[#123458]">{user.username}</strong> · Quản trị viên
            </span>

            {/* 3. Contextual DLQ Control */}
            {dlqCount === 0 ? (
              <span className="flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3.5 py-1.5 font-mono text-xs tabular-nums text-slate-600">
                <span className="h-1.5 w-1.5 rounded-full bg-[#85C79A]" aria-hidden="true" />
                <span>DLQ: 0 lỗi</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleRetryDlq}
                disabled={retryingDlq}
                className="cursor-pointer rounded-full bg-[#C18652] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#b07644] disabled:opacity-60"
              >
                {retryingDlq ? 'Đang xử lý...' : `Thử lại ${dlqCount} tác vụ lỗi →`}
              </button>
            )}
          </div>
        </div>

        {/* Tier 2: Global Infrastructure Banner (Pure system-wide resources, NO brand names) */}
        <div className="rounded-3xl bg-[#123458] p-6 text-white md:p-7">
          <div className="flex flex-col justify-between gap-2 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#85C79A]">
              TỔNG QUAN TÀI NGUYÊN TOÀN HỆ THỐNG
            </p>
            <p className="font-mono text-[11px] tabular-nums text-slate-300">
              Chu kỳ thu thập {settings.collector_interval_min || 5} phút/lần · Đồng bộ: {lastSyncedTime}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-y-5 pt-5 sm:grid-cols-3 lg:grid-cols-5 lg:gap-y-0 lg:divide-x lg:divide-white/10">
            <div className="pr-4 lg:pl-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                Thương hiệu độc lập
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-white">
                {brandList.length}
              </p>
              <p className="mt-1 text-[11px] leading-snug text-slate-400">
                Đang cấu hình trong BRAND
              </p>
            </div>

            <div className="pr-4 lg:px-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                Tổng từ khóa
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-white">
                {keywords.length}
              </p>
              <p className="mt-1 text-[11px] leading-snug text-slate-400">
                {keywordCounts.COMPETITOR} Đối thủ · {keywordCounts.INDUSTRY_RISK + keywordCounts.AREA} Ngành &amp; Địa bàn
              </p>
            </div>

            <div className="pr-4 lg:px-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                Nguồn thu thập
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-white">
                {sources.length}
              </p>
              <p className="mt-1 text-[11px] leading-snug text-slate-400">
                Kênh RSS chính thống
              </p>
            </div>

            <div className="pr-4 lg:px-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                Nhân sự hệ thống
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-white">
                {users.length}
              </p>
              <p className="mt-1 text-[11px] leading-snug text-slate-400">
                Tài khoản đang hoạt động
              </p>
            </div>

            <div className="lg:pl-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                Cụm máy chủ
              </p>
              <p
                className={`mt-1.5 font-mono text-2xl font-bold tabular-nums ${
                  onlineNodes === totalNodes && totalNodes > 0
                    ? 'text-[#85C79A]'
                    : 'text-[#C18652]'
                }`}
              >
                {onlineNodes} / {totalNodes}
              </p>
              <p className="mt-1 text-[11px] leading-snug text-slate-400">
                Node Ubuntu trực tuyến
              </p>
            </div>
          </div>
        </div>

        {/* Tier 3: Independent Brand Profiles Grid */}
        <div className="mt-8">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
                DANH MỤC GIÁM SÁT ĐỘC LẬP
              </p>
              <h2 className="mt-0.5 font-heading text-lg font-bold text-[#123458]">
                Hồ sơ các thương hiệu đang theo dõi
              </h2>
            </div>

            <button
              type="button"
              onClick={() => jumpToBrandForm(false)}
              className="w-fit cursor-pointer rounded-full border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-[#123458] transition-colors hover:border-[#123458]"
            >
              + Thêm thương hiệu mới
            </button>
          </div>

          {brandProfiles.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="font-heading text-base font-bold text-[#123458]">
                Chưa có thương hiệu nào được kích hoạt
              </p>
              <p className="mt-1 text-xs text-[#475569]">
                Thêm từ khóa đầu tiên vào nhóm <span className="font-mono font-semibold">BRAND</span> để tự động tạo hồ sơ theo dõi độc lập.
              </p>
              <button
                type="button"
                onClick={() => jumpToBrandForm(false)}
                className="mt-4 cursor-pointer rounded-full bg-[#123458] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4E8D9C]"
              >
                + Thêm từ khóa BRAND đầu tiên
              </button>
            </div>
          ) : (
            <div className={brandGridCols}>
              {brandProfiles.map((brand) => {
                const isActive = brand.is_active !== false;
                return (
                  <article
                    key={brand.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition-all hover:border-[#4E8D9C]/70"
                  >
                    {/* Top: Identity & Weight/Threshold */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-heading text-lg font-bold tracking-tight text-[#123458]">
                          {brand.keyword}
                        </h3>
                        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isActive ? 'bg-[#85C79A]' : 'bg-slate-300'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{isActive ? 'Đang giám sát' : 'Đang tạm dừng'}</span>
                        </p>
                      </div>

                      <span className="shrink-0 whitespace-nowrap rounded-full border border-slate-200/80 bg-[#F8FAFC] px-2.5 py-0.5 font-mono text-[11px] text-slate-600">
                        Trọng số {brand.weight ?? 5}
                        {brand.threshold ? ` · Ngưỡng ≥ ${brand.threshold}` : ''}
                      </span>
                    </div>

                    {/* Middle: 3 Client-Computed Brand Metrics */}
                    <div className="mt-5 grid grid-cols-2 gap-y-3 border-y border-slate-100 py-3.5 sm:grid-cols-3 sm:gap-y-0 sm:divide-x sm:divide-slate-100">
                      <div className="pr-3">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                          TIN KHỚP (24H)
                        </p>
                        <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[#123458]">
                          {brand.matched24h}
                        </p>
                      </div>

                      <div className="border-l border-slate-100 pl-3 sm:border-l-0 sm:px-3">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                          CẢNH BÁO ≥ 8
                        </p>
                        <p
                          className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                            brand.highSeverityCount > 0 ? 'text-[#C18652]' : 'text-slate-400'
                          }`}
                        >
                          {brand.highSeverityCount}
                        </p>
                      </div>

                      <div className="col-span-2 border-t border-slate-100 pt-2.5 sm:col-span-1 sm:border-t-0 sm:pt-0 sm:pl-3">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                          TÍN HIỆU GẦN NHẤT
                        </p>
                        <p className="mt-1.5 font-mono text-xs leading-snug tabular-nums text-slate-600">
                          {brand.latestAlertTime}
                        </p>
                      </div>
                    </div>

                    {/* Bottom: Quick Actions */}
                    <div className="mt-4 flex items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => jumpToBrandForm(true)}
                        className="cursor-pointer font-medium text-slate-500 transition-colors hover:text-[#123458]"
                      >
                        Sửa cấu hình
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigatePr?.(brand.keyword)}
                        className="cursor-pointer font-semibold text-[#123458] transition-colors hover:text-[#4E8D9C]"
                      >
                        Xem luồng cảnh báo →
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Tier 4: Editorial Underline Section Navigation */}
        <div
          ref={tabsAnchorRef}
          role="tablist"
          aria-label="Phân khu quản trị hệ thống"
          className="mt-10 flex items-center gap-6 overflow-x-auto border-b border-slate-200/80 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {sectionTabs.map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSection(tab.id)}
                className={`cursor-pointer whitespace-nowrap border-b-2 pb-3.5 text-sm transition-colors ${
                  active
                    ? 'border-[#123458] font-semibold text-[#123458]'
                    : 'border-transparent font-medium text-slate-500 hover:border-slate-300 hover:text-[#123458]'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span
                    className={`ml-2 rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums ${
                      active
                        ? 'bg-[#123458]/10 text-[#123458]'
                        : 'bg-slate-200/70 text-slate-700'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback banners */}
        {statusMsg && (
          <div
            role="status"
            className="mt-5 rounded-2xl border border-[#85C79A]/60 bg-[#85C79A]/25 px-4 py-3 text-xs font-semibold text-[#123458]"
          >
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-[#C18652]/50 bg-[#C18652]/15 px-4 py-3 text-xs font-semibold text-[#123458]"
          >
            {errorMsg}
          </div>
        )}
      </div>

      {/* Section CRUD Bodies */}
      <section className="mx-auto max-w-7xl px-6 py-8 pb-20">
        {activeSection === 'monitor' && (
          <RealtimeMonitorPanel
            monitorData={monitorData}
            isRefreshing={isMonitorRefreshing}
            health={health}
            isPaused={isMonitorPaused}
            onTogglePause={() => setIsMonitorPaused((prev) => !prev)}
            onManualRefresh={manualRefreshMonitor}
            logSource={logSource}
            onChangeLogSource={setLogSource}
            logNode={logNode}
            onChangeLogNode={setLogNode}
            logLevel={logLevel}
            onChangeLogLevel={setLogLevel}
            onRetryDlq={handleRetryDlq}
            retryingDlq={retryingDlq}
          />
        )}

        {activeSection === 'infra' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Threshold Settings (5 cols) */}
            <form
              onSubmit={handleSaveSettings}
              className="rounded-3xl border border-slate-200/80 bg-white p-6 lg:col-span-5"
            >
              <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
                <span className="mt-1 h-8 w-1 rounded-full bg-[#4E8D9C]" aria-hidden="true" />
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
                    CẤU HÌNH NGƯỠNG VẬN HÀNH
                  </p>
                  <h2 className="mt-0.5 font-heading text-lg font-bold text-[#123458]">
                    Ngưỡng Báo động &amp; Chu kỳ Cron
                  </h2>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="set-alert" className="mb-1 block text-[11px] font-semibold text-[#475569]">
                    Ngưỡng Telegram (1-10)
                  </label>
                  <input
                    id="set-alert"
                    type="number"
                    min={1}
                    max={10}
                    value={settings.crisis_alert_threshold}
                    onChange={(e) => setSettings({ ...settings, crisis_alert_threshold: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm font-bold tabular-nums text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="set-cloud" className="mb-1 block text-[11px] font-semibold text-[#475569]">
                    Ngưỡng Gemini (1-10)
                  </label>
                  <input
                    id="set-cloud"
                    type="number"
                    min={1}
                    max={10}
                    value={settings.cloud_verify_threshold}
                    onChange={(e) => setSettings({ ...settings, cloud_verify_threshold: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm font-bold tabular-nums text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="set-interval" className="mb-1 block text-[11px] font-semibold text-[#475569]">
                    Chu kỳ Cron (phút)
                  </label>
                  <input
                    id="set-interval"
                    type="number"
                    min={1}
                    max={60}
                    value={settings.collector_interval_min}
                    onChange={(e) => setSettings({ ...settings, collector_interval_min: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm font-bold tabular-nums text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="font-mono text-[11px] text-slate-400">PUT /api/admin/settings</span>
                <button
                  type="submit"
                  className="cursor-pointer rounded-full bg-[#123458] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4E8D9C]"
                >
                  Lưu cấu hình →
                </button>
              </div>
            </form>

            {/* 5-Node Health Matrix (7 cols) */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 lg:col-span-7">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-8 w-1 rounded-full bg-[#85C79A]" aria-hidden="true" />
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
                      HẠ TẦNG TAILSCALE MESH
                    </p>
                    <h2 className="mt-0.5 font-heading text-lg font-bold text-[#123458]">
                      Trạng thái Cụm 5 Node Ubuntu
                    </h2>
                  </div>
                </div>
                <span className="font-mono text-xs tabular-nums text-[#475569]">
                  {onlineNodes}/{totalNodes} trực tuyến
                </span>
              </div>

              <div className="mt-4 divide-y divide-slate-100">
                {nodesList.map((node) => {
                  const isUp = String(node.status || 'online').toLowerCase() === 'online';
                  return (
                    <div key={node.id} className="flex items-center justify-between gap-4 py-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-mono font-bold text-[#123458]">{node.hostname}</p>
                        <p className="truncate text-[11px] text-[#475569]">{node.role}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#123458] ${
                            isUp ? 'bg-[#85C79A]/25' : 'bg-[#C18652]/20'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isUp ? 'bg-[#123458]' : 'bg-[#C18652]'
                            }`}
                            aria-hidden="true"
                          />
                          {String(node.status || 'online').toUpperCase()}
                        </span>
                        <p className="mt-1 font-mono text-[10px] tabular-nums text-slate-400">
                          {node.ip} · {node.latency_ms}ms
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeSection === 'keywords' && (
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-start gap-3">
                <span className="mt-1 h-8 w-1 rounded-full bg-[#123458]" aria-hidden="true" />
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
                    QUẢN LÝ 4 NHÓM TỪ KHÓA (UC-01)
                  </p>
                  <h2 className="mt-0.5 font-heading text-lg font-bold text-[#123458]">
                    Từ khóa Giám sát: BRAND · COMPETITOR · INDUSTRY_RISK · AREA
                  </h2>
                </div>
              </div>
            </div>

            {/* Filter tabs by 4 groups */}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setKwGroupFilter('ALL')}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  kwGroupFilter === 'ALL'
                    ? 'bg-[#123458] text-white'
                    : 'bg-slate-100 text-[#475569] hover:bg-slate-200'
                }`}
              >
                Tất cả <span className="ml-1 font-mono tabular-nums">{keywordCounts.ALL}</span>
              </button>
              {KEYWORD_GROUPS.map((grp) => (
                <button
                  key={grp.code}
                  type="button"
                  onClick={() => setKwGroupFilter(grp.code)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    kwGroupFilter === grp.code
                      ? 'bg-[#123458] text-white'
                      : 'bg-slate-100 text-[#475569] hover:bg-slate-200'
                  }`}
                >
                  {grp.label}{' '}
                  <span className="ml-1 font-mono text-[10px] opacity-75">{grp.code}</span>{' '}
                  <span className="ml-1 font-mono tabular-nums">{keywordCounts[grp.code]}</span>
                </button>
              ))}
            </div>

            {/* Add single keyword form */}
            <form
              onSubmit={handleAddKeyword}
              className="mt-4 flex flex-wrap gap-2 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-3"
            >
              <input
                ref={keywordInputRef}
                id="admin-new-keyword"
                type="text"
                required
                aria-label="Từ khóa mới"
                placeholder="vd: Vietjet, Vietnam Airlines, chậm chuyến..."
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
                className="min-w-[180px] flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
              />
              <select
                aria-label="Phân loại nhóm từ khóa"
                value={newKwType}
                onChange={(e) => {
                  const nextType = e.target.value;
                  setNewKwType(nextType);
                  setNewKwWeight(GROUP_MAP[nextType]?.defaultWeight || 4);
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
              >
                {KEYWORD_GROUPS.map((grp) => (
                  <option key={grp.code} value={grp.code}>
                    {grp.label} ({grp.code})
                  </option>
                ))}
              </select>
              <select
                aria-label="Trọng số từ khóa"
                value={newKwWeight}
                onChange={(e) => setNewKwWeight(Number(e.target.value))}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 font-mono text-xs text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
              >
                <option value={5}>w=5</option>
                <option value={4}>w=4</option>
                <option value={3}>w=3</option>
                <option value={2}>w=2</option>
                <option value={1}>w=1</option>
              </select>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-[#123458] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4E8D9C]"
              >
                Thêm từ khóa →
              </button>
            </form>

            {/* Keyword rows */}
            <ul className="mt-4 divide-y divide-slate-100">
              {filteredKeywords.length === 0 ? (
                <li className="py-8 text-center text-xs text-slate-400">
                  Chưa có từ khóa nào trong nhóm này.
                </li>
              ) : (
                filteredKeywords.map((kw) => {
                  const code = (kw.keyword_type || 'BRAND').toUpperCase();
                  const meta = GROUP_MAP[code] || GROUP_MAP.BRAND;
                  const active = kw.is_active !== false;
                  return (
                    <li key={kw.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeCls}`}>
                          {meta.label} <span className="font-mono text-[10px] opacity-75">· {meta.code}</span>
                        </span>
                        <span className={`font-semibold ${active ? 'text-[#123458]' : 'text-slate-400 line-through'}`}>
                          {kw.keyword}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">w={kw.weight ?? 3}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleKeyword(kw)}
                          className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                            active
                              ? 'bg-[#85C79A]/30 text-[#123458] hover:bg-[#85C79A]/45'
                              : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                          }`}
                        >
                          {active ? 'Đang bật' : 'Đã tắt'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteKeyword(kw)}
                          className="cursor-pointer rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-[#475569] transition-colors hover:border-[#C18652] hover:text-[#C18652]"
                        >
                          Xóa ×
                        </button>
                      </div>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        )}

        {activeSection === 'sources' && (
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6">
            <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
              <span className="mt-1 h-8 w-1 rounded-full bg-[#4E8D9C]" aria-hidden="true" />
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
                  NGUỒN THU THẬP BÁO CHÍ (NODE 1)
                </p>
                <h2 className="mt-0.5 font-heading text-lg font-bold text-[#123458]">
                  Nguồn RSS (quét mỗi {settings.collector_interval_min} phút)
                </h2>
              </div>
            </div>

            <form
              onSubmit={handleAddSource}
              className="mt-4 flex flex-col gap-2.5 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-3 sm:flex-row"
            >
              <input
                type="text"
                required
                aria-label="Tên nguồn báo"
                placeholder="Tên đầu báo (vd: VnExpress)"
                value={newRssName}
                onChange={(e) => setNewRssName(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#123458] focus:border-[#4E8D9C] focus:outline-none sm:w-64"
              />
              <input
                type="url"
                required
                aria-label="URL RSS"
                placeholder="https://vnexpress.net/rss/..."
                value={newRssUrl}
                onChange={(e) => setNewRssUrl(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 cursor-pointer rounded-xl bg-[#123458] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4E8D9C]"
              >
                Thêm nguồn →
              </button>
            </form>

            <ul className="mt-4 divide-y divide-slate-100">
              {sources.map((src) => (
                <li key={src.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#123458]">{src.name}</p>
                    <p className="truncate font-mono text-[11px] text-slate-500">{src.rss_url}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteSource(src)}
                    className="shrink-0 cursor-pointer rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-[#475569] transition-colors hover:border-[#C18652] hover:text-[#C18652]"
                  >
                    Xóa ×
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {activeSection === 'users' && (
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-start gap-3">
                <span className="mt-1 h-8 w-1 rounded-full bg-[#C18652]" aria-hidden="true" />
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
                    CẤP TÀI KHOẢN &amp; TỪ KHÓA GIÁM SÁT
                  </p>
                  <h2 className="mt-0.5 font-heading text-lg font-bold text-[#123458]">
                    Tạo tài khoản Chuyên viên PR
                  </h2>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[10px] text-slate-600">
                POST /api/admin/users
              </span>
            </div>

            <form onSubmit={handleCreateUser} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="admin-new-username" className="mb-1 block text-xs font-semibold text-[#475569]">
                    Tên đăng nhập
                  </label>
                  <input
                    id="admin-new-username"
                    type="text"
                    required
                    minLength={3}
                    placeholder="vd: pr_vietjet"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="admin-new-pass" className="mb-1 block text-xs font-semibold text-[#475569]">
                    Mật khẩu (&ge; 6 ký tự)
                  </label>
                  <input
                    id="admin-new-pass"
                    type="password"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={newUserPass}
                    onChange={(e) => setNewUserPass(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="admin-new-role" className="mb-1 block text-xs font-semibold text-[#475569]">
                    Phân quyền (Role)
                  </label>
                  <select
                    id="admin-new-role"
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
                  >
                    <option value="analyst">Chuyên viên PR (analyst)</option>
                    <option value="admin">Quản trị viên (admin)</option>
                  </select>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#123458]">
                      Nạp kèm bộ từ khóa 4 nhóm (tùy chọn)
                    </p>
                    <p className="text-[11px] text-[#475569]">
                      Phân cách nhiều từ khóa bằng dấu phẩy (<span className="font-mono">,</span>). Hệ thống tự đồng bộ sang danh mục từ khóa ngay sau khi tạo tài khoản.
                    </p>
                  </div>
                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap text-xs font-semibold text-[#123458]">
                    <input
                      type="checkbox"
                      checked={includeKeywordsOnCreate}
                      onChange={(e) => setIncludeKeywordsOnCreate(e.target.checked)}
                      className="h-4 w-4 accent-[#123458]"
                    />
                    <span>Kích hoạt</span>
                  </label>
                </div>

                {includeKeywordsOnCreate && (
                  <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="batch-brand" className="mb-1 block text-[11px] font-semibold text-[#123458]">
                        Thương hiệu <span className="font-mono text-[10px] text-slate-400">BRAND</span>
                      </label>
                      <input
                        id="batch-brand"
                        type="text"
                        placeholder="vd: Vietjet, Vietjet Air"
                        value={batchKeywords.BRAND}
                        onChange={(e) => setBatchKeywords((p) => ({ ...p, BRAND: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="batch-comp" className="mb-1 block text-[11px] font-semibold text-[#123458]">
                        Đối thủ <span className="font-mono text-[10px] text-slate-400">COMPETITOR</span>
                      </label>
                      <input
                        id="batch-comp"
                        type="text"
                        placeholder="vd: Vietnam Airlines, Bamboo Airways"
                        value={batchKeywords.COMPETITOR}
                        onChange={(e) => setBatchKeywords((p) => ({ ...p, COMPETITOR: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="batch-risk" className="mb-1 block text-[11px] font-semibold text-[#123458]">
                        Rủi ro ngành <span className="font-mono text-[10px] text-slate-400">INDUSTRY_RISK</span>
                      </label>
                      <input
                        id="batch-risk"
                        type="text"
                        placeholder="vd: chậm chuyến, hủy chuyến"
                        value={batchKeywords.INDUSTRY_RISK}
                        onChange={(e) => setBatchKeywords((p) => ({ ...p, INDUSTRY_RISK: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="batch-area" className="mb-1 block text-[11px] font-semibold text-[#123458]">
                        Địa bàn trọng điểm <span className="font-mono text-[10px] text-slate-400">AREA</span>
                      </label>
                      <input
                        id="batch-area"
                        type="text"
                        placeholder="vd: Tân Sơn Nhất, Nội Bài"
                        value={batchKeywords.AREA}
                        onChange={(e) => setBatchKeywords((p) => ({ ...p, AREA: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#123458] focus:border-[#4E8D9C] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-[#475569]">
                  Không mở tự đăng ký công khai — Quản trị viên cấp tài khoản và bàn giao cho chuyên viên.
                </p>
                <button
                  type="submit"
                  disabled={creatingUser}
                  className="cursor-pointer rounded-full bg-[#123458] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4E8D9C] disabled:opacity-60"
                >
                  {creatingUser ? 'Đang khởi tạo...' : 'Cấp tài khoản →'}
                </button>
              </div>
            </form>

            {/* User directory */}
            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                Tài khoản đã cấp ({users.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {users.map((u) => (
                  <span
                    key={u.id}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-[#F8FAFC] px-3 py-1 text-xs"
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        u.role === 'admin' ? 'bg-[#C18652]' : 'bg-[#4E8D9C]'
                      }`}
                      aria-hidden="true"
                    />
                    <strong className="font-mono font-semibold text-[#123458]">{u.username}</strong>
                    <span className="font-mono text-[10px] text-slate-500">· {u.role}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
