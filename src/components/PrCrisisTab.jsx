import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  buildPrClustersFromArticles,
  loadClusterSnapshot,
  loadDailyBriefs,
  loadPrKeywords,
  updateArticleWorkflow,
} from '../services/api';
import { PrClusterQueue } from './pr/PrClusterQueue';
import { PrDailyBriefDrawer } from './pr/PrDailyBriefDrawer';
import { PrFilterBar } from './pr/PrFilterBar';
import { PrHeaderSection } from './pr/PrHeaderSection';
import { PrIncidentDrawer } from './pr/PrIncidentDrawer';
import { PrKeywordsDrawer } from './pr/PrKeywordsDrawer';
import { PrSlaMetrics } from './pr/PrSlaMetrics';

export function PrCrisisTab({ articles, user, onOpenLogin, onChangeWorkflow }) {
  const canAccessPr = user && (user.role === 'admin' || user.role === 'analyst');

  const [keywords, setKeywords] = useState([]);
  const [dailyBriefs, setDailyBriefs] = useState([]);
  const [selectedBriefFilename, setSelectedBriefFilename] = useState('daily_brief_20261212.md');

  const [clusters, setClusters] = useState(() => buildPrClustersFromArticles(articles, []));
  const [pendingFreshClusters, setPendingFreshClusters] = useState(null);
  const [pendingNewCount, setPendingNewCount] = useState(0);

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

  // Drawers
  const [activeClusterKey, setActiveClusterKey] = useState(null);
  const [briefDrawerOpen, setBriefDrawerOpen] = useState(false);
  const [keywordsDrawerOpen, setKeywordsDrawerOpen] = useState(false);

  // Load keywords & daily briefs on auth
  useEffect(() => {
    if (!canAccessPr) return;
    loadPrKeywords().then((kws) => {
      setKeywords(kws);
      setClusters(buildPrClustersFromArticles(articles, kws));
    });
    loadDailyBriefs().then((briefs) => {
      setDailyBriefs(briefs);
      if (briefs.length > 0) setSelectedBriefFilename(briefs[0].filename);
    });
  }, [canAccessPr, articles]);

  // Silent background polling every 45 seconds (never jitter UI or close Drawer)
  useEffect(() => {
    if (!canAccessPr) return undefined;
    const intervalId = setInterval(async () => {
      const snap = await loadClusterSnapshot({ limit: 200 });
      const freshClusters = buildPrClustersFromArticles(snap.articles, keywords);
      const currentOpenIds = new Set(
        clusters.filter((c) => c.workflow_status === 'OPEN').map((c) => c.event_cluster_key)
      );
      const newlyArrivedOpen = freshClusters.filter(
        (c) => c.workflow_status === 'OPEN' && !currentOpenIds.has(c.event_cluster_key)
      );
      if (newlyArrivedOpen.length > 0) {
        setPendingFreshClusters(freshClusters);
        setPendingNewCount(newlyArrivedOpen.length);
      }
    }, 45000);
    return () => clearInterval(intervalId);
  }, [canAccessPr, clusters, keywords]);

  const handleApplyFreshData = useCallback(() => {
    if (!pendingFreshClusters) return;
    setClusters(pendingFreshClusters);
    setPendingFreshClusters(null);
    setPendingNewCount(0);
  }, [pendingFreshClusters]);

  const handleUpdateClusterWorkflow = useCallback(
    async (articleId, nextStatus, note = '') => {
      const actor = user?.username || 'analyst';
      await updateArticleWorkflow(articleId, nextStatus, actor, note);
      if (onChangeWorkflow) {
        await onChangeWorkflow(articleId, nextStatus);
      }
      const timeStr = new Date().toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
      });
      const shortTime = new Date().toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      });

      setClusters((prev) =>
        prev.map((c) => {
          if (c.id !== articleId) return c;
          return {
            ...c,
            workflow_status: nextStatus,
            handled_by: actor,
            handled_at: timeStr,
            sla_history: [
              ...(c.sla_history || []),
              {
                time: shortTime,
                actor,
                action: nextStatus,
                note: note || `Chuyển trạng thái sang ${nextStatus}`,
              },
            ],
          };
        })
      );
    },
    [user, onChangeWorkflow]
  );

  const handleQuickAck = useCallback(
    (cluster) => {
      handleUpdateClusterWorkflow(cluster.id, 'ACK', 'Tiếp nhận xử lý nhanh từ hàng đợi');
    },
    [handleUpdateClusterWorkflow]
  );

  const filteredClusters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clusters
      .filter((c) => {
        if (statusFilter !== 'ALL' && c.workflow_status !== statusFilter) return false;
        if (entityFilter !== 'ALL' && c.entity_type !== entityFilter) return false;
        if (severityFilter === 'HIGH' && Number(c.brand_relevance) < 8) return false;
        if (severityFilter === 'MEDIUM' && (Number(c.brand_relevance) < 6 || Number(c.brand_relevance) >= 8)) {
          return false;
        }
        if (velocityOnly && Number(c.media_velocity) < 3) return false;
        if (q) {
          const hay = `${c.title} ${c.matched_keyword} ${c.event_cluster_key} ${c.target_entity || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          Number(b.brand_relevance) - Number(a.brand_relevance) ||
          Number(b.media_velocity) - Number(a.media_velocity)
      );
  }, [clusters, statusFilter, entityFilter, severityFilter, velocityOnly, searchQuery]);

  const activeCluster = useMemo(
    () => clusters.find((c) => c.event_cluster_key === activeClusterKey) || null,
    [clusters, activeClusterKey]
  );

  const selectedBriefItem = useMemo(
    () => dailyBriefs.find((b) => b.filename === selectedBriefFilename) || dailyBriefs[0] || null,
    [dailyBriefs, selectedBriefFilename]
  );

  // Auth Gate (Zero icons)
  if (!canAccessPr) {
    return (
      <div className="min-h-[70vh] bg-[#F8FAFC] px-6 py-20">
        <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200/80 bg-white p-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4E8D9C]">
            KHÔNG GIAN NỘI BỘ · PHÂN QUYỀN PR
          </p>
          <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight text-[#123458]">
            Khu vực Giám sát Truyền thông &amp; Điều phối Khủng hoảng
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#475569]">
            Không gian làm việc chứa bản tin tổng hợp điều hành, chuỗi đầu báo lan truyền và{' '}
            <strong className="text-[#123458]">Dự thảo Thông cáo báo chí (.md)</strong>. Vui lòng đăng nhập bằng tài khoản{' '}
            <code className="font-mono text-xs font-semibold text-[#123458]">analyst</code> hoặc{' '}
            <code className="font-mono text-xs font-semibold text-[#123458]">admin</code>.
          </p>
          <button
            type="button"
            onClick={onOpenLogin}
            className="mt-7 cursor-pointer rounded-full bg-[#123458] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4E8D9C]"
          >
            Đăng nhập Bộ phận PR / Admin →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <PrHeaderSection
        user={user}
        totalKeywords={keywords.length}
        onOpenKeywords={() => setKeywordsDrawerOpen(true)}
        dailyBriefs={dailyBriefs}
        selectedBriefFilename={selectedBriefFilename}
        onSelectBriefFilename={setSelectedBriefFilename}
        onOpenBrief={() => setBriefDrawerOpen(true)}
      />

      <PrSlaMetrics
        clusters={clusters}
        activeStatusFilter={statusFilter}
        activeSeverityFilter={severityFilter}
        velocityOnly={velocityOnly}
        onSelectOpen={() => {
          setVelocityOnly(false);
          setSeverityFilter('ALL');
          setStatusFilter((prev) => (prev === 'OPEN' ? 'ALL' : 'OPEN'));
        }}
        onSelectGemini={() => {
          setVelocityOnly(false);
          setStatusFilter('ALL');
          setSeverityFilter((prev) => (prev === 'HIGH' ? 'ALL' : 'HIGH'));
        }}
        onSelectVelocity={() => {
          setStatusFilter('ALL');
          setSeverityFilter('ALL');
          setVelocityOnly((prev) => !prev);
        }}
        onSelectResolved={() => {
          setVelocityOnly(false);
          setSeverityFilter('ALL');
          setStatusFilter((prev) => (prev === 'RESOLVED' ? 'ALL' : 'RESOLVED'));
        }}
      />

      <PrFilterBar
        clusters={clusters}
        statusFilter={statusFilter}
        onChangeStatus={setStatusFilter}
        entityFilter={entityFilter}
        onChangeEntity={setEntityFilter}
        severityFilter={severityFilter}
        onChangeSeverity={setSeverityFilter}
        searchQuery={searchQuery}
        onChangeSearch={setSearchQuery}
        velocityOnly={velocityOnly}
        onToggleVelocityOnly={() => setVelocityOnly((v) => !v)}
      />

      <PrClusterQueue
        clusters={filteredClusters}
        onSelectCluster={(c) => setActiveClusterKey(c.event_cluster_key)}
        onQuickAck={handleQuickAck}
        pendingNewCount={pendingNewCount}
        onApplyFreshData={handleApplyFreshData}
      />

      <PrIncidentDrawer
        cluster={activeCluster}
        user={user}
        onClose={() => setActiveClusterKey(null)}
        onUpdateWorkflow={handleUpdateClusterWorkflow}
      />

      <PrDailyBriefDrawer
        open={briefDrawerOpen}
        briefItem={selectedBriefItem}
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
