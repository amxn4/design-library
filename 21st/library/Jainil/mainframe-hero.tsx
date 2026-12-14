import React, { Fragment, useEffect, useRef, useState } from 'react';

const DEFAULT_VIDEO_URL =
  'https://cdn.21st.dev/assets/mirror/5f/5f23c5935408f441c92d04c0a68f358e07e3ba70135a23b05b2c95473b668c3e.mp4';

const SENSITIVITY = 0.8;

const DEFAULT_PROMPT =
  'Glad you stopped in. Good taste tends to find us. Now, what are we building?';

const NAV_LINKS = ['Labs', 'Studio', 'Openings', 'Shop'] as const;
const ACTION_PILLS = [
  'Pitch us an idea',
  'Come work here',
  'Send a brief hello',
  'See how we operate',
] as const;

type PanelKey = (typeof NAV_LINKS)[number] | 'Get in touch' | (typeof ACTION_PILLS)[number];

export interface MainframeHeroProps {
  brandName?: string;
  email?: string;
  videoUrl?: string;
  introLineOne?: string;
  introLineTwo?: string;
  promptText?: string;
}

function useTypewriter(text: string, speed = 38, startDelay = 600) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
    let intervalId: ReturnType<typeof setInterval> | undefined;

    const delayId = setTimeout(() => {
      intervalId = setInterval(() => {
        setIndex((prev) => {
          if (prev >= text.length) {
            if (intervalId) clearInterval(intervalId);
            return prev;
          }
          return prev + 1;
        });
      }, speed);
    }, startDelay);

    return () => {
      clearTimeout(delayId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [text, speed, startDelay]);

  return {
    displayed: text.slice(0, index),
    done: index >= text.length,
  };
}

const PANEL_DATA: Record<
  PanelKey,
  {
    title: string;
    subtitle: string;
    body: string;
    items?: Array<{ label: string; detail: string }>;
    hasForm?: boolean;
    promptPlaceholder?: string;
  }
> = {
  Labs: {
    title: 'Mainframe Labs',
    subtitle: 'Applied interface research and interactive prototypes.',
    body: 'Experimental spatial interfaces, adaptive agent systems, and real-time web choreography built between client commissions.',
    items: [
      { label: 'A.R.I.A v1', detail: 'Adaptive response interface dialogue layer' },
      { label: 'Kinetic Scrub', detail: 'Zero-latency timeline interpolation engine' },
      { label: 'Type Systems', detail: 'Optical display scales for high-contrast media' },
    ],
  },
  Studio: {
    title: 'Mainframe Studio',
    subtitle: 'Brand architecture, digital flagships, and product design.',
    body: 'We partner with founders and cultural teams to craft unmistakable digital experiences from first principle to production code.',
    items: [
      { label: 'Direction', detail: 'Visual identity, art direction, and motion systems' },
      { label: 'Engineering', detail: 'Interactive web applications and bespoke tooling' },
      { label: 'Advisory', detail: 'Design systems and product strategy' },
    ],
  },
  Openings: {
    title: 'Openings',
    subtitle: 'Small senior team, high autonomy.',
    body: 'We hire generalists who obsess over craft, motion, and shipping real work.',
    items: [
      { label: 'Creative Technologist', detail: 'New York / Remote — Full-time' },
      { label: 'Senior Brand Designer', detail: 'London / Remote — Full-time' },
      { label: 'Motion Systems Designer', detail: 'Contract / Project-based' },
    ],
  },
  Shop: {
    title: 'Mainframe Editions',
    subtitle: 'Limited physical and typographic releases.',
    body: 'Monographs, studio apparel, and display font licenses produced in small numbered runs.',
    items: [
      { label: 'Issue 04 Monograph', detail: '160pp offset print — $48' },
      { label: 'Heavyweight Studio Tee', detail: 'Washed black, 320gsm — $65' },
      { label: 'Specimen Poster', detail: 'A1 screenprint — $40' },
    ],
  },
  'Get in touch': {
    title: 'Get in touch',
    subtitle: 'Direct line to the studio partners.',
    body: 'Tell us what you are building, your timeline, and where you want to take it.',
    hasForm: true,
    promptPlaceholder: 'Share a brief overview of your project...',
  },
  'Pitch us an idea': {
    title: 'Pitch us an idea',
    subtitle: 'New commissions and ambitious collaborations.',
    body: 'Send a rough sketch, deck link, or two-sentence provocation. We review every inquiry personally.',
    hasForm: true,
    promptPlaceholder: 'What are we building together?',
  },
  'Come work here': {
    title: 'Come work here',
    subtitle: 'Join the studio or collaborate on a sprint.',
    body: 'Skip the formal cover letter—share links to two things you built or designed and tell us why they matter.',
    hasForm: true,
    promptPlaceholder: 'Portfolio URL and a note on what you want to make...',
  },
  'Send a brief hello': {
    title: 'Send a brief hello',
    subtitle: 'Press, speaking, or general introductions.',
    body: 'Drop a quick note below or write directly to our inbox.',
    hasForm: true,
    promptPlaceholder: 'Say hello...',
  },
  'See how we operate': {
    title: 'How we operate',
    subtitle: 'Principles behind every Mainframe engagement.',
    body: 'No layered account teams or endless slide decks. Senior designers and engineers work directly with your leadership in tight weekly cycles.',
    items: [
      { label: '01. Focus', detail: 'Two active studio engagements at a time' },
      { label: '02. Prototypes first', detail: 'Working browser builds over static mockups' },
      { label: '03. Direct access', detail: 'Shared channels with the people writing the code' },
    ],
  },
};

export function Component({
  brandName = 'Mainframe®',
  email = 'uihub.design@gmail.com',
  videoUrl = DEFAULT_VIDEO_URL,
  introLineOne = 'Hey there, meet A.R.I.A,',
  introLineTwo = "Mainframe's Adaptive Response Interface Agent",
  promptText = DEFAULT_PROMPT,
}: MainframeHeroProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const prevXRef = useRef<number | null>(null);
  const targetTimeRef = useRef<number>(0);
  const isSeekingRef = useRef<boolean>(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [pillsVisible, setPillsVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activePanel, setActivePanel] = useState<PanelKey | null>(null);

  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const { displayed, done } = useTypewriter(promptText, 38, 600);

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const video = videoRef.current;
      const currentX = event.clientX;

      if (prevXRef.current === null) {
        prevXRef.current = currentX;
        return;
      }

      const delta = currentX - prevXRef.current;
      prevXRef.current = currentX;

      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
        return;
      }

      const timeOffset =
        (delta / window.innerWidth) * SENSITIVITY * video.duration;
      const nextTime = Math.min(
        Math.max(targetTimeRef.current + timeOffset, 0),
        video.duration
      );
      targetTimeRef.current = nextTime;

      if (!isSeekingRef.current && Math.abs(video.currentTime - nextTime) > 0.001) {
        isSeekingRef.current = true;
        video.currentTime = nextTime;
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setPillsVisible(true), 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setActivePanel(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    setSubmitted(false);
    setError('');
    setName('');
    setSenderEmail('');
    setMessage('');
  }, [activePanel]);

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    targetTimeRef.current = video.currentTime || 0;
  };

  const handleSeeked = () => {
    const video = videoRef.current;
    if (!video) {
      isSeekingRef.current = false;
      return;
    }

    if (Math.abs(video.currentTime - targetTimeRef.current) > 0.01) {
      video.currentTime = targetTimeRef.current;
    } else {
      isSeekingRef.current = false;
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleNavClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    key: PanelKey
  ) => {
    event.preventDefault();
    setMenuOpen(false);
    setActivePanel(key);
  };

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!message.trim()) {
      setError('Please add a brief note before sending.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const modalConfig = activePanel ? PANEL_DATA[activePanel] : null;

  return (
    <div className="mainframe-root relative min-h-screen w-full bg-black text-white overflow-hidden">
      <video
        ref={videoRef}
        src={videoUrl}
        muted
        playsInline
        preload="auto"
        onLoadedMetadata={handleLoadedMetadata}
        onSeeked={handleSeeked}
        aria-hidden="true"
        className="fixed inset-0 z-0 h-full w-full object-cover object-[70%_center] pointer-events-none"
      />

      <header className="fixed top-0 left-0 right-0 z-10 flex items-center justify-between px-5 py-4 sm:px-8 sm:py-5">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setMenuOpen(false);
          }}
          className="flex items-center gap-3 text-white whitespace-nowrap shrink-0"
        >
          <span className="mainframe-heading text-[21px] sm:text-[26px] tracking-tight text-white">
            {brandName}
          </span>
          <span
            aria-hidden="true"
            className="text-[25px] sm:text-[30px] text-white select-none tracking-[-0.02em] leading-none"
          >
            ✳︎
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center text-[23px] text-white"
        >
          {NAV_LINKS.map((label, index) => (
            <Fragment key={label}>
              <a
                href={`#${label.toLowerCase()}`}
                onClick={(e) => handleNavClick(e, label)}
                className="hover:opacity-60 transition-opacity whitespace-nowrap"
              >
                {label}
              </a>
              {index < NAV_LINKS.length - 1 && (
                <span aria-hidden="true" className="select-none">
                  ,{'\u00A0'}
                </span>
              )}
            </Fragment>
          ))}
        </nav>

        <a
          href="#contact"
          onClick={(e) => handleNavClick(e, 'Get in touch')}
          className="hidden md:inline-block text-[23px] text-white underline underline-offset-2 hover:opacity-60 transition-opacity whitespace-nowrap shrink-0"
        >
          Get in touch
        </a>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          className="md:hidden relative z-20 flex flex-col items-center justify-center w-11 h-11 -mr-2 gap-[5px] cursor-pointer"
        >
          <span
            className={`block w-6 h-[2px] bg-white transition-all duration-300 ${
              menuOpen ? 'rotate-45 translate-y-[7px]' : ''
            }`}
          />
          <span
            className={`block w-6 h-[2px] bg-white transition-all duration-300 ${
              menuOpen ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <span
            className={`block w-6 h-[2px] bg-white transition-all duration-300 ${
              menuOpen ? '-rotate-45 -translate-y-[7px]' : ''
            }`}
          />
        </button>
      </header>

      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-[9] bg-black/90 backdrop-blur-md flex flex-col justify-center items-start px-8 gap-8 md:hidden transition-opacity duration-300 ${
          menuOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        {NAV_LINKS.map((label) => (
          <a
            key={label}
            href={`#${label.toLowerCase()}`}
            tabIndex={menuOpen ? 0 : -1}
            onClick={(e) => handleNavClick(e, label)}
            className="text-[32px] font-medium text-white hover:opacity-60 transition-opacity"
          >
            {label}
          </a>
        ))}
        <a
          href="#contact"
          tabIndex={menuOpen ? 0 : -1}
          onClick={(e) => handleNavClick(e, 'Get in touch')}
          className="text-[32px] font-medium text-white underline underline-offset-4 hover:opacity-60 transition-opacity"
        >
          Get in touch
        </a>
      </div>

      <main className="relative z-[1] h-screen flex flex-col justify-end pb-12 md:justify-center md:pb-0 px-5 sm:px-8 md:px-10 overflow-hidden">
        <div className="max-w-xl relative z-10">
          <p className="pointer-events-none select-none mb-5 sm:mb-6 text-[clamp(18px,4vw,26px)] leading-[1.3] font-normal text-white blur-[4px]">
            {introLineOne}
            <br />
            {introLineTwo}
          </p>

          <p className="mb-5 sm:mb-6 text-white text-[clamp(18px,4vw,26px)] leading-[1.35] font-normal min-h-[54px]">
            {displayed}
            {!done && (
              <span
                aria-hidden="true"
                className="inline-block w-[2px] h-[1.1em] bg-white align-middle ml-[2px] mainframe-blink"
              />
            )}
          </p>

          <div
            className={`flex flex-wrap gap-y-1 transition-[opacity,transform] duration-[400ms] ease-out ${
              pillsVisible
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-[8px]'
            }`}
          >
            {ACTION_PILLS.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => setActivePanel(label)}
                className="inline-flex items-center justify-center bg-white text-black border border-black/10 rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] whitespace-nowrap hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer"
              >
                {label}
              </button>
            ))}

            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={`Copy ${email} to clipboard`}
              className="inline-flex items-center justify-center text-white bg-transparent border border-white rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] whitespace-nowrap gap-2 sm:gap-3 hover:bg-white hover:text-black transition-colors duration-200 cursor-pointer"
            >
              <span>
                {copied ? (
                  `Copied: ${email}`
                ) : (
                  <>
                    Reach us:{' '}
                    <span className="underline underline-offset-1">{email}</span>
                  </>
                )}
              </span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect
                  x="4"
                  y="4"
                  width="6.5"
                  height="6.5"
                  rx="1"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path
                  d="M8 2.5V2C8 1.44772 7.55228 1 7 1H2C1.44772 1 1 1.44772 1 2V7C1 7.55228 1.44772 8 2 8H2.5"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
            </button>
          </div>
        </div>
      </main>

      {modalConfig && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mainframe-modal-title"
          className="fixed inset-0 z-30 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-md p-4 sm:p-6"
          onClick={() => setActivePanel(null)}
        >
          <div
            className="w-full max-w-lg bg-neutral-950 border border-white/15 rounded-2xl p-6 sm:p-8 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2
                  id="mainframe-modal-title"
                  className="mainframe-heading text-2xl sm:text-[28px] tracking-tight text-white"
                >
                  {modalConfig.title}
                </h2>
                <p className="text-sm text-white/65 mt-1">
                  {modalConfig.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePanel(null)}
                aria-label="Close dialog"
                className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:bg-white hover:text-black transition-colors duration-200 cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <p className="text-[15px] leading-relaxed text-white/85 mb-6">
              {modalConfig.body}
            </p>

            {modalConfig.items && (
              <ul className="divide-y divide-white/10 border-t border-b border-white/10 mb-6">
                {modalConfig.items.map((item) => (
                  <li
                    key={item.label}
                    className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                  >
                    <span className="text-[15px] text-white font-medium">
                      {item.label}
                    </span>
                    <span className="text-sm text-white/60">{item.detail}</span>
                  </li>
                ))}
              </ul>
            )}

            {modalConfig.hasForm ? (
              submitted ? (
                <div className="rounded-xl border border-white/20 bg-white/5 p-5 text-sm leading-relaxed text-white">
                  Note received. A.R.I.A has routed your message to{' '}
                  <span className="underline">{email}</span>.
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-3" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      aria-label="Your name"
                      className="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white"
                    />
                    <input
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="Email address"
                      aria-label="Email address"
                      className="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={modalConfig.promptPlaceholder}
                    aria-label="Message"
                    className="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white resize-none"
                  />
                  {error && <p className="text-xs text-red-400">{error}</p>}
                  <div className="flex items-center justify-end gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setActivePanel(null)}
                      className="px-4 py-2 rounded-full text-sm text-white/70 hover:text-white transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-full bg-white text-black text-sm font-medium hover:bg-white/85 transition-colors cursor-pointer"
                    >
                      Send note
                    </button>
                  </div>
                </form>
              )
            ) : (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActivePanel(null)}
                  className="px-5 py-2 rounded-full bg-white text-black text-sm font-medium hover:bg-white/85 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export const MainframeHero = Component;
export default Component;