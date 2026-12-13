import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminTab } from './components/AdminTab';
import { ArticleModal } from './components/ArticleModal';
import { Footer } from './components/Footer';
import { LoginDialog } from './components/LoginDialog';
import { Navbar } from './components/Navbar';
import { OverviewSection } from './components/OverviewSection';
import { PrCrisisTab } from './components/PrCrisisTab';
import { UrbanRadarTab } from './components/UrbanRadarTab';
import { DEMO_ARTICLES, DEMO_HEALTH, DEMO_SUMMARY } from './data/mockData';
import { useResilientPolling } from './hooks/useResilientPolling';
import {
  clearAuth,
  getSavedAuth,
  loadClusterSnapshot,
  updateArticleWorkflow,
  verifySession,
} from './services/api';

function getInitialViewFromHash() {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase();
  if (['overview', 'urban', 'pr', 'admin'].includes(hash)) {
    return hash;
  }
  return 'overview';
}

export function App() {
  const [activeView, setActiveView] = useState(getInitialViewFromHash);
  const [user, setUser] = useState(() => getSavedAuth().user);
  const [loginOpen, setLoginOpen] = useState(false);

  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState(null);

  const allowMock = import.meta.env.VITE_ENABLE_MOCK === 'true';

  const {
    data: liveSnapshot,
    setData: setLiveSnapshot,
    syncStatus,
    isInitialLoading,
    isInitialError,
    isRefreshing,
    lastUpdatedAt,
    manualRefresh,
  } = useResilientPolling({
    cacheKey: `ncr_public_radar_v1_${user?.username || 'public'}`,
    fetcher: (signal) => loadClusterSnapshot({ limit: 200 }, signal),
    intervalMs: 30000,
    timeoutMs: 13000,
    enabled: autoRefresh,
    getSignature: (snap) =>
      `${snap?.summary?.total_articles ?? 0}:${snap?.articles?.length ?? 0}:${snap?.articles?.[0]?.id ?? 0}:${snap?.articles?.[0]?.workflow_status ?? ''}`,
    initialFallbackData: allowMock
      ? {
          mode: 'demo',
          summary: DEMO_SUMMARY,
          articles: DEMO_ARTICLES,
          health: DEMO_HEALTH,
          error: null,
        }
      : undefined,
  });

  const snapshot = useMemo(() => {
    if (liveSnapshot) return liveSnapshot;
    return {
      mode: allowMock ? 'demo' : 'live',
      summary: {
        total_articles: 0,
        articles_last_hour: 0,
        pending_count: 0,
        dlq_count: 0,
        crisis_count: 0,
        urban_alert_count: 0,
        brand_alert_count: 0,
        sentiment_breakdown: { negative: 0, neutral: 0, positive: 0 },
        avg_local_latency_sec: 0,
        avg_cloud_latency_sec: 0,
        last_updated: new Date().toISOString(),
      },
      articles: [],
      health: DEMO_HEALTH,
      error: null,
    };
  }, [liveSnapshot, allowMock]);

  const selectView = useCallback((view) => {
    setActiveView(view);
    window.location.hash = `#/${view}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => setActiveView(getInitialViewFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    verifySession().then((verifiedUser) => {
      if (verifiedUser !== undefined) {
        setUser(verifiedUser);
      }
    });
  }, []);

  const handleLogout = () => {
    clearAuth();
    setUser(null);
    if (activeView === 'admin') {
      selectView('overview');
    }
  };

  const handleChangeWorkflow = async (articleId, nextStatus) => {
    const actor = user?.username || 'analyst';
    await updateArticleWorkflow(articleId, nextStatus, actor);
    setLiveSnapshot((prev) =>
      prev
        ? {
            ...prev,
            articles: prev.articles.map((a) =>
              a.id === articleId ? { ...a, workflow_status: nextStatus, handled_by: actor } : a
            ),
          }
        : prev
    );
    setSelectedArticle((prev) =>
      prev && prev.id === articleId
        ? { ...prev, workflow_status: nextStatus, handled_by: actor }
        : prev
    );
  };

  const onlineNodesCount =
    snapshot.health?.nodes?.filter((n) => n.status === 'online').length ?? 5;
  const navbarMode =
    snapshot.mode === 'demo' ? 'demo' : syncStatus === 'reconnecting' ? 'cached' : 'live';

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#123458]">
      <a href="#main-content" className="skip-link">
        Bỏ qua thanh điều hướng
      </a>

      <Navbar
        activeView={activeView}
        onSelectView={selectView}
        user={user}
        onOpenLogin={() => setLoginOpen(true)}
        onLogout={handleLogout}
        dataMode={navbarMode}
        onlineNodesCount={onlineNodesCount}
        dlqCount={snapshot.summary?.dlq_count ?? 0}
      />

      <main id="main-content" className="flex-1">
        {activeView === 'overview' && (
          <OverviewSection
            summary={snapshot.summary}
            health={snapshot.health}
            articles={snapshot.articles}
            loading={isInitialLoading}
            dataMode={navbarMode}
            onSelectView={selectView}
            onOpenLogin={() => setLoginOpen(true)}
            onSelectArticle={setSelectedArticle}
            user={user}
          />
        )}

        {activeView === 'urban' && (
          <UrbanRadarTab
            articles={snapshot.articles}
            summary={snapshot.summary}
            loading={isInitialLoading}
            isInitialError={isInitialError}
            syncStatus={syncStatus}
            lastUpdatedAt={lastUpdatedAt}
            isRefreshing={isRefreshing}
            error={snapshot.error}
            onRefresh={manualRefresh}
            onSelectArticle={setSelectedArticle}
            autoRefresh={autoRefresh}
            onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
          />
        )}

        {activeView === 'pr' && (
          <PrCrisisTab
            articles={snapshot.articles}
            user={user}
            syncStatus={syncStatus}
            lastUpdatedAt={lastUpdatedAt}
            isRefreshing={isRefreshing}
            isInitialLoading={isInitialLoading}
            isInitialError={isInitialError}
            onManualRefresh={manualRefresh}
            onOpenLogin={() => setLoginOpen(true)}
            onSelectArticle={setSelectedArticle}
            onChangeWorkflow={handleChangeWorkflow}
          />
        )}

        {activeView === 'admin' && (
          <AdminTab
            user={user}
            health={snapshot.health}
            summary={snapshot.summary}
            articles={snapshot.articles}
            onOpenLogin={() => setLoginOpen(true)}
            onNavigatePr={(keyword) => {
              const targetHash = keyword
                ? `#/pr?keyword=${encodeURIComponent(keyword)}`
                : '#/pr';
              window.location.hash = targetHash;
              setActiveView('pr');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      <Footer
        dlqCount={snapshot.summary?.dlq_count ?? 0}
        onSelectView={selectView}
      />

      <LoginDialog
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          manualRefresh();
          if (activeView === 'overview') {
            selectView(loggedInUser.role === 'admin' ? 'admin' : 'pr');
          }
        }}
      />

      <ArticleModal
        article={selectedArticle}
        user={user}
        onClose={() => setSelectedArticle(null)}
        onChangeWorkflow={handleChangeWorkflow}
      />
    </div>
  );
}

export default App;
