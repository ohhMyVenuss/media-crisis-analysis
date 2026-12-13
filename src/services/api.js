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
const LIVE_CACHE_STORAGE_KEY = 'nhom7_live_snapshot_cache_v1';

export function getCachedLiveSnapshot() {
  try {
    const raw = localStorage.getItem(LIVE_CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.articles) && parsed.articles.length > 0 && parsed.summary) {
      return parsed;
    }
  } catch {
    // Ignore storage read failures
  }
  return null;
}

function saveLiveSnapshotCache(snapshot) {
  try {
    const compact = {
      summary: snapshot.summary,
      articles: (snapshot.articles || []).slice(0, 100),
      health: snapshot.health,
      cachedAt: new Date().toISOString(),
    };
    localStorage.setItem(LIVE_CACHE_STORAGE_KEY, JSON.stringify(compact));
  } catch {
    // Ignore quota or storage write failures
  }
}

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
  const externalSignal = options.signal;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }
  const timeoutId = setTimeout(() => controller.abort(), 13000);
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
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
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
    (score >= 6 && detectedLocation !== 'Không rõ' ? 'URBAN_SAFETY' : 'NONE');

  return {
    ...a,
    incident_type: a.incident_type || a.category || 'Khác',
    location: detectedLocation,
    target_entity: a.target_entity || null,
    brand_relevance: Number(a.brand_relevance ?? 0),
    alert_channel: inferredChannel,
    workflow_status: a.workflow_status || 'OPEN',
    handled_by: a.handled_by || null,
    handled_at: a.handled_at || null,
    media_velocity: Number(a.media_velocity || 1),
    event_cluster_key: a.event_cluster_key || null,
  };
}

export async function loadClusterSnapshot(filters = {}, signal) {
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

  const fetchPage2 = requestedLimit > 100 && basePage === 1;
  const fetchHighSeverity = requestedLimit >= 100 && basePage === 1 && !filters.min_score;
  const [summaryRes, articlesRes, articlesPage2Res, highSeverityRes, healthRes] = await Promise.all([
    fetchJson('/api/stats/summary', { signal }),
    fetchJson(`/api/articles?${buildParams(1).toString()}`, { signal }),
    fetchPage2
      ? fetchJson(`/api/articles?${buildParams(2).toString()}`, { signal }).catch(() => ({ items: [] }))
      : Promise.resolve({ items: [] }),
    fetchHighSeverity
      ? fetchJson('/api/articles?page=1&limit=10&min_score=8', { signal }).catch(() => ({ items: [] }))
      : Promise.resolve({ items: [] }),
    fetchJson('/health', { signal }).catch(() => null),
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

  const livePayload = {
    mode: 'live',
    summary: normalizeSummary(summaryRes),
    articles: mergedItems.map(normalizeArticle),
    health: healthRes?.nodes ? healthRes : DEMO_HEALTH,
    error: null,
  };
  if (!filters.q && !filters.sentiment && !filters.min_score && (!filters.location || filters.location === 'ALL')) {
    saveLiveSnapshotCache(livePayload);
  }
  return livePayload;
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

export async function loginAccount(username, password) {
  const res = await fetchJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  const user = { username: res.username || username, role: res.role || 'analyst' };
  saveAuth(res.access_token, user);
  return { mode: 'live', user };
}

export async function updateArticleWorkflow(articleId, workflowStatus, username, note = '') {
  try {
    return await fetchJson(`/api/admin/articles/${articleId}/workflow`, {
      method: 'PUT',
      body: JSON.stringify({ workflow_status: workflowStatus, handled_by: username, note }),
    });
  } catch (err) {
    if (import.meta.env.VITE_ENABLE_MOCK === 'true' && getSavedAuth().token === 'demo-jwt-token') {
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
    throw err;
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

const KEYWORDS_CACHE_KEY = 'nhom7_cached_watch_keywords_v1';

function saveKeywordsCache(list) {
  try {
    if (Array.isArray(list) && list.length > 0) {
      localStorage.setItem(KEYWORDS_CACHE_KEY, JSON.stringify(list));
    }
  } catch {
    // Ignore storage errors
  }
}

function readKeywordsCache() {
  try {
    const raw = localStorage.getItem(KEYWORDS_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export async function loadAdminResources(signal) {
  const [sources, keywords, settings, users] = await Promise.all([
    fetchJson('/api/admin/sources', { signal }),
    fetchJson('/api/admin/keywords', { signal }),
    fetchJson('/api/admin/settings', { signal }),
    fetchJson('/api/admin/users', { signal }),
  ]);
  const kwList = Array.isArray(keywords) ? keywords : keywords.items || [];
  saveKeywordsCache(kwList);
  return {
    mode: 'live',
    sources: Array.isArray(sources) ? sources : sources.items || [],
    keywords: kwList,
    settings: Array.isArray(settings)
      ? Object.fromEntries(settings.map((s) => [s.setting_key, s.setting_value]))
      : settings,
    users: Array.isArray(users) ? users : users.items || [],
  };
}

export async function adminRequest(path, method, body) {
  try {
    return await fetchJson(path, {
      method,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (import.meta.env.VITE_ENABLE_MOCK === 'true' && getSavedAuth().token === 'demo-jwt-token') {
      return { ok: true, demo: true, ...(body || {}) };
    }
    throw err;
  }
}

export async function loadPrKeywords(signal) {
  try {
    const res = await fetchJson('/api/admin/keywords', { signal });
    const list = Array.isArray(res) ? res : res.items || [];
    const mapped = list.map((kw, idx) => ({
      id: kw.id || idx + 1,
      keyword: kw.keyword,
      keyword_type: (kw.keyword_type || 'BRAND').toUpperCase(),
      threshold: Number(kw.threshold ?? (Number(kw.weight || 3) >= 4 ? 7 : 6)),
      weight: Number(kw.weight ?? 3),
      is_active: kw.is_active !== false,
    }));
    saveKeywordsCache(mapped);
    return mapped;
  } catch (err) {
    // Nếu tài khoản analyst (vd: pr_vietjet) bị Node 4 chặn 403 trên /api/admin/keywords,
    // đọc bộ từ khóa thương hiệu đã cache hoặc cấu hình mặc định của thương hiệu thay vì trả về 0 từ khóa.
    if (err?.status === 401 || err?.status === 403) {
      return readKeywordsCache() || PR_DEFAULT_KEYWORDS;
    }
    throw err;
  }
}

export async function loadDailyBriefs() {
  try {
    const res = await fetchJson('/api/admin/reports/daily-briefs');
    const items = Array.isArray(res) ? res : res.items || [];
    if (items.length > 0) return items;
  } catch {
    // Nếu Node 4 chưa mở endpoint daily-briefs, trả mảng rỗng để Frontend tự tổng hợp Brief 24h theo đúng Thương hiệu
  }
  return [];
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

const BROAD_CITY_AREAS = new Set([
  'tp.hcm',
  'tp hcm',
  'tphcm',
  'hà nội',
  'đà nẵng',
  'hải phòng',
  'cần thơ',
  'đồng nai',
  'bình dương',
  'việt nam',
]);

const FALSE_COLLISION_PATTERNS = {
  'hàng không': /(?:ngân|khách|cửa|nhà|lô|mặt|giao|mua|bán|đặt|trả|kho)\s+hàng\s+không/g,
  'nội bài': /cao\s+tốc\s+nội\s+bài/g,
};

function containsWholePhrase(textBlob, needle) {
  let cleaned = textBlob;
  const blocker = FALSE_COLLISION_PATTERNS[needle];
  if (blocker) {
    cleaned = cleaned.replace(blocker, ' ');
  }
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, 'u');
  return regex.test(cleaned);
}

function matchArticleToBrandProfile(art, activeKeywords) {
  const textBlob = `${art.title || ''} ${art.summary || ''} ${art.risk_summary || ''} ${art.target_entity || ''}`.toLowerCase();

  // Ưu tiên khớp theo thứ tự: BRAND -> COMPETITOR -> INDUSTRY_RISK -> AREA đặc thù (vd: sân bay)
  const priorityOrder = ['BRAND', 'COMPETITOR', 'INDUSTRY_RISK', 'AREA'];
  for (const groupCode of priorityOrder) {
    for (const kw of activeKeywords) {
      const kwType = (kw.keyword_type || 'BRAND').toUpperCase();
      if (kwType !== groupCode) continue;
      const needle = String(kw.keyword || '').trim().toLowerCase();
      if (!needle) continue;
      if (groupCode === 'AREA' && BROAD_CITY_AREAS.has(needle)) {
        continue;
      }
      if (containsWholePhrase(textBlob, needle)) {
        // Với nhóm Rủi ro ngành / Địa bàn sân bay (không nhắc trực tiếp tên Brand/Đối thủ), chỉ đưa vào hàng đợi PR khi điểm rủi ro >= 6
        if (groupCode === 'INDUSTRY_RISK' || groupCode === 'AREA') {
          const score = Number(art.brand_relevance || art.crisis_score || 0);
          if (score < 6 && art.sentiment !== 'Tiêu cực') {
            continue;
          }
        }
        return kw;
      }
    }
  }
  return null;
}

export function buildPrClustersFromArticles(articles = [], keywords = []) {
  const effectiveKeywords = (
    Array.isArray(keywords) && keywords.length > 0 ? keywords : PR_DEFAULT_KEYWORDS
  ).filter((k) => k.is_active !== false);

  if (!Array.isArray(articles) || articles.length === 0) {
    if (import.meta.env.VITE_ENABLE_MOCK === 'true') {
      return PR_DEMO_CLUSTERS;
    }
    return [];
  }

  const grouped = new Map();
  for (const art of articles) {
    const matchedKw = matchArticleToBrandProfile(art, effectiveKeywords);
    // Cổng lọc từ khóa cứng: loại bỏ hoàn toàn các tin xã hội/kinh tế không khớp hồ sơ Thương hiệu / Đối thủ / Rủi ro ngành
    if (!matchedKw) continue;

    const key = art.event_cluster_key || `cluster_${art.id}`;
    const rawBrandRel = Number(art.brand_relevance || 0);
    const rawCrisis = Number(art.crisis_score || 0);
    const scoreNum =
      rawBrandRel > 0
        ? rawBrandRel
        : rawCrisis > 0
          ? rawCrisis
          : Number(matchedKw.threshold || 6);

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
        crisis_score: Number(rawCrisis || Math.round(scoreNum)),
        entity_type: (matchedKw.keyword_type || 'BRAND').toUpperCase(),
        matched_keyword: matchedKw.keyword,
        target_entity: art.target_entity || matchedKw.keyword,
        location: art.location || 'Không rõ',
        incident_type: art.incident_type || 'Thương hiệu - Tổ chức',
        lead_source: art.source_name || 'Báo chí',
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
            note: `Khớp từ khóa "${matchedKw.keyword}" (${matchedKw.keyword_type}) · Mức ${Number(scoreNum).toFixed(1)}/10 từ ${art.source_name}`,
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

function toLocalDateKey(dateInput) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function buildSingleDayBrandBrief({ dateObj, dayArticles = [], effectiveKeywords = [], brandLabel = 'Thương hiệu' }) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  const filename = `daily_brief_${y}${m}${d}.md`;
  const dateLabel = `${d}/${m}/${y}`;

  const brandMentions = [];
  const prHotspots = [];
  const negativeBrandImpacts = [];
  const competitorMentions = [];

  for (const art of dayArticles) {
    const matchedKw = matchArticleToBrandProfile(art, effectiveKeywords);
    if (!matchedKw) continue;
    const kwType = (matchedKw.keyword_type || 'BRAND').toUpperCase();
    const score = Number(art.brand_relevance || art.crisis_score || 0);
    const velocity = Number(art.media_velocity || 1);
    const sentiment = art.sentiment || 'Trung lập';

    if (kwType === 'BRAND') {
      brandMentions.push({ art, matchedKw, score, velocity, sentiment });
      if (score >= 6 || sentiment === 'Tiêu cực') {
        negativeBrandImpacts.push({ art, matchedKw, score, velocity, sentiment });
      }
    } else if (kwType === 'COMPETITOR') {
      competitorMentions.push({ art, matchedKw, score, velocity, sentiment });
    } else if (kwType === 'INDUSTRY_RISK' || kwType === 'AREA') {
      if (score >= 6 || sentiment === 'Tiêu cực') {
        prHotspots.push({ art, matchedKw, score, velocity, sentiment });
      }
    }
  }

  const posCount = brandMentions.filter((x) => x.sentiment === 'Tích cực').length;
  const neuCount = brandMentions.filter((x) => x.sentiment === 'Trung lập').length;
  const negCount = brandMentions.filter((x) => x.sentiment === 'Tiêu cực').length;

  // 1. Truyền thông báo chí của thương hiệu trong ngày
  const sec1 =
    brandMentions.length === 0
      ? `- **Trạng thái:** Không có — Không ghi nhận bài báo mới đề cập trực tiếp đến thương hiệu **${brandLabel}** trong ngày ${dateLabel}.`
      : `- **Tổng số bài đề cập trực tiếp ${brandLabel}:** **${brandMentions.length}** bài báo trong ngày ${dateLabel}.\n- **Phân bổ sắc thái thương hiệu:** Tích cực: **${posCount}** · Trung lập: **${neuCount}** · Tiêu cực: **${negCount}**.`;

  // 2. Các bài báo đề cập thương hiệu
  const sec2 =
    brandMentions.length === 0
      ? `- Không có.`
      : brandMentions
          .slice(0, 10)
          .map(
            ({ art, sentiment, score }) =>
              `- **[${art.source_name || 'Báo chí'} · ${sentiment} · ${score}/10]** ${art.title}`
          )
          .join('\n');

  // 3. Các điểm nóng PR & rủi ro ngành cần chú ý
  const sec3 =
    prHotspots.length === 0
      ? `- Không có — Không ghi nhận điểm nóng PR hoặc rủi ro ngành liên quan trong ngày ${dateLabel}.`
      : prHotspots
          .slice(0, 8)
          .map(
            ({ art, matchedKw, score, velocity }) =>
              `- **[Từ khóa "${matchedKw.keyword}" · Mức ${score}/10 · ${velocity} đầu báo]** ${art.title} *(${art.source_name || 'Báo chí'})*`
          )
          .join('\n');

  // 4. Các bài báo gây ảnh hưởng đến thương hiệu cùng tốc độ lây lan
  const sec4 =
    negativeBrandImpacts.length === 0
      ? `- Không có — Không ghi nhận bài báo gây ảnh hưởng tiêu cực đến thương hiệu **${brandLabel}** trong ngày ${dateLabel}.`
      : negativeBrandImpacts
          .slice(0, 8)
          .map(
            ({ art, score, velocity }) =>
              `- **[Mức ảnh hưởng ${score}/10 · Tốc độ lây lan: ${velocity} đầu báo]** ${art.title} — *Nguồn khởi phát: ${art.source_name || 'Báo chí'} · Trạng thái SLA: ${art.workflow_status || 'OPEN'}*`
          )
          .join('\n');

  // 5. Thông tin từ các đối thủ cạnh tranh
  const sec5 =
    competitorMentions.length === 0
      ? `- Không có — Không ghi nhận bài báo mới đề cập các đối thủ cạnh tranh trong ngày ${dateLabel}.`
      : competitorMentions
          .slice(0, 8)
          .map(
            ({ art, matchedKw, sentiment }) =>
              `- **[Đối thủ: ${matchedKw.keyword} · ${sentiment}]** ${art.title} *(${art.source_name || 'Báo chí'})*`
          )
          .join('\n');

  // 6. Khuyến nghị hành động cá nhân hóa cho thương hiệu
  const recommendations = [];
  if (negativeBrandImpacts.length > 0) {
    recommendations.push(
      `1. **Xử lý ưu tiên sự vụ thương hiệu:** Tiếp nhận (\`ACK\`) và rà soát ngay ${negativeBrandImpacts.length} bài báo có nguy cơ ảnh hưởng trực tiếp tới **${brandLabel}**, theo dõi sát tốc độ lây lan (\`media_velocity\`) và chuẩn bị dự thảo phản hồi nếu vượt ngưỡng ≥ 8/10.`
    );
  }
  if (prHotspots.length > 0) {
    recommendations.push(
      `${recommendations.length + 1}. **Phòng ngừa rủi ro ngành:** Đối chiếu nội bộ về các chủ đề nhạy cảm đang xuất hiện trong ngành (${prHotspots.map((x) => `"${x.matchedKw.keyword}"`).slice(0, 3).join(', ')}) để chủ động kịch bản Q&A báo chí.`
    );
  }
  if (competitorMentions.length > 0) {
    recommendations.push(
      `${recommendations.length + 1}. **Theo dõi đối sánh cạnh tranh:** Cập nhật diễn biến truyền thông từ đối thủ (${[...new Set(competitorMentions.map((x) => x.matchedKw.keyword))].join(', ')}) cho bộ phận truyền thông thương hiệu.`
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      `1. **Duy trì giám sát thường nhật:** Không phát sinh rủi ro truyền thông hay điểm nóng ngành liên quan tới **${brandLabel}** trong ngày ${dateLabel}. Không cần kích hoạt quy trình phản hồi khẩn cấp.`
    );
  }
  const sec6 = recommendations.join('\n');

  const summaryOneLine = `${brandLabel} (${d}/${m}): ${brandMentions.length} bài đề cập · ${negativeBrandImpacts.length} bài ảnh hưởng · ${prHotspots.length} điểm nóng ngành · ${competitorMentions.length} tin đối thủ.`;

  const content = `# BẢN TIN GIÁM SÁT TRUYỀN THÔNG THƯƠNG HIỆU · ${brandLabel.toUpperCase()}
**Ngày báo cáo:** ${dateLabel}  
**Hồ sơ bảo vệ:** ${brandLabel}

---

### 1. Truyền thông Báo chí về Thương hiệu
${sec1}

### 2. Các Bài báo Đề cập Thương hiệu
${sec2}

### 3. Các Điểm nóng PR & Rủi ro Ngành cần chú ý
${sec3}

### 4. Bài báo Gây ảnh hưởng Thương hiệu & Tốc độ Lây lan
${sec4}

### 5. Thông tin từ các Đối thủ Cạnh tranh
${sec5}

### 6. Khuyến nghị Hành động cho PR ${brandLabel}
${sec6}`;

  return {
    filename,
    dateLabel,
    summary: summaryOneLine,
    content,
  };
}

export function buildBrandPersonalizedBriefs(articles = [], keywords = [], brandLabel = 'Thương hiệu') {
  const effectiveKeywords = (
    Array.isArray(keywords) && keywords.length > 0 ? keywords : PR_DEFAULT_KEYWORDS
  ).filter((k) => k.is_active !== false);

  const now = new Date();
  const todayKey = toLocalDateKey(now);

  // Gom bài viết theo từng ngày lịch (YYYY-MM-DD)
  const articlesByDay = new Map();
  for (const art of articles || []) {
    const key = toLocalDateKey(art?.collected_at || art?.published_at) || todayKey;
    if (!articlesByDay.has(key)) articlesByDay.set(key, []);
    articlesByDay.get(key).push(art);
  }

  // Luôn tạo sẵn lựa chọn cho hôm nay (13/12) và 2 ngày trước đó (12/12, 11/12) + các ngày có dữ liệu gần đây
  const targetDates = new Map();
  for (let offset = 0; offset < 3; offset += 1) {
    const dObj = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    targetDates.set(toLocalDateKey(dObj), dObj);
  }

  return Array.from(targetDates.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([dayKey, dateObj]) =>
      buildSingleDayBrandBrief({
        dateObj,
        dayArticles: articlesByDay.get(dayKey) || [],
        effectiveKeywords,
        brandLabel,
      })
    );
}

/**
 * Tải dữ liệu Giám sát Realtime (Hạ tầng Node 5, Pipeline Redis Node 2, Live Logs).
 * Bắt lỗi độc lập từng endpoint để giao diện không bị crash khi Node 4 chưa bật đủ 3 API.
 */
export async function loadAdminRealtimeMonitor({
  source = 'app',
  node = 'all',
  level = 'ALL',
  limit = 50,
  signal,
} = {}) {
  const qs = new URLSearchParams({
    source,
    node,
    level,
    limit: String(limit),
  }).toString();

  const [infraRes, pipelineRes, logsRes] = await Promise.allSettled([
    fetchJson('/api/admin/monitor/infra', { signal }),
    fetchJson('/api/admin/monitor/pipeline', { signal }),
    fetchJson(`/api/admin/monitor/logs?${qs}`, { signal }),
  ]);

  const authErr = [infraRes, pipelineRes, logsRes].find(
    (r) => r.status === 'rejected' && (r.reason?.status === 401 || r.reason?.status === 403)
  );
  if (authErr) {
    throw authErr.reason;
  }

  const infra = infraRes.status === 'fulfilled' ? infraRes.value : null;
  const pipeline = pipelineRes.status === 'fulfilled' ? pipelineRes.value : null;
  const logsPayload = logsRes.status === 'fulfilled' ? logsRes.value : null;

  const endpointsReady = {
    infra: Boolean(infra),
    pipeline: Boolean(pipeline),
    logs: Boolean(logsPayload),
  };

  const anyLive = endpointsReady.infra || endpointsReady.pipeline || endpointsReady.logs;

  if (!anyLive && import.meta.env.VITE_ENABLE_MOCK === 'true') {
    const nowTime = new Date().toLocaleTimeString('vi-VN', { hour12: false });
    return {
      mode: 'demo',
      endpointsReady,
      infra: {
        nodes: [
          { hostname: 'node1-collector', up: true, cpu_pct: 18.4, ram_pct: 41.2, disk_pct: 28.0, uptime_sec: 412300 },
          { hostname: 'node2-storage', up: true, cpu_pct: 24.1, ram_pct: 58.6, disk_pct: 53.0, uptime_sec: 412450 },
          { hostname: 'node3-ai', up: true, cpu_pct: 74.8, ram_pct: 71.5, disk_pct: 34.0, uptime_sec: 412180 },
          { hostname: 'node4-gateway', up: true, cpu_pct: 21.0, ram_pct: 46.3, disk_pct: 39.2, uptime_sec: 412510 },
          { hostname: 'node5-monitor', up: true, cpu_pct: 31.2, ram_pct: 62.4, disk_pct: 44.5, uptime_sec: 412600 },
        ],
        nfs_ok: true,
        checked_at: new Date().toISOString(),
      },
      pipeline: {
        queues: { pending: 2, alerts: 0, failed: 0 },
        stats: { processed_count: 3603, crisis_count: 215, dlq_count: 0 },
        heartbeats: {
          node1: { alive: true, state: 'OK', fetched: 3, updated_at: new Date().toISOString() },
          node3: { alive: true, state: 'IDLE', updated_at: new Date().toISOString() },
          node4: { alive: true, state: 'LISTENING', updated_at: new Date().toISOString() },
        },
        dlq_items: [],
      },
      logs: [
        { ts: nowTime, node: 'node3-ai', level: 'INFO', event: 'ARTICLE_PROCESSED', message: 'article_id=3603 score=4 channel=NONE latency=25.449s' },
        { ts: nowTime, node: 'node1-collector', level: 'INFO', event: 'RSS_FETCHED', message: 'Thu thập 1 bài mới vào hàng đợi' },
      ],
      checkedAt: new Date().toISOString(),
    };
  }

  return {
    mode: anyLive ? 'live' : 'awaiting_backend',
    endpointsReady,
    infra,
    pipeline,
    logs: Array.isArray(logsPayload?.logs) ? logsPayload.logs : [],
    checkedAt: new Date().toISOString(),
  };
}
