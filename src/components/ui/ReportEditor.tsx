"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import type { Report, ReportSection, ReportStatus } from "@/features/reports/types";
import { Button } from "./Button";
import { StatusPill } from "./StatusPill";
import { Dialog } from "./Dialog";
import { useToast } from "./Toast";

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
  const [activeSection, setActiveSection] = useState(sections[0]?.id ?? "");
  const [saved, setSaved] = useState(false);
  const [confirmingPublish, setConfirmingPublish] = useState(false);
  const [pendingRegen, setPendingRegen] = useState<ReportSection | null>(null);
  const savedTimer = useRef<number | undefined>(undefined);

  const token = report.token;
  const isPublished = status === "published";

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

  const updateSection = (id: string, patch: Partial<ReportSection>) => {
    setSections((current) =>
      current.map((section) =>
        section.id === id ? { ...section, ...patch } : section,
      ),
    );
  };

  const confirmRegen = () => {
    if (!pendingRegen) return;
    updateSection(pendingRegen.id, {
      body: `Regenerated draft for ${pendingRegen.heading.toLowerCase()}. Review and edit before publishing.`,
    });
    flagSaved();
    notify("Section regenerated");
    setPendingRegen(null);
  };

  const scrollTo = (id: string) => {
    setActiveSection(id);
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const publish = () => {
    setStatus("published");
    setConfirmingPublish(false);
    flagSaved();
    notify("Report published");
  };

  const copyLink = () => {
    if (!token) return;
    void navigator.clipboard?.writeText(publicUrl(token));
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
            onChange={(event) => setTitle(event.target.value)}
            onBlur={flagSaved}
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
          ) : null}
          <StatusPill status={status} />
          <Button variant="secondary" onClick={flagSaved}>
            Save
          </Button>
          <div style={{ position: "relative" }}>
            <Button
              onClick={() => setConfirmingPublish((value) => !value)}
              disabled={isPublished}
            >
              {isPublished ? "Published" : "Publish"}
            </Button>
            {confirmingPublish && !isPublished ? (
              <div className="publish-confirm" role="dialog">
                Publishing makes this report visible to anyone with its share
                link.
                <div className="publish-confirm__actions">
                  <Button onClick={publish}>Confirm publish</Button>
                  <Button
                    variant="ghost"
                    onClick={() => setConfirmingPublish(false)}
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
        token ? (
          <div className="editor__share">
            <span className="editor__share-label">Share link</span>
            <input
              className="editor__share-url"
              readOnly
              value={publicUrl(token)}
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
              A live build generates a working public link on publish. This
              demo report has no hosted link.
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
              onCommit={flagSaved}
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
  onCommit,
  onFocusSection,
  onRegenerate,
}: {
  section: ReportSection;
  onHeadingChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  onCommit: () => void;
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
        onBlur={onCommit}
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
        onBlur={onCommit}
      />
    </section>
  );
}
