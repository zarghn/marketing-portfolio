"use client";

import type { RefObject } from "react";
import { ArrowDown, ArrowRight, Play } from "lucide-react";
import { cn } from "@/lib/cn";

interface StageHudProps {
  introActive: boolean;
  sortedCount: number;
  totalCount: number;
  hintDismissed: boolean;
  caption: string;
  captionSwapping: boolean;
  shiftComplete: boolean;
  hideBottomHud: boolean;
  showScrollCue: boolean;
  showEnterButton: boolean;
  webglFailed: boolean;
  countRef: RefObject<HTMLElement | null>;
  openBtnRef: RefObject<HTMLButtonElement | null>;
  onRestartShift: () => void;
  onWalkIn: () => void;
  onOpenDirect: () => void;
}

export function StageHud({
  introActive,
  sortedCount,
  totalCount,
  hintDismissed,
  caption,
  captionSwapping,
  shiftComplete,
  hideBottomHud,
  showScrollCue,
  showEnterButton,
  webglFailed,
  countRef,
  openBtnRef,
  onRestartShift,
  onWalkIn,
  onOpenDirect,
}: StageHudProps) {
  const formattedCount = sortedCount < 10 ? `0${sortedCount}` : String(sortedCount);

  return (
    <>
      <header
        className={cn(
          "hud-top-safe pointer-events-none absolute inset-x-0 top-0 z-[3] flex items-start justify-between gap-2.5 px-[max(14px,env(safe-area-inset-left,0px))] transition-opacity duration-[1500ms] sm:gap-4 sm:px-[max(18px,env(safe-area-inset-left,0px))]",
          introActive && "opacity-0"
        )}
      >
        <div className="min-w-0 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#8c978f] leading-relaxed sm:text-[11px] sm:tracking-[0.2em]">
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold tracking-[0.18em] text-[#e9f1ea] sm:gap-2 sm:text-[15px] sm:tracking-[0.24em]">
            <i
              aria-hidden="true"
              className="animate-led h-[7px] w-[7px] shrink-0 rounded-full bg-glow shadow-[0_0_10px_#b9ffd9]"
            />
            Desk 04
          </span>
          <div className="truncate">Marketing &amp; Brand Refinement · Sec 7</div>
          <p
            className={cn(
              "mt-1.5 max-w-[26ch] text-[11px] normal-case tracking-[0.02em] text-[#c2ccc5] [text-shadow:0_1px_10px_#000,0_0_3px_#000] transition-opacity duration-700 sm:mt-2 sm:max-w-[28ch] sm:text-[12px] sm:tracking-[0.03em]",
              hintDismissed && "opacity-0"
            )}
          >
            <span className="sm:hidden">Tap 10 glowing numbers or swipe up.</span>
            <span className="hidden sm:inline">
              Click 10 glowing numbers. Move your mouse to look around.
            </span>
          </p>
        </div>

        <div
          aria-live="polite"
          className="shrink-0 text-right font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#8c978f] sm:text-[11px] sm:tracking-[0.2em]"
        >
          Sorted{" "}
          <b
            ref={countRef}
            className="text-[13px] tracking-[0.1em] text-[#e9f1ea] tabular-nums sm:text-[15px] sm:tracking-[0.12em]"
          >
            {formattedCount}
          </b>{" "}
          / {totalCount}
          <div className="relative mt-1.5 ml-auto h-[3px] w-[86px] overflow-hidden rounded-full bg-[rgba(185,255,217,0.22)] sm:mt-2 sm:w-[140px]">
            <i
              className="absolute inset-0 origin-left bg-gradient-to-r from-[#74d9ab] to-glow shadow-[0_0_12px_#b9ffd9] transition-transform duration-500 ease-out"
              style={{ transform: `scaleX(${sortedCount / totalCount})` }}
            />
          </div>
        </div>
      </header>

      <footer
        className={cn(
          "hud-bottom-safe pointer-events-none absolute inset-x-0 bottom-0 z-[3] flex flex-col items-center gap-1.5 px-4 text-center transition-all duration-500 sm:gap-2",
          introActive && "opacity-0",
          hideBottomHud && "invisible opacity-0"
        )}
      >
        <p
          className={cn(
            "max-w-[30ch] font-display text-[clamp(15px,4.2vw,25px)] font-semibold leading-tight text-white text-balance [text-shadow:0_2px_16px_rgba(0,0,0,0.92),0_0_4px_rgba(0,0,0,0.85)] transition-all duration-400 sm:max-w-[32ch]",
            captionSwapping && "translate-y-1.5 opacity-0"
          )}
        >
          {caption}
        </p>

        <div className="mt-0.5 flex flex-wrap items-center justify-center gap-2 sm:mt-1 sm:gap-2.5">
          {shiftComplete && (
            <button
              type="button"
              onClick={onRestartShift}
              className="pointer-events-auto min-h-[42px] cursor-pointer rounded-full border border-glow/55 bg-[#0b1a15]/80 px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-glow backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-glow hover:text-floor focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white sm:min-h-[46px] sm:px-5 sm:text-[12px] sm:tracking-[0.16em]"
            >
              Start another shift
            </button>
          )}

          <button
            ref={openBtnRef}
            type="button"
            onClick={onWalkIn}
            className={cn(
              "pointer-events-auto inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-white/35 bg-[#e9f2f0] px-5 font-sans text-[14px] font-bold tracking-[-0.01em] text-[#0d1d1a] shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_14px_34px_rgba(0,0,0,0.55),0_0_22px_rgba(185,255,217,0.28)] active:scale-[0.98] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#8fc7d4] sm:min-h-[46px] sm:px-6 sm:text-[15px]",
              shiftComplete && "animate-pf-pulse"
            )}
          >
            View marketing portfolio
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#aab9af]/65 sm:text-[11px]">
          a fan scene inspired by severance
        </span>
      </footer>

      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute right-6 bottom-[calc(18px+var(--letterbox))] z-[3] hidden items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#c2ccc5] [text-shadow:0_1px_10px_#000] transition-opacity duration-500 md:inline-flex",
          showScrollCue ? "opacity-100" : "opacity-0"
        )}
      >
        scroll to sit down
        <ArrowDown className="animate-cue-bob h-3.5 w-3.5" />
      </div>

      <button
        type="button"
        onClick={onOpenDirect}
        className={cn(
          "absolute bottom-[max(12%,calc(22px+var(--letterbox)))] left-1/2 z-[4] inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#6ae0ee] bg-[#061226]/85 px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap text-[#eaffff] shadow-[0_10px_30px_rgba(0,0,0,0.55),0_0_24px_rgba(95,214,230,0.22)] backdrop-blur-md transition-all duration-400 hover:bg-[#5fd6e6]/25 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:px-7 sm:py-3.5 sm:text-[12px] sm:tracking-[0.22em]",
          showEnterButton
            ? "pointer-events-auto translate-y-0 cursor-pointer opacity-100"
            : "pointer-events-none translate-y-1.5 opacity-0"
        )}
      >
        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
        Open marketing portfolio
      </button>

      {webglFailed && (
        <div className="absolute inset-0 z-[5] grid place-items-center bg-floor p-6 text-center text-[#8c978f]">
          <div className="flex max-w-[38ch] flex-col items-center gap-4 font-sans text-base leading-relaxed">
            <p>
              This interactive 3D office scene requires WebGL. You can still explore the full
              digital marketing portfolio directly.
            </p>
            <button
              type="button"
              onClick={onOpenDirect}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full bg-[#e9f2f0] px-6 font-bold text-[#0d1d1a] transition hover:bg-white"
            >
              Open portfolio
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
