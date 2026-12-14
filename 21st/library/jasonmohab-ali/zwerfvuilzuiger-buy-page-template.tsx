export default function ZwerfvuilzuigerBuyPageTemplate() {
  return (
    <div className="bg-white text-gray-950">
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
            <h1 className="text-4xl font-black leading-tight text-white sm:text-6xl">Zwerfvuilzuiger kopen</h1>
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
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#0054A1]">Keuzehulp</p>
            <h2 className="mt-2 text-2xl font-black text-gray-950">Kopen, huren of leasen?</h2>
            <div className="mt-5 grid gap-3">
              {["Structureel gebruik: kopen", "Tijdelijke inzet: huren", "Kosten spreiden: leasen", "Twijfel: demo aanvragen"].map((item) => (
                <a key={item} href="/contact" className="border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-bold text-gray-800 hover:border-[#0054A1]">
                  {item}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-[#0054A1]">Hoofdzoekwoord: zwerfvuilzuiger kopen</p>
          <h2 className="mt-4 max-w-4xl text-3xl font-black text-gray-950 sm:text-4xl">
            Zwerfvuilzuiger kopen? Eerst de juiste oplossing kiezen
          </h2>
          <p className="mt-5 max-w-4xl text-lg leading-relaxed text-gray-700">
            Wil je een zwerfvuilzuiger kopen voor een gemeente, bedrijventerrein, school, recreatiepark of schoonmaakbedrijf? Dan wil je niet zomaar een machine, maar een oplossing die past bij jouw terrein, gebruiksfrequentie en budget.
          </p>
        </div>
      </section>

      <section className="bg-gray-50 py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
          {[
            ["Het probleem wanneer zwerfafval handmatig wordt opgeruimd", "Handmatig prikken en vegen wordt traag, fysiek zwaar en lastig planbaar zodra routes groter worden."],
            ["Wat gebeurt er als je geen zwerfvuilzuiger gebruikt?", "Zwerfafvalbeheer blijft afhankelijk van veel handwerk, losse rondes en minder grip op planning."],
            ["De oplossing: efficient zwerfafval opruimen met een zwerfvuilzuiger", "Een professionele zwerfvuilzuiger ondersteunt de dagelijkse opruimronde met minder fysieke belasting."],
          ].map(([title, text]) => (
            <article key={title} className="border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-black text-gray-950">{title}</h2>
              <p className="mt-4 leading-relaxed text-gray-700">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black text-gray-950 sm:text-4xl">
            Een zwerfvuilzuiger kopen, huren of leasen bij Cleantotaal
          </h2>
          <div className="mt-8 overflow-hidden border border-gray-200">
            {[
              ["Kopen", "Structureel gebruik", "Eigendom en volledige beschikbaarheid."],
              ["Huren", "Tijdelijke extra capaciteit", "Flexibel zonder directe investering."],
              ["Leasen", "Investering spreiden", "Vast maandbedrag voor langere termijn."],
            ].map(([option, when, benefit]) => (
              <div key={option} className="grid border-t border-gray-200 md:grid-cols-3">
                <div className="p-4 font-black text-[#0054A1]">{option}</div>
                <div className="p-4 text-gray-700">{when}</div>
                <div className="p-4 text-gray-700">{benefit}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gray-50 py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
          {[
            ["Waar koop je een professionele zwerfvuilzuiger?", "Koop op basis van advies, demo, service, onderhoud en zekerheid dat de machine past."],
            ["Waarom een zwerfvuilzuiger kopen?", "Kopen past bij terugkerende routes, eigen planning en directe beschikbaarheid."],
            ["Wanneer is een zwerfvuilzuiger kopen de beste keuze?", "Bij dagelijks of wekelijks gebruik, een vaste ploeg en structurele klachten over zwerfafval."],
          ].map(([title, text]) => (
            <article key={title} className="border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-black text-gray-950">{title}</h2>
              <p className="mt-4 leading-relaxed text-gray-700">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black text-gray-950 sm:text-4xl">Welke zwerfvuilzuiger past bij jouw situatie?</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
            {[
              ["Aria 120", "/images/products/Aria-120-Immagine-in-evidenza-3.webp", "/producten/aria-120"],
              ["Aria 120 Super", "/images/products/Aria-120-Super_45-3.webp", "/producten/aria-120-super"],
              ["Aria 240", "/images/products/ARIA_01.webp", "/producten/aria-240"],
              ["Aria 240 Hydro", "/images/products/aria-hydro.webp", "/producten/aria-240-hydro"],
              ["Ariamatic 240", "/images/products/Ariamatic-240-Immagine-in-evidenza.webp", "/producten/ariamatic"],
            ].map(([name, image, href]) => (
              <article key={name} className="border border-gray-200 bg-white p-5 shadow-sm">
                <img src={image} alt={name} className="mx-auto h-40 w-full object-contain" />
                <h3 className="mt-4 text-xl font-black text-gray-950">{name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-700">Vraag advies over dit model op basis van route, ondergrond en inzet.</p>
                <a href={href} className="mt-4 inline-flex h-11 w-full items-center justify-center bg-[#0054A1] px-4 text-sm font-black uppercase tracking-widest text-white">
                  Bekijk model
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gray-50 py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:px-8">
          <div>
            <h2 className="text-3xl font-black text-gray-950 sm:text-4xl">Veelgestelde vragen over een zwerfvuilzuiger kopen</h2>
            <div className="mt-8 grid gap-4">
              {["Wat kost een zwerfvuilzuiger?", "Kan ik ook huren?", "Is leasen mogelijk?", "Kan ik een demo aanvragen?"].map((question) => (
                <article key={question} className="border border-gray-200 bg-white p-5">
                  <h3 className="font-black text-gray-950">{question}</h3>
                  <p className="mt-2 text-gray-700">Cleantotaal adviseert op basis van toepassing, route en gewenste inzetvorm.</p>
                </article>
              ))}
            </div>
          </div>
          <form className="border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-black text-gray-950">Vrijblijvend advies over een zwerfvuilzuiger kopen</h2>
            <div className="mt-6 grid gap-4">
              <input placeholder="Naam" className="h-12 border border-gray-300 px-4 text-sm" />
              <input placeholder="Bedrijfsnaam" className="h-12 border border-gray-300 px-4 text-sm" />
              <input placeholder="E-mailadres" className="h-12 border border-gray-300 px-4 text-sm" />
              <select className="h-12 border border-gray-300 px-4 text-sm">
                <option>Kopen</option>
                <option>Huren</option>
                <option>Leasen</option>
                <option>Advies</option>
              </select>
              <textarea placeholder="Waarvoor wil je de zwerfvuilzuiger gebruiken?" className="min-h-28 border border-gray-300 px-4 py-3 text-sm" />
            </div>
            <button type="button" className="mt-6 h-12 w-full bg-[#0054A1] text-sm font-black uppercase tracking-widest text-white">
              Vraag vrijblijvend advies aan
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
