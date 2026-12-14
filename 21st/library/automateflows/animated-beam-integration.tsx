"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface IntegrationNode {
  name: string;
  logo: string;
}

export interface AnimatedBeamIntegrationProps {
  inputs: IntegrationNode[];
  hub: IntegrationNode;
  outputs: IntegrationNode[];
  inputLabel?: string;
  outputLabel?: string;
  accentColor?: string;
  highlightColor?: string;
  direction?: "left-to-right" | "right-to-left";
  /** Omit to follow the visitor's motion preference. */
  animated?: boolean;
}

type Point = { x: number; y: number };
type Connection = { path: string; row: number };
type Drawing = { width: number; height: number; connections: Connection[]; startX: number; endX: number };

function connectionsFor(nodes: Point[], hub: Point, incoming: boolean): Connection[] {
  return nodes.map((node, index) => {
    const from = incoming ? node : hub;
    const to = incoming ? hub : node;
    const controlY = from.y + (index - (nodes.length - 1) / 2) * 42;
    return {
      path: `M ${from.x} ${from.y} Q ${(from.x + to.x) / 2} ${controlY} ${to.x} ${to.y}`,
      row: index,
    };
  });
}

function Tile({ node, isHub = false }: { node: IntegrationNode; isHub?: boolean }) {
  return (
    <div className={isHub ? "abi-tile abi-hub" : "abi-tile"} title={node.name}>
      <img src={node.logo} alt={node.name} />
    </div>
  );
}

/** Automate Flows' integration diagram, based on the Magic UI Animated Beam effect. */
export function AnimatedBeamIntegration({
  inputs, hub, outputs,
  inputLabel = "Work enters", outputLabel = "Results land",
  accentColor = "#166bff", highlightColor = "#22dde7",
  direction = "left-to-right", animated,
}: AnimatedBeamIntegrationProps) {
  const id = useId();
  const prefersReducedMotion = useReducedMotion();
  const playing = animated ?? !prefersReducedMotion;
  const board = useRef<HTMLDivElement>(null);
  const [drawing, setDrawing] = useState<Drawing | null>(null);

  useEffect(() => {
    const element = board.current;
    if (!element) return;
    const [inputColumn, centerTile, outputColumn] = Array.from(element.querySelectorAll("[data-column]"));
    const measure = () => {
      const bounds = element.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      function center(tile: Element): Point {
        const rect = tile.getBoundingClientRect();
        return { x: rect.left - bounds.left + rect.width / 2, y: rect.top - bounds.top + rect.height / 2 };
      }
      const middle = center(centerTile);
      const inputs = Array.from(inputColumn.children, center);
      const outputs = Array.from(outputColumn.children, center);
      setDrawing({
        width: bounds.width,
        height: bounds.height,
        startX: inputs[0]?.x ?? middle.x,
        endX: outputs[0]?.x ?? middle.x,
        connections: [...connectionsFor(inputs, middle, true), ...connectionsFor(outputs, middle, false)],
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const column of [inputColumn, centerTile, outputColumn]) observer.observe(column);
    return () => observer.disconnect();
  }, [inputs.length, outputs.length]);

  const reverse = direction === "right-to-left";
  const rows = Math.max(inputs.length, outputs.length);
  const labels = [inputs.map(node => node.name).join(", "), hub.name, outputs.map(node => node.name).join(", ")];
  return (
    <div className="abi">
      <style>{styles}</style>
      <div className="abi-frame">
        <div className="abi-labels" aria-hidden="true">
          <span>{inputLabel}</span><span style={{ color: accentColor }}>{hub.name}</span><span>{outputLabel}</span>
        </div>
        <div className="abi-board" ref={board} role="img" aria-label={labels.filter(Boolean).join(" → ")}>
          {drawing && (
            <svg aria-hidden="true" className="abi-lines" viewBox={`0 0 ${drawing.width} ${drawing.height}`}>
              {playing && (
                <defs>
                  {Array.from({ length: rows }, (_, row) => {
                    const length = drawing.width * 0.1 * (reverse ? -1 : 1);
                    const start = reverse ? drawing.endX : drawing.startX;
                    const end = (reverse ? drawing.startX : drawing.endX) + length;
                    const duration = 5 + row * 0.7;
                    // Each row shares a gradient across both halves so the same pulse passes through the hub.
                    return (
                      <motion.linearGradient
                        key={row}
                        id={`${id}-beam-${row}`}
                        gradientUnits="userSpaceOnUse"
                        y1="0"
                        y2="0"
                        initial={{ x1: start, x2: start - length }}
                        animate={{ x1: [start, end], x2: [start - length, end - length] }}
                        transition={{ duration, delay: -duration * ((row + 0.5) / rows), ease: "linear", repeat: Infinity }}
                      >
                        <stop stopColor={accentColor} stopOpacity="0" />
                        <stop stopColor={accentColor} />
                        <stop offset="32.5%" stopColor={highlightColor} />
                        <stop offset="100%" stopColor={highlightColor} stopOpacity="0" />
                      </motion.linearGradient>
                    );
                  })}
                </defs>
              )}
              {drawing.connections.map(({ path, row }, index) => (
                <g key={index} fill="none" strokeWidth="2" strokeLinecap="round">
                  <path d={path} stroke="gray" strokeOpacity=".5" />
                  {playing && <path className="abi-pulse" d={path} stroke={`url(#${id}-beam-${row})`} />}
                </g>
              ))}
            </svg>
          )}
          <div className="abi-stack" data-column="inputs">
            {inputs.map((node, i) => <Tile key={i} node={node} />)}
          </div>
          <div className="abi-center" data-column="hub"><Tile node={hub} isHub /></div>
          <div className="abi-stack" data-column="outputs">
            {outputs.map((node, i) => <Tile key={i} node={node} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnimatedBeamIntegration;

const styles = `
  .abi { width: 100%; max-width: 896px; margin-inline: auto; font-family: Inter, system-ui, sans-serif; }
  .abi-frame { border-block: 1px solid #d9e2ef; padding-block: 40px; }
  .abi-labels { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: center; color: #667085; font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; overflow-wrap: anywhere; }
  .abi-labels span:nth-child(2) { text-align: center; }
  .abi-labels span:last-child { text-align: right; }
  .abi-board { position: relative; isolation: isolate; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; margin-top: 24px; padding-inline: 48px; }
  .abi-lines { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
  .abi-stack, .abi-center { z-index: 1; }
  .abi-stack { display: grid; gap: 20px; justify-self: start; }
  .abi-stack:last-child { justify-self: end; }
  .abi-tile { box-sizing: border-box; display: grid; place-items: center; width: 56px; height: 56px; padding: 10px; border: 1px solid #d9e2ef; border-radius: 16px; background: white; box-shadow: 0 1px 2px #06122d12; }
  .abi-hub { width: 96px; height: 96px; padding: 16px; border-color: #b9d3ff; border-radius: 24px; box-shadow: 0 10px 15px -3px #06122d1a, 0 4px 6px -4px #06122d1a; }
  .abi-tile img { display: block; width: 100%; height: 100%; min-height: 0; min-width: 0; object-fit: contain; }
  @media (max-width: 767px) { .abi-board { padding-inline: 32px; } }
  @media (max-width: 639px) {
    .abi-frame { padding-block: 32px; }
    .abi-board { padding-inline: 4px; }
    .abi-stack { gap: 16px; }
    .abi-tile { width: 48px; height: 48px; padding: 8px; border-radius: 12px; }
    .abi-hub { width: 80px; height: 80px; padding: 12px; border-radius: 16px; }
  }
`;
