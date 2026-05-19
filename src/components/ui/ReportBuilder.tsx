"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { Sparkles } from "lucide-react";
import { AppShell } from "@/components/ui/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { TextArea } from "@/components/ui/TextArea";
import { Select } from "@/components/ui/Select";
import { FormSection } from "@/components/ui/FormSection";
import { MetricGrid } from "@/components/ui/MetricPanel";
import { SkeletonText } from "@/components/ui/SkeletonText";
import { CsvImport } from "@/components/ui/CsvImport";
import { createCheckoutSessionAction } from "@/app/billing/actions";
import type { Entitlement } from "@/features/billing/entitlement";
import type { CsvImportResult } from "@/features/reports/parse-csv";
import type { AppWorkspaceIdentity } from "./AppShell";
import { useToast } from "./Toast";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const MONTH_OPTIONS = MONTHS.map((label, index) => ({
  value: String(index),
  label,
}));

const YEAR_OPTIONS = ["2025", "2026"].map((year) => ({
  value: year,
  label: year,
}));

type Phase = "idle" | "generating";

type Form = {
  client: string;
  month: string;
  year: string;
  tickets: string;
  risks: string;
  hours: string;
  incidents: string;
  summary: string;
  wins: string;
  nextAction: string;
};

const EMPTY_FORM: Form = {
  client: "",
  month: "3",
  year: "2026",
  tickets: "",
  risks: "",
  hours: "",
  incidents: "",
  summary: "",
  wins: "",
  nextAction: "",
};

export function ReportBuilder({
  entitlement,
  initialClient,
  workspace,
}: {
  entitlement?: Entitlement;
  initialClient?: string;
  workspace?: AppWorkspaceIdentity;
}) {
  const router = useRouter();
  const { notify } = useToast();
  const initialForm = {
    ...EMPTY_FORM,
    client: initialClient?.trim() ?? "",
  };
  const [form, setForm] = useState<Form>(initialForm);
  const [preview, setPreview] = useState<Form>(initialForm);
  const [phase, setPhase] = useState<Phase>("idle");
  const [paywall, setPaywall] = useState<string | null>(null);

  const set = (key: keyof Form) => (value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const commitPreview = () => setPreview(form);

  const handleCsvImport = (result: CsvImportResult) => {
    const patch = {
      tickets: String(result.ticketsClosed),
      hours: String(result.hoursSaved),
      incidents: String(result.securityIncidents),
      risks: String(result.risksPrevented),
    };
    setForm((current) => ({ ...current, ...patch }));
    setPreview((current) => ({ ...current, ...patch }));
  };

  const periodLabel = `${MONTHS[Number(preview.month)]} ${preview.year}`;
  const hasPreview = preview.client.trim().length > 0;
  const isAtTrialLimit =
    entitlement !== undefined &&
    !entitlement.active &&
    entitlement.reportsUsed >= entitlement.reportsLimit;

  const previewMetrics = [
    { label: "Tickets closed", value: preview.tickets || "—" },
    { label: "Risks prevented", value: preview.risks || "—" },
    { label: "Hours saved", value: preview.hours ? `${preview.hours} hrs` : "—" },
  ];

  const generate = async () => {
    if (form.client.trim().length < 2) {
      notify("Add a client name before generating");
      return;
    }

    setPhase("generating");
    setPaywall(null);

    try {
      const response = await fetch("/api/reports/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });
      const payload = (await response.json().catch(() => null)) as {
        reportId?: string;
        error?: string;
      } | null;

      if (response.status === 402) {
        setPaywall(payload?.error ?? "Upgrade to generate more reports.");
        notify("Upgrade required to generate more reports");
        return;
      }

      if (!response.ok || !payload?.reportId) {
        throw new Error(payload?.error ?? "Could not generate this report.");
      }

      notify("Report generated");
      router.push(`/reports/${payload.reportId}` as Route);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not generate this report.");
    } finally {
      setPhase("idle");
    }
  };

  return (
    <AppShell active="reports" entitlement={entitlement} workspace={workspace}>
      <PageHeader
        title="Create a client value report"
        subtitle="Fill in the month's activity. Generated sections are editable before publishing."
        action={
          <Button href="/dashboard" variant="secondary">
            Back to reports
          </Button>
        }
      />

      <div className="builder">
        <div className="builder__form">
          <FormSection title="Client & period">
            <div className="form-grid">
              <TextField
                label="Client name"
                name="client"
                placeholder="Acme Manufacturing"
                value={form.client}
                onChange={(event) => set("client")(event.target.value)}
                onBlur={commitPreview}
              />
              <div className="form-grid form-grid--2">
                <Select
                  label="Reporting month"
                  name="month"
                  options={MONTH_OPTIONS}
                  value={form.month}
                  onChange={(event) => set("month")(event.target.value)}
                  onBlur={commitPreview}
                />
                <Select
                  label="Year"
                  name="year"
                  options={YEAR_OPTIONS}
                  value={form.year}
                  onChange={(event) => set("year")(event.target.value)}
                  onBlur={commitPreview}
                />
              </div>
            </div>
          </FormSection>

          <FormSection title="Activity metrics">
            <div className="form-grid form-grid--2">
              <TextField
                label="Tickets closed"
                name="tickets"
                type="number"
                min={0}
                inputMode="numeric"
                placeholder="142"
                value={form.tickets}
                onChange={(event) => set("tickets")(event.target.value)}
                onBlur={commitPreview}
              />
              <TextField
                label="Risks prevented"
                name="risks"
                type="number"
                min={0}
                inputMode="numeric"
                placeholder="9"
                value={form.risks}
                onChange={(event) => set("risks")(event.target.value)}
                onBlur={commitPreview}
              />
              <TextField
                label="Hours saved"
                name="hours"
                type="number"
                min={0}
                inputMode="numeric"
                placeholder="18"
                value={form.hours}
                onChange={(event) => set("hours")(event.target.value)}
                onBlur={commitPreview}
              />
              <TextField
                label="Security incidents"
                name="incidents"
                type="number"
                min={0}
                inputMode="numeric"
                placeholder="2"
                value={form.incidents}
                onChange={(event) => set("incidents")(event.target.value)}
                onBlur={commitPreview}
              />
            </div>
          </FormSection>

          <FormSection title="Narrative inputs">
            <div className="form-grid">
              <TextArea
                label="Service summary notes"
                name="summary"
                minRows={6}
                placeholder="What happened this month — recurring issues resolved, projects completed..."
                value={form.summary}
                onChange={(event) => set("summary")(event.target.value)}
                onBlur={commitPreview}
              />
              <TextArea
                label="Wins delivered"
                name="wins"
                minRows={4}
                placeholder="Specific wins worth highlighting to the client."
                value={form.wins}
                onChange={(event) => set("wins")(event.target.value)}
                onBlur={commitPreview}
              />
              <TextArea
                label="Recommended next action"
                name="nextAction"
                minRows={3}
                placeholder="What you want the client to approve or decide next."
                value={form.nextAction}
                onChange={(event) => set("nextAction")(event.target.value)}
                onBlur={commitPreview}
              />
            </div>
          </FormSection>

          <FormSection title="Ticket data">
            <CsvImport onImport={handleCsvImport} />
          </FormSection>

          {paywall || isAtTrialLimit ? (
            <div className="upgrade-panel" role="status">
              <div>
                <p className="upgrade-panel__title">
                  {paywall ?? "Trial report limit reached"}
                </p>
                <p className="upgrade-panel__body">
                  Upgrade to Starter to keep generating client-ready reports
                  with share links and PDF export.
                </p>
              </div>
              <form action={createCheckoutSessionAction}>
                <input type="hidden" name="plan" value="starter" />
                <button className="button button--primary" type="submit">
                  Upgrade to Starter
                </button>
              </form>
            </div>
          ) : null}

          <div className="builder__action-row">
            <Button
              size="lg"
              block
              onClick={generate}
              disabled={phase === "generating" || isAtTrialLimit}
            >
              {phase === "generating" ? (
                <>
                  Generating
                  <span className="dots" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                </>
              ) : (
                <>
                  <Sparkles size={17} />
                  {isAtTrialLimit ? "Upgrade to generate" : "Generate report"}
                </>
              )}
            </Button>
            <p className="builder__action-note">
              Generated sections are fully editable before publishing.
            </p>
          </div>
        </div>

        <div className="builder__preview">
          <div className="preview-panel">
            <div className="preview-panel__header">
              <p className="section-label">Report preview</p>
            </div>
            {phase === "generating" ? (
              <div className="preview-panel__body">
                <SkeletonText lines={3} />
                <div style={{ height: "var(--space-5)" }} />
                <SkeletonText lines={4} />
              </div>
            ) : hasPreview ? (
              <div className="preview-panel__body fade-in">
                <p className="preview-doc-title">{preview.client}</p>
                <p className="preview-doc-meta">{periodLabel} value report</p>
                <div style={{ margin: "var(--space-4) 0" }}>
                  <MetricGrid metrics={previewMetrics} columns={3} />
                </div>
                {preview.summary ? (
                  <div className="preview-doc-section">
                    <p className="section-label">Service summary</p>
                    <p>{preview.summary}</p>
                  </div>
                ) : null}
                {preview.nextAction ? (
                  <div className="preview-doc-section">
                    <p className="section-label">Recommended next action</p>
                    <p>{preview.nextAction}</p>
                  </div>
                ) : null}
              </div>
            ) : (
              <p className="preview-panel__empty">
                Fill in client details to see a live preview of the report.
              </p>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
