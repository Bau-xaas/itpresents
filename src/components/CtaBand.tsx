import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function CtaBand({
  titel = "Sehen Sie Ihre Lösung, bevor Sie investieren.",
  text = "Beschreiben Sie in drei Minuten, was Sie brauchen. Sie erhalten ein klickbares Mockup zum Fixpreis – und entscheiden danach.",
  href = "/loesung-finden",
}: { titel?: string; text?: string; href?: string }) {
  return (
    <section className="bg-cyan">
      <div className="container-x flex flex-col items-start gap-6 py-14 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-bold text-navy md:text-4xl">{titel}</h2>
          <p className="mt-3 text-lg text-navy/80">{text}</p>
        </div>
        <Link href={href} className="btn btn-dark shrink-0 text-lg">
          Mockup anfragen <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
