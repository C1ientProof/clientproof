"use client";

import { useState } from "react";
import Link from "next/link";
import type { FormEvent } from "react";
import type { Route } from "next";
import type { Client } from "@/features/clients/types";
import { Button } from "./Button";
import { EmptyState } from "./EmptyState";
import { TextField } from "./TextField";
import { useToast } from "./Toast";

type ClientForm = {
  name: string;
  contactName: string;
  contactEmail: string;
  industry: string;
};

type PendingState =
  | { action: "create" }
  | { action: "update" | "delete"; clientId: string }
  | null;

const EMPTY_FORM: ClientForm = {
  name: "",
  contactName: "",
  contactEmail: "",
  industry: "",
};

function formFromClient(client: Client): ClientForm {
  return {
    name: client.name,
    contactName: client.contactName ?? "",
    contactEmail: client.contactEmail ?? "",
    industry: client.industry ?? "",
  };
}

function newReportPath(client: Client) {
  return `/reports/new?client=${encodeURIComponent(client.name)}` as Route;
}

function reportPath(client: Client) {
  return client.lastReport
    ? (`/reports/${client.lastReport.id}` as Route)
    : newReportPath(client);
}

function clientPayload(form: ClientForm) {
  return {
    name: form.name,
    contactName: form.contactName,
    contactEmail: form.contactEmail,
    industry: form.industry,
  };
}

function upsertClient(clients: Client[], client: Client) {
  const exists = clients.some((candidate) => candidate.id === client.id);

  if (!exists) {
    return [client, ...clients];
  }

  return clients.map((candidate) =>
    candidate.id === client.id ? client : candidate,
  );
}

export function ClientManager({ clients: initial }: { clients: Client[] }) {
  const { notify } = useToast();
  const [clients, setClients] = useState(initial);
  const [createForm, setCreateForm] = useState<ClientForm>(EMPTY_FORM);
  const [editForms, setEditForms] = useState<Record<string, ClientForm>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingState>(null);

  const createClient = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending({ action: "create" });

    try {
      const response = await fetch("/api/clients", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(clientPayload(createForm)),
      });
      const payload = (await response.json().catch(() => null)) as {
        client?: Client;
        error?: string;
      } | null;

      if (!response.ok || !payload?.client) {
        throw new Error(payload?.error ?? "Could not create this client.");
      }

      setClients((current) => upsertClient(current, payload.client as Client));
      setCreateForm(EMPTY_FORM);
      notify("Client saved");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not create this client.");
    } finally {
      setPending(null);
    }
  };

  const updateClient = async (
    clientId: string,
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    const form = editForms[clientId];

    if (!form) {
      return;
    }

    setPending({ action: "update", clientId });

    try {
      const response = await fetch(`/api/clients/${clientId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(clientPayload(form)),
      });
      const payload = (await response.json().catch(() => null)) as {
        client?: Client;
        error?: string;
      } | null;

      if (!response.ok || !payload?.client) {
        throw new Error(payload?.error ?? "Could not update this client.");
      }

      setClients((current) => upsertClient(current, payload.client as Client));
      setEditingId(null);
      notify("Client updated");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not update this client.");
    } finally {
      setPending(null);
    }
  };

  const deleteClient = async (client: Client) => {
    if (client.reportCount > 0) {
      notify("Clients with reports cannot be deleted");
      return;
    }

    setPending({ action: "delete", clientId: client.id });

    try {
      const response = await fetch(`/api/clients/${client.id}`, {
        method: "DELETE",
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Could not delete this client.");
      }

      setClients((current) =>
        current.filter((candidate) => candidate.id !== client.id),
      );
      notify("Client deleted");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not delete this client.");
    } finally {
      setPending(null);
    }
  };

  const beginEdit = (client: Client) => {
    setEditingId(client.id);
    setEditForms((current) => ({
      ...current,
      [client.id]: current[client.id] ?? formFromClient(client),
    }));
  };

  const setCreate = (key: keyof ClientForm, value: string) => {
    setCreateForm((current) => ({ ...current, [key]: value }));
  };

  const setEdit = (clientId: string, key: keyof ClientForm, value: string) => {
    setEditForms((current) => ({
      ...current,
      [clientId]: {
        ...(current[clientId] ?? EMPTY_FORM),
        [key]: value,
      },
    }));
  };

  const creating = pending?.action === "create";

  return (
    <div className="client-manager">
      <form className="client-form panel" onSubmit={createClient}>
        <div className="client-form__grid">
          <TextField
            label="Client name"
            name="client-name"
            placeholder="Acme Manufacturing"
            value={createForm.name}
            onChange={(event) => setCreate("name", event.target.value)}
            required
          />
          <TextField
            label="Contact"
            name="client-contact"
            placeholder="Priya Shah"
            value={createForm.contactName}
            onChange={(event) => setCreate("contactName", event.target.value)}
          />
          <TextField
            label="Email"
            name="client-email"
            type="email"
            placeholder="priya@example.com"
            value={createForm.contactEmail}
            onChange={(event) => setCreate("contactEmail", event.target.value)}
          />
          <TextField
            label="Industry"
            name="client-industry"
            placeholder="Manufacturing"
            value={createForm.industry}
            onChange={(event) => setCreate("industry", event.target.value)}
          />
        </div>
        <div className="client-form__actions">
          <button className="button button--primary" disabled={creating} type="submit">
            {creating ? "Saving" : "Add client"}
          </button>
        </div>
      </form>

      {clients.length > 0 ? (
        <div className="report-table">
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Contact</th>
                <th>Reports</th>
                <th>Latest report</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => {
                const editing = editingId === client.id;
                const editForm = editForms[client.id] ?? formFromClient(client);
                const busy =
                  pending !== null &&
                  "clientId" in pending &&
                  pending.clientId === client.id;

                return (
                  <tr className="report-table__row" key={client.id}>
                    <td>
                      {editing ? (
                        <form
                          className="client-inline-form"
                          id={`client-edit-${client.id}`}
                          onSubmit={(event) => void updateClient(client.id, event)}
                        >
                          <TextField
                            label="Client name"
                            name={`name-${client.id}`}
                            value={editForm.name}
                            onChange={(event) =>
                              setEdit(client.id, "name", event.target.value)
                            }
                            required
                          />
                          <TextField
                            label="Contact"
                            name={`contact-${client.id}`}
                            value={editForm.contactName}
                            onChange={(event) =>
                              setEdit(client.id, "contactName", event.target.value)
                            }
                          />
                          <TextField
                            label="Email"
                            name={`email-${client.id}`}
                            type="email"
                            value={editForm.contactEmail}
                            onChange={(event) =>
                              setEdit(client.id, "contactEmail", event.target.value)
                            }
                          />
                          <TextField
                            label="Industry"
                            name={`industry-${client.id}`}
                            value={editForm.industry}
                            onChange={(event) =>
                              setEdit(client.id, "industry", event.target.value)
                            }
                          />
                        </form>
                      ) : (
                        <>
                          <Link
                            className="report-table__client"
                            href={reportPath(client)}
                          >
                            {client.name}
                          </Link>
                          {client.industry ? (
                            <span className="client-table__meta">
                              {client.industry}
                            </span>
                          ) : null}
                        </>
                      )}
                    </td>
                    <td className="report-table__title">
                      {client.contactName || client.contactEmail ? (
                        <>
                          {client.contactName ? <span>{client.contactName}</span> : null}
                          {client.contactEmail ? (
                            <span className="client-table__meta">
                              {client.contactEmail}
                            </span>
                          ) : null}
                        </>
                      ) : (
                        "No contact"
                      )}
                    </td>
                    <td className="report-table__period">
                      {client.reportCount} total, {client.publishedCount} published
                    </td>
                    <td className="report-table__title">
                      {client.lastReport?.title ?? "No reports yet"}
                    </td>
                    <td className="report-table__actions client-table__actions">
                      {editing ? (
                        <>
                          <button
                            className="button button--primary"
                            disabled={busy}
                            form={`client-edit-${client.id}`}
                            type="submit"
                          >
                            {busy ? "Saving" : "Save"}
                          </button>
                          <button
                            className="button button--ghost"
                            disabled={busy}
                            onClick={() => setEditingId(null)}
                            type="button"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <Link
                            className="button button--secondary"
                            href={newReportPath(client)}
                          >
                            New report
                          </Link>
                          <button
                            className="button button--ghost"
                            onClick={() => beginEdit(client)}
                            type="button"
                          >
                            Edit
                          </button>
                          {client.reportCount === 0 ? (
                            <button
                              className="button button--ghost"
                              disabled={busy}
                              onClick={() => void deleteClient(client)}
                              type="button"
                            >
                              Delete
                            </button>
                          ) : null}
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="panel">
          <EmptyState
            title="No clients yet"
            body="Add a client first, then create a report from that client row."
            action={<Button href="/reports/new">Create report instead</Button>}
          />
        </div>
      )}
    </div>
  );
}
