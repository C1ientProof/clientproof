import type { Report } from "@/features/reports/types";

export type Client = {
  id: string;
  name: string;
  contactName?: string;
  contactEmail?: string;
  industry?: string;
  reportCount: number;
  publishedCount: number;
  updatedAt: string;
  lastReport?: Report;
};

export type ClientsWorkspaceResult = {
  clients: Client[];
  source: "supabase" | "demo";
  workspace: {
    id: string;
    name: string;
    ownerName: string;
    ownerEmail: string;
  };
};
