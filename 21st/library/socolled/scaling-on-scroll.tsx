"use client"
import React, { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { Flip } from 'gsap/dist/Flip';

gsap.registerPlugin(ScrollTrigger, Flip);

interface ScalingOnScrollProps {
  content?: React.ReactNode;
  width?: string;
  backgroundColor?: string;
}

const ScalingOnScroll: React.FC<ScalingOnScrollProps> = ({
  content,
  width = "20em",
  backgroundColor = "#d2800f"
}) => {
  useEffect(() => {
    let wrapperElements = document.querySelectorAll("[data-flip-element='wrapper']");
    let targetEl = document.querySelector("[data-flip-element='target']");

    let tl: gsap.core.Timeline | undefined;
    function flipTimeline() {
      if (tl) {
        tl.kill();
        gsap.set(targetEl, { clearProps: "all" });
      }

      tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapperElements[0],
          start: "center center",
          endTrigger: wrapperElements[wrapperElements.length - 1],
          end: "center center",
          scrub: 0.25
        }
      });

      wrapperElements.forEach(function(element, index) {
        let nextIndex = index + 1;
        if (nextIndex < wrapperElements.length) {
          let nextWrapperEl = wrapperElements[nextIndex];
          let nextRect = nextWrapperEl.getBoundingClientRect();
          let thisRect = element.getBoundingClientRect();
          let nextDistance = nextRect.top + window.pageYOffset + (nextWrapperEl as HTMLElement).offsetHeight / 2;
          let thisDistance = thisRect.top + window.pageYOffset + (element as HTMLElement).offsetHeight / 2;
          let offset = nextDistance - thisDistance;
          const fitConfig = Flip.fit(targetEl, nextWrapperEl, {
            duration: offset,
            ease: "none"
          });
          if (tl && fitConfig) {
            tl.add(fitConfig as any);
          }
        }
      });
    }

    flipTimeline();

    let resizeTimer: NodeJS.Timeout | undefined;
    window.addEventListener("resize", function () {
      if (resizeTimer) {
        clearTimeout(resizeTimer);
      }
      resizeTimer = setTimeout(function () {
        flipTimeline();
      }, 100);
    });

    return () => {
      window.removeEventListener("resize", flipTimeline);
      if (resizeTimer) {
        clearTimeout(resizeTimer);
      }
      if (tl) tl.kill();
    };
  }, []);

  return (
    <div className={`rounded-2xl relative w-[${width}]`}>
      <div className="pt-[56.25%]"></div>
      <div data-flip-element="wrapper" className="absolute top-0 left-0 w-full h-full">
        <div data-flip-element="target" className={`will-change-transform bg-[${backgroundColor}] rounded-2xl flex justify-center items-center w-full h-full absolute top-0 left-0 overflow-hidden isolate transform translate-x-0 rotate-[0.001deg]`}>
          {content || (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 138 138" fill="none" className="text-white mix-blend-overlay w-[6.25em] absolute">
                <path d="M81.7432 46.534C79.5777 48.6995 75.875 47.1659 75.875 44.1034V0.25H62.125V51.8124C62.125 57.5079 57.5079 62.1249 51.8125 62.1249H0.25V75.8749H44.1034C47.1659 75.8749 48.6996 79.5776 46.5341 81.7431L16.0136 112.263L25.7364 121.986L56.2569 91.466C58.416 89.3069 62.1031 90.825 62.125 93.8693V137.75H75.8751L75.875 86.1874C75.875 80.492 80.4921 75.8749 86.1875 75.8749H137.75V62.1249H93.8692C90.8339 62.1031 89.3157 58.4375 91.4469 56.2759L91.4659 56.2569L121.986 25.7363L112.264 16.0137L81.7432 46.534Z" fill="currentColor"></path>
              </svg>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScalingOnScroll;
