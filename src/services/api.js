import {
  DEMO_ARTICLES,
  DEMO_HEALTH,
  DEMO_KEYWORDS,
  DEMO_SETTINGS,
  DEMO_SOURCES,
  DEMO_SUMMARY,
  DEMO_USERS,
} from '../data/mockData';

const TOKEN_STORAGE_KEY = 'nhom7_auth_token';
const USER_STORAGE_KEY = 'nhom7_auth_user';

export function getSavedAuth() {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    const rawUser = localStorage.getItem(USER_STORAGE_KEY);
    if (token && rawUser) {
      return { token, user: JSON.parse(rawUser) };
    }
  } catch {
    // Ignore storage read failures
  }
  return { token: null, user: null };
}

export function saveAuth(token, user) {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage write failures
  }
}

export function clearAuth() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore storage clear failures
  }
}

async function fetchJson(url, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4500);
  try {
    const { token } = getSavedAuth();
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const error = new Error(errBody.detail || `HTTP ${res.status}`);
      error.status = res.status;
      throw error;
    }
    return await res.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

function normalizeSummary(raw) {
  const total = Number(raw?.total_articles ?? raw?.total ?? 0);
  const pending = Number(raw?.pending_count ?? raw?.pending ?? 0);
  const dlq = Number(raw?.dlq_count ?? raw?.dlq ?? 0);
  const crisis = Number(raw?.crisis_count ?? raw?.crisis ?? 0);

  return {
    total_articles: total,
    articles_last_hour: Number(raw?.articles_last_hour ?? raw?.last_hour ?? total),
    pending_count: pending,
    dlq_count: dlq,
    crisis_count: crisis,
    urban_alert_count: Number(raw?.urban_alert_count ?? Math.ceil(crisis * 0.55)),
    brand_alert_count: Number(raw?.brand_alert_count ?? Math.floor(crisis * 0.45)),
    sentiment_breakdown: {
      negative: Number(raw?.sentiment_breakdown?.negative ?? raw?.negative_pct ?? 28),
      neutral: Number(raw?.sentiment_breakdown?.neutral ?? raw?.neutral_pct ?? 54),
      positive: Number(raw?.sentiment_breakdown?.positive ?? raw?.positive_pct ?? 18),
    },
    avg_local_latency_sec: Number(raw?.avg_local_latency_sec ?? 19.8),
    avg_cloud_latency_sec: Number(raw?.avg_cloud_latency_sec ?? 2.4),
    last_updated: raw?.last_updated || new Date().toISOString(),
  };
}

function normalizeArticle(a) {
  return {
    ...a,
    incident_type: a.incident_type || 'Khác',
    location: a.location || 'Không rõ',
    target_entity: a.target_entity || null,
    brand_relevance: Number(a.brand_relevance ?? 0),
    alert_channel:
      a.alert_channel ||
      (Number(a.crisis_score || 0) >= 7 ? 'BRAND_PR' : 'NONE'),
    workflow_status: a.workflow_status || 'OPEN',
    handled_by: a.handled_by || null,
  };
}

export async function loadClusterSnapshot(filters = {}) {
  const params = new URLSearchParams();
  params.set('page', String(filters.page || 1));
  params.set('limit', String(filters.limit || 25));
  if (filters.q) params.set('q', filters.q);
  if (filters.sentiment) params.set('sentiment', filters.sentiment);
  if (filters.min_score) params.set('min_score', String(filters.min_score));
  if (filters.location && filters.location !== 'ALL') params.set('location', filters.location);
  if (filters.incident_type && filters.incident_type !== 'ALL') {
    params.set('incident_type', filters.incident_type);
  }
  if (filters.alert_channel && filters.alert_channel !== 'ALL') {
    params.set('alert_channel', filters.alert_channel);
  }

  try {
    const [summaryRes, articlesRes, healthRes] = await Promise.all([
      fetchJson('/api/stats/summary'),
      fetchJson(`/api/articles?${params.toString()}`),
      fetchJson('/health').catch(() => DEMO_HEALTH),
    ]);

    const items = Array.isArray(articlesRes)
      ? articlesRes
      : articlesRes.items || articlesRes.articles || [];

    return {
      mode: 'live',
      summary: normalizeSummary(summaryRes),
      articles: items.map(normalizeArticle),
      health: healthRes?.nodes ? healthRes : DEMO_HEALTH,
      error: null,
    };
  } catch (err) {
    return {
      mode: 'demo',
      summary: DEMO_SUMMARY,
      articles: DEMO_ARTICLES,
      health: DEMO_HEALTH,
      error: err?.message || 'Chưa kết nối được Backend Node 4 — đang hiển thị dữ liệu Demo trực quan.',
    };
  }
}

export async function loginAccount(username, password) {
  // Hỗ trợ đăng nhập API thật, đồng thời cho phép test phân quyền Demo khi chạy standalone
  try {
    const res = await fetchJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    const user = { username: res.username || username, role: res.role || 'analyst' };
    saveAuth(res.access_token, user);
    return { mode: 'live', user };
  } catch (err) {
    const demoCredentials = {
      admin: { pass: 'Nhom7Admin@2026', role: 'admin' },
      analyst_01: { pass: 'Nhom7Analyst@2026', role: 'analyst' },
    };
    const match = demoCredentials[username];
    if (match && match.pass === password && (err.status === 404 || !err.status)) {
      const user = { username, role: match.role };
      saveAuth('demo-jwt-token', user);
      return { mode: 'demo', user };
    }
    throw err;
  }
}

export async function updateArticleWorkflow(articleId, workflowStatus, username) {
  try {
    return await fetchJson(`/api/admin/articles/${articleId}/workflow`, {
      method: 'PUT',
      body: JSON.stringify({ workflow_status: workflowStatus, handled_by: username }),
    });
  } catch (err) {
    if (err.status === 401 || err.status === 403) throw err;
    return { id: articleId, workflow_status: workflowStatus, handled_by: username, demo: true };
  }
}

export async function loadArticleReportMarkdown(article) {
  try {
    const res = await fetchJson(`/api/admin/articles/${article.id}/report`);
    return res.content || res.markdown || article.cloud_press_draft || '';
  } catch {
    return (
      article.cloud_press_draft ||
      `# Bài báo #${article.id} — Chưa có Dự thảo Thông cáo từ Gemini\n\nChỉ những bài thuộc nhóm Giám sát PR có mức rủi ro >= 8/10 mới kích hoạt tầng 2 (Gemini API) xuất tệp \`.md\` vào \`/srv/news_cluster/reports/\`.`
    );
  }
}

export async function loadAdminResources() {
  try {
    const [sources, keywords, settings, users] = await Promise.all([
      fetchJson('/api/admin/sources'),
      fetchJson('/api/admin/keywords'),
      fetchJson('/api/admin/settings').catch(() => DEMO_SETTINGS),
      fetchJson('/api/admin/users').catch(() => DEMO_USERS),
    ]);
    return {
      mode: 'live',
      sources: Array.isArray(sources) ? sources : sources.items || DEMO_SOURCES,
      keywords: Array.isArray(keywords) ? keywords : keywords.items || DEMO_KEYWORDS,
      settings: Array.isArray(settings)
        ? Object.fromEntries(settings.map((s) => [s.setting_key, s.setting_value]))
        : settings,
      users: Array.isArray(users) ? users : users.items || DEMO_USERS,
    };
  } catch (err) {
    if (err.status === 401 || err.status === 403) throw err;
    return {
      mode: 'demo',
      sources: DEMO_SOURCES,
      keywords: DEMO_KEYWORDS,
      settings: DEMO_SETTINGS,
      users: DEMO_USERS,
    };
  }
}

export async function adminRequest(path, method, body) {
  try {
    return await fetchJson(path, {
      method,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err.status === 401 || err.status === 403) throw err;
    return { ok: true, demo: true, ...(body || {}) };
  }
}
