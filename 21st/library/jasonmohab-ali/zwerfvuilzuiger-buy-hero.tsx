export default function ZwerfvuilzuigerBuyHero() {
  return (
    <section className="relative overflow-hidden bg-black">
      <img
        src="/images/productimages/aria-erasmusbrug-skyline.webp"
        alt="Elektrische zwerfvuilzuiger in stedelijke omgeving"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-[#0054A1]/70 to-black/45" />
      <div className="relative mx-auto grid min-h-[76vh] max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_420px] lg:px-8">
        <div>
          <span className="mb-6 inline-block bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-[#0054A1]">
            Kopen
          </span>
          <h1 className="text-4xl font-black leading-tight text-white sm:text-6xl">
            Zwerfvuilzuiger kopen
          </h1>
          <p className="mt-4 text-2xl font-black leading-tight text-white sm:text-3xl">
            Zwerfvuilzuiger kopen: Zwerfvuilzuiger.nl
          </p>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-white/90">
            Vind een passende oplossing voor jouw terrein. Vergelijk kopen, huren en leasen en kies een machine op basis van route, vuilbeeld, werktijd en budget.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="/contact" className="inline-flex h-14 items-center justify-center bg-[#8dc149] px-8 text-sm font-black uppercase tracking-widest text-white">
              Vrijblijvend advies
            </a>
            <a href="/producten" className="inline-flex h-14 items-center justify-center border-2 border-white px-8 text-sm font-black uppercase tracking-widest text-white">
              Bekijk productkeuze
            </a>
          </div>
        </div>
        <div className="border border-white/20 bg-white p-6 shadow-2xl">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#0054A1]">Snelle keuzehulp</p>
          <h2 className="mt-2 text-2xl font-black text-gray-950">Welke inzet past?</h2>
          <div className="mt-5 grid gap-3">
            {["Structureel kopen", "Tijdelijk huren", "Kosten spreiden met lease", "Eerst demo aanvragen"].map((option) => (
              <a key={option} href="/contact" className="border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-bold text-gray-800 hover:border-[#0054A1]">
                {option}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
