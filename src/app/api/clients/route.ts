import { NextResponse } from "next/server";
import { clientPayloadSchema } from "@/features/clients/persistence";
import {
  ClientAccessError,
  ClientAuthError,
  createWorkspaceClient,
} from "@/features/clients/repository";

export const runtime = "nodejs";

function clientErrorResponse(error: unknown) {
  if (error instanceof ClientAuthError) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }

  if (error instanceof ClientAccessError) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json(
    { error: "Could not save this client." },
    { status: 500 },
  );
}

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = clientPayloadSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid client input." },
      { status: 400 },
    );
  }

  try {
    const client = await createWorkspaceClient(parsed.data);
    return NextResponse.json({ client });
  } catch (error) {
    return clientErrorResponse(error);
  }
}
