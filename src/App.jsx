import { useCallback, useEffect, useState } from 'react';
import { AdminTab } from './components/AdminTab';
import { ArticleModal } from './components/ArticleModal';
import { Footer } from './components/Footer';
import { LoginDialog } from './components/LoginDialog';
import { Navbar } from './components/Navbar';
import { OverviewSection } from './components/OverviewSection';
import { PrCrisisTab } from './components/PrCrisisTab';
import { UrbanRadarTab } from './components/UrbanRadarTab';
import { DEMO_HEALTH, DEMO_SUMMARY } from './data/mockData';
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

  const [snapshot, setSnapshot] = useState({
    mode: 'demo',
    summary: DEMO_SUMMARY,
    articles: [],
    health: DEMO_HEALTH,
    error: null,
  });
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState(null);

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

  const refreshData = useCallback(async () => {
    setLoading(true);
    const data = await loadClusterSnapshot({ limit: 200 });
    setSnapshot(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    verifySession().then((verifiedUser) => {
      if (verifiedUser !== undefined) {
        setUser(verifiedUser);
      }
    });
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const timer = setInterval(() => {
      refreshData();
    }, 30000);
    return () => clearInterval(timer);
  }, [autoRefresh, refreshData]);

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
    setSnapshot((prev) => ({
      ...prev,
      articles: prev.articles.map((a) =>
        a.id === articleId ? { ...a, workflow_status: nextStatus, handled_by: actor } : a
      ),
    }));
    setSelectedArticle((prev) =>
      prev && prev.id === articleId
        ? { ...prev, workflow_status: nextStatus, handled_by: actor }
        : prev
    );
  };

  const onlineNodesCount =
    snapshot.health?.nodes?.filter((n) => n.status === 'online').length ?? 5;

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
        dataMode={snapshot.mode}
        onlineNodesCount={onlineNodesCount}
        dlqCount={snapshot.summary?.dlq_count ?? 0}
      />

      <main id="main-content" className="flex-1">
        {activeView === 'overview' && (
          <OverviewSection
            summary={snapshot.summary}
            health={snapshot.health}
            articles={snapshot.articles}
            loading={loading}
            dataMode={snapshot.mode}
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
            loading={loading}
            error={snapshot.error}
            onRefresh={refreshData}
            onSelectArticle={setSelectedArticle}
            autoRefresh={autoRefresh}
            onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
          />
        )}

        {activeView === 'pr' && (
          <PrCrisisTab
            articles={snapshot.articles}
            user={user}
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
          refreshData();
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
