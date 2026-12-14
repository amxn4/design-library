import React, { useState, useId } from 'react';

export const Component = () => {
  const [isOpen, setIsOpen] = useState(false);
  const contentId = useId();

  const toggleCard = () => setIsOpen((prev) => !prev);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleCard();
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6 bg-background transition-colors duration-300">
      <div className="w-full max-w-5xl overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:shadow-md">
        
        {/* HEADER / TRIGGER */}
        <button
          onClick={toggleCard}
          onKeyDown={handleKeyDown}
          aria-expanded={isOpen}
          aria-controls={contentId}
          className="flex w-full items-center justify-between border-b border-border bg-muted/30 px-4 py-4 sm:px-6 sm:py-5 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer"
        >
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="text-2xl text-muted-foreground" aria-hidden="true">
              ⛭
            </div>
            <div className="text-lg sm:text-xl font-semibold tracking-tight text-card-foreground">
              steel | series‑9
            </div>
            <div className="hidden sm:inline-flex items-center rounded-full border border-border bg-background px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              titanium
            </div>
          </div>
          
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border border-border bg-background text-lg text-foreground transition-transform duration-300 ease-in-out">
            <span className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : 'rotate-0'}`}>
              {isOpen ? '−' : '+'}
            </span>
          </div>
        </button>

        {/* EXPANDABLE CONTENT */}
        <div
          id={contentId}
          role="region"
          aria-label="Product details"
          className={`grid transition-[grid-template-rows] duration-400 ease-in-out ${
            isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
          }`}
        >
          <div className="overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-[1fr_1.2fr] gap-6 p-4 sm:p-6 md:p-8">
              
              {/* LEFT SIDE: IMAGE & META */}
              <div className="flex flex-col gap-4">
                <div className="rounded-xl border border-border bg-muted/20 p-2 transition-colors hover:border-muted-foreground/30">
                  <img
                    src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%233a3a3a'/%3E%3Cpath d='M120 80 L280 80 L320 160 L280 240 L120 240 L80 160 Z' fill='%235a5a5a' opacity='0.8'/%3E%3Ccircle cx='200' cy='150' r='45' fill='%232a2a2a' stroke='%238a8a8a' stroke-width='3'/%3E%3Ccircle cx='200' cy='150' r='22' fill='%234d4d4d' stroke='%23aaaaaa' stroke-width='2'/%3E%3Cline x1='200' y1='105' x2='200' y2='195' stroke='%23999999' stroke-width='4'/%3E%3Cline x1='155' y1='150' x2='245' y2='150' stroke='%23999999' stroke-width='4'/%3E%3C/svg%3E"
                    alt="Machined steel core diagram"
                    loading="lazy"
                    className="block aspect-[4/3] w-full rounded-lg object-cover opacity-90 dark:opacity-80"
                  />
                  <div className="mt-2 border-t border-border/50 pt-2 text-center text-xs font-medium text-muted-foreground">
                    fig 1. — machined steel core
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-3 rounded-xl border border-border bg-muted/30 p-4">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">finish</span>
                    <span className="font-medium text-foreground">brushed</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">grade</span>
                    <span className="font-medium text-foreground">316L</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">origin</span>
                    <span className="font-medium text-foreground">sweden</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">weight</span>
                    <span className="font-medium text-foreground">2.4 kg</span>
                  </div>
                </div>
              </div>

              {/* RIGHT SIDE: INFO & SPECS */}
              <div className="flex flex-col gap-5">
                <h2 className="border-l-4 border-muted-foreground/50 pl-3 text-xl sm:text-2xl font-semibold tracking-tight text-card-foreground">
                  forged durability
                </h2>
                <p className="border-b border-border pb-5 text-sm sm:text-base leading-relaxed text-muted-foreground">
                  The series‑9 is engineered from high‑carbon steel, offering uncompromised
                  structural integrity and a matte black finish. Each unit is precision‑milled
                  and hand‑finished to achieve a uniform, low‑reflection surface.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-border bg-muted/20 p-4 sm:p-5">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">tensile strength</span>
                    <span className="text-base sm:text-lg font-medium text-foreground">1450 <span className="text-xs font-normal text-muted-foreground">MPa</span></span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">hardness</span>
                    <span className="text-base sm:text-lg font-medium text-foreground">58 <span className="text-xs font-normal text-muted-foreground">HRC</span></span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">operating temp</span>
                    <span className="text-base sm:text-lg font-medium text-foreground">−40 to 180 <span className="text-xs font-normal text-muted-foreground">°C</span></span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">coating</span>
                    <span className="text-base sm:text-lg font-medium text-foreground">DLC <span className="text-xs font-normal text-muted-foreground">(black)</span></span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">tolerance</span>
                    <span className="text-base sm:text-lg font-medium text-foreground">±0.02 <span className="text-xs font-normal text-muted-foreground">mm</span></span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">warranty</span>
                    <span className="text-base sm:text-lg font-medium text-foreground">10 <span className="text-xs font-normal text-muted-foreground">years</span></span>
                  </div>
                </div>
              </div>
              
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default Component;