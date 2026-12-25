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
          "hud-top-safe pointer-events-none absolute inset-x-0 top-0 z-[3] flex items-start justify-between gap-4 px-[max(18px,env(safe-area-inset-left,0px))] pt-[max(18px,env(safe-area-inset-top,0px))] transition-opacity duration-[1500ms]",
          introActive && "opacity-0"
        )}
      >
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8c978f] leading-relaxed">
          <span className="inline-flex items-center gap-2 text-[15px] font-semibold tracking-[0.24em] text-[#e9f1ea]">
            <i
              aria-hidden="true"
              className="animate-led h-[7px] w-[7px] rounded-full bg-glow shadow-[0_0_10px_#b9ffd9]"
            />
            Desk 04
          </span>
          <div>Marketing &amp; Brand Refinement · Section 7</div>
          <p
            className={cn(
              "mt-2 max-w-[28ch] text-[12px] normal-case tracking-[0.03em] text-[#c2ccc5] [text-shadow:0_1px_10px_#000,0_0_3px_#000] transition-opacity duration-700",
              hintDismissed && "opacity-0"
            )}
          >
            Click 10 glowing numbers. Move your mouse to look around.
          </p>
        </div>

        <div
          aria-live="polite"
          className="min-w-0 text-right font-mono text-[11px] uppercase tracking-[0.2em] text-[#8c978f]"
        >
          Sorted{" "}
          <b
            ref={countRef}
            className="text-[15px] tracking-[0.12em] text-[#e9f1ea] tabular-nums"
          >
            {formattedCount}
          </b>{" "}
          / {totalCount}
          <div className="relative mt-2 ml-auto h-[3px] w-[140px] max-w-[36vw] overflow-hidden rounded-full bg-[rgba(185,255,217,0.22)]">
            <i
              className="absolute inset-0 origin-left bg-gradient-to-r from-[#74d9ab] to-glow shadow-[0_0_12px_#b9ffd9] transition-transform duration-500 ease-out"
              style={{ transform: `scaleX(${sortedCount / totalCount})` }}
            />
          </div>
        </div>
      </header>

      <footer
        className={cn(
          "hud-bottom-safe pointer-events-none absolute inset-x-0 bottom-0 z-[3] flex flex-col items-center gap-2 px-4 pb-[max(22px,env(safe-area-inset-bottom,0px))] text-center transition-all duration-500",
          introActive && "opacity-0",
          hideBottomHud && "invisible opacity-0"
        )}
      >
        <p
          className={cn(
            "max-w-[32ch] font-display text-[clamp(17px,2.3vw,25px)] font-semibold leading-tight text-white text-balance [text-shadow:0_2px_16px_rgba(0,0,0,0.92),0_0_4px_rgba(0,0,0,0.85)] transition-all duration-400",
            captionSwapping && "translate-y-1.5 opacity-0"
          )}
        >
          {caption}
        </p>

        <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
          {shiftComplete && (
            <button
              type="button"
              onClick={onRestartShift}
              className="pointer-events-auto min-h-[46px] cursor-pointer rounded-full border border-glow/55 bg-[#0b1a15]/80 px-5 font-mono text-[12px] font-semibold uppercase tracking-[0.16em] text-glow backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-glow hover:text-floor focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white"
            >
              Start another shift
            </button>
          )}

          <button
            ref={openBtnRef}
            type="button"
            onClick={onWalkIn}
            className={cn(
              "pointer-events-auto inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full border border-white/35 bg-[#e9f2f0] px-6 font-sans text-[15px] font-bold tracking-[-0.01em] text-[#0d1d1a] shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_14px_34px_rgba(0,0,0,0.55),0_0_22px_rgba(185,255,217,0.28)] active:scale-[0.98] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#8fc7d4]",
              shiftComplete && "animate-pf-pulse"
            )}
          >
            View marketing portfolio
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#aab9af]/65">
          a fan scene inspired by severance
        </span>
      </footer>

      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute right-6 bottom-[max(36px,calc(20px+3.6vh))] z-[3] hidden items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#c2ccc5] [text-shadow:0_1px_10px_#000] transition-opacity duration-500 md:inline-flex",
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
          "absolute bottom-[11%] left-1/2 z-[4] inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#6ae0ee] bg-[#061226]/80 px-7 py-3.5 font-mono text-[12px] font-semibold uppercase tracking-[0.22em] whitespace-nowrap text-[#eaffff] shadow-[0_10px_30px_rgba(0,0,0,0.55),0_0_24px_rgba(95,214,230,0.22)] backdrop-blur-md transition-all duration-400 hover:bg-[#5fd6e6]/25 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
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
