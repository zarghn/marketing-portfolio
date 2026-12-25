"use client";

import type { RefObject } from "react";
import { cn } from "@/lib/cn";

interface ScrollStoryProps {
  sectionRef: RefObject<HTMLElement | null>;
  activeStep: number;
  onSelectStep: (stepIndex: number) => void;
}

const STEP_COUNT = 6;
const TARGET_PILLS = [
  "Digital Marketing Manager",
  "Brand Manager",
  "Head of Marketing",
  "Remote · International Teams",
];

export function ScrollStory({ sectionRef, activeStep, onSelectStep }: ScrollStoryProps) {
  return (
    <section
      ref={sectionRef}
      aria-label="How I lead marketing growth"
      className="pf-story h-[calc(var(--vh,700px)*4.6)]"
    >
      <div className="pf-pin sticky top-0 h-[var(--vh,700px)] overflow-hidden">
        <div
          className={cn(
            "pf-step absolute inset-0 flex flex-col items-center justify-center gap-8 px-[var(--side)] py-20 text-center",
            activeStep === 0 && "on"
          )}
        >
          <p className="max-w-[14ch] text-[clamp(40px,7.2vw,98px)] leading-[1.18] font-extrabold text-balance">
            I don’t just{" "}
            <span className="pf-strike relative text-[#8ba29b]">post</span> content.
          </p>
        </div>

        <div
          className={cn(
            "pf-step absolute inset-0 flex flex-col items-center justify-center gap-8 px-[var(--side)] py-20 text-center",
            activeStep === 1 && "on"
          )}
        >
          <p className="max-w-[14ch] text-[clamp(40px,7.2vw,98px)] leading-[1.18] font-extrabold text-balance">
            I{" "}
            <span className="relative inline-block border-2 border-[#8fb4bd] px-[0.12em] text-pale">
              position
              <i className="absolute -top-[7px] -left-[7px] h-3 w-3 border-2 border-[#8fb4bd] bg-white" />
              <i className="absolute -top-[7px] -right-[7px] h-3 w-3 border-2 border-[#8fb4bd] bg-white" />
              <i className="absolute -bottom-[7px] -left-[7px] h-3 w-3 border-2 border-[#8fb4bd] bg-white" />
              <i className="absolute -right-[7px] -bottom-[7px] h-3 w-3 border-2 border-[#8fb4bd] bg-white" />
              <b className="pf-design-tag absolute top-full left-full mt-3.5 -ml-1.5 rounded-r-[14px] rounded-bl-[14px] bg-sage px-3 py-1.5 text-[15px] leading-snug whitespace-nowrap text-ink">
                Brand DNA
              </b>
            </span>{" "}
            the market.
          </p>
        </div>

        <div
          className={cn(
            "pf-step absolute inset-0 flex flex-col items-center justify-center gap-8 px-[var(--side)] py-20 text-center",
            activeStep === 2 && "on"
          )}
        >
          <p className="max-w-[14ch] text-[clamp(40px,7.2vw,98px)] leading-[1.18] font-extrabold text-balance">
            I{" "}
            <span aria-label="architect" className="inline-block text-sage">
              {"architect".split("").map((ch, idx) => (
                <span
                  key={idx}
                  aria-hidden="true"
                  className="pf-wave-char inline-block"
                  style={{ ["--n" as string]: idx }}
                >
                  {ch}
                </span>
              ))}
            </span>{" "}
            the campaign.
          </p>
        </div>

        <div
          className={cn(
            "pf-step absolute inset-0 flex flex-col items-center justify-center gap-8 px-[var(--side)] py-20 text-center",
            activeStep === 3 && "on"
          )}
        >
          <p className="max-w-[14ch] text-[clamp(40px,7.2vw,98px)] leading-[1.18] font-extrabold text-balance">
            I <span className="pf-ship mx-[0.08em] inline-block italic text-pale">scale</span> the
            demand.
          </p>
          <span className="pf-toast rounded-full bg-sage px-5 py-2.5 text-base font-bold text-ink">
            Acquisition &amp; ROAS ↑
          </span>
        </div>

        <div
          className={cn(
            "pf-step absolute inset-0 flex flex-col items-center justify-center gap-8 px-[var(--side)] py-20 text-center",
            activeStep === 4 && "on"
          )}
        >
          <p className="max-w-[14ch] text-[clamp(40px,7.2vw,98px)] leading-[1.18] font-extrabold text-balance">
            And I{" "}
            <span className="pf-code inline-block overflow-hidden align-bottom font-mono whitespace-nowrap text-sage">
              track()
            </span>{" "}
            every result.
          </p>
          <small className="-mt-3.5 text-[19px] text-muted">
            KPI dashboards, conversion funnels &amp; ROI
          </small>
        </div>

        <div
          className={cn(
            "pf-step absolute inset-0 flex flex-col items-center justify-center gap-8 px-[var(--side)] py-20 text-center",
            activeStep === 5 && "on"
          )}
        >
          <p className="text-[clamp(36px,6vw,80px)] leading-[1.16] font-extrabold text-balance">
            Built for growth.
            <br />
            Led with clarity.
          </p>
          <ul className="flex max-w-[820px] flex-wrap justify-center gap-3">
            {TARGET_PILLS.map((label, i) => (
              <li
                key={label}
                className={cn(
                  "rounded-full border border-pale/40 bg-pale/5 px-5 py-2.5 text-base",
                  i % 2 === 0 ? "-rotate-[1.6deg]" : "rotate-[1.4deg]"
                )}
              >
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div
          role="tablist"
          aria-label="Story steps"
          className="absolute inset-x-0 bottom-6 z-[2] flex justify-center gap-2"
        >
          {Array.from({ length: STEP_COUNT }, (_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={activeStep === i}
              aria-label={`Step ${i + 1}`}
              onClick={() => onSelectStep(i)}
              className={cn(
                "h-2.5 cursor-pointer rounded-full transition-all duration-300",
                activeStep === i
                  ? "w-[30px] bg-sage"
                  : "w-2.5 bg-pale/30 hover:bg-pale/55"
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
