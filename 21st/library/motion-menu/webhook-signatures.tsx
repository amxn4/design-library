// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// webhook signatures — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">255</span><h3>Webhook signatures</h3><div class=\"tags\"><i>real</i><i>HMAC</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"webhook-signatures\" href=\"/r/webhook-signatures.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"flex-direction:column; gap:.7rem; padding:1rem 1.2rem;\">\n          <div class=\"be-row\">\n            <button class=\"btn\" id=\"wh-send\" style=\"padding:.5em 1.1em; font-size:.66rem;\">send signed webhook</button>\n            <button class=\"btn\" id=\"wh-tamper\" style=\"padding:.5em 1.1em; font-size:.66rem;\">send tampered</button>\n          </div>\n          <div class=\"be-log\" id=\"wh-log\"><span class=\"dim\">the server recomputes the HMAC over the raw body and compares in constant time \u2014 Stripe/Shopify style</span></div>\n        </div>\n        <p class=\"order\">Say: <b>\"trust the hooks via 255\"</b> \u2014 payload signed client-side, verified server-side; flip one byte and watch it get rejected.</p>\n      </article>";

export function WebhookSignatures() {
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
        /* ---- 255 · webhook signatures ---- */
        {
          const log = document.getElementById('wh-log');
          const payload = { order: 'ORD-1042', total: 8808, currency: 'CAD' };
          const sign = async () => {
            const key = await crypto.subtle.importKey('raw', new TextEncoder().encode('mm-demo-secret'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
            const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(JSON.stringify(payload)));
            return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
          };
          const send = async (tamper) => {
            try {
              let sig = await sign();
              if (tamper) sig = (sig[0] === 'a' ? 'b' : 'a') + sig.slice(1);
              const j = await (await fetch('/api/webhook', { method: 'POST', headers: { 'content-type': 'application/json', 'x-mm-signature': sig }, body: JSON.stringify(payload) })).json();
              beLog(log, j.valid
                ? `<b>✓ accepted</b> — HMAC matched, constant-time compare (${j.received})`
                : `✗ rejected — got ${j.received}, expected ${j.expected}`, j.valid ? '' : 'err');
            } catch (e) { beFail(log, e); }
          };
          document.getElementById('wh-send').addEventListener('click', () => send(false));
          document.getElementById('wh-tamper').addEventListener('click', () => send(true));
        }
      } catch (err: any) {
        console.warn("[motion-menu] webhook-signatures failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default WebhookSignatures;
