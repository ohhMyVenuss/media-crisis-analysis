import { AnalyticsVisualSection } from './overview/AnalyticsVisualSection';
import { CoreFeaturesBento } from './overview/CoreFeaturesBento';
import { DualChannelShowcase } from './overview/DualChannelShowcase';
import { HeroRadarSection } from './overview/HeroRadarSection';
import { HighSeverityAlertsSection } from './overview/HighSeverityAlertsSection';
import { HowItWorksInteractive } from './overview/HowItWorksInteractive';
import { InfraFooterStrip } from './overview/InfraFooterStrip';
import { LiveMetricsSection } from './overview/LiveMetricsSection';
import { NewsSourcesSection } from './overview/NewsSourcesSection';
import { TeamSection } from './overview/TeamSection';

export function OverviewSection({
  summary,
  articles,
  loading,
  dataMode,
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

      <HighSeverityAlertsSection
        articles={articles}
        dataMode={dataMode}
        loading={loading}
        onSelectView={onSelectView}
      />

      <div className="border-t border-slate-200/70 bg-white py-20 md:py-28">
        <AnalyticsVisualSection summary={summary} articles={articles} dataMode={dataMode} />
      </div>

      <div>
        <TeamSection />
        <InfraFooterStrip dlqCount={summary?.dlq_count ?? 0} />
      </div>
    </div>
  );
}
