import clsx from "clsx";
import { STATUS_LABEL, type ReportStatus } from "@/features/reports/types";

export function StatusPill({ status }: { status: ReportStatus }) {
  return (
    <span className={clsx("status-pill", `status-pill--${status}`)}>
      <span className="status-pill__dot" aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}
