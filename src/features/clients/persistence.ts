import { z } from "zod";

const optionalText = z
  .string()
  .trim()
  .max(120, "Keep this field under 120 characters.")
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

const optionalEmail = z
  .string()
  .trim()
  .max(180, "Email must be shorter than 180 characters.")
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined))
  .pipe(z.string().email("Enter a valid email.").optional());

export const clientPayloadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Client name is required.")
    .max(120, "Client name must be shorter than 120 characters."),
  contactName: optionalText,
  contactEmail: optionalEmail,
  industry: optionalText,
});

export type ClientPayload = z.infer<typeof clientPayloadSchema>;
