"use client";

import { createNoise3D } from "simplex-noise";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type WavyBackgroundProps = {
  children?: ReactNode;
  className?: string;
  containerClassName?: string;
  backgroundFill?: string;
  colors?: string[];
  waveWidth?: number;
  waveOpacity?: number;
  blur?: number;
  speed?: "slow" | "fast";
  diagonal?: boolean;
};

export function WavyBackground({
  children,
  className,
  containerClassName,
  backgroundFill = "#f5f3ed",
  colors = ["#38bdf8", "#818cf8", "#c084fc", "#e879f9", "#22d3ee"],
  waveWidth = 50,
  waveOpacity = 0.5,
  blur = 10,
  speed = "fast",
  diagonal = false,
}: WavyBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const noise3D = createNoise3D();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSafari = /^((?!chrome|android).)*safari/i.test(window.navigator.userAgent);
    let width = 0;
    let height = 0;
    let noiseTime = 0;
    let animationFrame = 0;

    const resize = () => {
      width = canvas.width = Math.max(1, parent.clientWidth);
      height = canvas.height = Math.max(1, parent.clientHeight);
      context.filter = `blur(${blur}px)`;
    };

    const getSpeed = () => (speed === "fast" ? 0.002 : 0.001);

    const drawWave = (waveCount: number) => {
      noiseTime += getSpeed();

      let startX = 0;
      let startY = height * 0.5;
      let length = width;
      let angle = 0;

      if (diagonal) {
        // Match Welcome-2.html: scale the original 1968x1585 ribbon to the
        // container, then pin its lower-left point to the bottom-right edge.
        const scale = Math.max(width / 1968, height / 1585);
        const x1 = width - (1968 - 725) * scale;
        const y1 = height;
        const x2 = width - 108 * scale;
        const y2 = height - 1585 * scale;
        length = Math.hypot(x2 - x1, y2 - y1);
        angle = Math.atan2(y2 - y1, x2 - x1);
        startX = -length * 0.7;
        startY = 0;

        context.save();
        context.translate((x1 + x2) / 2, (y1 + y2) / 2);
        context.rotate(angle);
      }

      for (let line = 0; line < waveCount; line += 1) {
        context.beginPath();
        context.lineWidth = waveWidth;
        context.strokeStyle = colors[line % colors.length] ?? colors[0] ?? "#38bdf8";

        const endX = diagonal ? startX + length * 1.4 : width;
        for (let x = startX; x < endX; x += 5) {
          const y = noise3D(x / 800, 0.3 * line, noiseTime) * 100 + startY;
          context.lineTo(x, y);
        }

        context.stroke();
        context.closePath();
      }

      if (diagonal) context.restore();
    };

    const render = () => {
      context.fillStyle = backgroundFill;
      context.globalAlpha = waveOpacity;
      context.fillRect(0, 0, width, height);
      drawWave(5);
      if (!reducedMotion) {
        animationFrame = window.requestAnimationFrame(render);
      }
    };

    if (isSafari) canvas.style.filter = `blur(${blur}px)`;

    const observer = new ResizeObserver(resize);
    observer.observe(parent);
    resize();
    render();

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(animationFrame);
    };
  }, [backgroundFill, blur, colors, diagonal, speed, waveOpacity, waveWidth]);

  return (
    <div className={cn("relative h-full w-full overflow-hidden", containerClassName)}>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
      <div className={cn("relative z-10", className)}>{children}</div>
    </div>
  );
}
