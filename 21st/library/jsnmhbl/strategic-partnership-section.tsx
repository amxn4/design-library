"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface AnimatedGridPatternProps {
  width?: number;
  height?: number;
  x?: number;
  y?: number;
  strokeDasharray?: any;
  numSquares?: number;
  className?: string;
  maxOpacity?: number;
  duration?: number;
  repeatDelay?: number;
}

function AnimatedGridPattern({
  width = 40,
  height = 40,
  x = -1,
  y = -1,
  strokeDasharray = 0,
  numSquares = 50,
  className,
  maxOpacity = 0.3,
  duration = 4,
  repeatDelay = 0.5,
  ...props
}: AnimatedGridPatternProps) {
  const id = useId();
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [squares, setSquares] = useState(() => generateSquares(numSquares));

  function getPos() {
    return [
      Math.floor((Math.random() * dimensions.width) / width),
      Math.floor((Math.random() * dimensions.height) / height),
    ];
  }

  function generateSquares(count: number) {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      pos: getPos(),
    }));
  }

  const updateSquarePosition = (id: number) => {
    setSquares((currentSquares) =>
      currentSquares.map((sq) =>
        sq.id === id
          ? {
              ...sq,
              pos: getPos(),
            }
          : sq,
      ),
    );
  };

  useEffect(() => {
    if (dimensions.width && dimensions.height) {
      setSquares(generateSquares(numSquares));
    }
  }, [dimensions, numSquares]);

  useEffect(() => {
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      if (containerRef.current) {
        resizeObserver.unobserve(containerRef.current);
      }
    };
  }, [containerRef]);

  return (
    <svg
      ref={containerRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full fill-magic-blue/20 stroke-magic-blue/30",
        className,
      )}
      {...props}
    >
      <defs>
        <pattern
          id={id}
          width={width}
          height={height}
          patternUnits="userSpaceOnUse"
          x={x}
          y={y}
        >
          <path
            d={`M.5 ${height}V.5H${width}`}
            fill="none"
            strokeDasharray={strokeDasharray}
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
      <svg x={x} y={y} className="overflow-visible">
        {squares.map(({ pos: [x, y], id }, index) => (
          <motion.rect
            initial={{ opacity: 0 }}
            animate={{ opacity: maxOpacity }}
            transition={{
              duration,
              repeat: 1,
              delay: index * 0.1,
              repeatType: "reverse",
            }}
            onAnimationComplete={() => updateSquarePosition(id)}
            key={`${x}-${y}-${index}`}
            width={width - 1}
            height={height - 1}
            x={x * width + 1}
            y={y * height + 1}
            fill="currentColor"
            strokeWidth="0"
          />
        ))}
      </svg>
    </svg>
  );
}

interface ProcessStep {
  id: number;
  title: string;
  delay: number;
}

const processSteps: ProcessStep[] = [
  { id: 1, title: "Analyse & Strategie", delay: 0 },
  { id: 2, title: "Ontwerp & Architectuur", delay: 0.8 },
  { id: 3, title: "Implementatie", delay: 1.6 },
  { id: 4, title: "Testen", delay: 2.4 },
  { id: 5, title: "Lancering & Complete SOP", delay: 3.2 },
];

function ProcessDiagram() {
  return (
    <div className="relative w-full h-full flex flex-col justify-center items-center p-8">
      <div className="relative w-full max-w-md">
        {processSteps.map((step, index) => (
          <div key={step.id} className="relative mb-6 last:mb-0">
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{
                duration: 0.6,
                delay: step.delay,
                ease: "easeOut"
              }}
              className="relative card-mystical origin-left"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                  duration: 0.4,
                  delay: step.delay + 0.3,
                }}
                className="text-star-dust font-medium text-sm"
              >
                {step.title}
              </motion.div>
            </motion.div>
            
            {index < processSteps.length - 1 && (
              <motion.div
                initial={{ scaleY: 0, opacity: 0 }}
                animate={{ scaleY: 1, opacity: 1 }}
                transition={{
                  duration: 0.4,
                  delay: step.delay + 0.6,
                  ease: "easeOut"
                }}
                className="absolute left-1/2 transform -translate-x-1/2 w-0.5 h-6 bg-primary/60 origin-top mt-2"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export interface StrategicPartnershipSectionProps {
  title?: string;
  description?: string;
}

function StrategicPartnershipComponent({
  title = "Uw Fundament voor Duurzaam Succes",
  description = "Als uw strategische partner ga ik verder dan alleen het bouwen van een applicatie. Samen creëren we een robuust, onderhoudsarm en schaalbaar fundament dat marktsucces garandeert. Mijn coaching zorgt ervoor dat u de vrijheid behoudt voor de toekomst, ongeacht met welke ontwikkelaar u verder gaat. Dit is investeren in langetermijnsucces."
}: StrategicPartnershipSectionProps) {
  return (
    <section className="relative min-h-screen overflow-hidden py-16 lg:py-24">
      <AnimatedGridPattern
        numSquares={25}
        maxOpacity={0.1}
        duration={3}
        repeatDelay={1}
        className={cn(
          "[mask-image:radial-gradient(800px_circle_at_center,white,transparent)]",
          "inset-x-0 inset-y-0 h-full",
        )}
      />
      
      <div className="relative z-10 container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center min-h-[80vh]">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-magic opacity-10 rounded-2xl blur-xl" />
            <div className="relative card-mystical p-8 h-[500px]">
              <ProcessDiagram />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="space-y-6"
          >
            <div className="space-y-4">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-foreground leading-tight text-glow px-4"
              >
                <span className="bg-gradient-magic bg-clip-text text-transparent typewriter break-words">
                  Uw Fundament<br />voor Duurzaam Succes
                </span>
              </motion.h2>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="w-20 h-1 bg-gradient-magic rounded-full"
              />
            </div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="text-lg text-star-dust leading-relaxed"
            >
              {description}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.0 }}
              className="flex flex-wrap gap-3 pt-4"
            >
              {[
                "Strategische Partner",
                "Marktsucces",
                "Robuust Fundament",
                "Schaalbaar",
                "Langetermijn Vrijheid"
              ].map((keyword, index) => (
                <span
                  key={keyword}
                  className="px-3 py-1 text-sm bg-primary/20 text-primary border border-primary/30 rounded-full"
                >
                  {keyword}
                </span>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
    </section>
  );
}

export default function StrategicPartnershipSection(props: StrategicPartnershipSectionProps) {
  return <StrategicPartnershipComponent {...props} />;
}
