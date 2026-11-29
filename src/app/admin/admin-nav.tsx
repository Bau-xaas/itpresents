"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { abmelden } from "./login/actions";

const LINKS = [
  { href: "/admin/crm", label: "Übersicht", genau: true },
  { href: "/admin/crm/anfragen", label: "Anfragen" },
  { href: "/admin/crm/leads", label: "Leads" },
  { href: "/admin/crm/import", label: "Import" },
  { href: "/admin/crm/kampagnen", label: "Kampagnen" },
];

export function AdminNav() {
  const pathname = usePathname();
  if (pathname === "/admin/login") return null;
  return (
    <header className="border-b border-border bg-navy text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3">
        <Link href="/admin/crm" className="font-display font-bold tracking-wide">
          IT-PRESENTS <span className="text-cyan">CRM</span>
        </Link>
        <nav className="flex flex-wrap gap-1 text-sm">
          {LINKS.map((l) => {
            const aktiv = l.genau ? pathname === l.href : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-3 py-1.5 ${aktiv ? "bg-white/15 text-white" : "text-mist hover:text-white"}`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-4 text-sm">
          <Link href="/" className="text-mist hover:text-white" target="_blank">
            Webseite ↗
          </Link>
          <form action={abmelden}>
            <button type="submit" className="text-mist hover:text-white">
              Abmelden
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
