import type { ReportSection } from "./types";
import type { ReportGenerationInput } from "./generation";
import { getOpenAIClient, getOpenAIReportModel } from "@/lib/openai";

const reportSectionsSchema = {
  type: "object",
  additionalProperties: false,
  required: ["sections"],
  properties: {
    sections: {
      type: "array",
      minItems: 7,
      maxItems: 7,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "label", "heading", "body"],
        properties: {
          id: {
            type: "string",
            enum: [
              "executive-summary",
              "activity-snapshot",
              "value-delivered",
              "risks-reduced",
              "security-notes",
              "next-actions",
              "appendix",
            ],
          },
          label: { type: "string" },
          heading: { type: "string" },
          body: { type: "string" },
        },
      },
    },
  },
} as const;

function isReportSection(value: unknown): value is ReportSection {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const candidate = value as Partial<ReportSection>;

  return (
    typeof candidate.id === "string" &&
    typeof candidate.label === "string" &&
    typeof candidate.heading === "string" &&
    typeof candidate.body === "string"
  );
}

export async function createAiReportSections(
  input: ReportGenerationInput,
): Promise<ReportSection[] | null> {
  const client = getOpenAIClient();

  if (!client) {
    return null;
  }

  const response = await client.responses.create({
    model: getOpenAIReportModel(),
    instructions:
      "You generate concise, client-ready QBR report sections for managed service providers. Use plain business language, avoid hype, and only use facts provided by the user. Return JSON that matches the schema.",
    input: [
      {
        role: "user",
        content: JSON.stringify(input),
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "qbr_report_sections",
        strict: true,
        schema: reportSectionsSchema,
      },
    },
  });

  const parsed = JSON.parse(response.output_text) as { sections?: unknown };
  const sections = Array.isArray(parsed.sections) ? parsed.sections : [];

  if (sections.length !== 7 || !sections.every(isReportSection)) {
    return null;
  }

  return sections;
}
