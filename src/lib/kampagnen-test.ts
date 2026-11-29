// Testadressen für Kampagnen-Testmails: KAMPAGNEN_TESTEMPFAENGER, sonst
// ANFRAGE_EMPFAENGER (kommagetrennt, höchstens 5). Nur serverseitig.
export function testAdressen(): string[] {
  const roh = process.env.KAMPAGNEN_TESTEMPFAENGER || process.env.ANFRAGE_EMPFAENGER || "";
  return roh
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.includes("@"))
    .slice(0, 5);
}
