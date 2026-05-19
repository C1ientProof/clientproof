"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import type { Report, ReportSection, ReportStatus } from "@/features/reports/types";
import { Button } from "./Button";
import { StatusPill } from "./StatusPill";
import { Dialog } from "./Dialog";
import { useToast } from "./Toast";

type SaveState = "idle" | "saving" | "publishing";

function publicUrl(token: string) {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/r/${token}`;
  }
  return `/r/${token}`;
}

export function ReportEditor({ report }: { report: Report }) {
  const { notify } = useToast();
  const [title, setTitle] = useState(report.title);
  const [sections, setSections] = useState<ReportSection[]>(report.sections);
  const [status, setStatus] = useState<ReportStatus>(report.status);
  const [publicToken, setPublicToken] = useState(report.token);
  const [activeSection, setActiveSection] = useState(sections[0]?.id ?? "");
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [confirmingPublish, setConfirmingPublish] = useState(false);
  const [pendingRegen, setPendingRegen] = useState<ReportSection | null>(null);
  const savedTimer = useRef<number | undefined>(undefined);

  const isPublished = status === "published";
  const isBusy = saveState !== "idle";

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>(".section-editor");
    if (elements.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-12% 0px -75% 0px" },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const flagSaved = () => {
    setSaved(true);
    window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaved(false), 2000);
  };

  const markDirty = () => {
    setDirty(true);
    setSaved(false);
  };

  const updateSection = (id: string, patch: Partial<ReportSection>) => {
    setSections((current) =>
      current.map((section) =>
        section.id === id ? { ...section, ...patch } : section,
      ),
    );
    markDirty();
  };

  const applyReport = (nextReport: Report) => {
    setTitle(nextReport.title);
    setSections(nextReport.sections);
    setStatus(nextReport.status);
    setPublicToken(nextReport.token);
    setDirty(false);
  };

  const confirmRegen = () => {
    if (!pendingRegen) return;
    updateSection(pendingRegen.id, {
      body: `Regenerated draft for ${pendingRegen.heading.toLowerCase()}. Review and edit before publishing.`,
    });
    notify("Section regenerated. Save to keep this change.");
    setPendingRegen(null);
  };

  const scrollTo = (id: string) => {
    setActiveSection(id);
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const saveReport = async (nextState: SaveState = "saving") => {
    setSaveState(nextState);

    try {
      const response = await fetch(`/api/reports/${report.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          sections: sections.map((section) => ({
            id: section.id,
            heading: section.heading,
            body: section.body,
          })),
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        report?: Report;
        error?: string;
      } | null;

      if (!response.ok || !payload?.report) {
        throw new Error(payload?.error ?? "Could not save this report.");
      }

      applyReport(payload.report);
      flagSaved();
      notify("Report saved");
      return payload.report;
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not save this report.");
      return null;
    } finally {
      setSaveState("idle");
    }
  };

  const publish = async () => {
    setSaveState("publishing");

    try {
      const response = await fetch(`/api/reports/${report.id}/publish`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          sections: sections.map((section) => ({
            id: section.id,
            heading: section.heading,
            body: section.body,
          })),
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        report?: Report;
        error?: string;
      } | null;

      if (!response.ok || !payload?.report) {
        throw new Error(payload?.error ?? "Could not publish this report.");
      }

      applyReport(payload.report);
      setConfirmingPublish(false);
      flagSaved();
      notify("Report published");
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not publish this report.",
      );
    } finally {
      setSaveState("idle");
    }
  };

  const copyLink = () => {
    if (!publicToken) return;
    void navigator.clipboard?.writeText(publicUrl(publicToken));
    notify("Share link copied");
  };

  return (
    <>
      <div className="editor__bar">
        <div className="editor__title-block">
          <input
            className="editor__title-input"
            value={title}
            aria-label="Report title"
            onChange={(event) => {
              setTitle(event.target.value);
              markDirty();
            }}
          />
          <p className="editor__meta">
            {report.client} · {report.period}
          </p>
        </div>
        <div className="editor__actions">
          {saved ? (
            <span className="editor__saved">
              <Check size={14} style={{ verticalAlign: "-2px" }} /> Saved
            </span>
          ) : dirty ? (
            <span className="editor__saved editor__saved--dirty">
              Unsaved changes
            </span>
          ) : null}
          <StatusPill status={status} />
          <Button
            variant="secondary"
            onClick={() => void saveReport()}
            disabled={!dirty || isBusy}
          >
            {saveState === "saving" ? "Saving" : "Save"}
          </Button>
          <div style={{ position: "relative" }}>
            <Button
              onClick={() => setConfirmingPublish((value) => !value)}
              disabled={isPublished || isBusy}
            >
              {saveState === "publishing"
                ? "Publishing"
                : isPublished
                  ? "Published"
                  : "Publish"}
            </Button>
            {confirmingPublish && !isPublished ? (
              <div className="publish-confirm" role="dialog">
                Publishing saves the latest edits and makes this report visible
                to anyone with its share link.
                <div className="publish-confirm__actions">
                  <Button onClick={() => void publish()} disabled={isBusy}>
                    Confirm publish
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setConfirmingPublish(false)}
                    disabled={isBusy}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
          <Button variant="secondary" onClick={() => window.print()}>
            Export PDF
          </Button>
        </div>
      </div>

      {isPublished ? (
        publicToken ? (
          <div className="editor__share">
            <span className="editor__share-label">Share link</span>
            <input
              className="editor__share-url"
              readOnly
              value={publicUrl(publicToken)}
              aria-label="Public share link"
              onFocus={(event) => event.currentTarget.select()}
            />
            <Button variant="secondary" onClick={copyLink}>
              Copy
            </Button>
          </div>
        ) : (
          <div className="editor__share">
            <span className="editor__share-label">Published</span>
            <span
              style={{ color: "var(--muted)", fontSize: "var(--text-sm)" }}
            >
              Publishing is complete, but this report does not have a public
              token. Generate a new report or contact support before sharing.
            </span>
          </div>
        )
      ) : null}

      <div className="editor">
        <aside className="editor__outline">
          <p className="editor__outline-title">Sections</p>
          <div className="editor__outline-list">
            {sections.map((section) => (
              <button
                key={section.id}
                type="button"
                className={
                  "editor__outline-link" +
                  (activeSection === section.id
                    ? " editor__outline-link--active"
                    : "")
                }
                onClick={() => scrollTo(section.id)}
              >
                {section.heading}
              </button>
            ))}
          </div>
        </aside>

        <div className="editor__doc">
          {sections.map((section) => (
            <SectionBlock
              key={section.id}
              section={section}
              onHeadingChange={(value) => {
                updateSection(section.id, { heading: value });
              }}
              onBodyChange={(value) => {
                updateSection(section.id, { body: value });
              }}
              onFocusSection={() => setActiveSection(section.id)}
              onRegenerate={() => setPendingRegen(section)}
            />
          ))}
        </div>
      </div>

      <Dialog
        open={pendingRegen !== null}
        onClose={() => setPendingRegen(null)}
        title="Regenerate this section?"
      >
        <p className="dialog__body">
          This replaces the current text for{" "}
          <strong>{pendingRegen?.heading}</strong>. Edits to other sections are
          unaffected.
        </p>
        <div className="dialog__actions">
          <Button variant="ghost" onClick={() => setPendingRegen(null)}>
            Cancel
          </Button>
          <Button onClick={confirmRegen}>Regenerate section</Button>
        </div>
      </Dialog>
    </>
  );
}

function SectionBlock({
  section,
  onHeadingChange,
  onBodyChange,
  onFocusSection,
  onRegenerate,
}: {
  section: ReportSection;
  onHeadingChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  onFocusSection: () => void;
  onRegenerate: () => void;
}) {
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const autosize = () => {
    const el = bodyRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };

  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [section.body]);

  return (
    <section
      className="section-editor"
      id={section.id}
      onFocusCapture={onFocusSection}
    >
      <div className="section-editor__head">
        <p className="section-label">{section.label}</p>
        <button
          type="button"
          className="section-editor__regen"
          onClick={onRegenerate}
        >
          Regenerate section
        </button>
      </div>
      <input
        className="section-editor__heading"
        value={section.heading}
        aria-label={`${section.label} heading`}
        onChange={(event) => onHeadingChange(event.target.value)}
      />
      <textarea
        ref={bodyRef}
        className="section-editor__body"
        value={section.body}
        rows={4}
        placeholder="Write this section..."
        aria-label={`${section.heading} body`}
        onChange={(event) => {
          onBodyChange(event.target.value);
          autosize();
        }}
        onFocus={autosize}
      />
    </section>
  );
}
