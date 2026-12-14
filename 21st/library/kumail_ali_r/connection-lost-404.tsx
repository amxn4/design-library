"use client";

import { HomeIcon,HeadphonesIcon,PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  brightness: number;
  glow: boolean;
};
export function NetworkBg() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrame = 0;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];

    const createParticles = () => {
      particles = [];

      const count = Math.min(
        180,
        Math.floor((width * height) / 7500)
      );

      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.18,
          size: Math.random() * 1.4 + 0.4,
          brightness: Math.random(),
          glow: Math.random() > 0.88,
        });
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Measure the full viewport window size
      width = window.innerWidth;
      height = window.innerHeight;

      // Adjust pixel grid for high DPI displays
      canvas.width = width * dpr;
      canvas.height = height * dpr;

      // Maintain CSS layout sizing
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Re-populate particles to fit new screen dimensions smoothly
      createParticles();
    };

    resize();
    window.addEventListener("resize", resize);

    // --------------------------------
    // DRAW LOOP
    // --------------------------------
    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Background
      ctx.fillStyle = "#020202";
      ctx.fillRect(0, 0, width, height);

      // Subtle atmosphere glow
      const glow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        0,
        width * 0.5,
        height * 0.45,
        width * 0.7
      );

      glow.addColorStop(0, "rgba(255,255,255,0.035)");
      glow.addColorStop(0.45, "rgba(180,180,180,0.015)");
      glow.addColorStop(1, "rgba(0,0,0,0)");

      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Move Particles
      for (const particle of particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0) particle.x = width;
        if (particle.x > width) particle.x = 0;
        if (particle.y < 0) particle.y = height;
        if (particle.y > height) particle.y = 0;
      }

      // Draw Connections
      const maxDistance = 145;

      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];

          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < maxDistance) {
            const distanceOpacity = 1 - distance / maxDistance;
            const brightness = (p1.brightness + p2.brightness) / 2;
            const opacity = distanceOpacity * (0.08 + brightness * 0.28);
            const color = Math.floor(100 + brightness * 155);

            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${color}, ${color}, ${color}, ${opacity})`;
            ctx.lineWidth = brightness > 0.75 ? 0.7 : 0.45;
            ctx.stroke();
          }
        }
      }

      // Draw Particles
      for (const particle of particles) {
        const gray = Math.floor(80 + particle.brightness * 175);

        if (particle.glow) {
          const glowRadius = particle.size * 8;
          const particleGlow = ctx.createRadialGradient(
            particle.x,
            particle.y,
            0,
            particle.x,
            particle.y,
            glowRadius
          );

          particleGlow.addColorStop(0, `rgba(255,255,255,0.25)`);
          particleGlow.addColorStop(1, `rgba(255,255,255,0)`);

          ctx.beginPath();
          ctx.arc(particle.x, particle.y, glowRadius, 0, Math.PI * 2);
          ctx.fillStyle = particleGlow;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${gray},${gray},${gray},${
          0.35 + particle.brightness * 0.65
        })`;
        ctx.fill();
      }

      animationFrame = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 h-screen w-screen pointer-events-none"
    />
  );
}

export function NotFound() {
  return (
    <div className="relative flex justify-center items-center min-h-screen w-full overflow-hidden bg-black text-white">
      {/* Network background */}
      <NetworkBg />
      <div className="relative scale-100 max-w-[300px] min-w-[290px] backdrop-blur-xs">
        <div className="absolute top-0 border-r ml-[1px] mt-[1px] border-b">
          <PlusIcon className="size-4"/>
        </div>
        <div className="absolute top-0 border-l border-b right-0 mr-[1px] mt-[1px]">
          <PlusIcon className="size-4"/>
        </div>
        <section className="w-full flex z-10 gap-2 flex-col border py-2">
          <h1 className="text-7xl text-white/60 text-center">404</h1>
          <p className="font-mono text-center px-1 py-1 border-y my-1.5 text-[10px]">The page is does not exists.</p>
          <section className="w-full flex justify-center gap-4">
            <Button size={"sm"} className="gap-2"><HomeIcon className="size-4" /> Go home</Button>
            <Button size={"sm"} className="gap-2" variant={"outline"}><HeadphonesIcon className="size-4"/> Contact</Button>
          </section>  
        </section>
      </div>
    </div>
  );
}