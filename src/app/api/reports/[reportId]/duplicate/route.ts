import { NextResponse } from "next/server";
import {
  duplicateWorkspaceReport,
  ReportAccessError,
  ReportAuthError,
} from "@/features/reports/repository";

export const runtime = "nodejs";

type DuplicateRouteContext = {
  params: Promise<{ reportId: string }>;
};

function duplicateErrorResponse(error: unknown) {
  if (error instanceof ReportAuthError) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }

  if (error instanceof ReportAccessError) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json(
    { error: "Could not duplicate this report." },
    { status: 500 },
  );
}

export async function POST(_request: Request, context: DuplicateRouteContext) {
  const { reportId } = await context.params;

  try {
    const report = await duplicateWorkspaceReport(reportId);
    return NextResponse.json({ report });
  } catch (error) {
    return duplicateErrorResponse(error);
  }
}
