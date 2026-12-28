import Link from "next/link";
import { AdminWho } from "./AdminWho";

export type AdminSection = "dashboard" | "competitions" | "prizes" | "judging" | "users" | "kpis" | "rewards" | "diagnostics";

const NAV: { id: AdminSection; label: string; href: string; hint: string }[] = [
  { id: "dashboard", label: "Dashboard", href: "/admin", hint: "Numbers and what needs doing" },
  { id: "competitions", label: "Competition periods", href: "/admin/competitions", hint: "Dates, prizes, ticket prices" },
  { id: "prizes", label: "Prizes", href: "/admin/prizes", hint: "Catalogue, photos, values" },
  { id: "judging", label: "Judging", href: "/admin/judging", hint: "Game images, marks, winners" },
  { id: "users", label: "Users", href: "/admin/users", hint: "Members, tickets, orders" },
  { id: "kpis", label: "KPIs", href: "/admin/kpis", hint: "Revenue, funnel, trends" },
  { id: "rewards", label: "Rewards", href: "/admin/rewards", hint: "Points, rates, ledger" },
  { id: "diagnostics", label: "Diagnostics", href: "/admin/diagnostics", hint: "Health and audit" },
];

/**
 * The admin shell: a persistent left sidebar of sections and a top bar. Every admin page
 * renders inside it so navigation never disappears and the back office reads as one
 * product rather than a stack of standalone pages.
 */
export function AdminShell({ section, children }: { section: AdminSection; children: React.ReactNode }) {
  return (
    <div className="edge-admin min-h-screen bg-paper text-ink">
      <div className="edge-admin__grid">
        <aside className="edge-admin__side">
          <div className="edge-admin__brand">
            <Link href="/admin" className="edge-admin__logo">Edge Swiss</Link>
            <span className="edge-admin__tag">Back office</span>
          </div>
          <nav aria-label="Admin sections" className="edge-admin__nav">
            {NAV.map((n) => (
              <Link
                key={n.id}
                href={n.href}
                aria-current={section === n.id ? "page" : undefined}
                className="edge-admin__link"
                data-active={section === n.id ? "" : undefined}
              >
                <span className="edge-admin__linklabel">{n.label}</span>
                <span className="edge-admin__linkhint">{n.hint}</span>
              </Link>
            ))}
          </nav>
          <div className="edge-admin__foot">
            <Link href="/" className="edge-admin__site">← Back to site</Link>
          </div>
        </aside>

        <div className="edge-admin__main">
          <header className="edge-admin__top">
            <span className="edge-admin__crumb">{NAV.find((n) => n.id === section)?.label ?? "Admin"}</span>
            <AdminWho />
          </header>
          <div className="edge-admin__body">{children}</div>
        </div>
      </div>
    </div>
  );
}
