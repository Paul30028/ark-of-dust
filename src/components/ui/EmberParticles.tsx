'use client';

import React, { useEffect, useRef } from 'react';

export function EmberParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const embers = Array.from({ length: 42 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.3) * 18,
      vy: -12 - Math.random() * 24,
      size: 1.2 + Math.random() * 2.2,
      alpha: 0.2 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    }));

    let last = performance.now();
    let rafId: number;

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      embers.forEach((e) => {
        e.x += (e.vx + Math.sin(now * 0.0015 + e.phase) * 10) * dt;
        e.y += e.vy * dt;

        if (e.y < -10) {
          e.y = canvas.height + 10;
          e.x = Math.random() * canvas.width;
        }
        if (e.x > canvas.width) e.x = 0;
        if (e.x < 0) e.x = canvas.width;

        const flicker = e.alpha * (0.65 + 0.35 * Math.sin(now * 0.005 + e.phase));
        ctx.fillStyle = `rgba(251, 191, 36, ${flicker})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
        ctx.fill();
      });

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0 opacity-70" />;
}
