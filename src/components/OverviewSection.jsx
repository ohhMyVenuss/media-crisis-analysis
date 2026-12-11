import { AnalyticsVisualSection } from './overview/AnalyticsVisualSection';
import { DualChannelShowcase } from './overview/DualChannelShowcase';
import { HeroRadarSection } from './overview/HeroRadarSection';
import { HowItWorksInteractive } from './overview/HowItWorksInteractive';
import { InfraFooterStrip } from './overview/InfraFooterStrip';
import { LiveMetricsSection } from './overview/LiveMetricsSection';

export function OverviewSection({
  summary,
  onSelectView,
  onOpenLogin,
  user,
}) {
  return (
    <div>
      <HeroRadarSection
        user={user}
        onSelectView={onSelectView}
        onOpenLogin={onOpenLogin}
      />

      <LiveMetricsSection summary={summary} />

      <div className="space-y-14 pt-14">
        <DualChannelShowcase
          user={user}
          onSelectView={onSelectView}
          onOpenLogin={onOpenLogin}
        />

        <HowItWorksInteractive onSelectView={onSelectView} />

        <AnalyticsVisualSection summary={summary} />

        <InfraFooterStrip dlqCount={summary?.dlq_count ?? 0} />
      </div>
    </div>
  );
}
