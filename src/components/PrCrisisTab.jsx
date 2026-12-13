import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PR_DEFAULT_KEYWORDS, PR_DEMO_CLUSTERS } from '../data/prMockData';
import { useResilientPolling } from '../hooks/useResilientPolling';
import {
  buildBrandPersonalizedBriefs,
  buildPrClustersFromArticles,
  loadClusterSnapshot,
  loadDailyBriefs,
  loadPrKeywords,
  updateArticleWorkflow,
} from '../services/api';
import { PrCaseInspector } from './pr/PrCaseInspector';
import { formatRelativeTime, PrClusterQueue } from './pr/PrClusterQueue';
import { PrDailyBriefDrawer } from './pr/PrDailyBriefDrawer';
import { PrFilterBar } from './pr/PrFilterBar';
import { PrHeaderSection } from './pr/PrHeaderSection';
import { PrKeywordsDrawer } from './pr/PrKeywordsDrawer';
import { PrSlaMetrics } from './pr/PrSlaMetrics';

function deriveBrandName(keywords = [], user = null) {
  const brandKw = keywords.find(
    (k) => (k.keyword_type || 'BRAND').toUpperCase() === 'BRAND' && k.is_active !== false
  );
  if (brandKw?.keyword) return brandKw.keyword;
  const rawUser = String(user?.username || '');
  if (rawUser.startsWith('pr_') && rawUser.length > 3) {
    const slug = rawUser.slice(3);
    return slug.charAt(0).toUpperCase() + slug.slice(1);
  }
  return 'Thương hiệu';
}

export function PrCrisisTab({
  articles,
  user,
  syncStatus: parentSyncStatus = 'live',
  lastUpdatedAt: parentLastUpdatedAt = null,
  isRefreshing: parentIsRefreshing = false,
  isInitialLoading: parentIsInitialLoading = false,
  isInitialError: parentIsInitialError = false,
  onManualRefresh,
  onOpenLogin,
  onChangeWorkflow,
}) {
  const canAccessPr = Boolean(user && (user.role === 'admin' || user.role === 'analyst'));
  const allowMock = import.meta.env.VITE_ENABLE_MOCK === 'true';
  const usernameKey = user?.username || 'guest';

  // Resilient polling for PR Keywords
  const { data: polledKeywords, setData: setPolledKeywords } = useResilientPolling({
    cacheKey: `ncr_pr_keywords_v2_${usernameKey}`,
    fetcher: (signal) => loadPrKeywords(signal),
    intervalMs: 60000,
    timeoutMs: 13000,
    enabled: canAccessPr,
    getSignature: (list) =>
      (list || []).map((k) => `${k.id}:${k.keyword}:${k.is_active}`).join('|'),
    initialFallbackData: allowMock ? PR_DEFAULT_KEYWORDS : undefined,
  });

  const keywords = useMemo(() => polledKeywords || [], [polledKeywords]);
  const setKeywords = useCallback(
    (updater) => {
      setPolledKeywords((prev) => {
        const current = prev || [];
        return typeof updater === 'function' ? updater(current) : updater;
      });
    },
    [setPolledKeywords]
  );

  // Resilient polling for PR Articles / Clusters (separate cacheKey per user/brand)
  const {
    data: prSnapshot,
    syncStatus: prSyncStatus,
    isInitialLoading: prInitialLoading,
    isInitialError: prInitialError,
    isRefreshing: prIsRefreshing,
    lastUpdatedAt: prLastUpdatedAt,
    manualRefresh: prManualRefresh,
  } = useResilientPolling({
    cacheKey: `ncr_pr_clusters_v2_${usernameKey}`,
    fetcher: (signal) => loadClusterSnapshot({ limit: 200 }, signal),
    intervalMs: 45000,
    timeoutMs: 13000,
    enabled: canAccessPr,
    getSignature: (snap) =>
      `${snap?.summary?.total_articles ?? 0}:${snap?.articles?.length ?? 0}:${snap?.articles?.[0]?.id ?? 0}:${snap?.articles?.[0]?.workflow_status ?? ''}`,
    initialFallbackData: allowMock
      ? {
          mode: 'demo',
          articles: [],
          clusters: PR_DEMO_CLUSTERS,
        }
      : undefined,
  });

  const [serverDailyBriefs, setServerDailyBriefs] = useState([]);
  const [selectedBriefFilename, setSelectedBriefFilename] = useState('');

  const [clusters, setClusters] = useState([]);
  const [pendingFreshClusters, setPendingFreshClusters] = useState(null);
  const [pendingNewCount, setPendingNewCount] = useState(0);
  const localWorkflowOverridesRef = useRef(new Map());
  const seenOpenKeysRef = useRef(new Set());
  const hasHydratedClustersRef = useRef(false);

  const applyLocalOverrides = useCallback((list) => {
    const overrides = localWorkflowOverridesRef.current;
    if (overrides.size === 0) return list;
    return list.map((c) => {
      const ov = overrides.get(c.id);
      return ov ? { ...c, ...ov } : c;
    });
  }, []);

  // Filters
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [entityFilter, setEntityFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [velocityOnly, setVelocityOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState(() => {
    const queryPart = window.location.hash.split('?')[1] || '';
    const params = new URLSearchParams(queryPart);
    return params.get('keyword') || '';
  });

  // Master-Detail selection & secondary drawers
  const [selectedClusterKey, setSelectedClusterKey] = useState(null);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [briefDrawerOpen, setBriefDrawerOpen] = useState(false);
  const [keywordsDrawerOpen, setKeywordsDrawerOpen] = useState(false);

  useEffect(() => {
    const syncKeywordFromHash = () => {
      const queryPart = window.location.hash.split('?')[1] || '';
      const params = new URLSearchParams(queryPart);
      const kw = params.get('keyword');
      if (kw !== null) {
        setSearchQuery(kw);
      }
    };
    window.addEventListener('hashchange', syncKeywordFromHash);
    return () => window.removeEventListener('hashchange', syncKeywordFromHash);
  }, []);

  const activeBrandName = useMemo(
    () => deriveBrandName(keywords, user),
    [keywords, user]
  );

  const effectiveSourceArticles = useMemo(() => {
    if (prSnapshot?.articles?.length > 0) return prSnapshot.articles;
    if (Array.isArray(articles) && articles.length > 0) return articles;
    return [];
  }, [prSnapshot, articles]);

  const dailyBriefs = useMemo(() => {
    const clientBriefs = buildBrandPersonalizedBriefs(
      effectiveSourceArticles,
      keywords,
      activeBrandName
    );
    if (serverDailyBriefs.length === 0) return clientBriefs;

    const merged = new Map(clientBriefs.map((b) => [b.filename, b]));
    for (const srv of serverDailyBriefs) {
      if (srv?.filename) {
        merged.set(srv.filename, srv);
      }
    }
    return Array.from(merged.values()).sort((a, b) =>
      String(b.filename).localeCompare(String(a.filename))
    );
  }, [serverDailyBriefs, effectiveSourceArticles, keywords, activeBrandName]);

  useEffect(() => {
    if (dailyBriefs.length === 0) return;
    const exists = dailyBriefs.some((b) => b.filename === selectedBriefFilename);
    if (!exists) {
      setSelectedBriefFilename(dailyBriefs[0].filename);
    }
  }, [dailyBriefs, selectedBriefFilename]);

  useEffect(() => {
    if (!canAccessPr) return;
    loadDailyBriefs().then((briefs) => {
      if (briefs && briefs.length > 0) {
        setServerDailyBriefs(briefs);
        setSelectedBriefFilename(briefs[0].filename);
      }
    });
  }, [canAccessPr]);

  // Build clusters from PR resilient snapshot or parent articles without dropping selection
  useEffect(() => {
    if (!canAccessPr) return;
    const hasArticles = effectiveSourceArticles.length > 0;
    const hasMockClusters = Boolean(prSnapshot?.clusters && !hasArticles);
    if (!hasArticles && !hasMockClusters) return;

    const nextClustersRaw = hasMockClusters
      ? prSnapshot.clusters
      : buildPrClustersFromArticles(effectiveSourceArticles, keywords);

    const nextClusters = applyLocalOverrides(nextClustersRaw);

    if (!hasHydratedClustersRef.current) {
      hasHydratedClustersRef.current = true;
      seenOpenKeysRef.current = new Set(
        nextClusters.filter((c) => c.workflow_status === 'OPEN').map((c) => c.event_cluster_key)
      );
      setClusters(nextClusters);
      return;
    }

    const newlyArrivedOpen = nextClusters.filter(
      (c) => c.workflow_status === 'OPEN' && !seenOpenKeysRef.current.has(c.event_cluster_key)
    );
    if (newlyArrivedOpen.length > 0) {
      setPendingFreshClusters(nextClusters);
      setPendingNewCount(newlyArrivedOpen.length);
    } else {
      setClusters(nextClusters);
    }
  }, [canAccessPr, prSnapshot, effectiveSourceArticles, keywords, applyLocalOverrides]);

  const handleApplyPendingRefresh = () => {
    if (pendingFreshClusters) {
      for (const c of pendingFreshClusters) {
        if (c.workflow_status === 'OPEN') {
          seenOpenKeysRef.current.add(c.event_cluster_key);
        }
      }
      setClusters(applyLocalOverrides(pendingFreshClusters));
    }
    setPendingFreshClusters(null);
    setPendingNewCount(0);
  };

  const countsByStatus = useMemo(() => {
    const counts = { ALL: clusters.length, OPEN: 0, ACK: 0, RESOLVED: 0, FALSE_POSITIVE: 0 };
    for (const c of clusters) {
      if (counts[c.workflow_status] !== undefined) counts[c.workflow_status] += 1;
    }
    return counts;
  }, [clusters]);

  const metricsData = useMemo(() => {
    const openItems = clusters.filter((c) => c.workflow_status === 'OPEN');
    let oldestOpenIso = null;
    let oldestTs = Infinity;
    for (const item of openItems) {
      const ts = item.collected_at ? new Date(item.collected_at).getTime() : 0;
      if (ts > 0 && ts < oldestTs) {
        oldestTs = ts;
        oldestOpenIso = item.collected_at;
      }
    }
    const criticalVerifiedCount = clusters.filter(
      (c) => Number(c.brand_relevance || 0) >= 8
    ).length;
    const highVelocityCount = clusters.filter(
      (c) => Number(c.media_velocity || 1) >= 3
    ).length;
    const resolvedCount = countsByStatus.RESOLVED;
    const totalCount = clusters.length;
    const resolvedPercent =
      totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;

    return {
      openCount: openItems.length,
      oldestOpenWaitTime: oldestOpenIso ? formatRelativeTime(oldestOpenIso) : null,
      criticalVerifiedCount,
      highVelocityCount,
      resolvedCount,
      totalCount,
      resolvedPercent,
    };
  }, [clusters, countsByStatus.RESOLVED]);

  const filteredClusters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clusters.filter((c) => {
      if (statusFilter !== 'ALL' && c.workflow_status !== statusFilter) return false;
      if (entityFilter !== 'ALL' && c.entity_type !== entityFilter) return false;
      if (severityFilter === 'CRITICAL' && Number(c.brand_relevance || 0) < 8) return false;
      if (
        severityFilter === 'FAST' &&
        (Number(c.brand_relevance || 0) < 6 || Number(c.brand_relevance || 0) >= 8)
      ) {
        return false;
      }
      if (velocityOnly && Number(c.media_velocity || 1) < 3) return false;
      if (q) {
        const hay = `${c.title} ${c.matched_keyword} ${c.target_entity || ''} ${c.lead_source || ''} ${c.location || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [clusters, statusFilter, entityFilter, severityFilter, velocityOnly, searchQuery]);

  // Keep selectedClusterKey stable if still present; otherwise auto-select first filtered item
  useEffect(() => {
    if (filteredClusters.length === 0) {
      setSelectedClusterKey(null);
      return;
    }
    const exists = filteredClusters.some((c) => c.event_cluster_key === selectedClusterKey);
    if (!exists) {
      setSelectedClusterKey(filteredClusters[0].event_cluster_key);
    }
  }, [filteredClusters, selectedClusterKey]);

  const selectedCluster = useMemo(
    () => clusters.find((c) => c.event_cluster_key === selectedClusterKey) || null,
    [clusters, selectedClusterKey]
  );

  const handleUpdateWorkflow = useCallback(
    async (articleId, nextStatus, note = '') => {
      const actor = user?.username || 'pr_vietjet';
      const res = await updateArticleWorkflow(articleId, nextStatus, actor, note);
      const nowLabel =
        res?.handled_at ||
        new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

      setClusters((prev) =>
        prev.map((c) => {
          if (c.id !== articleId) return c;
          const nextHistory = [
            ...(c.sla_history || []),
            {
              time: nowLabel,
              actor,
              action: nextStatus,
              note: note || `Cập nhật trạng thái sang ${nextStatus}.`,
            },
          ];
          const updated = {
            ...c,
            workflow_status: nextStatus,
            handled_by: actor,
            handled_at: nowLabel,
            sla_history: nextHistory,
          };
          localWorkflowOverridesRef.current.set(articleId, {
            workflow_status: nextStatus,
            handled_by: actor,
            handled_at: nowLabel,
            sla_history: nextHistory,
          });
          return updated;
        })
      );

      if (onChangeWorkflow) {
        onChangeWorkflow(articleId, nextStatus).catch(() => {});
      }
    },
    [user, onChangeWorkflow]
  );

  const effectiveSyncStatus =
    prSyncStatus === 'reconnecting' || parentSyncStatus === 'reconnecting'
      ? 'reconnecting'
      : 'live';
  const effectiveLastUpdatedAt = prLastUpdatedAt || parentLastUpdatedAt;
  const effectiveRefreshing = prIsRefreshing || parentIsRefreshing;
  const effectiveInitialError =
    (prInitialError || parentIsInitialError) && clusters.length === 0 && !prInitialLoading && !parentIsInitialLoading;

  const handleManualRefresh = useCallback(() => {
    prManualRefresh();
    if (onManualRefresh) onManualRefresh();
  }, [prManualRefresh, onManualRefresh]);

  if (!canAccessPr) {
    return (
      <div className="min-h-screen bg-[#123458]/[0.07] px-6 py-16">
        <div className="mx-auto max-w-2xl rounded-2xl border border-[#123458]/20 bg-[#FFFFFF] p-8 shadow-[0_2px_10px_-3px_rgba(18,52,88,0.08)] md:p-10">
          <div className="flex items-start gap-4">
            <span className="mt-1 h-12 w-1 shrink-0 rounded-full bg-[#C18652]" aria-hidden="true" />
            <div className="flex-1">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4E8D9C]">
                KHU VỰC GIÁM SÁT TRUYỀN THÔNG NỘI BỘ
              </p>
              <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight text-[#123458]">
                Không gian Giám sát PR &amp; Điều phối Khủng hoảng
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[#123458]/70">
                Không gian tác nghiệp này bảo vệ luồng xử lý phản hồi báo chí, kho dự thảo thông cáo và bản tin tổng hợp nội bộ. Vui lòng đăng nhập bằng tài khoản Chuyên viên PR hoặc Quản trị viên để tiếp tục.
              </p>
              <button
                type="button"
                onClick={onOpenLogin}
                className="mt-6 cursor-pointer rounded-lg bg-[#123458] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#4E8D9C]"
              >
                Đăng nhập Bộ phận PR / Admin →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#123458]/[0.07] text-[#123458]">
      <div className="mx-auto max-w-[1400px] px-5 pt-7 pb-12 md:px-6">
        {/* Compact Top (~200px): Brand Header + 1-line Brief Bar + Metric Strip */}
        <PrHeaderSection
          user={user}
          activeBrandName={activeBrandName}
          totalKeywords={keywords.length}
          dailyBriefs={dailyBriefs}
          selectedBriefFilename={selectedBriefFilename}
          onSelectBriefFilename={setSelectedBriefFilename}
          onOpenBriefDrawer={() => setBriefDrawerOpen(true)}
          onOpenKeywordsDrawer={() => setKeywordsDrawerOpen(true)}
          syncStatus={effectiveSyncStatus}
          lastUpdatedAt={effectiveLastUpdatedAt}
          isRefreshing={effectiveRefreshing}
          onManualRefresh={handleManualRefresh}
        />

        {effectiveInitialError && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C18652]/45 bg-[#C18652]/[0.14] px-4 py-3 text-xs text-[#123458]">
            <span>Không thể kết nối tới cụm máy chủ. Hệ thống đang tự động thử lại...</span>
            <button
              type="button"
              onClick={handleManualRefresh}
              className="cursor-pointer rounded-lg bg-[#123458] px-3.5 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#4E8D9C]"
            >
              Thử lại ngay
            </button>
          </div>
        )}

        <PrSlaMetrics
          openCount={metricsData.openCount}
          oldestOpenWaitTime={metricsData.oldestOpenWaitTime}
          criticalVerifiedCount={metricsData.criticalVerifiedCount}
          highVelocityCount={metricsData.highVelocityCount}
          resolvedCount={metricsData.resolvedCount}
          totalCount={metricsData.totalCount}
          resolvedPercent={metricsData.resolvedPercent}
          activeStatusFilter={statusFilter}
          activeSeverityFilter={severityFilter}
          activeVelocityOnly={velocityOnly}
          onQuickFilter={({ status, severity, velocityOnly: nextVel }) => {
            setStatusFilter(status);
            setSeverityFilter(severity);
            setVelocityOnly(Boolean(nextVel));
          }}
        />

        {/* Unified Workspace Container: Filter Bar + Master-Detail 2 Columns */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-[#123458]/25 bg-[#FFFFFF] shadow-[0_8px_24px_-10px_rgba(18,52,88,0.12)]">
          <PrFilterBar
            statusFilter={statusFilter}
            onChangeStatus={(val) => {
              setStatusFilter(val);
              setVelocityOnly(false);
            }}
            entityFilter={entityFilter}
            onChangeEntity={setEntityFilter}
            severityFilter={severityFilter}
            onChangeSeverity={setSeverityFilter}
            searchQuery={searchQuery}
            onChangeSearch={setSearchQuery}
            countsByStatus={countsByStatus}
          />

          <section
            aria-label="Không gian xử lý sự vụ PR"
            className="grid grid-cols-1 overflow-hidden bg-[#FFFFFF] lg:h-[calc(100vh-210px)] lg:min-h-[560px] lg:max-h-[820px] lg:grid-cols-12"
          >
            <PrClusterQueue
              clusters={filteredClusters}
              selectedClusterKey={selectedClusterKey}
              onSelectCluster={(cluster) => {
                setSelectedClusterKey(cluster.event_cluster_key);
                setMobileInspectorOpen(true);
              }}
              pendingNewCount={pendingNewCount}
              onApplyPendingRefresh={handleApplyPendingRefresh}
            />

            <PrCaseInspector
              cluster={selectedCluster}
              user={user}
              mobileOpen={mobileInspectorOpen}
              onCloseMobile={() => setMobileInspectorOpen(false)}
              onUpdateWorkflow={handleUpdateWorkflow}
            />
          </section>
        </div>
      </div>

      {/* Secondary Slide-over Drawers */}
      <PrDailyBriefDrawer
        open={briefDrawerOpen}
        briefItem={
          dailyBriefs.find((b) => b.filename === selectedBriefFilename) || dailyBriefs[0]
        }
        onClose={() => setBriefDrawerOpen(false)}
      />

      <PrKeywordsDrawer
        open={keywordsDrawerOpen}
        user={user}
        keywords={keywords}
        onChangeKeywords={setKeywords}
        onClose={() => setKeywordsDrawerOpen(false)}
      />
    </div>
  );
}
