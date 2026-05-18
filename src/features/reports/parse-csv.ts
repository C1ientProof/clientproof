import Papa from "papaparse";

export type CsvImportResult = {
  fileName: string;
  rowCount: number;
  ticketsClosed: number;
  hoursSaved: number;
  securityIncidents: number;
  risksPrevented: number;
};

type Row = Record<string, string>;

/**
 * Parses a ticket-export CSV and derives the activity metrics. Column matching
 * is fuzzy and case-insensitive so a range of PSA exports work:
 *   - a status/state column drives "tickets closed"
 *   - an hours/time column is summed into "hours saved"
 *   - a category/type/tag column is matched for security and risk items
 * When a column is absent, the metric falls back to a safe default.
 */
export function parseTicketCsv(file: File): Promise<CsvImportResult> {
  return new Promise((resolve, reject) => {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      reject(new Error("That file is not a .csv export."));
      return;
    }

    Papa.parse<Row>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data;
        if (rows.length === 0) {
          reject(new Error("That CSV has no rows to import."));
          return;
        }

        const fields = results.meta.fields ?? [];
        const findColumn = (...needles: string[]) =>
          fields.find((field) =>
            needles.some((needle) => field.toLowerCase().includes(needle)),
          ) ?? null;

        const statusColumn = findColumn("status", "state");
        const hoursColumn = findColumn("hours", "time");
        const categoryColumn = findColumn("category", "type", "tag");

        const ticketsClosed = statusColumn
          ? rows.filter((row) =>
              /closed|resolved|complete|done/i.test(row[statusColumn] ?? ""),
            ).length
          : rows.length;

        const hoursSaved = hoursColumn
          ? rows.reduce(
              (sum, row) => sum + (Number.parseFloat(row[hoursColumn]) || 0),
              0,
            )
          : 0;

        const countMatches = (column: string | null, pattern: RegExp) =>
          column
            ? rows.filter((row) => pattern.test(row[column] ?? "")).length
            : 0;

        resolve({
          fileName: file.name,
          rowCount: rows.length,
          ticketsClosed,
          hoursSaved: Math.round(hoursSaved),
          securityIncidents: countMatches(
            categoryColumn,
            /security|phishing|incident|breach/i,
          ),
          risksPrevented: countMatches(categoryColumn, /risk|vulnerab/i),
        });
      },
      error: (error: Error) => {
        reject(new Error(error.message || "Could not parse that CSV file."));
      },
    });
  });
}
