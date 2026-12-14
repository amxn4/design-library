"use client";

/**
 * Tactile 3-Tier SaaS Pricing Matrix — Animated Toggle + Live Pro Seat Slider
 * Crafted by Momentum Lab · https://momentumlabdev.gumroad.com/l/jewpey?via=21st
 */

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";

export function TactilePricingMatrix(): React.ReactElement {
  const [annual, setAnnual] = useState(true);
  const [seats, setSeats] = useState(5);
  const [pickedTier, setPickedTier] = useState<string | null>(null);

  const proUnit = annual ? 24 : 29;
  const proTotal = proUnit * seats;

  return (
    <section className="w-full rounded-2xl border border-white/[0.08] bg-[#09090B] px-6 py-12 text-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-zinc-300">
          <Sparkles className="h-3 w-3" />
          Pricing
        </span>
        <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
          Simple, transparent pricing
        </h2>
        <p className="mt-2.5 text-xs sm:text-sm text-zinc-400">
          Start for free, scale with your team, and get enterprise-grade control when you need it.
        </p>

        {/* Monthly / Annual Sliding Toggle */}
        <div className="mt-6 inline-flex items-center rounded-full border border-white/[0.09] bg-[#111114] p-1">
          {[
            { id: false, label: "Monthly" },
            { id: true, label: "Annual", badge: "Save 20%" },
          ].map((opt) => {
            const active = annual === opt.id;
            return (
              <button
                key={String(opt.id)}
                type="button"
                onClick={() => setAnnual(opt.id)}
                className="relative flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition-colors"
              >
                {active && (
                  <motion.span
                    layoutId="pricing-billing-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white text-zinc-950"
                  />
                )}
                <span className={`relative z-10 ${active ? "text-zinc-950 font-semibold" : "text-zinc-400"}`}>
                  {opt.label}
                </span>
                {opt.badge && (
                  <span
                    className={`relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-mono ${
                      active ? "bg-zinc-900 text-zinc-100" : "bg-white/[0.08] text-zinc-300"
                    }`}
                  >
                    {opt.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3-Card Hardware Matrix */}
      <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-5 md:grid-cols-3 items-stretch">
        {/* Starter */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
          <div>
            <h3 className="text-base font-semibold text-white">Starter</h3>
            <p className="mt-1 text-xs text-zinc-400">For individuals exploring the platform.</p>
            <div className="mt-6 flex items-baseline gap-1.5">
              <span className="text-4xl font-semibold tracking-tight text-white tabular-nums">$0</span>
              <span className="text-xs text-zinc-500">forever</span>
            </div>

            <button
              type="button"
              onClick={() => setPickedTier("Starter")}
              className="mt-6 w-full rounded-xl border border-white/[0.14] bg-white/[0.04] py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:bg-white/[0.09]"
            >
              {pickedTier === "Starter" ? "Selected ✓" : "Get started"}
            </button>

            <ul className="mt-6 space-y-2.5 text-xs text-zinc-300">
              {["1 seat included", "Core UI primitives", "Up to 3 active projects", "Community support"].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-zinc-400" /> {f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Pro (Specular Top Rim + Live Seat Slider) */}
        <div className="relative flex flex-col justify-between rounded-2xl border border-white/[0.18] bg-[#141418] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_28px_70px_-12px_rgba(0,0,0,0.85)]">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">Pro</h3>
              <span className="rounded-full border border-white/15 bg-white/[0.07] px-2 py-0.5 font-mono text-[10px] text-zinc-200">
                Most Popular
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-400">For individuals &amp; product teams shipping weekly.</p>

            <div className="mt-6 flex items-baseline gap-1.5">
              <span className="text-4xl font-semibold tracking-tight text-white tabular-nums">
                ${proUnit}
              </span>
              <span className="text-xs text-zinc-400">/ seat / mo</span>
            </div>

            {/* Interactive Seat Slider */}
            <div className="mt-5 rounded-xl border border-white/[0.08] bg-black/35 p-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-zinc-400">Team seats</span>
                <span className="font-mono text-zinc-200 tabular-nums">
                  {seats} seats · ${proTotal}/mo
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={50}
                value={seats}
                onChange={(e) => setSeats(Number(e.target.value))}
                className="mt-2.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-white"
              />
            </div>

            <button
              type="button"
              onClick={() => setPickedTier("Pro")}
              className="mt-5 w-full rounded-xl bg-white py-2.5 text-xs font-semibold text-zinc-950 shadow-sm transition-transform hover:bg-zinc-200 active:scale-[0.98]"
            >
              {pickedTier === "Pro" ? `Pro (${seats} seats) selected ✓` : `Get Pro · $${proTotal}/mo`}
            </button>

            <ul className="mt-6 space-y-2.5 text-xs text-zinc-200">
              {["Everything in Starter", "Unlimited SaaS projects", "Real-time team collaboration", "Priority engineering SLA"].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-400" /> {f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Enterprise */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
          <div>
            <h3 className="text-base font-semibold text-white">Enterprise</h3>
            <p className="mt-1 text-xs text-zinc-400">For larger organizations needing SSO &amp; SOC2.</p>
            <div className="mt-6 text-4xl font-semibold tracking-tight text-white">Custom</div>

            <button
              type="button"
              onClick={() => setPickedTier("Enterprise")}
              className="mt-6 w-full rounded-xl border border-white/[0.14] bg-white/[0.04] py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:bg-white/[0.09]"
            >
              {pickedTier === "Enterprise" ? "Request received ✓" : "Contact sales"}
            </button>

            <ul className="mt-6 space-y-2.5 text-xs text-zinc-300">
              {["Everything in Pro", "SAML SSO & SCIM provisioning", "Dedicated VPC & audit logs", "99.99% contractual SLA"].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-zinc-400" /> {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TactilePricingMatrix;