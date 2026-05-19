import { NextResponse } from "next/server";
import {
  archiveWorkspaceReport,
  ReportAccessError,
  ReportAuthError,
} from "@/features/reports/repository";

export const runtime = "nodejs";

type ArchiveRouteContext = {
  params: Promise<{ reportId: string }>;
};

function archiveErrorResponse(error: unknown) {
  if (error instanceof ReportAuthError) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }

  if (error instanceof ReportAccessError) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json(
    { error: "Could not archive this report." },
    { status: 500 },
  );
}

export async function POST(_request: Request, context: ArchiveRouteContext) {
  const { reportId } = await context.params;

  try {
    const report = await archiveWorkspaceReport(reportId);
    return NextResponse.json({ report });
  } catch (error) {
    return archiveErrorResponse(error);
  }
}
