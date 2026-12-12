/* primapersona/landing/projects · Lexington Themes · React + Tailwind 4 + tokens.css from get_theme_setup · images in public/images/lexington/ */

export default function Projects() {
  return (
    <section className="scroll-mt-32" id="projects">
      <div className="max-w-340 2xl:max-w-380 mx-auto px-4 lg:px-8 py-12 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-4 items-start">
          <div className="lg:col-start-2">
            <p className="text-sm text-muted-foreground">
              Side projects
              <br />
              2023 to now
            </p>
          </div>
          <h2 className="text-lg sm:text-xl md:text-2xl font-medium leading-snug tracking-tight lg:col-span-2 text-foreground text-pretty">
            Projects
          </h2>
        </div>
        <div className="flex flex-col gap-12 mt-8">
          <article className="py-12 border-t border-muted">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-start">
              <p className="text-xs text-muted-foreground uppercase">2025</p>
              <h3 className="text-2xl sm:text-3xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                Domestic Grid
              </h3>
              <p className="text-sm text-muted-foreground">
                A home systems planner that turns energy, climate and space into layouts, automation rules and a clear
                path for upgrades.
              </p>
              <p className="text-xs text-muted-foreground uppercase lg:ml-auto lg:col-start-4">Residential systems</p>
            </div>
            <div className="aspect-4/2 rounded-4xl mt-12 overflow-hidden">
              <img
                src="/images/lexington/projects-three.svg"
                alt="Calm Nordic living room with an oak floor, a linen sofa and a slim climate panel on the wall."
                loading="lazy"
                decoding="async"
                data-parallax="true"
                width="1200"
                height="630"
                className="size-full object-cover object-center scale-115 will-change-transform"
              />
            </div>
          </article>
          <article className="py-12 border-t border-muted">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-start">
              <p className="text-xs text-muted-foreground uppercase">2024</p>
              <h3 className="text-2xl sm:text-3xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                Type Pressure
              </h3>
              <p className="text-sm text-muted-foreground">
                A study of rhythm, hierarchy and legibility when type is pushed to extreme size, density and motion on
                screen.
              </p>
              <p className="text-xs text-muted-foreground uppercase lg:ml-auto lg:col-start-4">
                Typography experiments
              </p>
            </div>
            <div className="aspect-4/2 rounded-4xl mt-12 overflow-hidden">
              <img
                src="/images/lexington/projects-three.svg"
                alt="Oversized black letterforms cut from matte material, casting shadows on pale paper."
                loading="lazy"
                decoding="async"
                data-parallax="true"
                width="1200"
                height="630"
                className="size-full object-cover object-center scale-115 will-change-transform"
              />
            </div>
          </article>
          <article className="py-12 border-t border-muted">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-start">
              <p className="text-xs text-muted-foreground uppercase">2023</p>
              <h3 className="text-2xl sm:text-3xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                Haul State
              </h3>
              <p className="text-sm text-muted-foreground">
                Interface concepts for electric trucks: load awareness, range planning and the calls a driver makes on a
                long haul.
              </p>
              <p className="text-xs text-muted-foreground uppercase lg:ml-auto lg:col-start-4">Transport systems</p>
            </div>
            <div className="aspect-4/2 rounded-4xl mt-12 overflow-hidden">
              <img
                src="/images/lexington/projects-three.svg"
                alt="Silver electric truck on an empty road at dawn, with mist over a flat landscape."
                loading="lazy"
                decoding="async"
                data-parallax="true"
                width="1200"
                height="630"
                className="size-full object-cover object-center scale-115 will-change-transform"
              />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
