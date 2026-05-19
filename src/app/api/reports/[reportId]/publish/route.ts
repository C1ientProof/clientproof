import { NextResponse } from "next/server";
import { reportUpdatePayloadSchema } from "@/features/reports/persistence";
import {
  publishWorkspaceReport,
  ReportAccessError,
  ReportAuthError,
} from "@/features/reports/repository";

export const runtime = "nodejs";

type PublishRouteContext = {
  params: Promise<{ reportId: string }>;
};

function publishErrorResponse(error: unknown) {
  if (error instanceof ReportAuthError) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }

  if (error instanceof ReportAccessError) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json(
    { error: "Could not publish this report." },
    { status: 500 },
  );
}

export async function POST(request: Request, context: PublishRouteContext) {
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
    const report = await publishWorkspaceReport(reportId, parsed.data);
    return NextResponse.json({ report });
  } catch (error) {
    return publishErrorResponse(error);
  }
}
