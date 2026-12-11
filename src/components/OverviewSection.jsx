import { AnalyticsVisualSection } from './overview/AnalyticsVisualSection';
import { CoreFeaturesBento } from './overview/CoreFeaturesBento';
import { DualChannelShowcase } from './overview/DualChannelShowcase';
import { HeroRadarSection } from './overview/HeroRadarSection';
import { HowItWorksInteractive } from './overview/HowItWorksInteractive';
import { InfraFooterStrip } from './overview/InfraFooterStrip';
import { LiveMetricsSection } from './overview/LiveMetricsSection';
import { NewsSourcesSection } from './overview/NewsSourcesSection';

export function OverviewSection({
  summary,
  onSelectView,
  onOpenLogin,
  user,
}) {
  return (
    <div>
      <div className="space-y-14">
        <HeroRadarSection
          user={user}
          onSelectView={onSelectView}
          onOpenLogin={onOpenLogin}
        />

        <LiveMetricsSection summary={summary} />
      </div>

      <DualChannelShowcase
        user={user}
        onSelectView={onSelectView}
        onOpenLogin={onOpenLogin}
      />

      <CoreFeaturesBento />

      <HowItWorksInteractive onSelectView={onSelectView} />

      <NewsSourcesSection />

      <div className="space-y-14 pt-14">
        <AnalyticsVisualSection summary={summary} />

        <InfraFooterStrip dlqCount={summary?.dlq_count ?? 0} />
      </div>
    </div>
  );
}
