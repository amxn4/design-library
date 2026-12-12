/* primapersona/landing/work · Lexington Themes · React + Tailwind 4 + tokens.css from get_theme_setup · images in public/images/lexington/ */

export default function Work() {
  return (
    <section className="scroll-mt-32" id="work">
      <div className="max-w-340 2xl:max-w-380 mx-auto px-4 lg:px-8 py-12 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-4 items-start">
          <div className="lg:col-start-2">
            <p className="text-sm text-muted-foreground">
              Selected work
              <br />
              2024 to now
            </p>
          </div>
          <h2 className="text-lg sm:text-xl md:text-2xl font-medium leading-snug tracking-tight lg:col-span-2 text-foreground text-pretty">
            Work
          </h2>
        </div>
        <div className="flex flex-col lg:gap-12 mt-8">
          <article className="py-12 border-t border-muted">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-start">
              <p className="text-xs text-muted-foreground uppercase">2026</p>
              <h3 className="text-2xl sm:text-3xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                Tuisku
              </h3>
              <p className="text-sm text-muted-foreground">
                An electric vehicle platform built on modular hardware, live telemetry and software defined systems,
                designed to stay efficient as the fleet grows.
              </p>
              <p className="text-xs text-muted-foreground uppercase lg:ml-auto lg:col-start-4">Electric vehicles</p>
            </div>
            <div className="aspect-4/2 rounded-4xl mt-12 overflow-hidden">
              <img
                src="/images/lexington/projects-three.svg"
                alt="Silver electric saloon in a bright concrete studio, lit by a tall window."
                loading="lazy"
                decoding="async"
                data-parallax="true"
                width="1420"
                height="930"
                className="size-full object-cover object-center scale-115 will-change-transform"
              />
            </div>
          </article>
          <article className="py-12 border-t border-muted">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-start">
              <p className="text-xs text-muted-foreground uppercase">2025</p>
              <h3 className="text-2xl sm:text-3xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                Kulku
              </h3>
              <p className="text-sm text-muted-foreground">
                A subscription for electric bikes with live diagnostics, maintenance that books itself and a commute
                that starts in two taps.
              </p>
              <p className="text-xs text-muted-foreground uppercase lg:ml-auto lg:col-start-4">Product systems</p>
            </div>
            <div className="aspect-4/2 rounded-4xl mt-12 overflow-hidden">
              <img
                src="/images/lexington/projects-three.svg"
                alt="Off-white electric city bike leaning against a warm plaster wall."
                loading="lazy"
                decoding="async"
                data-parallax="true"
                width="1420"
                height="930"
                className="size-full object-cover object-center scale-115 will-change-transform"
              />
            </div>
          </article>
          <article className="py-12 border-t border-muted">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-start">
              <p className="text-xs text-muted-foreground uppercase">2024</p>
              <h3 className="text-2xl sm:text-3xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                Halla
              </h3>
              <p className="text-sm text-muted-foreground">
                A compact electric device with careful power management, embedded firmware and industrial design ready
                for production.
              </p>
              <p className="text-xs text-muted-foreground uppercase lg:ml-auto lg:col-start-4">
                Hardware and embedded systems
              </p>
            </div>
            <div className="aspect-4/2 rounded-4xl mt-12 overflow-hidden">
              <img
                src="/images/lexington/projects-three.svg"
                alt="Compact grey device with a brushed aluminium dial and a small green status light."
                loading="lazy"
                decoding="async"
                data-parallax="true"
                width="1420"
                height="930"
                className="size-full object-cover object-center scale-115 will-change-transform"
              />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
