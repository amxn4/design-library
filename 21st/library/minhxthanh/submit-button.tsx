"use client" 

const keyframes = `
  @keyframes word-sub {
    0% { transform: rotate(0deg) skewX(0deg) translate3d(0, 0, 0) scale(1); }
    25% { transform: rotate(-10deg) skewX(-15deg) translate3d(0, 0, 0) scale(1); }
    50% { transform: rotate(-20deg) skewX(-25deg) translate3d(0.1em, -0.3em, 0) scale(0.9); }
    75% { transform: rotate(-30deg) skewX(-40deg) translate3d(0.3em, -0.6em, 0) scale(0.7); }
    100% { transform: rotate(-40deg) skewX(-60deg) translate3d(0.5em, -0.9em, 0) scale(0); opacity: 0; } /* Added opacity 0 */
  }
  @keyframes word-mit {
    0% { transform: rotate(0deg) skewX(0deg) translate3d(0, 0, 0) scale(1); }
    25% { transform: rotate(10deg) skewX(15deg) translate3d(0, 0, 0) scale(1); }
    50% { transform: rotate(20deg) skewX(25deg) translate3d(-0.1em, -0.3em, 0) scale(0.9); }
    75% { transform: rotate(30deg) skewX(40deg) translate3d(-0.3em, -0.6em, 0) scale(0.7); }
    100% { transform: rotate(40deg) skewX(60deg) translate3d(-0.5em, -0.9em, 0) scale(0); opacity: 0; } /* Added opacity 0 */
  }
  @keyframes ufo {
    0% { transform: translate3d(-2em, -0.5em, 0) scale(0); opacity: 1; } /* Start hidden and scaled down */
    100% { transform: translate3d(0, 0, 0) scale(1); opacity: 1; } /* Animate to original position and scale */
  }
  @keyframes beam {
    0% { height: 0; opacity: 1; } /* Start with no height */
    100% { height: 4em; opacity: 1; } /* Animate to full height */
  }
  @keyframes thanks {
    0% { opacity: 0; }
    5% { opacity: 0.5; }
    10% { opacity: 0; }
    15% { opacity: 0.5; }
    20% { opacity: 0; }
    25% { opacity: 0.5; }
    30% { opacity: 0; }
    35% { opacity: 0.5; }
    40% { opacity: 1; }
    45% { opacity: 0.5; }
    50% { opacity: 1; }
    55% { opacity: 0.5; }
    60% { opacity: 1; }
    65% { opacity: 0.5; }
    70% { opacity: 1; }
    75% { opacity: 0.5; }
    100% { opacity: 1; }
  }
`;

// Define the React component
const CreativeSubmitButton = () => {
  return (
    <>
      {/* Inject the keyframes CSS into the document head or component scope */}
      <style>{keyframes}</style>

      {/* Container div to center the button and set background (mimics body styles) */}
      {/* Increased padding slightly for better spacing on edges */}
      <div className="flex justify-center items-center min-h-screen bg-black p-6">

        {/* The button element - using 'group' to manage focus/hover states for children */}
        <button
          className="group relative w-[7em] h-[2em] font-['Special_Elite',_cursive]
                     outline-none border-none bg-transparent
                     /* --- Responsive Adjustments --- */
                     /* Base (Mobile): Smaller font size and scale */
                     text-[16px] scale-60
                     /* Small screens (sm): Slightly larger */
                     sm:text-[18px] sm:scale-70
                     /* Medium screens (md) and up: Original size */
                     md:text-[20px] md:scale-80
                     /* --- End Responsive Adjustments --- */
                     "
          // Note: Animations are applied to children below using group-focus/group-hover.
        >
          {/* Container for the UFO and text elements */}
          {/* Position relative to the button's font size (which is now responsive) */}
          <div className="absolute -top-[4em] left-[2.5em] w-full h-full z-[1]">

            {/* Top part of the UFO (dome) */}
            <div
              className="absolute top-0 left-0 w-[2em] h-[1.5em]
                         bg-[linear-gradient(124deg,_#00f9ff_0%,_#00f9ff_20%,_white_30%,_#65fbff_40%,_#c6feff_100%)]
                         border border-black rounded-t-full opacity-0
                         /* Animation applied via group-focus/group-hover on parent button */
                         group-focus:animate-[ufo_2s_linear_forwards]
                         max-sm:group-hover:animate-[ufo_2s_linear_forwards] /* Hover animation trigger for small screens */
                         /* Before pseudo-element (UFO shadow/glow) */
                         before:content-[''] before:absolute before:top-[0.5em] before:-left-[3.2em] before:w-[8.2em] before:h-[2em]
                         before:bg-[radial-gradient(circle_at_50%_400%,_white_0%,_#c4c4c4_80%,_rgba(0,71,77,0)_81%,_rgba(0,236,255,0)_100%)]
                         before:[perspective:400px]
                         /* After pseudo-element (UFO base ring) */
                         after:content-[''] after:absolute after:-bottom-[1.5em] after:-left-[3.2em] after:w-[8em] after:h-[0.75em]
                         after:bg-gray-500 after:border after:border-black after:rounded-full"
            >
              {/* Inner dome visual */}
              <div
                className="absolute top-[2.5em] -left-[1em] w-[4em] h-[1em]
                           bg-[radial-gradient(circle_at_50%_-150%,_#8d8f37_0%,_#d1d917_60%,_rgba(192,228,106,0)_61%,_rgba(160,248,255,0)_100%)]
                           z-[3]"
              ></div>
            </div>

            {/* Bottom part of the UFO (base and beams) */}
            <div
              className="absolute top-[2.5em] -left-[1em] w-[4em] h-[1em]
                         /* Animation applied via group-focus/group-hover on parent button */
                         group-focus:animate-[ufo_2s_linear_forwards]
                         max-sm:group-hover:animate-[ufo_2s_linear_forwards] /* Hover animation trigger for small screens */
                         /* Before pseudo-element (left beam) */
                         before:content-[''] before:absolute before:top-0 before:-left-[5em] before:w-[7em] before:h-[4em] /* Adjusted left position */
                         before:bg-[linear-gradient(-30deg,_#6fff00_0%,_#6fff00_50%,_rgba(111,255,0,0)_50%,_rgba(198,254,255,0)_100%)]
                         before:blur-[0.5em] before:opacity-0
                         /* Beam Animation applied via group-focus/group-hover on parent button */
                         group-focus:before:animate-[beam_2s_linear_2s_forwards]
                         max-sm:group-hover:before:animate-[beam_2s_linear_2s_forwards] /* Hover animation trigger for small screens */
                         /* After pseudo-element (right beam) */
                         after:content-[''] after:absolute after:top-0 after:left-[2em] after:w-[7em] after:h-[4em] /* Adjusted left position */
                         after:bg-[linear-gradient(30deg,_#6fff00_0%,_#6fff00_50%,_rgba(111,255,0,0)_50%,_rgba(198,254,255,0)_100%)]
                         after:blur-[0.5em] after:opacity-0
                         /* Beam Animation applied via group-focus/group-hover on parent button */
                         group-focus:after:animate-[beam_2s_linear_2s_forwards]
                         max-sm:group-hover:after:animate-[beam_2s_linear_2s_forwards] /* Hover animation trigger for small screens */"
            ></div>

            {/* Text elements - These will scale relative to the button's font size */}
            <p
              /* --- Adjusted top position for more initial gap --- */
              className="absolute top-[2.0em] -left-[4.1em] w-[8em] h-[2em] text-[2em] bg-transparent text-white z-[1] origin-center
                         /* --- End Adjustment --- */
                         /* Animation applied via group-focus/group-hover on parent button */
                         group-focus:animate-[word-sub_2s_linear_3s_forwards]
                         max-sm:group-hover:animate-[word-sub_2s_linear_3s_forwards] /* Hover animation trigger for small screens */"
            >
              Sub
            </p>
            <p
              /* --- Adjusted top position for more initial gap --- */
              className="absolute top-[2.0em] -left-[2.6em] w-[8em] h-[2em] text-[2em] bg-transparent text-white z-[1] origin-center
                         /* --- End Adjustment --- */
                         /* Animation applied via group-focus/group-hover on parent button */
                         group-focus:animate-[word-mit_2s_linear_3s_forwards]
                         max-sm:group-hover:animate-[word-mit_2s_linear_3s_forwards] /* Hover animation trigger for small screens */"
            >
              mit
            </p>
            <p
              /* Adjusted top position for more gap */
              className="absolute top-[2.2em] -left-[3.5em] w-[8em] h-[2em] text-[2em] bg-transparent text-white z-[1] opacity-0
                         /* Animation applied via group-focus/group-hover on parent button */
                         group-focus:animate-[thanks_3s_linear_5s_forwards]
                         max-sm:group-hover:animate-[thanks_3s_linear_5s_forwards] /* Hover animation trigger for small screens */"
            >
              Thank You
            </p>
          </div>
        </button>
      </div>
    </>
  );
};

export default CreativeSubmitButton;
