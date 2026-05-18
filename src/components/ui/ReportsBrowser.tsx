"use client";

import { useState } from "react";
import clsx from "clsx";
import type { Report } from "@/features/reports/types";
import { ReportTable } from "./ReportTable";
import { EmptyState } from "./EmptyState";
import { Button } from "./Button";
import { useToast } from "./Toast";

type Filter = "all" | "draft" | "published";

const TABS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "draft", label: "Draft" },
  { key: "published", label: "Published" },
];

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function ReportsBrowser({ reports: initial }: { reports: Report[] }) {
  const { notify } = useToast();
  const [reports, setReports] = useState<Report[]>(initial);
  const [filter, setFilter] = useState<Filter>("all");

  const archive = (id: string) => {
    setReports((current) =>
      current.map((report) =>
        report.id === id
          ? { ...report, status: "archived", updatedAt: today() }
          : report,
      ),
    );
    notify("Report archived");
  };

  const duplicate = (report: Report) => {
    const copy: Report = {
      ...report,
      id: `${report.id}-copy-${Date.now()}`,
      title: `${report.title} (copy)`,
      status: "draft",
      updatedAt: today(),
      token: undefined,
      publishedAt: undefined,
    };
    setReports((current) => [copy, ...current]);
    notify("Report duplicated as a draft");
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
