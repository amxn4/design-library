import React, { useState, useRef, useEffect, useCallback, useId } from "react";

export type BillingCycle = "monthly" | "annual";

export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  badge?: string;
  featured?: boolean;
  ctaLabel: string;
  features: string[];
}

export interface LiquidGlassBillingToggleProps {
  value: BillingCycle;
  onChange: (value: BillingCycle) => void;
  discountLabel?: string;
  className?: string;
}

export interface LiquidGlassPricingProps {
  plans?: PricingPlan[];
  defaultCycle?: BillingCycle;
  currency?: string;
  onSelectPlan?: (plan: PricingPlan, cycle: BillingCycle) => void;
  className?: string;
}

const DEFAULT_PLANS: PricingPlan[] = [
  {
    id: "starter",
    name: "Essencial",
    description: "Para validar ideias e lançar seus primeiros projetos com agilidade.",
    monthlyPrice: 0,
    annualPrice: 0,
    ctaLabel: "Começar gratuitamente",
    features: [
      "Até 3 projetos ativos",
      "10.000 requisições mensais incluídas",
      "Componentes base e temas claro/escuro",
      "Suporte via comunidade",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    description: "Para criadores e produtos em crescimento que exigem velocidade máxima.",
    monthlyPrice: 99,
    annualPrice: 79,
    badge: "Mais escolhido",
    featured: true,
    ctaLabel: "Assinar plano Pro",
    features: [
      "Projetos e ambientes ilimitados",
      "500.000 requisições mensais com baixa latência",
      "Domínio personalizado e SSL automático",
      "Analytics em tempo real e exportação CSV",
      "Suporte prioritário em até 4 horas",
    ],
  },
  {
    id: "scale",
    name: "Scale",
    description: "Para equipes de engenharia com governança, SLA e alto volume.",
    monthlyPrice: 249,
    annualPrice: 199,
    ctaLabel: "Falar com especialistas",
    features: [
      "Tudo do plano Pro sem limites de uso",
      "Até 15 membros com controle de permissões (RBAC)",
      "SSO SAML e logs de auditoria completos",
      "SLA garantido de 99,98% em contrato",
    ],
  },
];

function rubberBandClamp(
  val: number,
  min: number,
  max: number,
  overscroll = 12
): number {
  if (val < min) {
    const excess = min - val;
    return min - overscroll * (1 - Math.exp(-excess / 40));
  }
  if (val > max) {
    const excess = val - max;
    return max + overscroll * (1 - Math.exp(-excess / 40));
  }
  return val;
}

function AnimatedPrice({ value, uid }: { value: number; uid: string }) {
  const prevRef = useRef(value);
  const [transition, setTransition] = useState<{
    prev: number;
    curr: number;
    dir: "up" | "down";
    key: number;
  } | null>(null);

  useEffect(() => {
    if (prevRef.current !== value) {
      setTransition((current) => ({
        prev: prevRef.current,
        curr: value,
        dir: value > prevRef.current ? "up" : "down",
        key: (current?.key ?? 0) + 1,
      }));
      prevRef.current = value;
    }
  }, [value]);

  return (
    <span
      className="relative inline-flex h-[1.14em] items-center overflow-hidden text-4xl font-bold tracking-[-0.03em] text-zinc-950 sm:text-5xl dark:text-zinc-50"
      style={{ fontVariantNumeric: "tabular-nums" }}
    >
      {transition ? (
        <span key={transition.key} className="relative inline-grid">
          <span
            aria-hidden="true"
            className={`col-start-1 row-start-1 ${
              transition.dir === "up"
                ? `lg-price-out-up-${uid}`
                : `lg-price-out-down-${uid}`
            }`}
          >
            {transition.prev}
          </span>
          <span
            className={`col-start-1 row-start-1 ${
              transition.dir === "up"
                ? `lg-price-in-up-${uid}`
                : `lg-price-in-down-${uid}`
            }`}
          >
            {transition.curr}
          </span>
        </span>
      ) : (
        <span>{value}</span>
      )}
    </span>
  );
}

export function LiquidGlassBillingToggle({
  value,
  onChange,
  discountLabel = "-20%",
  className = "",
}: LiquidGlassBillingToggleProps) {
  const options: { id: BillingCycle; label: string; badge?: string }[] = [
    { id: "monthly", label: "Mensal" },
    { id: "annual", label: "Anual", badge: discountLabel },
  ];

  const activeIndex = value === "annual" ? 1 : 0;

  const trackRef = useRef<HTMLDivElement>(null);
  const baseLayerRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const restFillRef = useRef<HTMLDivElement>(null);
  const glassShellRef = useRef<HTMLDivElement>(null);
  const accentLayerRef = useRef<HTMLDivElement>(null);

  const gestureRef = useRef({
    downX: 0,
    downTime: 0,
    didDrag: false,
    startCenterX: 0,
  });

  const physicsRef = useRef({
    x: 0,
    vx: 0,
    targetX: 0,
    lift: 0,
    vLift: 0,
    targetLift: 0,
    dragging: false,
    initialized: false,
    innerWidth: 0,
    innerHeight: 48,
    padding: 4,
    slotWidth: 0,
    reducedMotion: false,
  });

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      physicsRef.current.reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
    }
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
    };
  }, []);

  const getSlotCenter = useCallback((index: number, slotW: number, pad: number) => {
    return pad + (index + 0.5) * slotW;
  }, []);

  const measureGeometry = useCallback(() => {
    const track = trackRef.current;
    if (!track) return null;

    // clientWidth / clientHeight medem exatamente o padding-box onde o position: absolute opera
    const innerWidth = track.clientWidth;
    const innerHeight = track.clientHeight || 48;
    const padding = 4;
    const slotWidth = Math.max(0, innerWidth - padding * 2) / 2;

    return { innerWidth, innerHeight, padding, slotWidth };
  }, []);

  const applyDOM = useCallback((centerX: number, vx: number, lift: number) => {
    const p = physicsRef.current;
    const lens = lensRef.current;
    const baseLayer = baseLayerRef.current;
    const restFill = restFillRef.current;
    const glassShell = glassShellRef.current;
    const accentLayer = accentLayerRef.current;

    if (!p.slotWidth || !p.innerWidth || !lens) return;

    const W = p.innerWidth;
    const H = p.innerHeight;
    const clampedLift = Math.max(0, Math.min(1.16, lift));
    const visualLift = Math.max(0, Math.min(1, lift));

    // Dimensões em repouso (encaixada dentro da trilha)
    const restW = p.slotWidth;
    const restH = H - p.padding * 2;

    // Dimensões elevada ao segurar (cresce simetricamente +8px nas laterais e +6px topo/base)
    const liftedW = p.slotWidth + 16;
    const liftedH = H + 12;

    // Deformação hidrodinâmica guiada pela velocidade real
    const speed = p.reducedMotion ? 0 : Math.abs(vx);
    const velNorm = Math.min(1, speed / 950);
    const velStretchX = 1 + velNorm * 0.24 * visualLift;
    const velSquashY = 1 - velNorm * 0.12 * visualLift;

    const w = (restW + (liftedW - restW) * clampedLift) * velStretchX;
    const h = Math.max(restH, (restH + (liftedH - restH) * clampedLift) * velSquashY);

    // Coordenadas sub-pixel centradas exatamente em (centerX, H / 2)
    const bx = centerX - w / 2;
    const by = H / 2 - h / 2;

    lens.style.opacity = "1";
    lens.style.width = `${w.toFixed(2)}px`;
    lens.style.height = `${h.toFixed(2)}px`;
    lens.style.transform = `translate3d(${bx.toFixed(2)}px, ${by.toFixed(2)}px, 0)`;

    if (restFill) {
      restFill.style.opacity = `${Math.max(0, 1 - visualLift * 1.85).toFixed(3)}`;
    }
    if (glassShell) {
      glassShell.style.opacity = `${Math.min(1, visualLift * 1.25).toFixed(3)}`;
    }

    // Camada interna azul com ampliação ótica centralizada no ponto (centerX, H / 2)
    if (accentLayer) {
      const mag = p.reducedMotion ? 1 : 1 + 0.1 * visualLift;
      const tx = w / 2 - centerX * mag;
      const ty = h / 2 - (H / 2) * mag;
      accentLayer.style.width = `${W.toFixed(2)}px`;
      accentLayer.style.height = `${H.toFixed(2)}px`;
      accentLayer.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(
        2
      )}px, 0) scale(${mag.toFixed(4)})`;
    }

    // Recorte exato da camada base sob a cápsula (zero duplicação de texto)
    if (baseLayer) {
      const r = Math.max(0, Math.min(w, h) / 2 - 0.05);
      const x1 = bx + r;
      const x2 = Math.max(x1, bx + w - r);
      const y1 = by;
      const y2 = by + h;

      baseLayer.style.clipPath = `path(evenodd, "M -80 -80 H ${(
        W + 80
      ).toFixed(1)} V ${(H + 80).toFixed(1)} H -80 Z M ${x1.toFixed(
        2
      )} ${y1.toFixed(2)} H ${x2.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(
        2
      )} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} H ${x1.toFixed(
        2
      )} A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${x1.toFixed(
        2
      )} ${y1.toFixed(2)} Z")`;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const step = (now: number) => {
      const prev = lastTimeRef.current ?? now;
      const dt = Math.min(0.032, Math.max(0.001, (now - prev) / 1000));
      lastTimeRef.current = now;

      const p = physicsRef.current;

      const posStiffness = p.dragging ? 540 : 300;
      const posDamping = p.dragging ? 31 : 21;

      const ax = (p.targetX - p.x) * posStiffness - p.vx * posDamping;
      p.vx += ax * dt;
      p.x += p.vx * dt;

      const liftStiffness = p.targetLift > p.lift ? 440 : 290;
      const liftDamping = p.targetLift > p.lift ? 24 : 22;

      const aLift =
        (p.targetLift - p.lift) * liftStiffness - p.vLift * liftDamping;
      p.vLift += aLift * dt;
      p.lift += p.vLift * dt;
      if (p.lift < 0) p.lift = 0;

      applyDOM(p.x, p.vx, p.lift);

      const settled =
        !p.dragging &&
        Math.abs(p.targetX - p.x) < 0.05 &&
        Math.abs(p.vx) < 0.3 &&
        Math.abs(p.targetLift - p.lift) < 0.002 &&
        Math.abs(p.vLift) < 0.015;

      if (settled) {
        p.x = p.targetX;
        p.vx = 0;
        p.lift = p.targetLift;
        p.vLift = 0;
        applyDOM(p.x, 0, p.lift);
        rafRef.current = null;
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [applyDOM]);

  useEffect(() => {
    const syncLayout = () => {
      const geo = measureGeometry();
      if (!geo || !geo.slotWidth) return;

      const p = physicsRef.current;
      p.innerWidth = geo.innerWidth;
      p.innerHeight = geo.innerHeight;
      p.padding = geo.padding;
      p.slotWidth = geo.slotWidth;

      const centerX = getSlotCenter(activeIndex, geo.slotWidth, geo.padding);

      if (!p.initialized) {
        p.x = centerX;
        p.targetX = centerX;
        p.initialized = true;
        applyDOM(centerX, 0, p.lift);
      } else if (!p.dragging) {
        p.targetX = centerX;
        startLoop();
      }
    };

    syncLayout();
    const ro = new ResizeObserver(syncLayout);
    if (trackRef.current) ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, [activeIndex, applyDOM, getSlotCenter, measureGeometry, startLoop]);

  const commitIndex = (index: number, withFlight = false) => {
    const clamped = index <= 0 ? 0 : 1;
    const nextCycle: BillingCycle = clamped === 1 ? "annual" : "monthly";
    const p = physicsRef.current;

    p.targetX = getSlotCenter(clamped, p.slotWidth, p.padding);

    if (withFlight) {
      p.targetLift = 1;
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
      settleTimerRef.current = window.setTimeout(() => {
        if (!physicsRef.current.dragging) {
          physicsRef.current.targetLift = 0;
          startLoop();
        }
      }, 200);
    }

    onChange(nextCycle);
    startLoop();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    track.setPointerCapture(e.pointerId);

    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }

    const geo = measureGeometry();
    const p = physicsRef.current;
    if (geo) {
      p.innerWidth = geo.innerWidth;
      p.innerHeight = geo.innerHeight;
      p.padding = geo.padding;
      p.slotWidth = geo.slotWidth;
    }

    const rect = track.getBoundingClientRect();
    const localX = e.clientX - rect.left - track.clientLeft;
    const touchedIdx = localX >= p.innerWidth / 2 ? 1 : 0;
    const exactCenter = getSlotCenter(touchedIdx, p.slotWidth, p.padding);

    p.dragging = true;
    p.targetLift = 1;
    p.targetX = exactCenter;

    gestureRef.current = {
      downX: e.clientX,
      downTime: performance.now(),
      didDrag: false,
      startCenterX: exactCenter,
    };

    startLoop();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (!p.dragging) return;

    const deltaX = e.clientX - gestureRef.current.downX;
    if (!gestureRef.current.didDrag) {
      if (Math.abs(deltaX) <= 3) return;
      gestureRef.current.didDrag = true;
    }

    const minX = getSlotCenter(0, p.slotWidth, p.padding);
    const maxX = getSlotCenter(1, p.slotWidth, p.padding);
    const nextX = gestureRef.current.startCenterX + deltaX;
    p.targetX = rubberBandClamp(nextX, minX, maxX, 12);
    startLoop();
  };

  const handlePointerUp = () => {
    const p = physicsRef.current;
    if (!p.dragging) return;
    p.dragging = false;

    const elapsed = performance.now() - gestureRef.current.downTime;
    const isQuickTap = !gestureRef.current.didDrag && elapsed < 240;

    const projectedX = gestureRef.current.didDrag
      ? p.targetX + p.vx * 0.03
      : p.targetX;
    const targetIdx = projectedX >= p.innerWidth / 2 ? 1 : 0;

    if (isQuickTap) {
      commitIndex(targetIdx, true);
    } else {
      p.targetLift = 0;
      commitIndex(targetIdx, false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (["ArrowRight", "ArrowLeft", " ", "Enter"].includes(e.key)) {
      e.preventDefault();
      commitIndex(activeIndex === 0 ? 1 : 0, true);
    }
  };

  return (
    <div className={`inline-flex select-none ${className}`}>
      <div
        ref={trackRef}
        role="tablist"
        aria-label="Ciclo de cobrança"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onContextMenu={(e) => e.preventDefault()}
        className="relative flex h-[48px] w-[268px] cursor-grab touch-none items-center rounded-full p-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] active:cursor-grabbing"
        style={{
          background:
            "linear-gradient(180deg, rgba(120,120,128,0.12) 0%, rgba(120,120,128,0.08) 100%)",
          boxShadow: [
            "inset 0 1px 2px rgba(0, 0, 0, 0.07)",
            "0 0 0 1px rgba(120, 120, 128, 0.16)",
          ].join(", "),
        }}
      >
        {/* Camada 1: Rótulos base (recortados pela silhueta exata da cápsula) */}
        <div
          ref={baseLayerRef}
          className="pointer-events-none absolute inset-0 z-10 grid grid-cols-2 items-center px-[4px]"
        >
          {options.map((opt, idx) => (
            <div
              key={opt.id}
              role="tab"
              aria-selected={idx === activeIndex}
              className="flex h-full items-center justify-center gap-1.5 text-[13px] font-semibold tracking-[-0.01em] text-zinc-600 dark:text-zinc-400"
            >
              <span>{opt.label}</span>
              {opt.badge && (
                <span className="rounded-full bg-emerald-500/12 px-1.5 py-0.5 text-[11px] leading-none font-semibold text-emerald-700 dark:text-emerald-400">
                  {opt.badge}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Camada 2: Cápsula Liquid Glass */}
        <div
          ref={lensRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute top-0 left-0 z-20 overflow-hidden rounded-full will-change-transform"
        >
          {/* Preenchimento sólido de repouso */}
          <div
            ref={restFillRef}
            className="absolute inset-0 rounded-full bg-white dark:bg-zinc-800"
            style={{
              boxShadow: [
                "0 2px 8px rgba(0, 0, 0, 0.09)",
                "0 1px 2px rgba(0, 0, 0, 0.05)",
                "inset 0 1px 0 rgba(255, 255, 255, 0.85)",
                "0 0 0 1px rgba(0, 0, 0, 0.06)",
              ].join(", "),
            }}
          />

          {/* Camada interna ampliada em cor de destaque (100% nítida, zero blur) */}
          <div
            ref={accentLayerRef}
            style={{ transformOrigin: "0 0" }}
            className="absolute top-0 left-0 grid grid-cols-2 items-center px-[4px] will-change-transform"
          >
            {options.map((opt) => (
              <div
                key={opt.id}
                className="flex h-full items-center justify-center gap-1.5 text-[13px] font-semibold tracking-[-0.01em] text-[#007AFF] dark:text-[#38BDF8]"
              >
                <span>{opt.label}</span>
                {opt.badge && (
                  <span className="rounded-full bg-[#007AFF]/12 px-1.5 py-0.5 text-[11px] leading-none font-semibold text-[#007AFF] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]">
                    {opt.badge}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Casca óptica cristalina ao segurar (sem blur para não embaçar embaixo) */}
          <div
            ref={glassShellRef}
            className="absolute inset-0 rounded-full opacity-0"
            style={{
              backdropFilter: "saturate(1.6) contrast(1.04) brightness(1.03)",
              WebkitBackdropFilter:
                "saturate(1.6) contrast(1.04) brightness(1.03)",
              background:
                "radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.03) 46%, rgba(255,255,255,0.14) 86%, rgba(255,255,255,0.26) 100%)",
              boxShadow: [
                "0 8px 20px rgba(0, 0, 0, 0.14)",
                "0 0 0 0.75px rgba(0, 0, 0, 0.08)",
                "inset 0 1.5px 2px rgba(255, 255, 255, 0.96)",
                "inset 0 -1.5px 2px rgba(255, 255, 255, 0.8)",
              ].join(", "),
            }}
          >
            {/* Anel especular nivelado */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                padding: "1.5px",
                background:
                  "linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0.88) 100%)",
                WebkitMask:
                  "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                WebkitMaskComposite: "xor",
                maskComposite: "exclude",
              }}
            />

            {/* Dispersão cromática lateral sutil */}
            <div
              className="absolute inset-0 rounded-full opacity-60"
              style={{
                padding: "1.5px",
                background:
                  "linear-gradient(90deg, rgba(56,189,248,0.55) 0%, transparent 22%, transparent 78%, rgba(251,146,60,0.45) 100%)",
                WebkitMask:
                  "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                WebkitMaskComposite: "xor",
                maskComposite: "exclude",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function LiquidGlassPricing({
  plans = DEFAULT_PLANS,
  defaultCycle = "annual",
  currency = "R$",
  onSelectPlan,
  className = "",
}: LiquidGlassPricingProps) {
  const [cycle, setCycle] = useState<BillingCycle>(defaultCycle);
  const uid = useId().replace(/:/g, "");

  return (
    <section
      aria-labelledby={`pricing-title-${uid}`}
      className={`w-full bg-white py-16 text-zinc-950 antialiased md:py-24 dark:bg-[#09090B] dark:text-zinc-50 ${className}`}
    >
      <style>{`
        @keyframes lg-price-in-up-${uid} {
          0% { opacity: 0; transform: translateY(72%); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes lg-price-out-up-${uid} {
          0% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-72%); }
        }
        @keyframes lg-price-in-down-${uid} {
          0% { opacity: 0; transform: translateY(-72%); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes lg-price-out-down-${uid} {
          0% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(72%); }
        }
        .lg-price-in-up-${uid} {
          animation: lg-price-in-up-${uid} 320ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .lg-price-out-up-${uid} {
          animation: lg-price-out-up-${uid} 260ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .lg-price-in-down-${uid} {
          animation: lg-price-in-down-${uid} 320ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .lg-price-out-down-${uid} {
          animation: lg-price-out-down-${uid} 260ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .lg-price-in-up-${uid},
          .lg-price-out-up-${uid},
          .lg-price-in-down-${uid},
          .lg-price-out-down-${uid} {
            animation: none !important;
          }
        }
      `}</style>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <span className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-semibold tracking-[0.06em] text-zinc-500 uppercase dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-400">
            Planos e Preços
          </span>

          <h2
            id={`pricing-title-${uid}`}
            className="mt-4 text-3xl font-bold tracking-[-0.03em] sm:text-4xl md:text-[44px] md:leading-[1.12]"
            style={{ textWrap: "balance" }}
          >
            Escale no seu ritmo, sem surpresas na fatura
          </h2>

          <p
            className="mt-4 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400"
            style={{ textWrap: "pretty" }}
          >
            Comece gratuitamente e evolua conforme sua operação cresce. Alterne
            entre cobrança mensal ou anual com 20% de economia.
          </p>

          <div className="mt-8 flex flex-col items-center gap-2">
            <LiquidGlassBillingToggle value={cycle} onChange={setCycle} />
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Arraste ou toque na cápsula para alternar o ciclo
            </span>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:mt-16 lg:grid-cols-3 lg:gap-8">
          {plans.map((plan) => {
            const featured = Boolean(plan.featured);
            const price =
              cycle === "annual" ? plan.annualPrice : plan.monthlyPrice;
            const savings = (plan.monthlyPrice - plan.annualPrice) * 12;

            return (
              <article
                key={plan.id}
                className={`relative flex flex-col justify-between rounded-2xl p-6 transition-transform duration-200 sm:p-8 ${
                  featured
                    ? "border-[1.5px] border-[#007AFF] bg-white shadow-[0_8px_24px_-4px_rgba(0,122,255,0.12),0_2px_8px_rgba(0,0,0,0.05)] lg:-translate-y-2 dark:border-[#38BDF8] dark:bg-[#141417] dark:shadow-[0_16px_40px_-12px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]"
                    : "border border-zinc-200 bg-zinc-50/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-zinc-300 dark:border-white/10 dark:bg-[#111113] dark:hover:border-white/20"
                }`}
              >
                {featured && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-28 rounded-t-2xl bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(0,122,255,0.10),transparent_75%)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(56,189,248,0.14),transparent_75%)]"
                  />
                )}

                <div className="relative">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-lg font-semibold tracking-[-0.01em]">
                      {plan.name}
                    </h3>
                    {plan.badge && (
                      <span className="rounded-full bg-[#007AFF]/10 px-2.5 py-1 text-xs font-semibold text-[#007AFF] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]">
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <p className="mt-2 min-h-[44px] text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {plan.description}
                  </p>

                  <div className="mt-6 border-b border-zinc-200 pb-6 dark:border-white/10">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                        {currency}
                      </span>
                      <AnimatedPrice value={price} uid={uid} />
                      <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                        /mês
                      </span>
                    </div>

                    <div className="mt-2 flex min-h-[20px] items-center gap-2 text-xs">
                      {price === 0 ? (
                        <span className="text-zinc-500 dark:text-zinc-400">
                          Gratuito para sempre, sem cartão de crédito
                        </span>
                      ) : cycle === "annual" ? (
                        <>
                          <span className="text-zinc-600 dark:text-zinc-300">
                            Cobrado {currency} {price * 12}/ano
                          </span>
                          {savings > 0 && (
                            <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-400">
                              Economize {currency} {savings}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-zinc-500 dark:text-zinc-400">
                          Cobrado mensalmente, cancele quando quiser
                        </span>
                      )}
                    </div>
                  </div>

                  <ul className="mt-6 space-y-3.5">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3 text-sm leading-snug text-zinc-600 dark:text-zinc-300"
                      >
                        <svg
                          viewBox="0 0 20 20"
                          fill="none"
                          aria-hidden="true"
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            featured
                              ? "text-[#007AFF] dark:text-[#38BDF8]"
                              : "text-zinc-900 dark:text-zinc-100"
                          }`}
                        >
                          <path
                            d="M4.5 10.5L8.2 14.2L15.8 6.2"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPlan?.(plan, cycle)}
                  className={`mt-8 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl px-5 text-sm font-semibold transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] ${
                    featured
                      ? "bg-[#007AFF] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] hover:bg-[#0062CC] dark:bg-[#38BDF8] dark:text-zinc-950 dark:hover:bg-[#0EA5E9]"
                      : "border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  }`}
                >
                  {plan.ctaLabel}
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export const Component = LiquidGlassPricing;
export default LiquidGlassPricing;