import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./motion";
import { LogoMark } from "./Logo";

export function CtaBand({
  titel = "Sehen Sie Ihre Lösung, bevor Sie investieren.",
  text = "Beschreiben Sie in drei Minuten, was Sie brauchen. Sie erhalten ein klickbares Mockup zum Fixpreis – und entscheiden danach.",
  href = "/loesung-finden",
}: { titel?: string; text?: string; href?: string }) {
  return (
    <section className="px-3 py-16 md:py-24">
      <Reveal className="container-x">
        <div className="spotlight relative overflow-hidden rounded-[2rem] bg-navy px-6 py-14 text-white md:px-14 md:py-20">
          <div aria-hidden="true" className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-violet/40 blur-3xl animate-aurora" />
          <div aria-hidden="true" className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-cyan/30 blur-3xl animate-aurora [animation-delay:-6s]" />
          <LogoMark className="absolute -right-10 bottom-[-30%] h-[26rem] w-[26rem] opacity-[0.07]" />
          <div className="relative flex flex-col items-start gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold leading-tight md:text-5xl">{titel}</h2>
              <p className="mt-4 text-lg text-mist">{text}</p>
            </div>
            <Link href={href} className="btn btn-primary shrink-0 px-6 py-4 text-lg">
              Mockup anfragen <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
