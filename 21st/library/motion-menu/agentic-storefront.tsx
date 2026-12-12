// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// agentic storefront — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card ai-card\" data-tier=\"B\">\n        <header><span class=\"num\">106</span><h3>Agentic storefront</h3><div class=\"tags\"><i>MCP</i><i>2026</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"agentic-storefront\" href=\"/r/agentic-storefront.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"align-items:flex-start; padding:1.4rem 0;\">\n          <span class=\"ai-badge\">simulation</span>\n          <div class=\"mcp-chat\">\n            <div class=\"mcp-line dim\" id=\"mcp-q\"></div>\n            <div class=\"mcp-tools\" id=\"mcp-tools\"></div>\n            <div class=\"mcp-line\" id=\"mcp-a\"></div>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"wire 106\"</b> \u2014 your catalog answering inside ChatGPT/Gemini via MCP tools. The new free distribution channel; checkout stays yours.</p>\n      </article>";

export function AgenticStorefront() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const $ = (s: string) => host.querySelector(s) as HTMLElement | null;
    let disposed = false;
    const cleanup: Array<() => void> = [];

    (async () => {
      if (disposed) return;
      try {
        /* ---- 106 · agentic storefront ---- */
        (async function mcpLoop() {
          const q = document.getElementById('mcp-q');
          const toolsEl = document.getElementById('mcp-tools');
          const a = document.getElementById('mcp-a');
          const SCENES = [
            ['[ChatGPT shopper] "desk lamp under $150 that ships this week?"',
              ['catalog.search{"q":"desk lamp","max":150}', 'inventory.check{"sku":"MT-114"}', 'cart.link{"sku":"MT-114"}'],
              '→ Arc desk lamp · $128 · in stock · ships 2 days · [add to cart]'],
            ['[Gemini shopper] "office fit-out, 6 desks, walnut, March"',
              ['catalog.search{"room":"office"}', 'leadtime.check{"line":"matte"}', 'brief.start{}'],
              '→ costed plan drafted · 6× sit-stand frames · [continue the brief…]'],
          ];
          let i = 0;
          while (true) {
            const [question, tools, answer] = SCENES[i % SCENES.length];
            toolsEl.innerHTML = ''; a.textContent = '';
            await typeInto(q, question, 16);
            await wait(400);
            for (const t of tools) {
              const chip = document.createElement('span');
              chip.className = 'mcp-tool';
              chip.textContent = '⚙ ' + t;
              toolsEl.appendChild(chip);
              gsap.to(chip, { opacity: 1, duration: 0.3 });
              await wait(520);
            }
            await typeInto(a, answer, 14);
            await wait(3200);
            i++;
          }
        })();
      } catch (err: any) {
        console.warn("[motion-menu] agentic-storefront failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AgenticStorefront;
