import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Download, Play } from "lucide-react"

export default function ZwerfvuilzuigerProductHeroSection() {
  return (
    <section className="relative flex min-h-[80vh] items-center overflow-hidden bg-black">
      <Image
        src="/images/products/B_04_Vetrina_Ligth-900x506.webp"
        alt="Aria 120 compacte elektrische zwerfvuilzuiger"
        fill
        className="object-cover opacity-40"
        priority
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-[#0054A1]/50 to-transparent" />

      <div className="container relative z-10 mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            <span className="inline-block bg-white px-6 py-3 text-xs font-black uppercase tracking-[0.2em] text-gray-900">
              Compacte Elektrische Zwerfvuilzuiger
            </span>
            <h1 className="text-5xl font-black leading-none tracking-tight text-white md:text-7xl">ARIA 120</h1>
            <div className="h-1 w-24 bg-gradient-to-r from-[#0054A1] to-[#10A7DE]" />
            <p className="max-w-2xl text-xl font-medium leading-relaxed text-white">
              Reinigen met lucht, vandaag kunt u het doen. De innovatieve 100% elektrische ARIA 120 is ontworpen voor
              gemeentelijke en industriële afvalinzameling.
            </p>
            <p className="max-w-2xl leading-relaxed text-white/70">
              Efficienter dan traditioneel handmatig reinigen, geschikt voor afval van sigarettenpeuken tot
              waterflessen en hondenpoep.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Link
                href="/contact#demo"
                className="inline-flex h-14 items-center justify-center bg-[#8dc149] px-8 text-xs font-black uppercase tracking-[0.2em] text-white hover:bg-[#7db33d]"
              >
                Demo Aanvragen <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                href="/brochures/aria-120.pdf"
                className="inline-flex h-14 items-center justify-center border-2 border-white bg-white px-8 text-xs font-black uppercase tracking-[0.2em] text-gray-900 hover:bg-gray-100"
              >
                Brochure <Download className="ml-2 h-5 w-5" />
              </Link>
            </div>
            <a
              href="https://youtu.be/l9ZbPJ_NVGc"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white hover:text-[#10A7DE]"
            >
              <Play className="h-5 w-5" /> Bekijk Video
            </a>
          </div>

          <div className="rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm">
            <div className="mb-4 text-center">
              <h3 className="text-lg font-bold text-white">Welke machine past bij jou?</h3>
              <p className="text-sm text-white/70">Plaats hier de Cleantotaal productquiz</p>
            </div>
            <div className="grid gap-3">
              {["Waar wordt de machine gebruikt?", "Hoeveel uur per dag?", "Kopen, huren of leasen?"].map((item) => (
                <div key={item} className="rounded-lg border border-white/20 bg-white/10 p-4 text-sm text-white">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
