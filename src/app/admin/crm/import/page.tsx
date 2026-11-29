import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { placesSchluesselVorhanden } from "@/lib/google-places";
import { ImportFormular } from "./import-formular";

export default async function CrmImportPage() {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <Link href="/admin/crm" className="mb-6 inline-block text-xs text-muted-foreground hover:text-foreground">
        ← CRM
      </Link>
      <h1 className="mb-1 text-2xl font-light text-foreground">Leads importieren</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        Zielgruppe und Ort wählen, bei Google suchen, dann auswählen, was ins CRM soll. Schon vorhandene Firmen
        sind markiert und werden beim Import nur aufgefrischt.
      </p>
      {!placesSchluesselVorhanden() ? (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
          Der Google-Schlüssel fehlt noch: <code>GOOGLE_PLACES_API_KEY</code> in Vercel (Production) setzen und neu
          deployen.
        </p>
      ) : (
        <ImportFormular />
      )}
    </div>
  );
}
