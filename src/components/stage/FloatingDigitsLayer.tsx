"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import type { DigitAnchor } from "@/lib/three/sceneController";

export interface FloatingDigitsHandle {
  project: (
    camera: THREE.PerspectiveCamera,
    width: number,
    height: number,
    timeSec: number,
    fade: number,
    scaleFactor: number
  ) => void;
  resetAll: () => void;
}

interface FloatingDigitsLayerProps {
  anchors: DigitAnchor[];
  values: number[];
  collectedIds: Set<number>;
  reducedMotion: boolean;
  hiddenByIntro: boolean;
  onCollect: (id: number, px: number, py: number, btnEl: HTMLButtonElement) => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const FloatingDigitsLayer = forwardRef<FloatingDigitsHandle, FloatingDigitsLayerProps>(
  function FloatingDigitsLayer(
    { anchors, values, collectedIds, reducedMotion, hiddenByIntro, onCollect },
    ref
  ) {
    const layerRef = useRef<HTMLDivElement>(null);
    const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const coordsRef = useRef<Array<{ x: number; y: number }>>(
      anchors.map(() => ({ x: 0, y: 0 }))
    );
    const tmpVec = useRef(new THREE.Vector3());

    useImperativeHandle(ref, () => ({
      project(camera, width, height, timeSec, fade, scaleFactor) {
        const layer = layerRef.current;
        if (!layer) return;

        if (fade <= 0.005) {
          layer.style.visibility = "hidden";
          return;
        }
        layer.style.visibility = "visible";

        const scaleBase = Math.min(height, 900) / 760;
        const interactive = fade > 0.25 ? "auto" : "none";
        const v = tmpVec.current;

        for (let i = 0; i < anchors.length; i++) {
          const btn = btnRefs.current[i];
          if (!btn || btn.classList.contains("got")) continue;

          const a = anchors[i];
          v.set(
            a.pos.x,
            a.pos.y + (reducedMotion ? 0 : Math.sin(timeSec * a.speed + a.phase) * 0.07),
            a.pos.z + (reducedMotion ? 0 : Math.cos(timeSec * a.speed * 0.8 + a.phase) * 0.05)
          );

          const dist = camera.position.distanceTo(v) / scaleFactor;
          v.project(camera);

          const behind = v.z > 1;
          const px = (v.x * 0.5 + 0.5) * width;
          const py = (-v.y * 0.5 + 0.5) * height;
          coordsRef.current[i] = { x: px, y: py };

          const sc = Math.max(0.6, Math.min(1.28, ((110 / dist) * scaleBase) / 28));
          const op = behind ? 0 : (0.5 + 0.5 * clamp01(1 - (dist - 4.5) / 5)) * fade;

          btn.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) translate(-50%,-50%) scale(${sc.toFixed(3)})`;
          btn.style.opacity = op.toFixed(2);
          btn.style.pointerEvents = interactive;
        }
      },
      resetAll() {
        btnRefs.current.forEach((btn) => {
          if (btn) btn.classList.remove("got");
        });
      },
    }));

    const spawnRipple = (x: number, y: number) => {
      if (reducedMotion || !layerRef.current) return;
      const dot = document.createElement("span");
      dot.className = "digit-ripple";
      dot.style.left = `${x}px`;
      dot.style.top = `${y}px`;
      layerRef.current.appendChild(dot);
      window.setTimeout(() => dot.remove(), 580);
    };

    return (
      <div
        ref={layerRef}
        className={`pointer-events-none absolute inset-0 z-[2] transition-opacity duration-[1500ms] ${
          hiddenByIntro ? "opacity-0" : "opacity-100"
        }`}
      >
        {anchors.map((anchor, index) => {
          const val = values[index] ?? 0;
          const isGot = collectedIds.has(anchor.id);

          return (
            <button
              key={anchor.id}
              ref={(el) => {
                btnRefs.current[index] = el;
              }}
              type="button"
              aria-label={`Sort number ${val}`}
              onClick={(e) => {
                const { x, y } = coordsRef.current[index] ?? { x: 0, y: 0 };
                spawnRipple(x, y);
                onCollect(anchor.id, x, y, e.currentTarget);
              }}
              className={`digit-btn cursor-pointer border-0 bg-transparent font-mono font-semibold text-white focus-visible:rounded-full focus-visible:outline-1 focus-visible:outline-glow focus-visible:-outline-offset-4 ${
                isGot ? "got" : ""
              }`}
            >
              <span>{val}</span>
            </button>
          );
        })}
      </div>
    );
  }
);
