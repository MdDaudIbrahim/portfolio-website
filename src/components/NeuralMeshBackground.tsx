import { memo, useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

interface NeuralNode {
  x: number;
  y: number;
  z: number; // Depth layer: 0.3 (far) -> 1.0 (near)
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  isHub: boolean;
  activation: number;
}

interface SynapsePulse {
  from: number;
  to: number;
  t: number;
  speed: number;
}

/**
 * Soft, depth-of-field blurred monochrome neural mesh background.
 * Intentionally recessed and low-contrast so foreground typography and cards
 * hold 100% of the reader's visual focus while preserving subtle ambient AI depth.
 */
const NeuralMeshBackground = memo(() => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  const meshInkRef = useRef('255, 255, 255');

  useEffect(() => {
    themeRef.current = theme;
    meshInkRef.current = theme === 'dark' ? '255, 255, 255' : '156, 34, 52';
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animId = 0;
    let paused = document.hidden;

    const pointer = {
      x: -9999,
      y: -9999,
      smoothX: -9999,
      smoothY: -9999,
      active: false,
    };

    let smoothScrollY = window.scrollY;
    let targetScrollY = window.scrollY;

    const createNodes = (w: number, h: number): NeuralNode[] => {
      const isMobile = w < 768;
      const count = isMobile ? 26 : 52;
      const nodes: NeuralNode[] = [];

      const cols = Math.ceil(Math.sqrt(count * (w / Math.max(h, 1))));
      const rows = Math.ceil(count / cols);
      const cellW = w / cols;
      const cellH = h / rows;

      for (let i = 0; i < count; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const z = 0.3 + Math.random() * 0.7;
        const angle = Math.random() * Math.PI * 2;
        // Calm, barely perceptible ambient drift
        const speed = (0.04 + Math.random() * 0.08) * z;
        const isHub = i % 7 === 0;

        nodes.push({
          x: (col + 0.15 + Math.random() * 0.7) * cellW,
          y: (row + 0.15 + Math.random() * 0.7) * cellH,
          z,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: (isHub ? 1.85 : 1.05) + z * 0.85,
          phase: Math.random() * Math.PI * 2,
          isHub,
          activation: 0,
        });
      }
      return nodes;
    };

    let nodes: NeuralNode[] = [];
    let pulses: SynapsePulse[] = [];
    let lastPulseSpawn = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 768 ? 26 : 52;
      if (nodes.length !== targetCount) {
        nodes = createNodes(width, height);
        pulses = [];
      } else {
        for (const n of nodes) {
          if (n.x > width) n.x = Math.random() * width;
          if (n.y > height) n.y = Math.random() * height;
        }
      }
    };

    resize();

    const getRenderY = (n: NeuralNode): number => {
      const shifted = n.y - smoothScrollY * 0.09 * n.z;
      const pad = 40;
      const span = height + pad * 2;
      return ((((shifted + pad) % span) + span) % span) - pad;
    };

    const spawnPulse = (adj: Map<number, number[]>, preferredFrom?: number) => {
      const maxPulses = width < 768 ? 2 : 5;
      if (pulses.length >= maxPulses) return;

      let fromIdx = preferredFrom;
      if (fromIdx === undefined) {
        const candidates = Array.from(adj.keys());
        if (candidates.length === 0) return;
        fromIdx = candidates[Math.floor(Math.random() * candidates.length)];
      }
      const neighbors = adj.get(fromIdx);
      if (!neighbors || neighbors.length === 0) return;
      const toIdx = neighbors[Math.floor(Math.random() * neighbors.length)];

      if (pulses.some((p) => p.from === fromIdx && p.to === toIdx)) return;

      pulses.push({
        from: fromIdx,
        to: toIdx,
        t: 0,
        speed: 0.0055 + Math.random() * 0.004,
      });
    };

    const drawFrame = (timestamp: number, animate: boolean) => {
      const isDark = themeRef.current === 'dark';
      const ink = meshInkRef.current;
      const maxDist = width < 768 ? 135 : 175;
      const maxDistSq = maxDist * maxDist;

      ctx.clearRect(0, 0, width, height);

      smoothScrollY += (targetScrollY - smoothScrollY) * 0.07;

      // Smoothly ease cursor spotlight position (GPU transform, zero React re-renders)
      if (finePointer && spotlightRef.current) {
        if (pointer.active) {
          if (pointer.smoothX < -1000) {
            pointer.smoothX = pointer.x;
            pointer.smoothY = pointer.y;
          } else {
            pointer.smoothX += (pointer.x - pointer.smoothX) * 0.14;
            pointer.smoothY += (pointer.y - pointer.smoothY) * 0.14;
          }
          spotlightRef.current.style.transform = `translate3d(${pointer.smoothX - 270}px, ${pointer.smoothY - 270}px, 0)`;
          spotlightRef.current.style.opacity = '1';
        } else {
          spotlightRef.current.style.opacity = '0';
        }
      }

      // Whisper-soft radial aura on canvas to subtly wake nearby blurred neural nodes
      if (finePointer && pointer.active) {
        const sx = pointer.smoothX > -1000 ? pointer.smoothX : pointer.x;
        const sy = pointer.smoothY > -1000 ? pointer.smoothY : pointer.y;
        const spot = ctx.createRadialGradient(sx, sy, 0, sx, sy, 250);
        spot.addColorStop(0, `rgba(${ink}, ${isDark ? 0.02 : 0.014})`);
        spot.addColorStop(0.55, `rgba(${ink}, ${isDark ? 0.007 : 0.005})`);
        spot.addColorStop(1, `rgba(${ink}, 0)`);
        ctx.fillStyle = spot;
        ctx.fillRect(sx - 250, sy - 250, 500, 500);
      }

      const renderPos: Array<{ x: number; y: number; focus: number }> = new Array(nodes.length);
      const pointerRadius = 190;
      const pointerRadiusSq = pointerRadius * pointerRadius;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (animate) {
          n.x += n.vx;
          n.y += n.vy;

          const pad = 36;
          if (n.x < -pad) n.x = width + pad;
          if (n.x > width + pad) n.x = -pad;
          if (n.y < -pad) n.y = height + pad;
          if (n.y > height + pad) n.y = -pad;

          if (n.activation > 0.005) {
            n.activation *= 0.95;
          } else {
            n.activation = 0;
          }
        }

        const ry = getRenderY(n);
        let focus = 0;

        if (finePointer && pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - ry;
          const distSq = dx * dx + dy * dy;
          if (distSq < pointerRadiusSq) {
            const dist = Math.sqrt(distSq);
            focus = 1 - dist / pointerRadius;
            if (animate && dist > 22) {
              n.x += (dx / dist) * 0.045 * focus * n.z;
              n.y += (dy / dist) * 0.045 * focus * n.z;
            }
          }
        }

        renderPos[i] = { x: n.x, y: ry, focus };
      }

      // Draw recessed synapse edges
      const adj = new Map<number, number[]>();
      ctx.lineCap = 'round';

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const pa = renderPos[i];

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          if (Math.abs(a.z - b.z) > 0.44) continue;

          const pb = renderPos[j];
          const dx = pa.x - pb.x;
          const dy = pa.y - pb.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > maxDistSq) continue;

          const dist = Math.sqrt(distSq);
          const prox = Math.pow(1 - dist / maxDist, 1.4);
          const depthWeight = 0.45 + ((a.z + b.z) * 0.5) * 0.55;
          const focusBoost = Math.max(pa.focus, pb.focus) * (isDark ? 0.08 : 0.06);
          const actBoost = Math.max(a.activation, b.activation) * 0.06;

          const alpha =
            prox * depthWeight * (isDark ? 0.095 : 0.08) + focusBoost * prox + actBoost * prox;

          if (alpha > 0.006) {
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.lineTo(pb.x, pb.y);
            ctx.strokeStyle = `rgba(${ink}, ${Math.min(alpha, isDark ? 0.19 : 0.15)})`;
            ctx.lineWidth = 0.65 + depthWeight * 0.35;
            ctx.stroke();

            if (!adj.has(i)) adj.set(i, []);
            if (!adj.has(j)) adj.set(j, []);
            adj.get(i)!.push(j);
            adj.get(j)!.push(i);
          }
        }
      }

      // Soft cursor attention filaments (capped to nearest 4 nodes)
      if (finePointer && pointer.active) {
        const nearest: Array<{ idx: number; focus: number }> = [];
        for (let i = 0; i < renderPos.length; i++) {
          if (renderPos[i].focus > 0.18) {
            nearest.push({ idx: i, focus: renderPos[i].focus });
          }
        }
        nearest.sort((a, b) => b.focus - a.focus);
        for (const item of nearest.slice(0, 4)) {
          const p = renderPos[item.idx];
          ctx.beginPath();
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = `rgba(${ink}, ${item.focus * (isDark ? 0.1 : 0.08)})`;
          ctx.lineWidth = 0.65;
          ctx.stroke();
        }
      }

      // Gentle, infrequent synaptic pulses (soft glow, never flashy)
      if (animate) {
        const spawnInterval = width < 768 ? 1700 : 1100;
        if (timestamp - lastPulseSpawn > spawnInterval) {
          spawnPulse(adj);
          lastPulseSpawn = timestamp;
        }

        const nextPulses: SynapsePulse[] = [];
        for (const pulse of pulses) {
          pulse.t += pulse.speed;
          const pa = renderPos[pulse.from];
          const pb = renderPos[pulse.to];
          if (!pa || !pb) continue;

          const dx = pb.x - pa.x;
          const dy = pb.y - pa.y;
          if (dx * dx + dy * dy > maxDistSq * 1.4) continue;

          if (pulse.t >= 1) {
            nodes[pulse.to].activation = 0.7;
            if (Math.random() < 0.3) {
              spawnPulse(adj, pulse.to);
            }
            continue;
          }

          const headX = pa.x + dx * pulse.t;
          const headY = pa.y + dy * pulse.t;
          const tailT = Math.max(0, pulse.t - 0.24);
          const tailX = pa.x + dx * tailT;
          const tailY = pa.y + dy * tailT;

          const grad = ctx.createLinearGradient(tailX, tailY, headX, headY);
          grad.addColorStop(0, `rgba(${ink}, 0)`);
          grad.addColorStop(1, `rgba(${ink}, ${isDark ? 0.34 : 0.26})`);

          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(headX, headY);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(headX, headY, 1.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${ink}, ${isDark ? 0.44 : 0.34})`;
          ctx.fill();

          nextPulses.push(pulse);
        }
        pulses = nextPulses;
      }

      // Soft recessed neural nodes
      const timeSec = timestamp * 0.0009;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const p = renderPos[i];
        const breathe = animate ? 0.88 + Math.sin(timeSec + n.phase) * 0.12 : 1;
        const baseAlpha = (isDark ? 0.1 + n.z * 0.18 : 0.08 + n.z * 0.15) * breathe;
        const alpha = Math.min(baseAlpha + p.focus * 0.25 + n.activation * 0.2, 0.5);

        if (n.isHub || n.activation > 0.2) {
          const ringAlpha = n.isHub
            ? Math.min(alpha * 0.38 + n.activation * 0.16, 0.26)
            : n.activation * 0.2;
          const ringRadius = n.radius + 3.8 + n.activation * 2.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, ringRadius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${ink}, ${ringAlpha})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, n.radius + n.activation * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${ink}, ${alpha})`;
        ctx.fill();
      }
    };

    const tick = (timestamp: number) => {
      if (!paused) {
        drawFrame(timestamp, true);
      }
      animId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.smoothX = -9999;
      pointer.smoothY = -9999;
    };

    const onScroll = () => {
      targetScrollY = window.scrollY;
    };

    const onVisibility = () => {
      paused = document.hidden;
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 120);
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    if (finePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerleave', onPointerLeave, { passive: true });
      document.addEventListener('mouseleave', onPointerLeave);
    }

    if (reducedMotion) {
      drawFrame(0, false);
    } else {
      animId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(animId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      if (finePointer) {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerleave', onPointerLeave);
        document.removeEventListener('mouseleave', onPointerLeave);
      }
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden no-print"
      aria-hidden="true"
    >
      {/* Optical depth-of-field blur pushes the mesh cleanly behind foreground typography */}
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        style={{
          filter: 'blur(2px)',
          transform: 'scale(1.02)',
          opacity: 0.78,
        }}
      />
      {/* Gentle center reading-zone veil + outer vignette keep text effortlessly dominant */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 64% 58% at 50% 42%, var(--bg) 0%, transparent 72%, var(--bg) 100%)',
          opacity: 0.42,
        }}
      />
      {/* Interactive cursor spotlight (subtle sheen in Dark, delicate crimson tint in Light) */}
      <div
        ref={spotlightRef}
        className="fixed top-0 left-0 w-[540px] h-[540px] rounded-full pointer-events-none will-change-transform transition-opacity duration-300"
        style={{
          opacity: 0,
          background:
            theme === 'dark'
              ? 'radial-gradient(circle, rgba(255,255,255,0.052) 0%, rgba(255,255,255,0.022) 32%, rgba(255,255,255,0.006) 58%, rgba(255,255,255,0) 76%)'
              : 'radial-gradient(circle, rgba(var(--accent-rgb), 0.048) 0%, rgba(var(--accent-rgb), 0.018) 34%, rgba(var(--accent-rgb), 0) 70%)',
        }}
      />
    </div>
  );
});

NeuralMeshBackground.displayName = 'NeuralMeshBackground';

export default NeuralMeshBackground;
