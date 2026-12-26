import Link from "next/link";

export const metadata = {
  title: "Imprint | Nova Taxi",
  description: "Imprint and legal information of Nova Taxi – Your reliable taxi service in Central Switzerland.",
};

export default function ImprintPage() {
  return (
    <section className="section-padding">
      <div className="container max-w-3xl space-y-8">
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-[0.4em] text-gray-400">
            Legal
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold text-white">
            Imprint
          </h1>
        </div>

        <div className="space-y-6 text-gray-300" data-testid="impressum-content">
          <address className="not-italic space-y-2">
            <p className="text-white font-semibold">Nova Taxi (sole proprietorship)</p>
            <p>Türlihof 4, 6414 Oberarth, Switzerland</p>
            <p>Phone / WhatsApp: <a href="tel:+41766113131" className="text-nova-gold hover:text-nova-gold-soft">+41 76 611 31 31</a></p>
            <p>Email: <a href="mailto:info@nova-taxi.com" className="text-nova-gold hover:text-nova-gold-soft">info@nova-taxi.com</a></p>
            <p>Service area: Arth-Goldau, Schwyz, Lucerne, Zug and Central Switzerland</p>
            <p>No VAT number: not subject to VAT. All prices are final prices.</p>
          </address>
        </div>

        <nav className="border-t border-white/10 pt-6">
          <div className="flex flex-wrap gap-4 text-sm">
            <Link href="/en/datenschutz" className="text-gray-300 hover:text-nova-gold transition-colors">
              → Privacy Policy
            </Link>
            <Link href="/en/agb" className="text-gray-300 hover:text-nova-gold transition-colors">
              → Terms & Conditions
            </Link>
            <Link href="/en/kontakt" className="text-gray-300 hover:text-nova-gold transition-colors">
              → Contact
            </Link>
          </div>
        </nav>
      </div>
    </section>
  );
}
