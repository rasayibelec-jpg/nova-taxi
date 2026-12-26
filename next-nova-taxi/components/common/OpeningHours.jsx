const TEXT = {
  de: {
    eyebrow: "Öffnungszeiten",
    title: "Wann wir für Sie fahren",
    rows: [
      ["Montag – Donnerstag", "17:00 – 23:00"],
      ["Freitag & Samstag", "24 Stunden"],
      ["Sonntag", "08:00 – 23:00"],
    ],
    note: "Flughafentransfers ausserhalb dieser Zeiten sind mit Vorbestellung möglich.",
  },
  en: {
    eyebrow: "Opening hours",
    title: "When we drive for you",
    rows: [
      ["Monday – Thursday", "17:00 – 23:00"],
      ["Friday & Saturday", "24 hours"],
      ["Sunday", "08:00 – 23:00"],
    ],
    note: "Airport transfers outside these hours are possible with advance booking.",
  },
};

export default function OpeningHours({ lang = "de", embedded = false }) {
  const t = TEXT[lang];
  const card = (
    <div data-testid="opening-hours" className="rounded-3xl border border-white/10 bg-nova-bg-soft/60 px-6 py-8 md:px-10">
      <p className="text-xs uppercase tracking-[0.4em] text-nova-muted">{t.eyebrow}</p>
      <h2 className="mt-2 text-xl md:text-2xl font-semibold text-white">{t.title}</h2>
      <dl className="mt-6 divide-y divide-white/10 text-sm md:text-base">
        {t.rows.map(([day, time], i) => (
          <div key={day} className="flex items-center justify-between gap-4 py-3" data-testid={`opening-hours-row-${i}`}>
            <dt className="text-gray-300">{day}</dt>
            <dd className="font-semibold text-nova-gold whitespace-nowrap">{time}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-gray-400" data-testid="opening-hours-note">{t.note}</p>
    </div>
  );
  if (embedded) return card;
  return (
    <section className="section-padding">
      <div className="container">{card}</div>
    </section>
  );
}
