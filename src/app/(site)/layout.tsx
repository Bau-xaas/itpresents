import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HerkunftErfassen } from "@/components/HerkunftErfassen";
import { SmoothScroll } from "@/components/motion";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <HerkunftErfassen />
      <Header />
      <main className="site-main">{children}</main>
      <Footer />
    </>
  );
}
