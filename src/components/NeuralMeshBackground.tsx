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
 * Lightweight, depth-blurred monochrome neural mesh background.
 * Renders at 0.65x buffer scale and 30fps so intentionally soft ambient depth
 * costs minimal GPU/CPU while foreground scrolling stays 60fps smooth.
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
    // Intentional optical softness doesn't need 2x DPR; 0.65x cuts pixel fill by ~9x
    const BUFFER_SCALE = 0.65;
    const FRAME_INTERVAL_MS = 1000 / 30; // 30fps cap for slow ambient drift

    let animId = 0;
    let paused = document.hidden;
    let lastDrawTime = 0;

    const pointer = {
      x: -9999,
      y: -9999,
      smoothX: -9999,
      smoothY: -9999,
      active: false,
      spotVisible: false,
    };

    let smoothScrollY = window.scrollY;
    let targetScrollY = window.scrollY;

    const createNodes = (w: number, h: number): NeuralNode[] => {
      const isMobile = w < 768;
      const count = isMobile ? 18 : 34;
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
        // Compensate gentle drift speed for 30fps cadence
        const speed = (0.08 + Math.random() * 0.14) * z;
        const isHub = i % 6 === 0;

        nodes.push({
          x: (col + 0.15 + Math.random() * 0.7) * cellW,
          y: (row + 0.15 + Math.random() * 0.7) * cellH,
          z,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: (isHub ? 1.9 : 1.1) + z * 0.85,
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
      canvas.width = Math.max(1, Math.floor(width * BUFFER_SCALE));
      canvas.height = Math.max(1, Math.floor(height * BUFFER_SCALE));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(BUFFER_SCALE, 0, 0, BUFFER_SCALE, 0, 0);

      const targetCount = width < 768 ? 18 : 34;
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
      const shifted = n.y - smoothScrollY * 0.08 * n.z;
      const pad = 40;
      const span = height + pad * 2;
      return ((((shifted + pad) % span) + span) % span) - pad;
    };

    const spawnPulse = (adj: number[][], preferredFrom?: number) => {
      const maxPulses = width < 768 ? 2 : 4;
      if (pulses.length >= maxPulses) return;

      let fromIdx = preferredFrom;
      if (fromIdx === undefined) {
        const candidates: number[] = [];
        for (let i = 0; i < adj.length; i++) {
          if (adj[i].length > 0) candidates.push(i);
        }
        if (candidates.length === 0) return;
        fromIdx = candidates[Math.floor(Math.random() * candidates.length)];
      }
      const neighbors = adj[fromIdx];
      if (!neighbors || neighbors.length === 0) return;
      const toIdx = neighbors[Math.floor(Math.random() * neighbors.length)];

      for (const p of pulses) {
        if (p.from === fromIdx && p.to === toIdx) return;
      }

      pulses.push({
        from: fromIdx,
        to: toIdx,
        t: 0,
        speed: 0.011 + Math.random() * 0.008,
      });
    };

    const updateSpotlight = () => {
      if (!finePointer || !spotlightRef.current) return;
      if (pointer.active) {
        if (pointer.smoothX < -1000) {
          pointer.smoothX = pointer.x;
          pointer.smoothY = pointer.y;
        } else {
          pointer.smoothX += (pointer.x - pointer.smoothX) * 0.16;
          pointer.smoothY += (pointer.y - pointer.smoothY) * 0.16;
        }
        spotlightRef.current.style.transform = `translate3d(${(pointer.smoothX - 270).toFixed(1)}px, ${(pointer.smoothY - 270).toFixed(1)}px, 0)`;
        if (!pointer.spotVisible) {
          spotlightRef.current.style.opacity = '1';
          pointer.spotVisible = true;
        }
      } else if (pointer.spotVisible) {
        spotlightRef.current.style.opacity = '0';
        pointer.spotVisible = false;
      }
    };

    const drawFrame = (timestamp: number, animate: boolean) => {
      const isDark = themeRef.current === 'dark';
      const ink = meshInkRef.current;
      const maxDist = width < 768 ? 145 : 195;
      const maxDistSq = maxDist * maxDist;

      ctx.clearRect(0, 0, width, height);

      smoothScrollY += (targetScrollY - smoothScrollY) * 0.12;

      const nLen = nodes.length;
      const renderX = new Float32Array(nLen);
      const renderY = new Float32Array(nLen);
      const renderFocus = new Float32Array(nLen);
      const adj: number[][] = Array.from({ length: nLen }, () => []);

      const pointerRadius = 185;
      const pointerRadiusSq = pointerRadius * pointerRadius;

      for (let i = 0; i < nLen; i++) {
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
            n.activation *= 0.92;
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
              n.x += (dx / dist) * 0.07 * focus * n.z;
              n.y += (dy / dist) * 0.07 * focus * n.z;
            }
          }
        }

        renderX[i] = n.x;
        renderY[i] = ry;
        renderFocus[i] = focus;
      }

      // Draw recessed synapse edges
      ctx.lineCap = 'round';
      for (let i = 0; i < nLen; i++) {
        const a = nodes[i];
        const ax = renderX[i];
        const ay = renderY[i];
        const af = renderFocus[i];

        for (let j = i + 1; j < nLen; j++) {
          const b = nodes[j];
          if (Math.abs(a.z - b.z) > 0.48) continue;

          const dx = ax - renderX[j];
          const dy = ay - renderY[j];
          const distSq = dx * dx + dy * dy;
          if (distSq > maxDistSq) continue;

          const dist = Math.sqrt(distSq);
          const prox = 1 - dist / maxDist;
          const depthWeight = 0.45 + (a.z + b.z) * 0.275;
          const focusBoost = (af > renderFocus[j] ? af : renderFocus[j]) * (isDark ? 0.07 : 0.055);
          const actBoost = (a.activation > b.activation ? a.activation : b.activation) * 0.05;

          const alpha =
            prox * prox * depthWeight * (isDark ? 0.1 : 0.085) +
            focusBoost * prox +
            actBoost * prox;

          if (alpha > 0.008) {
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(renderX[j], renderY[j]);
            ctx.strokeStyle = `rgba(${ink}, ${Math.min(alpha, isDark ? 0.18 : 0.14)})`;
            ctx.lineWidth = 0.7 + depthWeight * 0.35;
            ctx.stroke();

            adj[i].push(j);
            adj[j].push(i);
          }
        }
      }

      // Gentle, infrequent synaptic pulses
      if (animate) {
        const spawnInterval = width < 768 ? 1800 : 1200;
        if (timestamp - lastPulseSpawn > spawnInterval) {
          spawnPulse(adj);
          lastPulseSpawn = timestamp;
        }

        const nextPulses: SynapsePulse[] = [];
        for (const pulse of pulses) {
          pulse.t += pulse.speed;
          const ax = renderX[pulse.from];
          const ay = renderY[pulse.from];
          const bx = renderX[pulse.to];
          const by = renderY[pulse.to];

          const dx = bx - ax;
          const dy = by - ay;
          if (dx * dx + dy * dy > maxDistSq * 1.4) continue;

          if (pulse.t >= 1) {
            nodes[pulse.to].activation = 0.65;
            if (Math.random() < 0.25) {
              spawnPulse(adj, pulse.to);
            }
            continue;
          }

          const headX = ax + dx * pulse.t;
          const headY = ay + dy * pulse.t;
          const tailT = Math.max(0, pulse.t - 0.24);
          const tailX = ax + dx * tailT;
          const tailY = ay + dy * tailT;

          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(headX, headY);
          ctx.strokeStyle = `rgba(${ink}, ${isDark ? 0.28 : 0.22})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(headX, headY, 1.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${ink}, ${isDark ? 0.42 : 0.32})`;
          ctx.fill();

          nextPulses.push(pulse);
        }
        pulses = nextPulses;
      }

      // Soft recessed neural nodes
      const timeSec = timestamp * 0.0009;
      for (let i = 0; i < nLen; i++) {
        const n = nodes[i];
        const px = renderX[i];
        const py = renderY[i];
        const breathe = animate ? 0.88 + Math.sin(timeSec + n.phase) * 0.12 : 1;
        const baseAlpha = (isDark ? 0.1 + n.z * 0.18 : 0.08 + n.z * 0.15) * breathe;
        const alpha = Math.min(baseAlpha + renderFocus[i] * 0.22 + n.activation * 0.18, 0.48);

        if (n.isHub || n.activation > 0.2) {
          const ringAlpha = n.isHub
            ? Math.min(alpha * 0.38 + n.activation * 0.15, 0.24)
            : n.activation * 0.18;
          ctx.beginPath();
          ctx.arc(px, py, n.radius + 3.8 + n.activation * 2.2, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${ink}, ${ringAlpha})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(px, py, n.radius + n.activation * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${ink}, ${alpha})`;
        ctx.fill();
      }
    };

    const tick = (timestamp: number) => {
      if (!paused) {
        updateSpotlight();
        if (timestamp - lastDrawTime >= FRAME_INTERVAL_MS) {
          lastDrawTime = timestamp;
          drawFrame(timestamp, true);
        }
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
      resizeTimer = window.setTimeout(resize, 150);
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
      {/* Low-cost 0.65x scaled canvas with gentle optical softness */}
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        style={{
          filter: 'blur(1.2px)',
          transform: 'translateZ(0) scale(1.02)',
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
      {/* Interactive cursor spotlight (GPU-composited transform, zero canvas overdraw) */}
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
