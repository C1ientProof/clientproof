import { NextResponse } from "next/server";
import { reportUpdatePayloadSchema } from "@/features/reports/persistence";
import {
  ReportAccessError,
  ReportAuthError,
  updateWorkspaceReport,
} from "@/features/reports/repository";

export const runtime = "nodejs";

type ReportRouteContext = {
  params: Promise<{ reportId: string }>;
};

function reportErrorResponse(error: unknown) {
  if (error instanceof ReportAuthError) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }

  if (error instanceof ReportAccessError) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json(
    { error: "Could not save this report." },
    { status: 500 },
  );
}

export async function PATCH(request: Request, context: ReportRouteContext) {
  const { reportId } = await context.params;
  const json = await request.json().catch(() => null);
  const parsed = reportUpdatePayloadSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid report input." },
      { status: 400 },
    );
  }

  try {
    const report = await updateWorkspaceReport(reportId, parsed.data);
    return NextResponse.json({ report });
  } catch (error) {
    return reportErrorResponse(error);
  }
}
