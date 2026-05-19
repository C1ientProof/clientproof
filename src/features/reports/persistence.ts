import { z } from "zod";

export const reportSectionPersistenceSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, "Section id is required.")
    .max(80, "Section id is too long.")
    .regex(/^[a-z0-9][a-z0-9-]*$/, "Section id is invalid."),
  heading: z
    .string()
    .trim()
    .min(1, "Every section needs a heading.")
    .max(160, "Section headings must be shorter than 160 characters."),
  body: z
    .string()
    .trim()
    .max(8000, "Section text must be shorter than 8,000 characters."),
});

export const reportUpdatePayloadSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Report title is required.")
      .max(180, "Report title must be shorter than 180 characters."),
    sections: z
      .array(reportSectionPersistenceSchema)
      .min(1, "A report needs at least one section.")
      .max(20, "A report can include up to 20 sections."),
  })
  .superRefine((payload, context) => {
    const seen = new Set<string>();

    payload.sections.forEach((section, index) => {
      if (seen.has(section.id)) {
        context.addIssue({
          code: "custom",
          message: "Section ids must be unique.",
          path: ["sections", index, "id"],
        });
      }
      seen.add(section.id);
    });
  });

export type ReportUpdatePayload = z.infer<typeof reportUpdatePayloadSchema>;
