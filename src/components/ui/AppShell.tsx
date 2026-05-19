"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import clsx from "clsx";
import { FileText, Menu, Settings, Users, X } from "lucide-react";
import type { Entitlement } from "@/features/billing/entitlement";
import { DEMO_WORKSPACE } from "@/features/reports/demo-data";
import { BRAND } from "@/lib/brand";
import { ToastProvider } from "./Toast";

type NavKey = "reports" | "clients" | "settings";
export type AppWorkspaceIdentity = {
  name: string;
  ownerName: string;
  ownerEmail: string;
};

const NAV: { key: NavKey; label: string; href?: string; icon: typeof FileText }[] = [
  { key: "reports", label: "Reports", href: "/dashboard", icon: FileText },
  { key: "clients", label: "Clients", href: "/clients", icon: Users },
  { key: "settings", label: "Settings", icon: Settings },
];

const FOCUSABLE =
  'button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])';

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function AppShell({
  active,
  children,
  entitlement,
  workspace = DEMO_WORKSPACE,
}: {
  active: NavKey;
  children: React.ReactNode;
  entitlement?: Entitlement;
  workspace?: AppWorkspaceIdentity;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const nodes = sidebarRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!nodes || nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  return (
    <div className={clsx("app-shell", drawerOpen && "app-shell--drawer-open")}>
      <a className="skip-link" href="#app-content">
        Skip to content
      </a>

      <button
        type="button"
        className="app-scrim"
        onClick={() => setDrawerOpen(false)}
        aria-label="Close menu"
        tabIndex={-1}
      />

      <nav className="app-sidebar" aria-label="Application" ref={sidebarRef}>
        <button
          type="button"
          className="app-sidebar__close"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close menu"
          ref={closeButtonRef}
        >
          <X size={16} />
        </button>

        <div className="app-sidebar__brand">
            <span className="brand-mark">{BRAND.mark}</span>
          <span>
            <span className="app-sidebar__name">{BRAND.name}</span>
            <span className="app-sidebar__workspace">{workspace.name}</span>
          </span>
        </div>

        <div className="app-sidebar__nav">
          {NAV.map((item) => {
            const Icon = item.icon;
            const className = clsx(
              "app-sidebar__nav-link",
              item.key === active && "app-sidebar__nav-link--active",
            );
            const content = (
              <>
                <Icon strokeWidth={2} />
                {item.label}
              </>
            );

            if (item.href) {
              return (
                <Link
                  key={item.key}
                  href={item.href as Route}
                  className={className}
                  aria-current={item.key === active ? "page" : undefined}
                  onClick={() => setDrawerOpen(false)}
                >
                  {content}
                </Link>
              );
            }

            return (
              <span
                key={item.key}
                className={className}
                style={{ cursor: "default" }}
                title="Coming soon"
              >
                {content}
                <span
                  style={{
                    marginLeft: "auto",
                    fontSize: "var(--text-xs)",
                    color: "var(--muted)",
                    fontWeight: 650,
                  }}
                >
                  Soon
                </span>
              </span>
            );
          })}
        </div>

        <div className="app-sidebar__spacer" />

        {entitlement ? (
          <div className="app-sidebar__billing">
            <div className="app-sidebar__billing-plan">
              <span>{entitlement.planLabel}</span>
              <span style={{ color: "var(--muted)" }}>
                {entitlement.active ? "Active" : "Trial"}
              </span>
            </div>
            <div className="app-sidebar__billing-meta">
              {entitlement.reportsUsed} of {entitlement.reportsLimit} reports used
            </div>
          </div>
        ) : null}

        <div className="app-sidebar__account">
          <span className="app-avatar" aria-hidden="true">
            {initials(workspace.ownerName)}
          </span>
          <span style={{ minWidth: 0 }}>
            <span className="app-sidebar__account-name">
              {workspace.ownerName}
            </span>
            <span className="app-sidebar__account-email">
              {workspace.ownerEmail}
            </span>
          </span>
        </div>
        <form action="/auth/signout" method="post">
          <button className="app-sidebar__signout" type="submit">
            Sign out
          </button>
        </form>
      </nav>

      <div className="app-main">
        <div className="app-topbar">
          <button
            type="button"
            className="app-topbar__menu"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
          >
            <Menu size={18} />
          </button>
          <span className="brand">
            <span className="brand-mark">{BRAND.mark}</span>
            {BRAND.name}
          </span>
        </div>
        <main className="app-main__inner" id="app-content" tabIndex={-1}>
          <ToastProvider>{children}</ToastProvider>
        </main>
      </div>
    </div>
  );
}
