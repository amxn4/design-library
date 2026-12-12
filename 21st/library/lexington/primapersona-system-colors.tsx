/* primapersona/system/colors · Lexington Themes · React + Tailwind 4 + tokens.css from get_theme_setup · images in public/images/lexington/ */

export default function Colors() {
  return (
    <section>
      <div className="max-w-340 2xl:max-w-380 mx-auto px-4 lg:px-8 py-12 lg:py-24">
        <article className="py-12 border-t border-muted">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-4 items-start">
            <div>
              <h2 className="text-base sm:text-lg md:text-xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                Neutrals
              </h2>
              <p className="text-sm mt-2 text-muted-foreground">The page, the text and the lines.</p>
            </div>
            <div className="min-w-0 lg:col-span-3">
              <ul role="list" className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4">
                <li className="flex flex-col gap-3">
                  <span
                    className="aspect-4/3 rounded-xl bg-background ring-1 ring-inset ring-muted"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-medium text-foreground">Background</p>
                    <p className="text-xs mt-1 text-muted-foreground">--color-background</p>
                  </div>
                </li>
                <li className="flex flex-col gap-3">
                  <span className="aspect-4/3 rounded-xl bg-foreground" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Foreground</p>
                    <p className="text-xs mt-1 text-muted-foreground">--color-foreground</p>
                  </div>
                </li>
                <li className="flex flex-col gap-3">
                  <span className="aspect-4/3 rounded-xl bg-muted" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Muted</p>
                    <p className="text-xs mt-1 text-muted-foreground">--color-muted</p>
                  </div>
                </li>
                <li className="flex flex-col gap-3">
                  <span className="aspect-4/3 rounded-xl bg-muted-foreground" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Muted foreground</p>
                    <p className="text-xs mt-1 text-muted-foreground">--color-muted-foreground</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
