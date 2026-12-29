"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import {
  CAREER_ROLES,
  HERO_BINS,
  PROOF_ITEMS,
  RIBBON_BACK,
  RIBBON_FRONT,
} from "@/data/marketing";
import { cn } from "@/lib/cn";
import { ParticleHeadline, type ParticleHeadlineHandle } from "./ParticleHeadline";
import { ScrollStory } from "./ScrollStory";
import { ProofCarousel } from "./ProofCarousel";
import { GrowthPillars } from "./GrowthPillars";
import { MarketingPlaybook } from "./MarketingPlaybook";
import { CareerElevator } from "./CareerElevator";
import { ContactFooter } from "./ContactFooter";

interface PortfolioOverlayProps {
  open: boolean;
  opacity: number;
  reducedMotion: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  { id: "why", label: "Why me" },
  { id: "skills", label: "Strategy" },
  { id: "playbook", label: "Playbook" },
  { id: "work", label: "Experience" },
  { id: "contact", label: "Contact" },
] as const;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function PortfolioOverlay({
  open,
  opacity,
  reducedMotion,
  onClose,
}: PortfolioOverlayProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const progRef = useRef<HTMLSpanElement>(null);
  const ribbonBackRef = useRef<HTMLDivElement>(null);
  const ribbonFrontRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<ParticleHeadlineHandle>(null);

  const storyRef = useRef<HTMLElement>(null);
  const proofRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const countNumRef = useRef<HTMLElement>(null);
  const yearTrackRef = useRef<HTMLDivElement>(null);
  const floorRefs = useRef<Array<HTMLElement | null>>([]);
  const lenisRef = useRef<Lenis | null>(null);

  const [activeNav, setActiveNav] = useState<string>("");
  const [activeStep, setActiveStep] = useState(0);
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeFloor, setActiveFloor] = useState(0);
  const [openedFloors, setOpenedFloors] = useState<Set<number>>(() => new Set());
  const [highlightedPillar, setHighlightedPillar] = useState<number | null>(null);
  const [highlightedJobId, setHighlightedJobId] = useState<string | null>(null);

  // Cached DOM geometry avoids per-frame reflows during scroll
  const metricsRef = useRef({
    vh: 700,
    vw: 1000,
    maxScroll: 1,
    navTops: new Map<string, number>(),
    storyTop: 0,
    storySpan: 1,
    proofTop: 0,
    proofSpan: 1,
    trackMax: 0,
    floorTops: [] as number[],
    ribBackLoop: 1,
    ribFrontLoop: 1,
    yearRowH: 62,
  });

  const scrollDirtyRef = useRef(true);
  const topRestedAtRef = useRef(performance.now());
  const countAnimStartRef = useRef(0);
  const activeSlideRef = useRef(0);
  const activeStepRef = useRef(0);
  const activeFloorRef = useRef(-1);

  const measureLayout = useCallback(() => {
    const scroller = scrollRef.current;
    const root = rootRef.current;
    if (!scroller || !root) return;

    const vh = scroller.clientHeight || window.innerHeight;
    root.style.setProperty("--vh", `${vh}px`);

    const sRect = scroller.getBoundingClientRect();
    const sTop = scroller.scrollTop;
    const offsetOf = (el: Element | null) =>
      el ? el.getBoundingClientRect().top - sRect.top + sTop : 0;

    const m = metricsRef.current;
    m.vh = vh;
    m.vw = scroller.clientWidth || window.innerWidth;
    m.maxScroll = Math.max(0, scroller.scrollHeight - vh);

    m.navTops.clear();
    NAV_ITEMS.forEach(({ id }) => {
      m.navTops.set(id, offsetOf(root.querySelector(`[data-sec="${id}"]`)));
    });

    m.storyTop = offsetOf(storyRef.current);
    m.storySpan = Math.max(1, (storyRef.current?.offsetHeight ?? vh) - vh);
    m.proofTop = offsetOf(proofRef.current);
    m.proofSpan = Math.max(1, (proofRef.current?.offsetHeight ?? vh) - vh);
    m.trackMax = Math.max(0, (trackRef.current?.scrollWidth ?? 0) - m.vw);
    m.floorTops = floorRefs.current.map((f) => offsetOf(f));
    m.ribBackLoop = (ribbonBackRef.current?.scrollWidth ?? 6) / 6;
    m.ribFrontLoop = (ribbonFrontRef.current?.scrollWidth ?? 6) / 6;

    const firstYear = yearTrackRef.current?.firstElementChild as HTMLElement | null;
    m.yearRowH = firstYear?.offsetHeight || 62;

    if (yearTrackRef.current && activeFloorRef.current >= 0) {
      yearTrackRef.current.style.transform = `translateY(${-activeFloorRef.current * m.yearRowH}px)`;
    }

    lenisRef.current?.resize();
    scrollDirtyRef.current = true;
  }, []);

  // Initialize Lenis smooth scroll inside the overlay wrapper
  useEffect(() => {
    const wrapper = scrollRef.current;
    const content = contentRef.current;
    if (!wrapper || !content || reducedMotion) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      wrapper,
      content,
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.5,
      overscroll: false,
    });

    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Reset portfolio state whenever opened
  useEffect(() => {
    if (!open) return;

    topRestedAtRef.current = performance.now();
    activeFloorRef.current = -1;
    setOpenedFloors(new Set());
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    lenisRef.current?.scrollTo(0, { immediate: true });
    headlineRef.current?.scatter();

    const frameId = requestAnimationFrame(() => {
      measureLayout();
      scrollRef.current?.focus({ preventScroll: true });
    });

    return () => cancelAnimationFrame(frameId);
  }, [open, measureLayout]);

  // Main portfolio RAF (runs only while visible)
  useEffect(() => {
    if (!open && opacity <= 0.005) return;

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      lenisRef.current?.raf(now);

      const scroller = scrollRef.current;
      if (!scroller) return;

      const top = scroller.scrollTop;
      const m = metricsRef.current;

      headlineRef.current?.renderFrame(top, m.vh, dt);

      if (countAnimStartRef.current > 0 && countNumRef.current) {
        const ck = clamp01((now - countAnimStartRef.current) / 1250);
        const val = Math.round(500000 * (1 - Math.pow(1 - ck, 3)));
        countNumRef.current.textContent = `${val.toLocaleString("en-US")}+`;
        if (ck >= 1) countAnimStartRef.current = 0;
      }

      if (!scrollDirtyRef.current) return;
      scrollDirtyRef.current = false;

      if (progRef.current) {
        progRef.current.style.transform = `scaleX(${m.maxScroll > 0 ? top / m.maxScroll : 0})`;
      }

      let curSec = "";
      NAV_ITEMS.forEach(({ id }) => {
        const secTop = m.navTops.get(id) ?? Infinity;
        if (secTop - top <= m.vh * 0.45) curSec = id;
      });
      setActiveNav((prev) => (prev === curSec ? prev : curSec));

      // Elevator floor & doors
      let floorIdx = 0;
      let newDoorsOpened = false;
      const nextOpened = new Set<number>();

      for (let f = 0; f < m.floorTops.length; f++) {
        const ft = m.floorTops[f] - top;
        if (ft < m.vh * 0.88) nextOpened.add(f);
        if (ft < m.vh * 0.45) floorIdx = f;
      }

      setOpenedFloors((prev) => {
        nextOpened.forEach((f) => {
          if (!prev.has(f)) newDoorsOpened = true;
        });
        if (!newDoorsOpened) return prev;
        const merged = new Set(prev);
        nextOpened.forEach((f) => merged.add(f));
        return merged;
      });

      if (floorIdx !== activeFloorRef.current) {
        activeFloorRef.current = floorIdx;
        setActiveFloor(floorIdx);
        if (yearTrackRef.current) {
          yearTrackRef.current.style.transform = `translateY(${-floorIdx * m.yearRowH}px)`;
        }
      }

      // Crossed scroll ribbons
      const move = reducedMotion ? 0 : top * 0.35;
      if (ribbonBackRef.current) {
        const q = m.ribBackLoop || 1;
        ribbonBackRef.current.style.transform = `translate3d(${(move % q) - q}px,0,0)`;
      }
      if (ribbonFrontRef.current) {
        const q = m.ribFrontLoop || 1;
        ribbonFrontRef.current.style.transform = `translate3d(${-(move % q)}px,0,0)`;
      }

      if (reducedMotion) {
        if (trackRef.current) trackRef.current.style.transform = "";
        return;
      }

      const storyProg = clamp01((top - m.storyTop) / m.storySpan);
      const nextStep = Math.min(5, Math.floor(storyProg * 6));
      if (nextStep !== activeStepRef.current) {
        activeStepRef.current = nextStep;
        setActiveStep(nextStep);
      }

      const proofProg = clamp01((clamp01((top - m.proofTop) / m.proofSpan) - 0.06) / 0.88);
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${(-proofProg * m.trackMax).toFixed(1)}px,0,0)`;
      }

      const nextSlide = Math.round(proofProg * (PROOF_ITEMS.length - 1));
      if (nextSlide !== activeSlideRef.current) {
        activeSlideRef.current = nextSlide;
        setActiveSlide(nextSlide);
        countAnimStartRef.current = nextSlide === 1 ? now : 0;
      }
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [open, opacity, reducedMotion]);

  // Re-measure on resize
  useEffect(() => {
    let timer = 0;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        headlineRef.current?.invalidateSize();
        measureLayout();
      }, 120);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, [measureLayout]);

  // Wait briefly at scrollTop=0 before letting upward wheel/touch exit back to the 3D desk
  const canExitAtTop = () => {
    const scroller = scrollRef.current;
    return !!scroller && scroller.scrollTop <= 1 && performance.now() - topRestedAtRef.current > 650;
  };

  const scrollToOffset = useCallback(
    (top: number) => {
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(top);
      } else {
        scrollRef.current?.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
      }
    },
    [reducedMotion]
  );

  const scrollToElement = useCallback(
    (el: Element | null, offset = 0) => {
      const scroller = scrollRef.current;
      if (!el || !scroller) return;
      const top =
        el.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top +
        scroller.scrollTop -
        offset;
      scrollToOffset(Math.max(0, top));
    },
    [scrollToOffset]
  );

  const handleNavJump = (secId: string) => {
    const el = rootRef.current?.querySelector(`[data-sec="${secId}"]`) ?? null;
    scrollToElement(el, 0);
  };

  const handlePillarJump = (index: number) => {
    const el = rootRef.current?.querySelector(`[data-pillar-index="${index}"]`) ?? null;
    scrollToElement(el, 84);
    setHighlightedPillar(index);
    window.setTimeout(() => setHighlightedPillar((cur) => (cur === index ? null : cur)), 2000);
  };

  const handleJobJump = (jobId: string) => {
    const idx = CAREER_ROLES.findIndex((r) => r.id === jobId);
    if (idx >= 0) {
      setOpenedFloors((prev) => new Set(prev).add(idx));
    }
    const el = rootRef.current?.querySelector(`[data-id="${jobId}"]`) ?? null;
    scrollToElement(el, window.innerWidth > 860 ? 90 : 140);
    setHighlightedJobId(jobId);
    window.setTimeout(() => setHighlightedJobId((cur) => (cur === jobId ? null : cur)), 2000);
  };

  const touchStartYRef = useRef<number | null>(null);
  const ribbonBackText = `${RIBBON_BACK.join(" ✦ ")} ✦ `.repeat(6);
  const ribbonFrontText = `${RIBBON_FRONT.join(" ✦ ")} ✦ `.repeat(6);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Digital Marketing Portfolio of Zahra Qorbany"
      style={{
        opacity,
        visibility: opacity > 0 ? "visible" : "hidden",
        pointerEvents: open && opacity > 0.5 ? "auto" : "none",
      }}
      className="absolute inset-0 z-[6] bg-surface font-sans text-[#e6eef0] [word-spacing:0.03em]"
      onWheel={(e) => {
        if (open && e.deltaY < 0 && canExitAtTop()) {
          e.preventDefault();
          onClose();
        }
      }}
      onTouchStart={(e) => {
        touchStartYRef.current = e.touches[0].clientY;
      }}
      onTouchMove={(e) => {
        if (!open || touchStartYRef.current == null) return;
        if (e.touches[0].clientY - touchStartYRef.current > 125 && canExitAtTop()) {
          touchStartYRef.current = null;
          onClose();
        }
      }}
      onTouchEnd={() => {
        touchStartYRef.current = null;
      }}
    >
      {/* Floating glass nav */}
      <nav
        aria-label="Portfolio sections"
        className="absolute top-[calc(10px+env(safe-area-inset-top,0px))] left-1/2 z-[8] flex w-max max-w-[calc(100vw-16px)] -translate-x-1/2 items-center gap-1 overflow-hidden rounded-full border border-pale/22 bg-[#0b1413]/90 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_14px_36px_rgba(0,0,0,0.48)] backdrop-blur-xl sm:top-[calc(12px+env(safe-area-inset-top,0px))] sm:p-1.5"
      >
        <div className="no-scrollbar flex min-w-0 items-center gap-0.5 overflow-x-auto whitespace-nowrap">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={activeNav === item.id ? "true" : undefined}
              onClick={() => handleNavJump(item.id)}
              className={cn(
                "min-h-9 shrink-0 cursor-pointer rounded-full px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors sm:min-h-10 sm:px-3.5 sm:text-[13.5px]",
                activeNav === item.id
                  ? "bg-pale/16 text-white"
                  : "text-muted hover:bg-pale/16 hover:text-white"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Back to office"
          className="min-h-9 shrink-0 cursor-pointer rounded-full bg-pale px-3 py-1.5 text-[11.5px] font-semibold whitespace-nowrap text-ink transition-colors hover:bg-white sm:ml-0.5 sm:min-h-10 sm:px-3.5 sm:text-[13.5px]"
        >
          <span className="hidden md:inline">Back to office</span>
          <span className="md:hidden">Office</span>
        </button>

        <span
          ref={progRef}
          aria-hidden="true"
          className="pointer-events-none absolute right-5 bottom-0 left-5 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#74d9ab] to-sage will-change-transform"
        />
      </nav>

      {/* Scrollable portfolio body */}
      <div
        ref={scrollRef}
        tabIndex={-1}
        onScroll={() => {
          topRestedAtRef.current = performance.now();
          scrollDirtyRef.current = true;
        }}
        className="pf-scroll absolute inset-0 overflow-x-hidden overflow-y-auto overscroll-contain outline-none"
      >
        <div ref={contentRef}>
          {/* Hero */}
          <header
            data-sec="top"
            className="relative isolate flex min-h-[var(--vh,100dvh)] flex-col justify-between gap-3.5 bg-[radial-gradient(95%_75%_at_50%_28%,#2c4741_0%,#172a27_46%,#0d1615_100%)] px-[var(--side)] pt-[calc(66px+env(safe-area-inset-top,0px))] pb-5 text-center sm:gap-4.5 sm:pt-[calc(78px+env(safe-area-inset-top,0px))] sm:pb-6"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[22%] overflow-hidden opacity-40 [mask-image:linear-gradient(#000_35%,transparent)] [perspective:420px]"
            >
              <div className="pf-ceil-grid absolute -inset-x-[60%] top-0 h-[320%]" />
            </div>

            <h1 className="sr-only">
              Noise in. Brand out. Zahra Qorbany — Digital Marketing Manager, Brand Strategist
              &amp; Head of Marketing.
            </h1>

            <ParticleHeadline ref={headlineRef} reducedMotion={reducedMotion} />

            <div className="flex flex-col items-center gap-2.5 sm:gap-3.5">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-sage sm:text-xs sm:tracking-[0.16em]">
                Zahra Qorbany · Digital Marketing Manager &amp; Brand Strategist
              </p>
              <p className="max-w-[46ch] text-[clamp(15.5px,4vw,25px)] leading-[1.45] font-semibold text-balance sm:max-w-[48ch] sm:leading-[1.42]">
                I turn business goals into full-funnel marketing strategies, high-converting
                campaigns, and sharp brand positioning built for measurable growth.
              </p>
              <div className="flex w-full max-w-[420px] flex-col justify-center gap-2 sm:w-auto sm:max-w-none sm:flex-row sm:flex-wrap sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => handleNavJump("contact")}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full border-[1.5px] border-pale bg-pale px-5 py-2.5 text-[14.5px] font-bold text-ink transition hover:-translate-y-0.5 hover:border-white hover:bg-white hover:shadow-[0_10px_26px_rgba(0,0,0,0.35)] sm:min-h-[50px] sm:w-auto sm:px-6.5 sm:py-3 sm:text-base"
                >
                  Let’s grow your brand
                </button>
                <button
                  type="button"
                  onClick={() => handleNavJump("playbook")}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full border-[1.5px] border-[#e6eef0]/45 px-5 py-2.5 text-[14.5px] font-bold transition hover:-translate-y-0.5 hover:border-white hover:bg-white/[0.08] sm:min-h-[50px] sm:w-auto sm:px-6.5 sm:py-3 sm:text-base"
                >
                  See my 10 deliverables
                </button>
              </div>
            </div>

            <div className="mt-1 grid grid-cols-2 gap-2 text-left sm:mt-2 md:grid-cols-4 md:gap-2.5">
              {HERO_BINS.map((bin, idx) => (
                <button
                  key={bin.title}
                  type="button"
                  onClick={() => handlePillarJump(idx)}
                  className="cursor-pointer rounded-2xl border border-[rgba(196,208,218,0.19)] bg-[#e8edef]/[0.045] p-2.5 backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:border-sage hover:bg-[#e8edef]/[0.11] sm:p-3 md:p-4"
                >
                  <div className="mb-1 flex items-center justify-between font-mono text-[10px] text-sage/85 sm:mb-1.5 sm:text-[11px]">
                    <span>0{idx + 1}</span>
                    <span aria-hidden="true">↗</span>
                  </div>
                  <b className="block text-[13.5px] leading-snug sm:text-[15px] md:text-[17px]">{bin.title}</b>
                  <span className="mt-0.5 block text-[11px] leading-snug text-muted sm:text-xs md:text-[13px]">
                    {bin.subtitle}
                  </span>
                </button>
              ))}
            </div>
          </header>

          {/* Crossed scroll ribbons */}
          <div className="relative h-[132px] overflow-hidden sm:h-[196px]" aria-hidden="true">
            <div className="absolute top-[46px] -left-[5%] w-[110%] rotate-[2.5deg] overflow-hidden bg-[#243946] py-2 text-[clamp(16px,4.5vw,36px)] font-extrabold whitespace-nowrap text-pale sm:top-[70px] sm:py-3">
              <div ref={ribbonBackRef} className="inline-block will-change-transform">
                {ribbonBackText}
              </div>
            </div>
            <div className="absolute top-[46px] -left-[5%] w-[110%] -rotate-[3deg] overflow-hidden bg-sage py-2 text-[clamp(16px,4.5vw,36px)] font-extrabold whitespace-nowrap text-ink shadow-[0_12px_30px_rgba(0,0,0,0.35)] sm:top-[70px] sm:py-3">
              <div ref={ribbonFrontRef} className="inline-block will-change-transform">
                {ribbonFrontText}
              </div>
            </div>
          </div>

          <ScrollStory
            sectionRef={storyRef}
            activeStep={activeStep}
            onSelectStep={(stepIdx) => {
              const m = metricsRef.current;
              scrollToOffset(m.storyTop + ((stepIdx + 0.25) / 6) * m.storySpan);
            }}
          />

          <ProofCarousel
            sectionRef={proofRef}
            trackRef={trackRef}
            countNumberRef={countNumRef}
            activeSlide={activeSlide}
            onSelectSlide={(idx) => {
              if (idx === activeSlide || reducedMotion) return;
              const m = metricsRef.current;
              const p = 0.06 + (idx / (PROOF_ITEMS.length - 1)) * 0.88;
              scrollToOffset(m.proofTop + p * m.proofSpan);
            }}
          />

          <GrowthPillars
            highlightedIndex={highlightedPillar}
            onJumpToJob={handleJobJump}
          />

          <MarketingPlaybook onLayoutChange={measureLayout} />

          <CareerElevator
            activeFloor={activeFloor}
            openedFloors={openedFloors}
            highlightedJobId={highlightedJobId}
            yearTrackRef={yearTrackRef}
            floorRefs={floorRefs}
            onSelectJob={handleJobJump}
          />

          <ContactFooter
            onBackToOffice={onClose}
            onBackToTop={() => handleNavJump("top")}
          />
        </div>
      </div>
    </div>
  );
}
