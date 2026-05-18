import clsx from "clsx";
import type { ReactNode } from "react";

export function Panel({
  strong = false,
  className,
  children,
}: {
  strong?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={clsx("panel", strong && "panel--strong", className)}>
      {children}
    </div>
  );
}
