import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HerkunftErfassen } from "@/components/HerkunftErfassen";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HerkunftErfassen />
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}
