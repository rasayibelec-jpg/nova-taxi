import Link from "next/link";

export const metadata = {
  title: "Impressum | Nova Taxi",
  description: "Impressum und rechtliche Informationen von Nova Taxi – Ihr zuverlässiger Taxiservice in der Zentralschweiz.",
};

export default function ImpressumPage() {
  return (
    <section className="section-padding">
      <div className="container max-w-3xl space-y-8">
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-[0.4em] text-gray-400">
            Rechtliches
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold text-white">
            Impressum
          </h1>
        </div>

        <div className="space-y-6 text-gray-300" data-testid="impressum-content">
          <address className="not-italic space-y-2">
            <p className="text-white font-semibold">Nova Taxi (Einzelunternehmen)</p>
            <p>Türlihof 4, 6414 Oberarth, Schweiz</p>
            <p>Telefon / WhatsApp: <a href="tel:+41766113131" className="text-nova-gold hover:text-nova-gold-soft">+41 76 611 31 31</a></p>
            <p>E-Mail: <a href="mailto:info@nova-taxi.com" className="text-nova-gold hover:text-nova-gold-soft">info@nova-taxi.com</a></p>
            <p>Servicegebiet: Arth-Goldau, Schwyz, Luzern, Zug und Zentralschweiz</p>
            <p>Keine MWST-Nummer: nicht mehrwertsteuerpflichtig. Alle Preise sind Endpreise.</p>
          </address>
        </div>

        <nav className="border-t border-white/10 pt-6">
          <div className="flex flex-wrap gap-4 text-sm">
            <Link href="/datenschutz" className="text-gray-300 hover:text-nova-gold transition-colors">
              → Datenschutz
            </Link>
            <Link href="/agb" className="text-gray-300 hover:text-nova-gold transition-colors">
              → AGB
            </Link>
            <Link href="/kontakt" className="text-gray-300 hover:text-nova-gold transition-colors">
              → Kontakt
            </Link>
          </div>
        </nav>
      </div>
    </section>
  );
}
