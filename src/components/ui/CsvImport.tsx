"use client";

import { useRef, useState } from "react";
import clsx from "clsx";
import { Check, UploadCloud } from "lucide-react";
import {
  parseTicketCsv,
  type CsvImportResult,
} from "@/features/reports/parse-csv";

type Status =
  | { kind: "idle" }
  | { kind: "done"; result: CsvImportResult }
  | { kind: "error"; message: string };

export function CsvImport({
  onImport,
}: {
  onImport: (result: CsvImportResult) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const ingest = async (file: File | undefined) => {
    if (!file) return;
    try {
      const result = await parseTicketCsv(file);
      setStatus({ kind: "done", result });
      onImport(result);
    } catch (error) {
      setStatus({
        kind: "error",
        message:
          error instanceof Error ? error.message : "Could not read that file.",
      });
    }
  };

  return (
    <button
      type="button"
      className={clsx(
        "dropzone",
        dragging && "dropzone--drag",
        status.kind === "done" && "dropzone--done",
        status.kind === "error" && "dropzone--error",
      )}
      onClick={() => inputRef.current?.click()}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        void ingest(event.dataTransfer.files[0]);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        hidden
        onChange={(event) => void ingest(event.target.files?.[0])}
      />
      {status.kind === "done" ? (
        <Check size={26} strokeWidth={1.8} />
      ) : (
        <UploadCloud size={26} strokeWidth={1.6} />
      )}
      {status.kind === "done" ? (
        <>
          <span className="dropzone__label">{status.result.fileName}</span>
          <span className="dropzone__summary">
            {status.result.rowCount} rows imported ·{" "}
            {status.result.ticketsClosed} closed · metrics filled below
          </span>
        </>
      ) : status.kind === "error" ? (
        <>
          <span className="dropzone__label">Upload ticket export (.csv)</span>
          <span className="dropzone__error">{status.message}</span>
        </>
      ) : (
        <>
          <span className="dropzone__label">Upload ticket export (.csv)</span>
          <span className="dropzone__hint">
            Drag a file here or click to browse — we will fill in the metrics.
          </span>
        </>
      )}
    </button>
  );
}
