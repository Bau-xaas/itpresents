import { NextResponse } from "next/server";
import { pruefeAbmeldeToken } from "@/lib/abmelde-token";
import { sperreEmail } from "@/lib/kampagnen-versand";

// Ein-Klick-Abmeldung aus dem Mailprogramm (List-Unsubscribe-Post, RFC 8058).
export async function POST(request: Request) {
  const email = pruefeAbmeldeToken(new URL(request.url).searchParams.get("t"));
  if (email) await sperreEmail(email, "abgemeldet");
  return new NextResponse(null, { status: email ? 200 : 400 });
}
