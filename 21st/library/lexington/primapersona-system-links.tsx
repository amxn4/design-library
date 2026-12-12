/* primapersona/system/links · Lexington Themes · React + Tailwind 4 + tokens.css from get_theme_setup · images in public/images/lexington/ */

export default function Links() {
  return (
    <section>
      <div className="max-w-340 2xl:max-w-380 mx-auto px-4 lg:px-8 py-12 lg:py-24">
        <div className="flex flex-col">
          <article className="py-12 border-t border-muted">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-start">
              <p className="text-xs text-muted-foreground uppercase">Navigation</p>
              <h2 className="text-base sm:text-lg md:text-xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                Text link
              </h2>
              <p className="text-sm text-muted-foreground">Small grey links in the navigation and the footer.</p>
              <a href="#_" className="text-muted-foreground text-xs hover:text-foreground transition-colors lg:ml-auto">
                Projects
              </a>
            </div>
          </article>
          <article className="py-12 border-t border-muted">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-start">
              <p className="text-xs text-muted-foreground uppercase">Entries</p>
              <h2 className="text-base sm:text-lg md:text-xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                Arrow link
              </h2>
              <p className="text-sm text-muted-foreground">
                The arrow at the end of a talk, with a hidden label for screen readers.
              </p>
              <a href="#_" className="lg:ml-auto text-foreground hover:text-muted-foreground transition">
                <span className="sr-only">Visit Typography</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="icon size-4"
                >
                  <path d="M5 12h14" />
                  <path d="m13 6 6 6-6 6" />
                </svg>
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
