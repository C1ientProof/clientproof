import { NextResponse } from "next/server";
import { clientPayloadSchema } from "@/features/clients/persistence";
import {
  ClientAccessError,
  ClientAuthError,
  ClientDeleteBlockedError,
  deleteWorkspaceClient,
  updateWorkspaceClient,
} from "@/features/clients/repository";

export const runtime = "nodejs";

type ClientRouteContext = {
  params: Promise<{ clientId: string }>;
};

function clientErrorResponse(error: unknown) {
  if (error instanceof ClientAuthError) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }

  if (error instanceof ClientAccessError) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  if (error instanceof ClientDeleteBlockedError) {
    return NextResponse.json({ error: error.message }, { status: 409 });
  }

  return NextResponse.json(
    { error: "Could not update this client." },
    { status: 500 },
  );
}

export async function PATCH(request: Request, context: ClientRouteContext) {
  const { clientId } = await context.params;
  const json = await request.json().catch(() => null);
  const parsed = clientPayloadSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid client input." },
      { status: 400 },
    );
  }

  try {
    const client = await updateWorkspaceClient(clientId, parsed.data);
    return NextResponse.json({ client });
  } catch (error) {
    return clientErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: ClientRouteContext) {
  const { clientId } = await context.params;

  try {
    await deleteWorkspaceClient(clientId);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return clientErrorResponse(error);
  }
}
