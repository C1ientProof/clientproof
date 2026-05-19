"use client";

import { useState } from "react";
import clsx from "clsx";
import type { Report } from "@/features/reports/types";
import { ReportTable } from "./ReportTable";
import { EmptyState } from "./EmptyState";
import { Button } from "./Button";
import { useToast } from "./Toast";

type Filter = "all" | "draft" | "published";
type PendingAction = "archive" | "duplicate";

const TABS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "draft", label: "Draft" },
  { key: "published", label: "Published" },
];

export function ReportsBrowser({ reports: initial }: { reports: Report[] }) {
  const { notify } = useToast();
  const [reports, setReports] = useState<Report[]>(initial);
  const [filter, setFilter] = useState<Filter>("all");
  const [pending, setPending] = useState<{
    action: PendingAction;
    reportId: string;
  } | null>(null);

  const archive = async (id: string) => {
    setPending({ action: "archive", reportId: id });

    try {
      const response = await fetch(`/api/reports/${id}/archive`, {
        method: "POST",
      });
      const payload = (await response.json().catch(() => null)) as {
        report?: Report;
        error?: string;
      } | null;

      if (!response.ok || !payload?.report) {
        throw new Error(payload?.error ?? "Could not archive this report.");
      }

      setReports((current) =>
        current.map((report) =>
          report.id === id ? payload.report as Report : report,
        ),
      );
      notify("Report archived");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not archive this report.");
    } finally {
      setPending(null);
    }
  };

  const duplicate = async (report: Report) => {
    setPending({ action: "duplicate", reportId: report.id });

    try {
      const response = await fetch(`/api/reports/${report.id}/duplicate`, {
        method: "POST",
      });
      const payload = (await response.json().catch(() => null)) as {
        report?: Report;
        error?: string;
      } | null;

      if (!response.ok || !payload?.report) {
        throw new Error(payload?.error ?? "Could not duplicate this report.");
      }

      setReports((current) => [payload.report as Report, ...current]);
      notify("Report duplicated as a draft");
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not duplicate this report.",
      );
    } finally {
      setPending(null);
    }
  };

  const visible = reports.filter((report) => {
    if (filter === "all") return true;
    return report.status === filter;
  });

  return (
    <div>
      <div className="tab-row" role="tablist" aria-label="Filter reports">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={filter === tab.key}
            className={clsx(
              "tab-row__tab",
              filter === tab.key && "tab-row__tab--active",
            )}
            onClick={() => setFilter(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {visible.length > 0 ? (
        <ReportTable
          busyReportId={pending?.reportId}
          reports={visible}
          onArchive={archive}
          onDuplicate={duplicate}
        />
      ) : (
        <div className="panel">
          <EmptyState
            title="No reports here yet"
            body="Create your first one to get started."
            action={<Button href="/reports/new">New report</Button>}
          />
        </div>
      )}
    </div>
  );
}
