"use client";

import { Button } from "@/components/ui/Button";

export default function RouteError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="report-missing">
      <p className="section-label">Something went wrong</p>
      <h1>This page hit an unexpected error.</h1>
      <p>Try again, or head back home if the problem continues.</p>
      <div style={{ display: "flex", gap: "var(--space-2)" }}>
        <Button onClick={reset}>Try again</Button>
        <Button href="/" variant="secondary">
          Back to home
        </Button>
      </div>
    </main>
  );
}
