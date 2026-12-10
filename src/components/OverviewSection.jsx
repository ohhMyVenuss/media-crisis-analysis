import { AnalyticsVisualSection } from './overview/AnalyticsVisualSection';
import { DualChannelShowcase } from './overview/DualChannelShowcase';
import { HeroRadarSection } from './overview/HeroRadarSection';
import { HowItWorksInteractive } from './overview/HowItWorksInteractive';
import { InfraFooterStrip } from './overview/InfraFooterStrip';

export function OverviewSection({
  summary,
  articles,
  onSelectView,
  onOpenLogin,
  onSelectArticle,
  user,
}) {
  return (
    <div className="space-y-14">
      <HeroRadarSection
        summary={summary}
        articles={articles}
        user={user}
        onSelectView={onSelectView}
        onOpenLogin={onOpenLogin}
        onSelectArticle={onSelectArticle}
      />

      <DualChannelShowcase
        user={user}
        onSelectView={onSelectView}
        onOpenLogin={onOpenLogin}
      />

      <HowItWorksInteractive onSelectView={onSelectView} />

      <AnalyticsVisualSection summary={summary} />

      <InfraFooterStrip dlqCount={summary?.dlq_count ?? 0} />
    </div>
  );
}
