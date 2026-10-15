'use client';

import React, { useRef, useEffect } from 'react';

interface AntigravityParticlesProps {
  className?: string;
  particleCount?: number;
  interactiveRadius?: number;
  repulsionStrength?: number;
}

interface Particle {
  x: number;
  y: number;
  originX: number;
  originY: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  baseAlpha: number;
  mass: number;
  friction: number;
}

export function AntigravityParticles({
  className = '',
  particleCount = 140,
  interactiveRadius = 160,
  repulsionStrength = 8,
}: AntigravityParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const colors = [
      'rgba(56, 189, 248, ',  // Cyan 400
      'rgba(129, 140, 248, ', // Indigo 400
      'rgba(217, 70, 239, ',  // Fuchsia 500
      'rgba(255, 255, 255, ',  // Crisp White
      'rgba(14, 165, 233, ',  // Sky 500
    ];

    const particles: Particle[] = [];

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = Math.random() * 2.2 + 0.8;
      const baseAlpha = Math.random() * 0.6 + 0.2;
      const colorPrefix = colors[Math.floor(Math.random() * colors.length)];

      particles.push({
        x,
        y,
        originX: x,
        originY: y,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size,
        color: colorPrefix,
        alpha: baseAlpha,
        baseAlpha,
        mass: Math.random() * 0.6 + 0.4,
        friction: 0.93,
      });
    }

    // Mouse tracking
    const mouse = {
      x: -1000,
      y: -1000,
      targetX: -1000,
      targetY: -1000,
      radius: interactiveRadius,
      isActive: false,
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.targetX = e.clientX - rect.left;
      mouse.targetY = e.clientY - rect.top;
      mouse.isActive = true;
    };

    const handleMouseLeave = () => {
      mouse.targetX = -1000;
      mouse.targetY = -1000;
      mouse.isActive = false;
    };

    const handleResize = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener('resize', handleResize);
    canvas.parentElement?.addEventListener('mousemove', handleMouseMove);
    canvas.parentElement?.addEventListener('mouseleave', handleMouseLeave);

    // Animation Loop
    let time = 0;
    const render = () => {
      time += 0.015;

      // Smooth mouse coordinates with low-pass dampening
      mouse.x += (mouse.targetX - mouse.x) * 0.15;
      mouse.y += (mouse.targetY - mouse.y) * 0.15;

      ctx.clearRect(0, 0, width, height);

      // Render & update particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // 1. Antigravity floating drift (Brownian wave motion)
        p.vx += Math.sin(time + p.originX * 0.05) * 0.015;
        p.vy += Math.cos(time + p.originY * 0.05) * 0.015;

        // 2. Interactive Cursor Repulsion (Antigravity Scatter)
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < mouse.radius && mouse.isActive) {
          const force = (mouse.radius - dist) / mouse.radius;
          const angle = Math.atan2(dy, dx);
          const push = force * repulsionStrength * (1 / p.mass);

          p.vx += Math.cos(angle) * push;
          p.vy += Math.sin(angle) * push;
          p.alpha = Math.min(1, p.baseAlpha + force * 0.6);
        } else {
          // Gently restore base alpha
          p.alpha += (p.baseAlpha - p.alpha) * 0.03;
        }

        // Apply friction
        p.vx *= p.friction;
        p.vy *= p.friction;

        // Move particle
        p.x += p.vx;
        p.y += p.vy;

        // Boundary bounce / wrap with soft reflection
        if (p.x < 0) {
          p.x = 0;
          p.vx *= -1;
        } else if (p.x > width) {
          p.x = width;
          p.vx *= -1;
        }

        if (p.y < 0) {
          p.y = 0;
          p.vy *= -1;
        } else if (p.y > height) {
          p.y = height;
          p.vy *= -1;
        }

        // Draw Particle Glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${p.alpha})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color === 'rgba(217, 70, 239, ' ? '#d946ef' : '#38bdf8';
        ctx.fill();

        // Subtle Constellation connections
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const cdx = p.x - p2.x;
          const cdy = p.y - p2.y;
          const cdist = Math.sqrt(cdx * cdx + cdy * cdy);

          if (cdist < 85) {
            const lineAlpha = (1 - cdist / 85) * 0.18;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${lineAlpha})`;
            ctx.lineWidth = 0.6;
            ctx.shadowBlur = 0;
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.parentElement?.removeEventListener('mousemove', handleMouseMove);
      canvas.parentElement?.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, [particleCount, interactiveRadius, repulsionStrength]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 pointer-events-none z-0 ${className}`}
    />
  );
}
