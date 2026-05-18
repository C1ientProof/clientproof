import type { CSSProperties } from "react";
import type { ReportMetric } from "@/features/reports/types";

export function MetricGrid({
  metrics,
  columns = 3,
}: {
  metrics: ReportMetric[];
  columns?: number;
}) {
  return (
    <div
      className="metric-grid"
      style={{ "--metric-cols": String(columns) } as CSSProperties}
    >
      {metrics.map((metric) => (
        <div className="metric-panel" key={metric.label}>
          <span className="metric-panel__label">{metric.label}</span>
          <span className="metric-panel__value">{metric.value}</span>
          {metric.hint ? (
            <span className="metric-panel__hint">{metric.hint}</span>
          ) : null}
        </div>
      ))}
    </div>
  );
}
