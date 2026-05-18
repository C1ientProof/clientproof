import { NextResponse } from "next/server";
import { createAiReportSections } from "@/features/reports/ai-generation";
import {
  createFallbackReportSections,
  reportGenerationInputSchema,
} from "@/features/reports/generation";
import {
  createGeneratedReport,
  ReportLimitError,
} from "@/features/reports/repository";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = reportGenerationInputSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid report input." },
      { status: 400 },
    );
  }

  let generationSource: "ai" | "fallback" = "fallback";
  let sections = createFallbackReportSections(parsed.data);

  try {
    const aiSections = await createAiReportSections(parsed.data);

    if (aiSections) {
      sections = aiSections;
      generationSource = "ai";
    }
  } catch {
    sections = createFallbackReportSections(parsed.data);
  }

  try {
    const reportId = await createGeneratedReport({
      input: parsed.data,
      sections,
    });

    return NextResponse.json({
      reportId,
      generationSource,
    });
  } catch (error) {
    if (error instanceof ReportLimitError) {
      return NextResponse.json(
        { error: "Upgrade to generate more reports." },
        { status: 402 },
      );
    }

    return NextResponse.json(
      { error: "Could not generate this report." },
      { status: 500 },
    );
  }
}
