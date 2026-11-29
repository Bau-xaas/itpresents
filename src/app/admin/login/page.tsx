import { redirect } from "next/navigation";
import { adminKonfiguriert, istAdmin } from "@/lib/admin";
import { anmelden } from "./actions";

export const dynamic = "force-dynamic";

const MELDUNG: Record<string, string> = {
  "1": "Falsches Passwort.",
  gesperrt: "Zu viele Versuche. Bitte in 15 Minuten nochmals.",
  konfig: "ADMIN_PASSWORT und ADMIN_SESSION_SECRET (mind. 32 Zeichen) sind noch nicht gesetzt.",
};

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ fehler?: string }> }) {
  if (await istAdmin()) redirect("/admin/crm");
  const { fehler } = await searchParams;
  const meldung = fehler ? MELDUNG[fehler] ?? MELDUNG["1"] : !adminKonfiguriert() ? MELDUNG.konfig : null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy px-6">
      <div className="w-full max-w-sm rounded-2xl bg-card p-8 shadow-xl">
        <p className="font-display text-lg font-bold">
          IT-PRESENTS <span className="text-accent">CRM</span>
        </p>
        <h1 className="mt-1 text-sm text-muted-foreground">Admin-Zugang</h1>
        <form action={anmelden} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium">Passwort</span>
            <input name="passwort" type="password" required autoFocus autoComplete="current-password" className="rounded-xl border border-border bg-white px-3 py-2.5" />
          </label>
          {meldung && <p className="text-sm text-destructive">{meldung}</p>}
          <button type="submit" className="rounded-xl bg-primary px-4 py-2.5 font-semibold text-primary-foreground">
            Anmelden
          </button>
        </form>
      </div>
    </div>
  );
}
