export default function ZwerfvuilzuigerNavFooterLite() {
  return (
    <div className="bg-white text-gray-950">
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="bg-[#0054A1] px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <a href="tel:+31786106082">NL +31 78 610 60 82</a>
            <span className="hidden sm:inline">24/7 service - AMTEK gecertificeerd</span>
          </div>
        </div>
        <div className="mx-auto flex min-h-20 max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <a href="/" className="flex items-center">
            <img src="/images/cleantotaal-logo.png" alt="Cleantotaal" className="h-12 w-auto" />
          </a>
          <nav className="flex flex-wrap items-center gap-3 text-xs font-black uppercase tracking-widest sm:gap-5">
            <a href="/zwerfvuilzuiger-kopen" className="hover:text-[#0054A1]">Kopen</a>
            <a href="/zwerfvuilzuiger-huren" className="hover:text-[#0054A1]">Huren</a>
            <a href="/zwerfvuilzuiger-leasen" className="hover:text-[#0054A1]">Leasen</a>
            <a href="/producten" className="hover:text-[#0054A1]">Machines</a>
            <a href="/demo-aanvragen" className="bg-[#8dc149] px-4 py-3 text-white">Demo</a>
          </nav>
        </div>
      </header>

      <footer className="bg-gray-950 px-4 py-12 text-white sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-3">
          <div>
            <img src="/images/cleantotaal-logo.png" alt="Cleantotaal" className="h-14 w-auto bg-white p-2" />
            <p className="mt-5 max-w-md leading-relaxed text-white/75">
              Elektrische zwerfvuilzuigers, straatstofzuigers en stoepvegers voor professioneel onderhoud van de openbare ruimte.
            </p>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-black uppercase tracking-[0.2em] text-[#8dc149]">Machines</h3>
            <div className="grid gap-2 text-sm text-white/75">
              <a href="/producten/aria-120" className="hover:text-white">Aria 120 Basis en Super</a>
              <a href="/producten/aria-240" className="hover:text-white">Aria 240 serie</a>
              <a href="/producten/ariamatic" className="hover:text-white">Ariamatic 240</a>
              <a href="/producten/itala-135" className="hover:text-white">Itala 135 BT</a>
            </div>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-black uppercase tracking-[0.2em] text-[#8dc149]">Contact</h3>
            <div className="grid gap-2 text-sm text-white/75">
              <a href="tel:+31786106082" className="hover:text-white">+31 78 610 60 82</a>
              <a href="mailto:info@cleantotaal.nl" className="hover:text-white">info@cleantotaal.nl</a>
              <a href="/contact" className="hover:text-white">Contactformulier</a>
              <a href="/demo-aanvragen" className="hover:text-white">Demo aanvragen</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
