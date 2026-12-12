/* primapersona/system/buttons · Lexington Themes · React + Tailwind 4 + tokens.css from get_theme_setup · images in public/images/lexington/ */

export default function Buttons() {
  return (
    <section>
      <div className="max-w-340 2xl:max-w-380 mx-auto px-4 lg:px-8 py-12 lg:py-24">
        <div className="flex flex-col">
          <article className="py-12 border-t border-muted">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-4 items-start">
              <div>
                <h2 className="text-base sm:text-lg md:text-xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                  Default
                </h2>
                <p className="text-sm mt-2 text-muted-foreground">Ink, for the main action of a block.</p>
              </div>
              <div className="min-w-0 lg:col-span-3">
                <div className="flex flex-wrap items-end gap-3">
                  <button className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-background bg-foreground hover:bg-foreground/85 focus:ring-foreground h-7.5 px-3 py-2 text-xs">
                    Default XXS
                  </button>
                  <button className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-background bg-foreground hover:bg-foreground/85 focus:ring-foreground h-8 px-3 py-3 text-xs">
                    Default XS
                  </button>
                  <button className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-background bg-foreground hover:bg-foreground/85 focus:ring-foreground h-9 px-4 py-3 text-xs">
                    Default SM
                  </button>
                  <button className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-background bg-foreground hover:bg-foreground/85 focus:ring-foreground h-10 px-4 py-4 text-sm">
                    Default Base
                  </button>
                  <button className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-background bg-foreground hover:bg-foreground/85 focus:ring-foreground h-11 px-4 py-4 text-base">
                    Default MD
                  </button>
                  <button className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-background bg-foreground hover:bg-foreground/85 focus:ring-foreground h-12 px-4 py-4 text-lg">
                    Default LG
                  </button>
                  <button className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-background bg-foreground hover:bg-foreground/85 focus:ring-foreground h-13 px-5 py-4 text-lg">
                    Default XL
                  </button>
                </div>
                <div className="flex flex-wrap items-end gap-3 mt-6">
                  <button
                    className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-background bg-foreground hover:bg-foreground/85 focus:ring-foreground size-7.5 py-2 text-xs"
                    aria-label="Default XXS icon"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="icon size-4"
                      slot="icon"
                    >
                      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                      <path d="M12 5l0 14" />
                      <path d="M5 12l14 0" />
                    </svg>
                  </button>
                  <button
                    className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-background bg-foreground hover:bg-foreground/85 focus:ring-foreground size-8 text-xs"
                    aria-label="Default XS icon"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="icon size-4"
                      slot="icon"
                    >
                      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                      <path d="M12 5l0 14" />
                      <path d="M5 12l14 0" />
                    </svg>
                  </button>
                  <button
                    className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-background bg-foreground hover:bg-foreground/85 focus:ring-foreground size-9 text-sm"
                    aria-label="Default SM icon"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="icon size-5"
                      slot="icon"
                    >
                      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                      <path d="M12 5l0 14" />
                      <path d="M5 12l14 0" />
                    </svg>
                  </button>
                  <button
                    className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-background bg-foreground hover:bg-foreground/85 focus:ring-foreground size-10 text-sm"
                    aria-label="Default Base icon"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="icon size-5"
                      slot="icon"
                    >
                      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                      <path d="M12 5l0 14" />
                      <path d="M5 12l14 0" />
                    </svg>
                  </button>
                  <button
                    className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-background bg-foreground hover:bg-foreground/85 focus:ring-foreground size-11 text-md"
                    aria-label="Default MD icon"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="icon size-7"
                      slot="icon"
                    >
                      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                      <path d="M12 5l0 14" />
                      <path d="M5 12l14 0" />
                    </svg>
                  </button>
                  <button
                    className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-background bg-foreground hover:bg-foreground/85 focus:ring-foreground size-12 text-lg"
                    aria-label="Default LG icon"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="icon size-8"
                      slot="icon"
                    >
                      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                      <path d="M12 5l0 14" />
                      <path d="M5 12l14 0" />
                    </svg>
                  </button>
                  <button
                    className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-background bg-foreground hover:bg-foreground/85 focus:ring-foreground size-13 text-lg"
                    aria-label="Default XL icon"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="icon size-8"
                      slot="icon"
                    >
                      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                      <path d="M12 5l0 14" />
                      <path d="M5 12l14 0" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </article>
          <article className="py-12 border-t border-muted">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-4 items-start">
              <div>
                <h2 className="text-base sm:text-lg md:text-xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                  Muted
                </h2>
                <p className="text-sm mt-2 text-muted-foreground">A grey fill, for a quieter second action.</p>
              </div>
              <div className="min-w-0 lg:col-span-3">
                <div className="flex flex-wrap items-end gap-3">
                  <button className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-foreground bg-muted hover:bg-muted/70 focus:ring-muted h-7.5 px-3 py-2 text-xs">
                    Muted XXS
                  </button>
                  <button className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-foreground bg-muted hover:bg-muted/70 focus:ring-muted h-8 px-3 py-3 text-xs">
                    Muted XS
                  </button>
                  <button className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-foreground bg-muted hover:bg-muted/70 focus:ring-muted h-9 px-4 py-3 text-xs">
                    Muted SM
                  </button>
                  <button className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-foreground bg-muted hover:bg-muted/70 focus:ring-muted h-10 px-4 py-4 text-sm">
                    Muted Base
                  </button>
                  <button className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-foreground bg-muted hover:bg-muted/70 focus:ring-muted h-11 px-4 py-4 text-base">
                    Muted MD
                  </button>
                  <button className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-foreground bg-muted hover:bg-muted/70 focus:ring-muted h-12 px-4 py-4 text-lg">
                    Muted LG
                  </button>
                  <button className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-foreground bg-muted hover:bg-muted/70 focus:ring-muted h-13 px-5 py-4 text-lg">
                    Muted XL
                  </button>
                </div>
                <div className="flex flex-wrap items-end gap-3 mt-6">
                  <button
                    className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-foreground bg-muted hover:bg-muted/70 focus:ring-muted size-7.5 py-2 text-xs"
                    aria-label="Muted XXS icon"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="icon size-4"
                      slot="icon"
                    >
                      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                      <path d="M12 5l0 14" />
                      <path d="M5 12l14 0" />
                    </svg>
                  </button>
                  <button
                    className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-foreground bg-muted hover:bg-muted/70 focus:ring-muted size-8 text-xs"
                    aria-label="Muted XS icon"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="icon size-4"
                      slot="icon"
                    >
                      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                      <path d="M12 5l0 14" />
                      <path d="M5 12l14 0" />
                    </svg>
                  </button>
                  <button
                    className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-foreground bg-muted hover:bg-muted/70 focus:ring-muted size-9 text-sm"
                    aria-label="Muted SM icon"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="icon size-5"
                      slot="icon"
                    >
                      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                      <path d="M12 5l0 14" />
                      <path d="M5 12l14 0" />
                    </svg>
                  </button>
                  <button
                    className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-foreground bg-muted hover:bg-muted/70 focus:ring-muted size-10 text-sm"
                    aria-label="Muted Base icon"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="icon size-5"
                      slot="icon"
                    >
                      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                      <path d="M12 5l0 14" />
                      <path d="M5 12l14 0" />
                    </svg>
                  </button>
                  <button
                    className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-foreground bg-muted hover:bg-muted/70 focus:ring-muted size-11 text-md"
                    aria-label="Muted MD icon"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="icon size-7"
                      slot="icon"
                    >
                      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                      <path d="M12 5l0 14" />
                      <path d="M5 12l14 0" />
                    </svg>
                  </button>
                  <button
                    className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-foreground bg-muted hover:bg-muted/70 focus:ring-muted size-12 text-lg"
                    aria-label="Muted LG icon"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="icon size-8"
                      slot="icon"
                    >
                      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                      <path d="M12 5l0 14" />
                      <path d="M5 12l14 0" />
                    </svg>
                  </button>
                  <button
                    className="flex items-center font-medium justify-center transition-all rounded-full items-center duration-300 focus:ring-2 focus:ring-none focus:ring-offset-1 focus:ring-offset-background text-foreground bg-muted hover:bg-muted/70 focus:ring-muted size-13 text-lg"
                    aria-label="Muted XL icon"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="icon size-8"
                      slot="icon"
                    >
                      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                      <path d="M12 5l0 14" />
                      <path d="M5 12l14 0" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
