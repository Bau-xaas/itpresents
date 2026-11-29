import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="font-display mt-3 text-4xl font-bold">Diese Seite gibt es nicht.</h1>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="btn btn-dark">Zur Startseite</Link>
        <Link href="/branchen" className="btn btn-ghost">Branchen</Link>
      </div>
    </div>
  );
}
