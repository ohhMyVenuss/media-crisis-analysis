import {
  DEMO_ARTICLES,
  DEMO_HEALTH,
  DEMO_KEYWORDS,
  DEMO_SETTINGS,
  DEMO_SOURCES,
  DEMO_SUMMARY,
  DEMO_USERS,
} from '../data/mockData';
import { PR_DAILY_BRIEFS, PR_DEFAULT_KEYWORDS, PR_DEMO_CLUSTERS } from '../data/prMockData';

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
  const pending = Number(raw?.pending_count ?? raw?.queue_pending ?? raw?.pending ?? 0);
  const dlq = Number(raw?.dlq_count ?? raw?.dlq ?? 0);
  const crisis = Number(raw?.crisis_count ?? raw?.crisis ?? 0);
  const sentimentRaw = raw?.sentiment_breakdown || raw?.sentiment_percent || {};

  return {
    total_articles: total,
    articles_last_hour: Number(raw?.articles_last_hour ?? raw?.last_hour ?? total),
    pending_count: pending,
    dlq_count: dlq,
    crisis_count: crisis,
    urban_alert_count: Number(raw?.urban_alert_count ?? Math.ceil(crisis * 0.55)),
    brand_alert_count: Number(raw?.brand_alert_count ?? Math.floor(crisis * 0.45)),
    sentiment_breakdown: {
      negative: Number(sentimentRaw.negative ?? sentimentRaw['Tiêu cực'] ?? raw?.negative_pct ?? 27.4),
      neutral: Number(sentimentRaw.neutral ?? sentimentRaw['Trung lập'] ?? raw?.neutral_pct ?? 53.8),
      positive: Number(sentimentRaw.positive ?? sentimentRaw['Tích cực'] ?? raw?.positive_pct ?? 18.8),
    },
    avg_local_latency_sec: Number(raw?.avg_local_latency_sec ?? 19.8),
    avg_cloud_latency_sec: Number(raw?.avg_cloud_latency_sec ?? 2.4),
    last_updated: raw?.last_updated || new Date().toISOString(),
  };
}

const LOCATION_PATTERNS = [
  { name: 'TP.HCM', terms: ['tp.hcm', 'tp hcm', 'tp. hồ chí minh', 'thành phố hồ chí minh', 'sài gòn', 'tân sơn nhất', 'thủ đức'] },
  { name: 'Hà Nội', terms: ['hà nội', 'nội bài', 'thủ đô'] },
  { name: 'Đà Nẵng', terms: ['đà nẵng'] },
  { name: 'Đồng Nai', terms: ['đồng nai', 'biên hòa', 'long thành', 'quốc lộ 51'] },
  { name: 'Bình Dương', terms: ['bình dương', 'thủ dầu một', 'thuận an', 'dĩ an'] },
  { name: 'Hải Phòng', terms: ['hải phòng'] },
  { name: 'Cần Thơ', terms: ['cần thơ'] },
  { name: 'Bà Rịa - Vũng Tàu', terms: ['bà rịa - vũng tàu', 'bà rịa', 'vũng tàu'] },
  { name: 'Tây Ninh', terms: ['tây ninh'] },
  { name: 'Long An', terms: ['long an'] },
  { name: 'Ninh Bình', terms: ['ninh bình'] },
  { name: 'Khánh Hòa', terms: ['khánh hòa', 'nha trang'] },
  { name: 'Lâm Đồng', terms: ['lâm đồng', 'đà lạt'] },
  { name: 'Thừa Thiên Huế', terms: ['thừa thiên huế', 'tp huế', 'tp. huế', 'xứ huế'] },
  { name: 'Nghệ An', terms: ['nghệ an'] },
  { name: 'Thanh Hóa', terms: ['thanh hóa'] },
  { name: 'Quảng Ninh', terms: ['quảng ninh', 'hạ long'] },
  { name: 'Bắc Ninh', terms: ['bắc ninh'] },
  { name: 'Bình Thuận', terms: ['bình thuận', 'phan thiết'] },
  { name: 'An Giang', terms: ['an giang'] },
  { name: 'Kiên Giang', terms: ['kiên giang', 'phú quốc'] },
  { name: 'Tiền Giang', terms: ['tiền giang'] },
  { name: 'Đồng Tháp', terms: ['đồng tháp'] },
  { name: 'Bến Tre', terms: ['bến tre'] },
  { name: 'Vĩnh Long', terms: ['vĩnh long'] },
  { name: 'Cà Mau', terms: ['cà mau'] },
  { name: 'Đắk Lắk', terms: ['đắk lắk', 'buôn ma thuột'] },
  { name: 'Gia Lai', terms: ['gia lai'] },
  { name: 'Quảng Nam', terms: ['quảng nam', 'hội an'] },
  { name: 'Quảng Ngãi', terms: ['quảng ngãi'] },
  { name: 'Bình Định', terms: ['bình định', 'quy nhơn'] },
  { name: 'Hà Tĩnh', terms: ['hà tĩnh'] },
  { name: 'Hải Dương', terms: ['hải dương'] },
  { name: 'Hưng Yên', terms: ['hưng yên'] },
  { name: 'Vĩnh Phúc', terms: ['vĩnh phúc'] },
  { name: 'Thái Nguyên', terms: ['thái nguyên'] },
  { name: 'Phú Thọ', terms: ['phú thọ'] },
  { name: 'Nam Định', terms: ['nam định'] },
  { name: 'Thái Bình', terms: ['thái bình'] },
  { name: 'Lào Cai', terms: ['lào cai', 'sa pa'] },
];

function extractLocation(a) {
  if (a.location && a.location !== 'Không rõ') return a.location;
  const titleText = String(a.title || '').toLowerCase();
  const bodyText = `${a.risk_summary || ''} ${a.summary || ''}`.toLowerCase();

  for (const loc of LOCATION_PATTERNS) {
    if (loc.terms.some((term) => titleText.includes(term))) {
      return loc.name;
    }
  }
  for (const loc of LOCATION_PATTERNS) {
    if (loc.terms.some((term) => bodyText.includes(term))) {
      return loc.name;
    }
  }
  return 'Không rõ';
}

function normalizeArticle(a) {
  const detectedLocation = extractLocation(a);
  const score = Number(a.crisis_score || 0);
  const inferredChannel =
    a.alert_channel ||
    (score >= 7 && detectedLocation !== 'Không rõ'
      ? 'BOTH'
      : score >= 6 && detectedLocation !== 'Không rõ'
        ? 'URBAN_SAFETY'
        : score >= 7
          ? 'BRAND_PR'
          : 'NONE');

  return {
    ...a,
    incident_type: a.incident_type || a.category || 'Khác',
    location: detectedLocation,
    target_entity: a.target_entity || null,
    brand_relevance: Number(a.brand_relevance ?? (score >= 7 ? score : 0)),
    alert_channel: inferredChannel,
    workflow_status: a.workflow_status || 'OPEN',
    handled_by: a.handled_by || null,
    handled_at: a.handled_at || null,
    media_velocity: Number(a.media_velocity || 1),
    event_cluster_key: a.event_cluster_key || null,
  };
}

export async function loadClusterSnapshot(filters = {}) {
  const requestedLimit = Number(filters.limit || 25);
  const pageLimit = Math.min(requestedLimit, 100);
  const basePage = Number(filters.page || 1);

  const buildParams = (pageNum) => {
    const params = new URLSearchParams();
    params.set('page', String(pageNum));
    params.set('limit', String(pageLimit));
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
    if (filters.workflow_status && filters.workflow_status !== 'ALL') {
      params.set('workflow_status', filters.workflow_status);
    }
    return params;
  };

  try {
    const fetchPage2 = requestedLimit > 100 && basePage === 1;
    const fetchHighSeverity = requestedLimit >= 100 && basePage === 1 && !filters.min_score;
    const [summaryRes, articlesRes, articlesPage2Res, highSeverityRes, healthRes] = await Promise.all([
      fetchJson('/api/stats/summary'),
      fetchJson(`/api/articles?${buildParams(1).toString()}`),
      fetchPage2
        ? fetchJson(`/api/articles?${buildParams(2).toString()}`).catch(() => ({ items: [] }))
        : Promise.resolve({ items: [] }),
      fetchHighSeverity
        ? fetchJson('/api/articles?page=1&limit=10&min_score=8').catch(() => ({ items: [] }))
        : Promise.resolve({ items: [] }),
      fetchJson('/health').catch(() => DEMO_HEALTH),
    ]);

    const items1 = Array.isArray(articlesRes)
      ? articlesRes
      : articlesRes.items || articlesRes.articles || [];
    const items2 = Array.isArray(articlesPage2Res)
      ? articlesPage2Res
      : articlesPage2Res.items || articlesPage2Res.articles || [];
    const highItems = Array.isArray(highSeverityRes)
      ? highSeverityRes
      : highSeverityRes.items || highSeverityRes.articles || [];

    const seenIds = new Set();
    const mergedItems = [];
    for (const item of [...items1, ...items2, ...highItems]) {
      if (item && !seenIds.has(item.id)) {
        seenIds.add(item.id);
        mergedItems.push(item);
      }
    }

    return {
      mode: 'live',
      summary: normalizeSummary(summaryRes),
      articles: mergedItems.map(normalizeArticle),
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

export async function verifySession() {
  const { token, user } = getSavedAuth();
  if (!token) return null;
  if (token === 'demo-jwt-token') {
    return import.meta.env.DEV ? user : null;
  }
  try {
    const res = await fetchJson('/api/auth/me');
    const verifiedUser = {
      username: res.username || user?.username,
      role: res.role || user?.role || 'analyst',
    };
    saveAuth(token, verifiedUser);
    return verifiedUser;
  } catch (err) {
    if (err.status === 401 || err.status === 403) {
      clearAuth();
      return null;
    }
    return user;
  }
}

// Tài khoản giả định chỉ kích hoạt ở chế độ dev (localhost) khi Backend Node 4 offline.
// Khi build production (Node 4 online), import.meta.env.DEV === false nên luôn bắt buộc xác thực qua API thật.
const LOCAL_DEV_ACCOUNTS = {
  pr_vietjet: { pass: 'VietjetPR@2026', role: 'analyst' },
  admin: { pass: 'Nhom7JwtSuperSecret2026', role: 'admin' },
  analyst_01: { pass: 'Nhom7Analyst@2026', role: 'analyst' },
};

export async function loginAccount(username, password) {
  // Luôn ưu tiên gọi API thật của Node 4 trước; khi Node 4 online lại sẽ tự động dùng JWT thật
  try {
    const res = await fetchJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    const user = { username: res.username || username, role: res.role || 'analyst' };
    saveAuth(res.access_token, user);
    return { mode: 'live', user };
  } catch (err) {
    if (import.meta.env.DEV) {
      const match = LOCAL_DEV_ACCOUNTS[username];
      if (match && match.pass === password) {
        const user = { username, role: match.role };
        saveAuth('demo-jwt-token', user);
        return { mode: 'demo', user };
      }
    }
    throw err;
  }
}

export async function updateArticleWorkflow(articleId, workflowStatus, username, note = '') {
  try {
    return await fetchJson(`/api/admin/articles/${articleId}/workflow`, {
      method: 'PUT',
      body: JSON.stringify({ workflow_status: workflowStatus, handled_by: username, note }),
    });
  } catch (err) {
    if ((err.status === 401 || err.status === 403) && getSavedAuth().token !== 'demo-jwt-token') {
      throw err;
    }
    return {
      id: articleId,
      workflow_status: workflowStatus,
      handled_by: username,
      note,
      handled_at: new Date().toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
      }),
      demo: true,
    };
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
    if ((err.status === 401 || err.status === 403) && getSavedAuth().token !== 'demo-jwt-token') {
      throw err;
    }
    return { ok: true, demo: true, ...(body || {}) };
  }
}

export async function loadPrKeywords() {
  try {
    const res = await fetchJson('/api/admin/keywords');
    const list = Array.isArray(res) ? res : res.items || [];
    if (list.length > 0) {
      return list.map((kw, idx) => ({
        id: kw.id || idx + 1,
        keyword: kw.keyword,
        keyword_type: (kw.keyword_type || 'BRAND').toUpperCase(),
        threshold: Number(kw.threshold ?? (Number(kw.weight || 3) >= 4 ? 7 : 6)),
        weight: Number(kw.weight ?? 3),
        is_active: kw.is_active !== false,
      }));
    }
  } catch {
    // Fallback below
  }
  return PR_DEFAULT_KEYWORDS;
}

export async function loadDailyBriefs() {
  try {
    const res = await fetchJson('/api/admin/reports/daily-briefs');
    const items = Array.isArray(res) ? res : res.items || [];
    if (items.length > 0) return items;
  } catch {
    // Fallback below
  }
  return PR_DAILY_BRIEFS;
}

export async function loadDailyBriefContent(briefItem) {
  if (!briefItem) return '';
  try {
    const res = await fetchJson(`/api/admin/reports/${encodeURIComponent(briefItem.filename)}`);
    return res.content || res.markdown || briefItem.content || '';
  } catch {
    return briefItem.content || '';
  }
}

export async function triggerGenerateDraft(cluster) {
  try {
    const res = await fetchJson(`/api/admin/articles/${cluster.id}/report`, { method: 'POST' });
    if (res.content || res.markdown) {
      return res.content || res.markdown;
    }
  } catch {
    // Fallback below
  }
  return `# DỰ THẢO THÔNG CÁO PHẢN HỒI NHANH (CỤM #${cluster.id})

- **Mã cụm:** \`${cluster.event_cluster_key}\`
- **Mức độ đánh giá:** **${Number(cluster.brand_relevance).toFixed(1)} / 10** · Tốc độ lan truyền: **${cluster.media_velocity} đầu báo**
- **Địa bàn / Đối tượng:** ${cluster.location} · ${cluster.target_entity || 'Chưa xác định'}

---

## 1. Thông điệp Xác minh & Phản hồi Dự kiến
Đơn vị đã ghi nhận thông tin liên quan đến sự vụ *"${cluster.title}"* và đang phối hợp với các bên liên quan để xác minh chi tiết, đảm bảo minh bạch thông tin tới khách hàng và cộng đồng.

## 2. Hành động Điều phối Đề xuất
1. Theo dõi thêm diễn biến lan truyền từ ${cluster.lead_source} và các tòa soạn liên quan.
2. Cập nhật trạng thái \`ACK\` hoặc \`RESOLVED\` ngay khi hoàn tất phản hồi nội bộ.`;
}

export function buildPrClustersFromArticles(articles = [], keywords = PR_DEFAULT_KEYWORDS) {
  const relevant = (articles || []).filter(
    (a) =>
      a.alert_channel === 'BRAND_PR' ||
      a.alert_channel === 'BOTH' ||
      Number(a.brand_relevance || 0) >= 6 ||
      a.cloud_verified
  );

  if (relevant.length === 0) {
    return PR_DEMO_CLUSTERS;
  }

  const grouped = new Map();
  for (const art of relevant) {
    const key = art.event_cluster_key || `cluster_${art.id}`;
    const textBlob = `${art.title || ''} ${art.summary || ''} ${art.target_entity || ''}`.toLowerCase();
    const matchedKw = keywords.find((k) => k.is_active && textBlob.includes(k.keyword.toLowerCase()));

    const scoreNum = Number(art.brand_relevance || art.crisis_score || 6);
    const existing = grouped.get(key);
    const timeFormatted = art.collected_at
      ? new Date(art.collected_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      : 'Vừa xong';

    const articleEntry = {
      id: art.id,
      source_name: art.source_name || 'Báo chí',
      published_time: timeFormatted,
      title: art.title,
      url: art.url || '#',
    };

    if (!existing) {
      grouped.set(key, {
        id: art.id,
        event_cluster_key: key,
        title: art.title,
        brand_relevance: Number(scoreNum.toFixed(1)),
        crisis_score: Number(art.crisis_score || Math.round(scoreNum)),
        entity_type: matchedKw?.keyword_type || (art.alert_channel === 'URBAN_SAFETY' ? 'AREA' : 'BRAND'),
        matched_keyword: matchedKw?.keyword || art.category || 'khủng hoảng',
        target_entity: art.target_entity || art.location || 'Thương hiệu / Tổ chức',
        location: art.location || 'Không rõ',
        incident_type: art.incident_type || 'Thương hiệu - Tổ chức',
        lead_source: art.source_name || 'VnExpress',
        media_velocity: Number(art.media_velocity || 1),
        collected_at: art.collected_at || new Date().toISOString(),
        cloud_verified: Boolean(art.cloud_verified || scoreNum >= 8),
        workflow_status: art.workflow_status || 'OPEN',
        handled_by: art.handled_by || null,
        handled_at: art.handled_at || null,
        report_filename: art.cloud_verified || scoreNum >= 8 ? `crisis_article_${art.id}.md` : null,
        ai_summary: art.risk_summary || art.summary || '',
        gemini_assessment: art.cloud_verified
          ? `Thẩm định chéo Gemini API xác nhận rủi ro mức ${Number(scoreNum).toFixed(1)}/10. ${art.recommendation || ''}`
          : null,
        report_markdown: art.cloud_press_draft || null,
        articles_in_cluster: [articleEntry],
        sla_history: [
          {
            time: timeFormatted,
            actor: 'Hệ thống AI (Node 3)',
            action: art.workflow_status || 'OPEN',
            note: `Ghi nhận sự vụ mức ${Number(scoreNum).toFixed(1)}/10 từ ${art.source_name}`,
          },
        ],
      });
    } else {
      existing.articles_in_cluster.push(articleEntry);
      existing.media_velocity = Math.max(
        existing.media_velocity,
        existing.articles_in_cluster.length
      );
      if (scoreNum > existing.brand_relevance) {
        existing.brand_relevance = Number(scoreNum.toFixed(1));
      }
    }
  }

  return Array.from(grouped.values()).sort(
    (a, b) => b.brand_relevance - a.brand_relevance || b.media_velocity - a.media_velocity
  );
}
