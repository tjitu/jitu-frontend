'use client';
import { useEffect } from 'react';
import styles from './registration-growth.module.css';

interface Particle {
  x: number; y: number; vx: number; vy: number;
  rotation: number; spin: number; size: number; color: string;
}

/** A single full-screen burst after a successful submission, with no interactive overlay. */
export function RegistrationConfetti({ active }: { active: boolean }) {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!active || reducedMotion.matches) return;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return;
    canvas.className = styles.confetti;
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    let width = window.innerWidth, height = window.innerHeight, frame = 0;
    const colors = getComputedStyle(document.documentElement);
    const palette = ['--primary', '--accent', '--success', '--blue-300']
      .map(token => colors.getPropertyValue(token).trim());
    const particles: Particle[] = Array.from({ length: width < 640 ? 130 : 210 }, (_, index) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 280 + Math.random() * Math.min(850, width * 0.8);
      return {
        x: width * (index % 2 ? 0.35 : 0.65), y: height * 0.55,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 300,
        rotation: Math.random() * Math.PI, spin: (Math.random() - 0.5) * 12,
        size: 5 + Math.random() * 5, color: palette[index % palette.length],
      };
    });
    function resize() {
      width = window.innerWidth; height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * ratio; canvas.height = height * ratio;
      context!.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    function stop() {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      reducedMotion.removeEventListener('change', stop);
      canvas.remove();
    }
    resize();
    window.addEventListener('resize', resize);
    reducedMotion.addEventListener('change', stop);
    let previous = performance.now();
    const started = previous;
    function draw(now: number) {
      const elapsed = now - started;
      if (elapsed > 3000) { stop(); return; }
      const delta = Math.min((now - previous) / 1000, 0.04);
      previous = now;
      context!.clearRect(0, 0, width, height);
      context!.globalAlpha = Math.min(1, (3000 - elapsed) / 700);
      for (const particle of particles) {
        particle.vx *= Math.exp(-delta * 0.7);
        particle.vy += 650 * delta;
        particle.x += particle.vx * delta; particle.y += particle.vy * delta;
        particle.rotation += particle.spin * delta;
        context!.save();
        context!.translate(particle.x, particle.y);
        context!.rotate(particle.rotation);
        context!.fillStyle = particle.color;
        context!.fillRect(-particle.size / 2, -particle.size / 4, particle.size, particle.size / 2);
        context!.restore();
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return stop;
  }, [active]);
  return null;
}
