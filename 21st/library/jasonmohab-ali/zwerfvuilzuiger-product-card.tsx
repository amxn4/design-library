export default function ZwerfvuilzuigerProductCard() {
  return (
    <article className="max-w-sm border border-gray-200 bg-white p-5 shadow-sm">
      <img
        src="/images/products/Aria-120-Immagine-in-evidenza-3.webp"
        alt="Aria 120 Basis"
        className="mx-auto h-48 w-full object-contain"
      />
      <p className="mt-5 text-xs font-black uppercase tracking-[0.2em] text-[#0054A1]">Zwerfvuilzuiger</p>
      <h2 className="mt-2 text-2xl font-black text-gray-950">Aria 120 Basis</h2>
      <p className="mt-3 leading-relaxed text-gray-600">
        Compacte elektrische zwerfvuilzuiger voor kleinere routes, parken en smalle doorgangen.
      </p>
      <ul className="mt-4 space-y-2 text-sm text-gray-700">
        <li>120L opvangbak</li>
        <li>6 tot 8 uur werktijd</li>
        <li>Compact en wendbaar</li>
      </ul>
      <a
        href="/producten/aria-120"
        className="mt-5 inline-flex h-11 w-full items-center justify-center bg-[#0054A1] text-sm font-black uppercase tracking-widest text-white"
      >
        Bekijk details
      </a>
    </article>
  )
}
