"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import Link from "next/link";
import type { Route } from "next";
import { MoreVertical } from "lucide-react";
import type { Report } from "@/features/reports/types";
import { StatusPill } from "./StatusPill";

function formatUpdated(iso: string) {
  const date = new Date(`${iso}T00:00:00`);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function Kebab({
  busy,
  report,
  onArchive,
  onDuplicate,
}: {
  busy?: boolean;
  report: Report;
  onArchive: (id: string) => void | Promise<void>;
  onDuplicate: (report: Report) => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const items = menuRef.current?.querySelectorAll<HTMLElement>(".kebab__item");
    items?.[0]?.focus();

    const onDocClick = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onMenuKeyDown = (event: ReactKeyboardEvent) => {
    if (event.key === "Tab") {
      setOpen(false);
      return;
    }
    const items = [
      ...(menuRef.current?.querySelectorAll<HTMLElement>(".kebab__item") ?? []),
    ];
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(index + 1) % items.length].focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(index - 1 + items.length) % items.length].focus();
    }
  };

  return (
    <div className="kebab" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="kebab__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Actions for ${report.title}`}
        disabled={busy}
        onClick={() => setOpen((value) => !value)}
      >
        <MoreVertical size={16} />
      </button>
      {open ? (
        <div
          className="kebab__menu"
          role="menu"
          ref={menuRef}
          onKeyDown={onMenuKeyDown}
        >
          <Link
            className="kebab__item"
            href={`/reports/${report.id}` as Route}
            role="menuitem"
          >
            Edit report
          </Link>
          {report.status === "published" && report.token ? (
            <Link
              className="kebab__item"
              href={`/r/${report.token}` as Route}
              role="menuitem"
            >
              View share link
            </Link>
          ) : null}
          <button
            type="button"
            className="kebab__item"
            role="menuitem"
            disabled={busy}
            onClick={() => {
              void onDuplicate(report);
              close();
            }}
          >
            Duplicate
          </button>
          {report.status !== "archived" ? (
            <button
              type="button"
              className="kebab__item"
              role="menuitem"
              disabled={busy}
              onClick={() => {
                void onArchive(report.id);
                close();
              }}
            >
              Archive
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function ReportTable({
  busyReportId,
  reports,
  onArchive,
  onDuplicate,
}: {
  busyReportId?: string;
  reports: Report[];
  onArchive: (id: string) => void | Promise<void>;
  onDuplicate: (report: Report) => void | Promise<void>;
}) {
  return (
    <div className="report-table">
      <table>
        <thead>
          <tr>
            <th>Client</th>
            <th>Report</th>
            <th>Period</th>
            <th>Status</th>
            <th>Updated</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr className="report-table__row" key={report.id}>
              <td>
                <Link
                  className="report-table__client"
                  href={`/reports/${report.id}` as Route}
                >
                  {report.client}
                </Link>
              </td>
              <td className="report-table__title">{report.title}</td>
              <td className="report-table__period">{report.period}</td>
              <td>
                <StatusPill status={report.status} />
              </td>
              <td className="report-table__updated">
                {formatUpdated(report.updatedAt)}
              </td>
              <td className="report-table__actions">
                <Kebab
                  busy={busyReportId === report.id}
                  report={report}
                  onArchive={onArchive}
                  onDuplicate={onDuplicate}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
