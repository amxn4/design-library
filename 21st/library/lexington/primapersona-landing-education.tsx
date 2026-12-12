/* primapersona/landing/education · Lexington Themes · React + Tailwind 4 + tokens.css from get_theme_setup · images in public/images/lexington/ */

export default function Education() {
  return (
    <section className="scroll-mt-32" id="education">
      <div className="max-w-340 2xl:max-w-380 mx-auto px-4 lg:px-8 py-12 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-4 items-start">
          <div className="lg:col-start-2">
            <p className="text-sm text-muted-foreground">
              Learning
              <br />
              Always ongoing
            </p>
          </div>
          <h2 className="text-lg sm:text-xl md:text-2xl font-medium leading-snug tracking-tight lg:col-span-2 text-foreground text-pretty">
            Education
          </h2>
        </div>
        <div className="flex flex-col gap-12 mt-12">
          <article className="py-12 border-t border-muted">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-start">
              <p className="text-xs text-muted-foreground uppercase">Ongoing</p>
              <h3 className="text-base sm:text-lg md:text-xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                Self directed study
              </h3>
              <p className="text-sm text-muted-foreground">
                Long form study driven by primary sources, reverse engineering and experiments, rather than finished
                courses.
              </p>
              <p className="text-xs text-muted-foreground uppercase lg:ml-auto lg:col-start-4">Autodidactic</p>
            </div>
          </article>
          <article className="py-12 border-t border-muted">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-start">
              <p className="text-xs text-muted-foreground uppercase">Advanced</p>
              <h3 className="text-base sm:text-lg md:text-xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                Design and visual systems
              </h3>
              <p className="text-sm text-muted-foreground">
                Typography, layout, proportion and hierarchy, with a focus on clear decisions made under constraint.
              </p>
              <p className="text-xs text-muted-foreground uppercase lg:ml-auto lg:col-start-4">Design</p>
            </div>
          </article>
          <article className="py-12 border-t border-muted">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-start">
              <p className="text-xs text-muted-foreground uppercase">Foundational</p>
              <h3 className="text-base sm:text-lg md:text-xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                Frontend engineering
              </h3>
              <p className="text-sm text-muted-foreground">
                Component architecture, state, performance and accessibility in modern frontend systems.
              </p>
              <p className="text-xs text-muted-foreground uppercase lg:ml-auto lg:col-start-4">Software engineering</p>
            </div>
          </article>
          <article className="py-12 border-t border-muted">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-start">
              <p className="text-xs text-muted-foreground uppercase">Applied</p>
              <h3 className="text-base sm:text-lg md:text-xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                Systems thinking
              </h3>
              <p className="text-sm text-muted-foreground">
                Feedback loops, second order effects and failure modes across technical and organisational systems.
              </p>
              <p className="text-xs text-muted-foreground uppercase lg:ml-auto lg:col-start-4">Systems theory</p>
            </div>
          </article>
          <article className="py-12 border-t border-muted">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-start">
              <p className="text-xs text-muted-foreground uppercase">Daily</p>
              <h3 className="text-base sm:text-lg md:text-xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                Typography and reading
              </h3>
              <p className="text-sm text-muted-foreground">
                Reproducing and taking apart historical work to sharpen the eye, one iteration at a time.
              </p>
              <p className="text-xs text-muted-foreground uppercase lg:ml-auto lg:col-start-4">Craft</p>
            </div>
          </article>
          <article className="py-12 border-t border-muted">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-start">
              <p className="text-xs text-muted-foreground uppercase">Ongoing</p>
              <h3 className="text-base sm:text-lg md:text-xl text-foreground leading-tight font-medium tracking-tight text-pretty">
                Critical reading and writing
              </h3>
              <p className="text-sm text-muted-foreground">
                Reading across design, technology, philosophy and economics, and writing it down to think more
                precisely.
              </p>
              <p className="text-xs text-muted-foreground uppercase lg:ml-auto lg:col-start-4">Writing</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
