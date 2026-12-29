"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { STAGE_CAPTIONS } from "@/data/marketing";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import {
  OfficeSceneController,
  type DigitAnchor,
  type StageFrameState,
} from "@/lib/three/sceneController";
import {
  FloatingDigitsLayer,
  type FloatingDigitsHandle,
} from "./stage/FloatingDigitsLayer";
import { StageHud } from "./stage/StageHud";
import { PortfolioOverlay } from "./portfolio/PortfolioOverlay";

const TOTAL_TARGET = 10;
const FLOATING_COUNT = 14;

function captionForCount(n: number): string {
  let text = STAGE_CAPTIONS[0][1];
  for (const [threshold, line] of STAGE_CAPTIONS) {
    if (n >= threshold) text = line;
  }
  return text;
}

export function RefinementExperience() {
  const reducedMotion = useReducedMotion();

  const stageRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);
  const controllerRef = useRef<OfficeSceneController | null>(null);
  const digitsRef = useRef<FloatingDigitsHandle>(null);

  const [introActive, setIntroActive] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);
  const [portfolioOpen, setPortfolioOpen] = useState(false);
  const [portfolioOpacity, setPortfolioOpacity] = useState(0);

  const [hudState, setHudState] = useState({
    hideBottomHud: false,
    showScrollCue: false,
    showEnterButton: false,
  });

  // Mini-game state
  const [sortedCount, setSortedCount] = useState(0);
  const [hintDismissed, setHintDismissed] = useState(false);
  const [caption, setCaption] = useState(STAGE_CAPTIONS[0][1]);
  const [captionSwapping, setCaptionSwapping] = useState(false);
  const [collectedIds, setCollectedIds] = useState<Set<number>>(() => new Set());
  // Deterministic seed for SSR hydration; randomized on subsequent spawns
  const [digitValues, setDigitValues] = useState<number[]>([
    3, 8, 1, 7, 4, 9, 2, 6, 0, 5, 8, 3, 7, 2,
  ]);

  const roundRef = useRef(0);
  const sortedRef = useRef(0);
  const portfolioOpenRef = useRef(false);
  const lastCaptionRef = useRef(STAGE_CAPTIONS[0][1]);

  const anchors = useMemo<DigitAnchor[]>(
    () =>
      Array.from({ length: FLOATING_COUNT }, (_, id) => ({
        id,
        pos: new THREE.Vector3(),
        phase: ((id * 2.39996) % (Math.PI * 2)),
        speed: 0.52 + ((id * 0.17) % 0.58),
      })),
    []
  );

  const openPortfolio = useCallback(() => {
    if (portfolioOpenRef.current) return;
    portfolioOpenRef.current = true;
    setPortfolioOpen(true);
    controllerRef.current?.setPortfolioOpen(true);
    if (!controllerRef.current) {
      setPortfolioOpacity(1);
    }
  }, []);

  const closePortfolio = useCallback(() => {
    if (!portfolioOpenRef.current) return;
    portfolioOpenRef.current = false;
    setPortfolioOpen(false);
    controllerRef.current?.setPortfolioOpen(false);
    if (!controllerRef.current) {
      setPortfolioOpacity(0);
    } else {
      openBtnRef.current?.focus({ preventScroll: true });
    }
  }, []);

  // Intro fade-in
  useEffect(() => {
    const timer = window.setTimeout(() => setIntroActive(false), reducedMotion ? 0 : 1200);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  // Mount Three.js controller once
  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    let ctrl: OfficeSceneController | null = null;
    try {
      ctrl = new OfficeSceneController(container, {
        onOpenPortfolio: openPortfolio,
        onFrameState: (state: StageFrameState) => {
          setPortfolioOpacity((prev) =>
            Math.abs(prev - state.portfolioAlpha) > 0.004 ? state.portfolioAlpha : prev
          );
          setHudState((prev) =>
            prev.hideBottomHud === state.hideBottomHud &&
            prev.showScrollCue === state.showScrollCue &&
            prev.showEnterButton === state.showEnterButton
              ? prev
              : {
                  hideBottomHud: state.hideBottomHud,
                  showScrollCue: state.showScrollCue,
                  showEnterButton: state.showEnterButton,
                }
          );
        },
        onProjectDigits: (camera, w, h, t, fade, scaleFactor) => {
          digitsRef.current?.project(camera, w, h, t, fade, scaleFactor);
        },
      });
    } catch {
      setWebglFailed(true);
      setIntroActive(false);
      return;
    }

    controllerRef.current = ctrl;
    anchors.forEach((a) => ctrl!.placeRandomDigit(a));

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        ctrl?.resize();
        anchors.forEach((a) => ctrl?.placeRandomDigit(a));
      }, 120);
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      ctrl?.dispose();
      controllerRef.current = null;
    };
  }, [anchors, openPortfolio]);

  useEffect(() => {
    controllerRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  // Global wheel, touch & keyboard controls for the 3D approach journey
  useEffect(() => {
    let touchPrevY: number | null = null;

    const onWheel = (e: WheelEvent) => {
      if (portfolioOpenRef.current) return;
      const ctrl = controllerRef.current;
      if (!ctrl) return;
      e.preventDefault();
      if (ctrl.isReadyToEnter() && e.deltaY > 0) {
        openPortfolio();
        return;
      }
      ctrl.nudgeScroll(e.deltaY * 0.0006);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (portfolioOpenRef.current) return;
      touchPrevY = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (portfolioOpenRef.current || touchPrevY == null) return;
      const ctrl = controllerRef.current;
      if (!ctrl) return;
      const y = e.touches[0].clientY;
      const dy = touchPrevY - y;
      if (Math.abs(dy) < 2) return;
      if (ctrl.isReadyToEnter() && dy > 8) {
        openPortfolio();
        touchPrevY = y;
        return;
      }
      ctrl.nudgeScroll(dy * 0.0016);
      touchPrevY = y;
      e.preventDefault();
    };

    const onTouchEnd = () => {
      touchPrevY = null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (portfolioOpenRef.current) {
        if (e.key === "Escape") closePortfolio();
        return;
      }
      const ctrl = controllerRef.current;
      if (!ctrl) return;
      const target = e.target as HTMLElement | null;
      const isInteractive = target?.tagName === "BUTTON" || target?.tagName === "A";

      if (e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !isInteractive)) {
        e.preventDefault();
        ctrl.nudgeScroll(0.08);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        ctrl.nudgeScroll(-0.08);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [openPortfolio, closePortfolio]);

  const handleCollectDigit = useCallback(
    (id: number, _px: number, _py: number, btnEl: HTMLButtonElement) => {
      if (sortedRef.current >= TOTAL_TARGET || btnEl.classList.contains("got")) return;

      btnEl.classList.add("got");
      setHintDismissed(true);

      // Pull the clicked digit smoothly into the top-right counter
      const cr = countRef.current?.getBoundingClientRect();
      const sr = stageRef.current?.getBoundingClientRect();
      if (cr && sr) {
        btnEl.style.transform = `translate3d(${cr.left - sr.left + cr.width / 2}px,${cr.top - sr.top + cr.height / 2}px,0) translate(-50%,-50%) scale(0.45)`;
      }

      controllerRef.current?.jumpMonitorCluster();

      const nextCount = sortedRef.current + 1;
      sortedRef.current = nextCount;
      setSortedCount(nextCount);

      const nextCaption = captionForCount(nextCount);
      if (nextCaption !== lastCaptionRef.current) {
        lastCaptionRef.current = nextCaption;
        setCaptionSwapping(true);
        window.setTimeout(() => {
          setCaption(nextCaption);
          setCaptionSwapping(false);
        }, reducedMotion ? 0 : 320);
      }

      if (nextCount >= TOTAL_TARGET) {
        setCollectedIds(new Set(anchors.map((a) => a.id)));
        return;
      }

      setCollectedIds((prev) => new Set(prev).add(id));
      const activeRound = roundRef.current;

      window.setTimeout(() => {
        if (sortedRef.current >= TOTAL_TARGET || activeRound !== roundRef.current) return;
        const anchor = anchors[id];
        if (anchor) controllerRef.current?.placeRandomDigit(anchor);
        setDigitValues((prev) => {
          const copy = [...prev];
          copy[id] = Math.floor(Math.random() * 10);
          return copy;
        });
        btnEl.classList.remove("got");
        setCollectedIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }, 850);
    },
    [anchors, reducedMotion]
  );

  const handleRestartShift = useCallback(() => {
    roundRef.current += 1;
    sortedRef.current = 0;
    setSortedCount(0);
    setCollectedIds(new Set());
    setDigitValues(Array.from({ length: FLOATING_COUNT }, () => Math.floor(Math.random() * 10)));
    anchors.forEach((a) => controllerRef.current?.placeRandomDigit(a));
    digitsRef.current?.resetAll();

    const initialCaption = STAGE_CAPTIONS[0][1];
    lastCaptionRef.current = initialCaption;
    setCaption(initialCaption);
  }, [anchors]);

  return (
    <div
      ref={stageRef}
      className="relative h-full w-full overflow-hidden bg-floor"
    >
      <div className="stage-vignette pointer-events-none absolute inset-0 z-[1]" aria-hidden="true" />
      <div className="stage-grain pointer-events-none absolute inset-0 z-[1]" aria-hidden="true" />
      <div className="letterbox pointer-events-none absolute inset-x-0 top-0 z-[2] bg-black" aria-hidden="true" />
      <div className="letterbox pointer-events-none absolute inset-x-0 bottom-0 z-[2] bg-black" aria-hidden="true" />

      <div inert={portfolioOpen || undefined} className="contents">
        <FloatingDigitsLayer
          ref={digitsRef}
          anchors={anchors}
          values={digitValues}
          collectedIds={collectedIds}
          reducedMotion={reducedMotion}
          hiddenByIntro={introActive}
          onCollect={handleCollectDigit}
        />

        <StageHud
          introActive={introActive}
          sortedCount={sortedCount}
          totalCount={TOTAL_TARGET}
          hintDismissed={hintDismissed}
          caption={caption}
          captionSwapping={captionSwapping}
          shiftComplete={sortedCount >= TOTAL_TARGET}
          hideBottomHud={hudState.hideBottomHud}
          showScrollCue={hudState.showScrollCue}
          showEnterButton={hudState.showEnterButton}
          webglFailed={webglFailed}
          countRef={countRef}
          openBtnRef={openBtnRef}
          onRestartShift={handleRestartShift}
          onWalkIn={() => controllerRef.current?.walkIntoMonitor()}
          onOpenDirect={openPortfolio}
        />
      </div>

      <PortfolioOverlay
        open={portfolioOpen}
        opacity={portfolioOpacity}
        reducedMotion={reducedMotion}
        onClose={closePortfolio}
      />
    </div>
  );
}
