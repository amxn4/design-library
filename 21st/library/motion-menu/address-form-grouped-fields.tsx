// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Address form, grouped fields — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">456</span><h3>Address form, grouped fields</h3><div class=\"tags\"><i>form</i><i>address</i><i>shipping</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"address-form-grouped-fields\" href=\"/r/address-form-grouped-fields.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><form class='fagr-wrap'><p class='fagr-heading'>Shipping address</p><label class='fagr-field fagr-field-full'><span class='fagr-label'>Street address</span><input class='fagr-input' type='text' placeholder='123 Example Ave' aria-label=\"123 Example Ave\"></label><div class='fagr-row'><label class='fagr-field'><span class='fagr-label'>City</span><input class='fagr-input' type='text' aria-label=\"input control\"></label><label class='fagr-field'><span class='fagr-label'>State or province</span><input class='fagr-input' type='text' aria-label=\"input control\"></label></div><div class='fagr-row'><label class='fagr-field'><span class='fagr-label'>Postal code</span><input class='fagr-input' type='text' aria-label=\"input control\"></label><label class='fagr-field'><span class='fagr-label'>Country</span><input class='fagr-input' type='text' aria-label=\"input control\"></label></div></form></div>\n        <p class=\"order\">Say: &quot;address form is &lt;n&gt;&quot; \u2014 street on its own row, city and state paired, postal and country paired; reach for it for shipping or billing address capture.</p>\n      </article>";

export function AddressFormGroupedFields() {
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

      } catch (err: any) {
        console.warn("[motion-menu] address-form-grouped-fields failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AddressFormGroupedFields;
