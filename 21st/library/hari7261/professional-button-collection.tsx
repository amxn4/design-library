import React from 'react';

export const Component = () => {
  return (
    <div className="button-showcase-container">
      {/* CSS STYLES */}
      <style>{`
        /* =========================================
           THEME VARIABLES
           ========================================= */
        :root {
          --bg-page: #f4f4f5;
          --surface: #ffffff;
          --text-main: #09090b;
          --text-muted: #71717a;
          --border-light: #e4e4e7;
          --border-strong: #a1a1aa;
          
          --c-primary: #0f172a;
          --c-accent: #0d9488;
          --c-danger: #be123c;
          --c-gold: #b45309;
        }

        @media (prefers-color-scheme: dark) {
          :root {
            --bg-page: #09090b;
            --surface: #18181b;
            --text-main: #f4f4f5;
            --text-muted: #a1a1aa;
            --border-light: #27272a;
            --border-strong: #52525b;
            
            --c-primary: #f4f4f5;
            --c-accent: #2dd4bf;
            --c-danger: #fb7185;
            --c-gold: #fbbf24;
          }
        }

        .button-showcase-container {
          background-color: var(--bg-page);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          padding: 4rem 1.5rem;
          color: var(--text-main);
          -webkit-font-smoothing: antialiased;
          transition: background-color 0.3s ease;
        }

        .button-showcase-container * {
          box-sizing: border-box;
        }

        .category {
          width: 100%;
          max-width: 1000px;
          margin-bottom: 4rem;
        }

        .category-title {
          color: var(--text-muted);
          font-size: 0.7rem;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          margin-bottom: 1.5rem;
          font-weight: 600;
          border-bottom: 1px solid var(--border-light);
          padding-bottom: 0.75rem;
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
        }

        /* BASE RESET */
        .button-showcase-container button {
          font-family: inherit;
          font-size: 0.9rem;
          font-weight: 500;
          cursor: pointer;
          border: none;
          background: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          -webkit-tap-highlight-color: transparent;
          user-select: none;
          width: 100%;
        }

        .button-showcase-container button:focus-visible {
          outline: 2px solid var(--c-accent);
          outline-offset: 3px;
        }

        /* =========================================
           GROUP 1: TACTILE & PHYSICAL
           ========================================= */
        .btn-keyboard {
          background: var(--surface);
          color: var(--text-main);
          border: 1px solid var(--border-strong);
          border-radius: 8px;
          padding: 1rem 1.5rem;
          box-shadow: 0 4px 0 0 var(--border-light);
          transform: translateY(-4px);
        }
        .btn-keyboard:hover { box-shadow: 0 2px 0 0 var(--border-light); transform: translateY(-2px); }
        .btn-keyboard:active { box-shadow: 0 0 0 0 var(--border-light); transform: translateY(0); }

        .btn-inset {
          background: var(--bg-page);
          color: var(--text-main);
          padding: 1rem 1.5rem;
          border-radius: 8px;
          box-shadow: inset 0 2px 4px rgba(0,0,0,0.05), inset 0 -1px 0 rgba(255,255,255,0.5);
          border: 1px solid var(--border-light);
        }
        @media (prefers-color-scheme: dark) {
          .btn-inset { box-shadow: inset 0 2px 4px rgba(0,0,0,0.4), inset 0 -1px 0 rgba(255,255,255,0.05); }
        }
        .btn-inset:active { box-shadow: inset 0 3px 6px rgba(0,0,0,0.1); }

        .btn-3d-pill {
          background: var(--c-accent);
          color: #fff;
          padding: 1rem 2rem;
          border-radius: 50px;
          box-shadow: 0 6px 0 0 rgba(0,0,0,0.2);
          transform: translateY(-2px);
        }
        .btn-3d-pill:hover { box-shadow: 0 4px 0 0 rgba(0,0,0,0.2); transform: translateY(0); }
        .btn-3d-pill:active { box-shadow: 0 0 0 0 rgba(0,0,0,0.2); transform: translateY(4px); }

        .btn-press-panel {
          background: var(--c-primary);
          color: var(--bg-page);
          padding: 1rem 1.5rem;
          border-radius: 4px;
          border: 1px solid var(--c-primary);
        }
        .btn-press-panel:active { background: transparent; color: var(--c-primary); }

        .btn-3d-push {
          background: var(--c-accent);
          color: #fff;
          padding: 1rem 2rem;
          border-radius: 8px;
          box-shadow: 0 6px 0 #0f766e;
          transform: translateY(-6px);
        }
        .btn-3d-push:hover { box-shadow: 0 4px 0 #0f766e; transform: translateY(-4px); }
        .btn-3d-push:active { box-shadow: 0 0 0 #0f766e; transform: translateY(0); }

        .btn-rubber {
          background: var(--c-gold);
          color: #fff;
          padding: 1rem 2rem;
          border-radius: 8px;
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .btn-rubber:hover { transform: scale(1.05, 0.95); }
        .btn-rubber:active { transform: scale(0.95, 1.05); }

        /* =========================================
           GROUP 2: EDITORIAL & TYPOGRAPHY
           ========================================= */
        .btn-editorial {
          color: var(--text-main);
          padding: 0.5rem 0;
          position: relative;
          font-weight: 600;
          letter-spacing: -0.01em;
        }
        .btn-editorial::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; width: 100%; height: 2px;
          background: var(--text-main);
          transform: scaleX(0); transform-origin: right;
          transition: transform 0.4s cubic-bezier(0.19, 1, 0.22, 1);
        }
        .btn-editorial:hover::after { transform: scaleX(1); transform-origin: left; }

        .btn-arrow-shift {
          color: var(--c-accent);
          padding: 0.5rem 1rem;
          background: transparent;
          border-radius: 4px;
        }
        .btn-arrow-shift span { display: inline-block; transition: transform 0.3s ease; }
        .btn-arrow-shift:hover span { transform: translateX(6px); }

        .btn-overline {
          color: var(--text-muted);
          padding: 1rem;
          border-top: 2px solid transparent;
          border-radius: 0;
          text-transform: uppercase;
          font-size: 0.75rem;
          letter-spacing: 0.1em;
          font-weight: 700;
        }
        .btn-overline:hover { color: var(--text-main); border-top-color: var(--text-main); }

        .btn-caps-stretch {
          color: var(--text-main);
          padding: 1rem;
          text-transform: uppercase;
          font-size: 0.75rem;
          letter-spacing: 0.05em;
          font-weight: 600;
        }
        .btn-caps-stretch:hover { letter-spacing: 0.15em; }

        .btn-underline-center {
          color: var(--text-main);
          padding: 0.5rem 1rem;
          position: relative;
          font-weight: 600;
        }
        .btn-underline-center::after {
          content: '';
          position: absolute;
          bottom: 0; left: 50%; width: 0; height: 2px;
          background: var(--c-accent);
          transform: translateX(-50%);
          transition: width 0.3s ease;
        }
        .btn-underline-center:hover::after { width: 100%; }

        .btn-text-slide {
          position: relative;
          background: transparent;
          color: var(--text-main);
          padding: 1rem;
          overflow: hidden;
          font-weight: 600;
        }
        .btn-text-slide span { display: inline-block; transition: transform 0.3s ease; }
        .btn-text-slide:hover span { transform: translateY(-100%); }
        .btn-text-slide::after {
          content: 'Explore Now';
          position: absolute;
          left: 50%; bottom: -100%;
          transform: translateX(-50%);
          transition: bottom 0.3s ease;
          color: var(--c-accent);
          font-weight: 600;
          white-space: nowrap;
        }
        .btn-text-slide:hover::after { bottom: 50%; transform: translate(-50%, 50%); }

        /* =========================================
           GROUP 3: BORDERS & FRAMES
           ========================================= */
        .btn-offset-border {
          position: relative;
          background: var(--surface);
          color: var(--text-main);
          padding: 1rem 1.5rem;
          border: 1px solid var(--border-strong);
          border-radius: 0;
          z-index: 1;
        }
        .btn-offset-border::before {
          content: '';
          position: absolute;
          top: 4px; left: 4px; right: -4px; bottom: -4px;
          border: 1px solid var(--border-light);
          z-index: -1;
          transition: all 0.2s ease;
        }
        .btn-offset-border:hover::before { top: 0; left: 0; right: 0; bottom: 0; border-color: var(--text-main); }

        .btn-corner-accent {
          position: relative;
          background: var(--surface);
          color: var(--text-main);
          padding: 1rem 1.5rem;
          border: 1px solid var(--border-light);
          border-radius: 4px;
          overflow: hidden;
        }
        .btn-corner-accent::after {
          content: '';
          position: absolute;
          top: 0; right: 0;
          width: 0; height: 0;
          border-top: 12px solid var(--c-accent);
          border-left: 12px solid transparent;
          transition: border-width 0.2s ease;
        }
        .btn-corner-accent:hover::after { border-top-width: 16px; border-left-width: 16px; }

        .btn-dashed-box {
          background: transparent;
          color: var(--text-muted);
          padding: 1.25rem 1.5rem;
          border: 1px dashed var(--border-strong);
          border-radius: 8px;
        }
        .btn-dashed-box:hover {
          border-style: solid; border-color: var(--c-accent);
          color: var(--c-accent);
          background: rgba(13, 148, 136, 0.05);
        }

        .btn-split-border {
          background: var(--surface);
          color: var(--text-main);
          padding: 1rem 1.5rem;
          border-left: 4px solid var(--c-primary);
          border-radius: 0;
          justify-content: flex-start;
        }
        .btn-split-border:hover { border-left-width: 12px; background: var(--bg-page); }

        .btn-border-draw {
          position: relative;
          background: transparent;
          color: var(--text-main);
          padding: 1rem 2rem;
          border: 1px solid transparent;
          border-radius: 4px;
        }
        .btn-border-draw::before, .btn-border-draw::after {
          content: ''; position: absolute; width: 0; height: 0;
          border: 2px solid transparent; box-sizing: border-box;
          transition: all 0.35s ease;
        }
        .btn-border-draw::before { top: 0; left: 0; }
        .btn-border-draw::after { bottom: 0; right: 0; }
        .btn-border-draw:hover::before {
          width: 100%; height: 100%;
          border-top-color: var(--c-accent); border-right-color: var(--c-accent);
        }
        .btn-border-draw:hover::after {
          width: 100%; height: 100%;
          border-bottom-color: var(--c-accent); border-left-color: var(--c-accent);
        }

        .btn-outline-pop {
          background: var(--bg-page);
          color: var(--text-main);
          padding: 1rem 2rem;
          border: 2px solid var(--border-strong);
          border-radius: 50px;
          transition: all 0.2s ease;
        }
        .btn-outline-pop:hover { border-color: var(--c-accent); color: var(--c-accent); transform: scale(1.02); }
        .btn-outline-pop:active { transform: scale(0.98); }

        /* =========================================
           GROUP 4: SHAPES & RADII
           ========================================= */
        .btn-cut-corner {
          background: var(--c-primary);
          color: var(--bg-page);
          padding: 1rem 2rem;
          clip-path: polygon(15% 0, 100% 0, 100% 100%, 0 100%);
          border-radius: 0;
        }
        .btn-cut-corner:hover { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }

        .btn-circle-action {
          width: 60px; height: 60px;
          border-radius: 50%;
          background: var(--surface);
          border: 1px solid var(--border-strong);
          color: var(--text-main);
          padding: 0; margin: 0 auto;
          font-size: 1.25rem;
        }
        .btn-circle-action:hover { background: var(--text-main); color: var(--surface); border-color: var(--text-main); }

        .btn-soft-pill {
          background: var(--bg-page);
          color: var(--text-main);
          padding: 1rem 2rem;
          border-radius: 50px;
          border: 1px solid var(--border-light);
        }
        .btn-soft-pill:hover { border-color: var(--border-strong); background: var(--surface); }

        .btn-sharp-corner {
          background: var(--c-danger);
          color: #fff;
          padding: 1rem 1.5rem;
          border-radius: 0;
        }
        .btn-sharp-corner:hover { background: transparent; color: var(--c-danger); box-shadow: inset 0 0 0 1px var(--c-danger); }

        .btn-blob-morph {
          background: var(--c-primary);
          color: var(--bg-page);
          padding: 1rem 2rem;
          border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%;
          transition: border-radius 0.4s ease;
        }
        .btn-blob-morph:hover { border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%; }

        .btn-glass {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: var(--text-main);
          padding: 1rem 2rem;
          border-radius: 12px;
        }
        @media (prefers-color-scheme: dark) {
          .btn-glass { background: rgba(255, 255, 255, 0.05); border-color: rgba(255, 255, 255, 0.1); }
        }
        .btn-glass:hover { background: rgba(255, 255, 255, 0.2); border-color: rgba(255, 255, 255, 0.4); }

        /* =========================================
           GROUP 5: FILL & SWEEP
           ========================================= */
        .btn-bottom-fill {
          position: relative;
          background: transparent;
          color: var(--text-main);
          padding: 1rem 1.5rem;
          border: 1px solid var(--border-strong);
          border-radius: 4px;
          overflow: hidden;
          z-index: 1;
        }
        .btn-bottom-fill::before {
          content: ''; position: absolute; bottom: 0; left: 0; right: 0;
          height: 0%; background: var(--c-primary);
          transition: height 0.3s ease; z-index: -1;
        }
        .btn-bottom-fill:hover { color: var(--bg-page); }
        .btn-bottom-fill:hover::before { height: 100%; }

        .btn-left-sweep {
          position: relative;
          background: transparent;
          color: var(--c-gold);
          padding: 1rem 1.5rem;
          border: 1px solid var(--c-gold);
          border-radius: 4px;
          overflow: hidden;
          z-index: 1;
        }
        .btn-left-sweep::before {
          content: ''; position: absolute; top: 0; left: 0;
          width: 0%; height: 100%; background: var(--c-gold);
          transition: width 0.3s ease; z-index: -1;
        }
        .btn-left-sweep:hover { color: #fff; }
        .btn-left-sweep:hover::before { width: 100%; }

        .btn-diagonal-slash {
          position: relative;
          background: var(--bg-page);
          color: var(--text-main);
          padding: 1rem 1.5rem;
          border: 1px solid var(--border-strong);
          border-radius: 4px;
          overflow: hidden;
          z-index: 1;
        }
        .btn-diagonal-slash::before {
          content: ''; position: absolute; top: 0; left: -100%;
          width: 100%; height: 100%; background: var(--text-main);
          transform: skewX(-20deg); transition: left 0.3s ease; z-index: -1;
        }
        .btn-diagonal-slash:hover { color: var(--bg-page); border-color: var(--text-main); }
        .btn-diagonal-slash:hover::before { left: 0; }

        .btn-double-fill {
          position: relative;
          background: var(--surface);
          color: var(--text-main);
          padding: 1rem 1.5rem;
          border: 1px solid var(--border-light);
          border-radius: 50px;
          overflow: hidden;
          z-index: 1;
        }
        .btn-double-fill::before, .btn-double-fill::after {
          content: ''; position: absolute; width: 50%; height: 100%;
          background: var(--c-accent); transition: transform 0.3s ease; z-index: -1;
        }
        .btn-double-fill::before { top: 0; left: 0; transform: translateY(100%); }
        .btn-double-fill::after { top: 0; right: 0; transform: translateY(-100%); }
        .btn-double-fill:hover { color: #fff; border-color: var(--c-accent); }
        .btn-double-fill:hover::before, .btn-double-fill:hover::after { transform: translateY(0); }

        .btn-liquid-fill {
          position: relative;
          background: transparent;
          color: var(--c-accent);
          padding: 1rem 2rem;
          border: 2px solid var(--c-accent);
          border-radius: 8px;
          overflow: hidden;
          z-index: 1;
        }
        .btn-liquid-fill::before {
          content: ''; position: absolute; bottom: 0; left: 0;
          width: 200%; height: 200%; background: var(--c-accent);
          border-radius: 40%; transform: translate(-25%, 100%) rotate(0deg);
          transition: transform 0.6s cubic-bezier(0.19, 1, 0.22, 1); z-index: -1;
        }
        .btn-liquid-fill:hover { color: #fff; }
        .btn-liquid-fill:hover::before { transform: translate(-25%, -25%) rotate(360deg); }

        .btn-shimmer {
          position: relative;
          background: var(--c-primary);
          color: var(--bg-page);
          padding: 1rem 2rem;
          border-radius: 4px;
          overflow: hidden;
        }
        .btn-shimmer::after {
          content: ''; position: absolute; top: 0; left: -100%;
          width: 50%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          transform: skewX(-20deg);
        }
        .btn-shimmer:hover::after { animation: shine 0.75s ease; }
        @keyframes shine { 100% { left: 200%; } }

        /* =========================================
           GROUP 6: ADVANCED MICRO-INTERACTIONS
           ========================================= */
        .btn-gradient-shift {
          background: linear-gradient(135deg, var(--c-accent), #0f766e);
          background-size: 200% 200%; background-position: 0% 50%;
          color: #fff; padding: 1rem 2rem; border-radius: 50px;
          transition: background-position 0.4s ease;
        }
        .btn-gradient-shift:hover { background-position: 100% 50%; }

        .btn-magnetic-lift {
          background: var(--surface);
          color: var(--text-main);
          padding: 1rem 2rem;
          border: 1px solid var(--border-light);
          border-radius: 8px;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .btn-magnetic-lift:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 20px -5px rgba(0,0,0,0.1);
          border-color: transparent;
        }

        .btn-icon-reveal {
          position: relative;
          background: var(--c-primary);
          color: var(--bg-page);
          padding: 1rem 2rem;
          border-radius: 50px;
          overflow: hidden;
        }
        .btn-icon-reveal span { display: inline-block; transition: transform 0.3s ease; }
        .btn-icon-reveal:hover span { transform: translateX(-10px); }
        .btn-icon-reveal::after {
          content: '→'; position: absolute; right: 20px; opacity: 0;
          transform: translateX(10px); transition: all 0.3s ease;
        }
        .btn-icon-reveal:hover::after { opacity: 1; transform: translateX(0); }

        .btn-split-reveal {
          position: relative;
          background: transparent;
          color: var(--text-main);
          padding: 1rem 2rem;
          border: 1px solid var(--border-strong);
          border-radius: 4px;
          overflow: hidden;
          z-index: 1;
        }
        .btn-split-reveal::before, .btn-split-reveal::after {
          content: ''; position: absolute; left: 0; width: 100%; height: 50%;
          background: var(--c-accent); transition: transform 0.3s ease; z-index: -1;
        }
        .btn-split-reveal::before { top: 0; transform: scaleY(0); transform-origin: top; }
        .btn-split-reveal::after { bottom: 0; transform: scaleY(0); transform-origin: bottom; }
        .btn-split-reveal:hover { color: #fff; border-color: var(--c-accent); }
        .btn-split-reveal:hover::before, .btn-split-reveal:hover::after { transform: scaleY(1); }

        .btn-corner-expand {
          position: relative;
          background: var(--surface);
          color: var(--text-main);
          padding: 1rem 2rem;
          border: 1px solid var(--border-light);
          border-radius: 8px;
          overflow: hidden;
          z-index: 1;
        }
        .btn-corner-expand::before {
          content: ''; position: absolute; top: -10px; left: -10px;
          width: 20px; height: 20px; background: var(--c-accent);
          border-radius: 50%; transition: all 0.4s ease; z-index: -1;
        }
        .btn-corner-expand:hover { color: #fff; border-color: var(--c-accent); }
        .btn-corner-expand:hover::before { width: 150%; height: 150%; border-radius: 0; top: -25%; left: -25%; }
      `}</style>

      {/* UI LAYOUT */}
      <div className="category">
        <div className="category-title">Tactile & Physical</div>
        <div className="grid">
          <button className="btn-keyboard">Confirm Booking</button>
          <button className="btn-inset">System Settings</button>
          <button className="btn-3d-pill">Place Order</button>
          <button className="btn-press-panel">Submit Form</button>
          <button className="btn-3d-push">3D Push</button>
          <button className="btn-rubber">Rubber Stretch</button>
        </div>
      </div>

      <div className="category">
        <div className="category-title">Editorial & Typography</div>
        <div className="grid">
          <button className="btn-editorial">Read Documentation</button>
          <button className="btn-arrow-shift"><span>View Details &rarr;</span></button>
          <button className="btn-overline">Browse Catalog</button>
          <button className="btn-caps-stretch">Submit Application</button>
          <button className="btn-underline-center">Center Underline</button>
          <button className="btn-text-slide"><span>Text Slide Up</span></button>
        </div>
      </div>

      <div className="category">
        <div className="category-title">Borders & Frames</div>
        <div className="grid">
          <button className="btn-offset-border">Select Plan</button>
          <button className="btn-corner-accent">Download File</button>
          <button className="btn-dashed-box">Add New Item</button>
          <button className="btn-split-border">Primary Action</button>
          <button className="btn-border-draw">Border Draw</button>
          <button className="btn-outline-pop">Outline Pop</button>
        </div>
      </div>

      <div className="category">
        <div className="category-title">Shapes & Radii</div>
        <div className="grid">
          <button className="btn-cut-corner">Get Started</button>
          <button className="btn-circle-action">+</button>
          <button className="btn-soft-pill">Subscribe</button>
          <button className="btn-sharp-corner">Delete Account</button>
          <button className="btn-blob-morph">Blob Morph</button>
          <button className="btn-glass">Glassmorphism</button>
        </div>
      </div>

      <div className="category">
        <div className="category-title">Fill & Sweep Animations</div>
        <div className="grid">
          <button className="btn-bottom-fill">Checkout</button>
          <button className="btn-left-sweep">Upgrade Plan</button>
          <button className="btn-diagonal-slash">Process Payment</button>
          <button className="btn-double-fill">Send Message</button>
          <button className="btn-liquid-fill">Liquid Fill</button>
          <button className="btn-shimmer">Shimmer Sweep</button>
        </div>
      </div>

      <div className="category">
        <div className="category-title">Advanced Micro-Interactions</div>
        <div className="grid">
          <button className="btn-gradient-shift">Gradient Shift</button>
          <button className="btn-magnetic-lift">Magnetic Lift</button>
          <button className="btn-icon-reveal"><span>Icon Reveal</span></button>
          <button className="btn-split-reveal">Split Reveal</button>
          <button className="btn-corner-expand">Corner Expand</button>
        </div>
      </div>

    </div>
  );
};

export default Component;