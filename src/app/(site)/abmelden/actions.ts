"use server";

import { pruefeAbmeldeToken } from "@/lib/abmelde-token";
import { sperreEmail } from "@/lib/kampagnen-versand";

export async function meldeAb(token: string): Promise<boolean> {
  const email = pruefeAbmeldeToken(token);
  if (!email) return false;
  await sperreEmail(email, "abgemeldet");
  return true;
}
