import type { Report } from "@/features/reports/types";
import { MetricGrid } from "./MetricPanel";

function formatPublished(iso?: string) {
  if (!iso) return null;
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function ReportDocument({ report }: { report: Report }) {
  const published = formatPublished(report.publishedAt);

  return (
    <article className="report-doc">
      <p className="report-doc__client">{report.client}</p>
      <p className="report-doc__title">{report.title}</p>
      {published ? (
        <p className="report-doc__date">Published {published}</p>
      ) : null}

      <hr className="report-doc__divider" />

      <div className="report-doc__metrics">
        <MetricGrid metrics={report.metrics} columns={2} />
      </div>

      {report.sections.map((section) => (
        <section
          className="report-doc__section"
          id={section.id}
          key={section.id}
        >
          <p className="section-label">{section.label}</p>
          <h2>{section.heading}</h2>
          <p>{section.body}</p>
        </section>
      ))}
    </article>
  );
}
