/* primapersona/notfound/not-found · Lexington Themes · React + Tailwind 4 + tokens.css from get_theme_setup · images in public/images/lexington/ */

export default function NotFound() {
  return (
    <section>
      <div className="max-w-340 2xl:max-w-380 mx-auto px-4 lg:px-8 pb-8 pt-40 lg:pt-80">
        <div className="grid grid-cols-1 lg:grid-cols-4 items-start">
          <div className="lg:col-span-2 lg:col-start-3">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-medium leading-snug tracking-tight text-foreground text-pretty">
              This page is not here. It may have moved, or it never existed.
            </h1>
            <a
              href="/"
              className="inline-flex items-center gap-2 mt-8 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Back to the work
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
        </div>
      </div>
    </section>
  );
}
