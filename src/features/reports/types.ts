export type ReportStatus = "draft" | "generated" | "published" | "archived";

export type ReportMetric = {
  label: string;
  value: string;
  hint?: string;
};

export type ReportSection = {
  id: string;
  label: string;
  heading: string;
  body: string;
};

export type Report = {
  id: string;
  clientId?: string;
  client: string;
  title: string;
  period: string;
  status: ReportStatus;
  updatedAt: string;
  publishedAt?: string;
  token?: string;
  metrics: ReportMetric[];
  sections: ReportSection[];
};

export const STATUS_LABEL: Record<ReportStatus, string> = {
  draft: "Draft",
  generated: "Generated",
  published: "Published",
  archived: "Archived",
};
