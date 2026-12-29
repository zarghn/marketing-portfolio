"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

export interface ParticleHeadlineHandle {
  scatter: () => void;
  renderFrame: (scrollTop: number, viewportHeight: number, dt: number) => void;
  invalidateSize: () => void;
}

interface Particle {
  tx: number;
  ty: number;
  x: number;
  y: number;
  spriteIndex: number;
  speed: number;
}

interface DigitSprite {
  canvas: HTMLCanvasElement;
  size: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const ParticleHeadline = forwardRef<ParticleHeadlineHandle, { reducedMotion: boolean }>(
  function ParticleHeadline({ reducedMotion }, ref) {
    const boxRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const stateRef = useRef<{
      parts: Particle[];
      sprites: DigitSprite[];
      ghost: HTMLCanvasElement | null;
      builtW: number;
      builtH: number;
      fx: number;
      fy: number;
      active: boolean;
      lastScrollTop: number;
    }>({
      parts: [],
      sprites: [],
      ghost: null,
      builtW: 0,
      builtH: 0,
      fx: -999,
      fy: -999,
      active: true,
      lastScrollTop: -1,
    });

    const buildParticles = (w: number, h: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const fg = canvas.getContext("2d");
      if (!fg) return;

      const s = stateRef.current;
      s.builtW = w;
      s.builtH = h;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      fg.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const g = off.getContext("2d")!;
      const fontFamily = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
      const baseFace = `800 100px ${fontFamily}`;
      g.font = baseFace;

      const lines = w < 480 && h > 210 ? ["NOISE", "IN.", "BRAND", "OUT."] : ["NOISE IN.", "BRAND OUT."];
      const widest = Math.max(...lines.map((l) => g.measureText(l).width)) || 1;
      const size = Math.min((100 * w * (w < 600 ? 0.9 : 0.96)) / widest, h / lines.length);

      g.font = baseFace.replace("100px", `${size}px`);
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "#fff";
      lines.forEach((line, idx) => {
        g.fillText(line, w / 2, h / 2 + (idx - (lines.length - 1) / 2) * size * 0.88);
      });

      const pixels = g.getImageData(0, 0, w, h).data;
      const stepPx = Math.max(5.5, size / 18);
      const px = stepPx * 1.35;

      const sprites: DigitSprite[] = [];
      ["#eef3f5", "#a9d0bc"].forEach((color) => {
        for (let d = 0; d < 10; d++) {
          const sp = document.createElement("canvas");
          const side = Math.ceil(px * dpr * 1.2);
          sp.width = side;
          sp.height = side;
          const sg = sp.getContext("2d")!;
          sg.font = `800 ${px * dpr}px "IBM Plex Mono", ui-monospace, monospace`;
          sg.textAlign = "center";
          sg.textBaseline = "middle";
          sg.fillStyle = color;
          sg.fillText(String(d), side / 2, side / 2);
          sprites.push({ canvas: sp, size: side / dpr });
        }
      });

      const parts: Particle[] = [];
      for (let y = stepPx / 2; y < h; y += stepPx) {
        for (let x = stepPx / 2; x < w; x += stepPx) {
          if (pixels[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 140) {
            parts.push({
              tx: x,
              ty: y,
              x: Math.random() * w,
              y: Math.random() * h,
              spriteIndex: Math.floor(Math.random() * 10) + (Math.random() < 0.24 ? 10 : 0),
              speed: 2.8 + Math.random() * 3.8,
            });
          }
        }
      }

      s.ghost = off;
      s.sprites = sprites;
      s.parts = parts;
      s.active = true;
    };

    useEffect(() => {
      if (!document.fonts?.ready) return;
      document.fonts.ready.then(() => {
        stateRef.current.builtW = 0;
        stateRef.current.active = true;
      });
    }, []);

    useImperativeHandle(ref, () => ({
      scatter() {
        const s = stateRef.current;
        const w = s.builtW || 600;
        const h = s.builtH || 240;
        s.parts.forEach((p) => {
          p.x = Math.random() * w;
          p.y = Math.random() * h;
        });
        s.active = true;
      },
      invalidateSize() {
        stateRef.current.builtW = 0;
        stateRef.current.active = true;
      },
      renderFrame(scrollTop, viewportHeight, dt) {
        if (scrollTop >= viewportHeight) return;
        const box = boxRef.current;
        const canvas = canvasRef.current;
        if (!box || !canvas) return;
        const fg = canvas.getContext("2d");
        if (!fg) return;

        const w = box.clientWidth;
        const h = box.clientHeight;
        if (!w || !h) return;

        const s = stateRef.current;
        if (w !== s.builtW || h !== s.builtH) {
          buildParticles(w, h);
        }

        if (!s.active && scrollTop === s.lastScrollTop) return;
        s.lastScrollTop = scrollTop;

        const gone = reducedMotion ? 0 : clamp01(scrollTop / (viewportHeight * 0.75));
        const burst = gone * gone;

        fg.clearRect(0, 0, w, h);
        if (s.ghost) {
          fg.globalAlpha = (w < 700 ? 0.68 : 0.42) * Math.max(0, 1 - gone * 2.2);
          fg.drawImage(s.ghost, 0, 0, w, h);
        }

        fg.globalAlpha = 1 - gone * 0.7;
        let maxMove = 0;
        const pointerNear = s.fx > -900;

        for (let i = 0; i < s.parts.length; i++) {
          const p = s.parts[i];
          if (reducedMotion) {
            p.x = p.tx;
            p.y = p.ty;
          } else {
            const k = 1 - Math.exp(-p.speed * dt);
            const nx = p.x + (p.tx - p.x) * k;
            const ny = p.y + (p.ty - p.y) * k;
            maxMove = Math.max(maxMove, Math.abs(nx - p.x), Math.abs(ny - p.y));
            p.x = nx;
            p.y = ny;

            if (pointerNear) {
              const dx = p.x - s.fx;
              const dy = p.y - s.fy;
              const d2 = dx * dx + dy * dy;
              if (d2 < 8100) {
                const dist = Math.sqrt(d2) || 1;
                const push = (90 - dist) * 0.22 * Math.min(2, dt * 60);
                p.x += (dx / dist) * push;
                p.y += (dy / dist) * push;
                maxMove = 1;
              }
            }
          }

          const sprite = s.sprites[p.spriteIndex];
          if (!sprite) continue;
          const ox = burst > 0 ? Math.cos(i * 2.4) * burst * (120 + (i % 260)) : 0;
          const oy = burst > 0 ? Math.sin(i * 2.4) * burst * (80 + (i % 190)) : 0;
          fg.drawImage(
            sprite.canvas,
            p.x - sprite.size / 2 + ox,
            p.y - sprite.size / 2 + oy,
            sprite.size,
            sprite.size
          );
        }

        fg.globalAlpha = 1;
        if (!pointerNear && maxMove < 0.08) {
          s.active = false;
        }
      },
    }));

    return (
      <div
        ref={boxRef}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          stateRef.current.fx = e.clientX - rect.left;
          stateRef.current.fy = e.clientY - rect.top;
          stateRef.current.active = true;
        }}
        onPointerLeave={() => {
          stateRef.current.fx = -999;
          stateRef.current.fy = -999;
          stateRef.current.active = true;
        }}
        onPointerCancel={() => {
          stateRef.current.fx = -999;
          stateRef.current.fy = -999;
          stateRef.current.active = true;
        }}
        className="relative min-h-[130px] flex-[1_1_155px] touch-pan-y sm:min-h-[170px] sm:flex-[1_1_220px]"
      >
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      </div>
    );
  }
);
