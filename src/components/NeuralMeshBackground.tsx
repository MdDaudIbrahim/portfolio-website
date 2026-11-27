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
  activation: number; // 0..1 glow when receiving a synaptic pulse
}

interface SynapsePulse {
  from: number;
  to: number;
  t: number; // 0..1 progress along edge
  speed: number;
}

/**
 * Refined monochrome 3D-projected neural mesh background.
 * Pure black & white (adapts cleanly to dark and light themes),
 * zero external dependencies, DPR-aware, pauses on hidden tab,
 * and respects prefers-reduced-motion.
 */
const NeuralMeshBackground = memo(() => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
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
      active: false,
    };

    let smoothScrollY = window.scrollY;
    let targetScrollY = window.scrollY;

    const createNodes = (w: number, h: number): NeuralNode[] => {
      const isMobile = w < 768;
      const count = isMobile ? 34 : 66;
      const nodes: NeuralNode[] = [];

      // Stratified jittered distribution so nodes never clump in one corner
      const cols = Math.ceil(Math.sqrt(count * (w / Math.max(h, 1))));
      const rows = Math.ceil(count / cols);
      const cellW = w / cols;
      const cellH = h / rows;

      for (let i = 0; i < count; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const z = 0.32 + Math.random() * 0.68;
        const angle = Math.random() * Math.PI * 2;
        const speed = (0.07 + Math.random() * 0.14) * z;
        const isHub = i % 6 === 0;

        nodes.push({
          x: (col + 0.15 + Math.random() * 0.7) * cellW,
          y: (row + 0.15 + Math.random() * 0.7) * cellH,
          z,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: (isHub ? 1.9 : 1.05) + z * 0.95,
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

      const targetCount = width < 768 ? 34 : 66;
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
      const shifted = n.y - smoothScrollY * 0.12 * n.z;
      const pad = 40;
      const span = height + pad * 2;
      return ((((shifted + pad) % span) + span) % span) - pad;
    };

    const spawnPulse = (adj: Map<number, number[]>, preferredFrom?: number) => {
      const maxPulses = width < 768 ? 5 : 11;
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

      // Avoid duplicating an active edge pulse
      if (pulses.some((p) => p.from === fromIdx && p.to === toIdx)) return;

      pulses.push({
        from: fromIdx,
        to: toIdx,
        t: 0,
        speed: 0.0085 + Math.random() * 0.0065,
      });
    };

    const drawFrame = (timestamp: number, animate: boolean) => {
      const isDark = themeRef.current === 'dark';
      const ink = isDark ? '255, 255, 255' : '15, 15, 15';
      const maxDist = width < 768 ? 132 : 168;
      const maxDistSq = maxDist * maxDist;

      ctx.clearRect(0, 0, width, height);

      // Smoothly ease scroll parallax
      smoothScrollY += (targetScrollY - smoothScrollY) * 0.08;

      // Subtle cursor atmospheric spotlight (monochrome only)
      if (finePointer && pointer.active) {
        const spot = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          280
        );
        spot.addColorStop(0, `rgba(${ink}, ${isDark ? 0.045 : 0.032})`);
        spot.addColorStop(0.55, `rgba(${ink}, ${isDark ? 0.015 : 0.01})`);
        spot.addColorStop(1, `rgba(${ink}, 0)`);
        ctx.fillStyle = spot;
        ctx.fillRect(pointer.x - 280, pointer.y - 280, 560, 560);
      }

      // Compute rendered coordinates + update drift
      const renderPos: Array<{ x: number; y: number; focus: number }> = new Array(nodes.length);
      const pointerRadius = 205;
      const pointerRadiusSq = pointerRadius * pointerRadius;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (animate) {
          n.x += n.vx;
          n.y += n.vy;

          // Seamless edge wrapping
          const pad = 36;
          if (n.x < -pad) n.x = width + pad;
          if (n.x > width + pad) n.x = -pad;
          if (n.y < -pad) n.y = height + pad;
          if (n.y > height + pad) n.y = -pad;

          // Decay neuron activation glow smoothly
          if (n.activation > 0.005) {
            n.activation *= 0.94;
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
            // Very gentle cursor gravity so field feels subtly alive
            if (animate && dist > 18) {
              n.x += (dx / dist) * 0.09 * focus * n.z;
              n.y += (dy / dist) * 0.09 * focus * n.z;
            }
          }
        }

        renderPos[i] = { x: n.x, y: ry, focus };
      }

      // Build synapse edges & draw connections
      const adj = new Map<number, number[]>();
      ctx.lineCap = 'round';

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const pa = renderPos[i];

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          // Depth coherence keeps 3D layers clean instead of messy flat spiderwebs
          if (Math.abs(a.z - b.z) > 0.44) continue;

          const pb = renderPos[j];
          const dx = pa.x - pb.x;
          const dy = pa.y - pb.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > maxDistSq) continue;

          const dist = Math.sqrt(distSq);
          const prox = Math.pow(1 - dist / maxDist, 1.35);
          const depthWeight = 0.45 + ((a.z + b.z) * 0.5) * 0.55;
          const focusBoost = Math.max(pa.focus, pb.focus) * (isDark ? 0.16 : 0.12);
          const actBoost = Math.max(a.activation, b.activation) * 0.14;

          const alpha =
            prox * depthWeight * (isDark ? 0.16 : 0.13) + focusBoost * prox + actBoost * prox;

          if (alpha > 0.008) {
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.lineTo(pb.x, pb.y);
            ctx.strokeStyle = `rgba(${ink}, ${Math.min(alpha, isDark ? 0.36 : 0.28)})`;
            ctx.lineWidth = (0.55 + depthWeight * 0.45) * (1 + Math.max(pa.focus, pb.focus) * 0.35);
            ctx.stroke();

            // Record adjacency for neural signal pulses
            if (!adj.has(i)) adj.set(i, []);
            if (!adj.has(j)) adj.set(j, []);
            adj.get(i)!.push(j);
            adj.get(j)!.push(i);
          }
        }
      }

      // Delicate cursor attention filaments (capped to nearest 5 nodes)
      if (finePointer && pointer.active) {
        const nearest: Array<{ idx: number; focus: number }> = [];
        for (let i = 0; i < renderPos.length; i++) {
          if (renderPos[i].focus > 0.12) {
            nearest.push({ idx: i, focus: renderPos[i].focus });
          }
        }
        nearest.sort((a, b) => b.focus - a.focus);
        const top = nearest.slice(0, 5);
        for (const item of top) {
          const p = renderPos[item.idx];
          ctx.beginPath();
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = `rgba(${ink}, ${item.focus * (isDark ? 0.22 : 0.16)})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }

      // Spawn & animate synaptic signal pulses traveling along active neural edges
      if (animate) {
        const spawnInterval = width < 768 ? 780 : 420;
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
          // Drop pulse if nodes drifted too far apart
          if (dx * dx + dy * dy > maxDistSq * 1.4) continue;

          if (pulse.t >= 1) {
            nodes[pulse.to].activation = 1;
            // Occasionally propagate the signal forward one hop
            if (Math.random() < 0.45) {
              spawnPulse(adj, pulse.to);
            }
            continue;
          }

          const headX = pa.x + dx * pulse.t;
          const headY = pa.y + dy * pulse.t;
          const tailT = Math.max(0, pulse.t - 0.22);
          const tailX = pa.x + dx * tailT;
          const tailY = pa.y + dy * tailT;

          const grad = ctx.createLinearGradient(tailX, tailY, headX, headY);
          grad.addColorStop(0, `rgba(${ink}, 0)`);
          grad.addColorStop(1, `rgba(${ink}, ${isDark ? 0.72 : 0.56})`);

          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(headX, headY);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.35;
          ctx.stroke();

          // Crisp pulse head
          ctx.beginPath();
          ctx.arc(headX, headY, 1.85, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${ink}, ${isDark ? 0.92 : 0.75})`;
          ctx.fill();

          nextPulses.push(pulse);
        }
        pulses = nextPulses;
      }

      // Render neural nodes + subtle hub rings
      const timeSec = timestamp * 0.0012;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const p = renderPos[i];
        const breathe = animate ? 0.85 + Math.sin(timeSec + n.phase) * 0.15 : 1;
        const baseAlpha = (isDark ? 0.18 + n.z * 0.34 : 0.14 + n.z * 0.28) * breathe;
        const alpha = Math.min(baseAlpha + p.focus * 0.35 + n.activation * 0.42, 0.95);

        // Hub neuron outer micro-ring (or when receiving signal pulse)
        if (n.isHub || n.activation > 0.15) {
          const ringAlpha = n.isHub
            ? Math.min(alpha * 0.36 + n.activation * 0.32, 0.55)
            : n.activation * 0.42;
          const ringRadius = n.radius + 3.6 + n.activation * 3.2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, ringRadius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${ink}, ${ringAlpha})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }

        // Core node dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, n.radius + n.activation * 0.85, 0, Math.PI * 2);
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
      <canvas ref={canvasRef} className="block w-full h-full" />
      {/* Subtle monochrome vignette keeps center copy crisp while letting margins breathe */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 40%, transparent 35%, var(--bg) 100%)',
          opacity: 0.45,
        }}
      />
    </div>
  );
});

NeuralMeshBackground.displayName = 'NeuralMeshBackground';

export default NeuralMeshBackground;
