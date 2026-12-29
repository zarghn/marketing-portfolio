"use client";

import type { RefObject } from "react";
import { CAREER_ROLES, LEADERSHIP_TAGS } from "@/data/marketing";
import { cn } from "@/lib/cn";

interface CareerElevatorProps {
  activeFloor: number;
  openedFloors: Set<number>;
  highlightedJobId: string | null;
  yearTrackRef: RefObject<HTMLDivElement | null>;
  floorRefs: RefObject<Array<HTMLElement | null>>;
  onSelectJob: (jobId: string) => void;
}

export function CareerElevator({
  activeFloor,
  openedFloors,
  highlightedJobId,
  yearTrackRef,
  floorRefs,
  onSelectJob,
}: CareerElevatorProps) {
  return (
    <section
      data-sec="work"
      className="bg-surface-2 px-[var(--side)] py-[clamp(52px,8vw,124px)]"
    >
      <span className="mb-2.5 inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-sage sm:mb-3">
        Track Record
      </span>
      <h2 className="text-[clamp(28px,7vw,66px)] leading-[1.08] font-extrabold tracking-[-0.02em]">
        Experience &amp; Leadership
      </h2>
      <p className="mt-3 max-w-[58ch] text-[15.5px] leading-relaxed text-muted sm:mt-4 sm:text-lg">
        Take the elevator down through my marketing career. The newest floor is at the top.
      </p>

      <div className="mt-8 grid grid-cols-1 items-start gap-4 sm:mt-12 md:grid-cols-[256px_minmax(0,1fr)] md:gap-9">
        <aside className="sticky top-[calc(64px+env(safe-area-inset-top,0px))] z-[2] flex items-center gap-1.5 rounded-full border border-[rgba(196,208,218,0.19)] bg-gradient-to-br from-[#233532] to-[#101c1a] p-1.5 shadow-[0_20px_44px_rgba(0,0,0,0.35)] sm:gap-2.5 sm:p-2 md:top-[90px] md:block md:rounded-[22px] md:p-3.5">
          <div
            aria-hidden="true"
            className="pf-screen-scan relative shrink-0 overflow-hidden rounded-full border border-sage/15 bg-[#06100f] px-2.5 py-0.5 shadow-[inset_0_0_26px_rgba(143,199,212,0.16)] sm:px-3 md:rounded-xl md:p-4"
          >
            <div className="h-8 overflow-hidden font-mono text-[16px] leading-8 font-semibold text-sage [text-shadow:0_0_16px_rgba(169,208,188,0.55)] md:h-[62px] md:text-[52px] md:leading-[62px]">
              <div
                ref={yearTrackRef}
                className="transition-transform duration-500 ease-[cubic-bezier(0.5,0,0.2,1)] will-change-transform"
              >
                {CAREER_ROLES.map((job) => (
                  <span key={job.id} className="block h-8 leading-8 md:h-[62px] md:leading-[62px]">
                    {job.year}
                  </span>
                ))}
              </div>
            </div>
            <p className="mt-1 hidden text-sm text-muted md:block">
              {CAREER_ROLES[activeFloor]?.company}
            </p>
          </div>

          <div
            role="group"
            aria-label="Go to a role"
            className="flex flex-1 justify-between md:mt-3 md:grid md:gap-1.5"
          >
            {CAREER_ROLES.map((job, idx) => {
              const active = idx === activeFloor;
              return (
                <button
                  key={job.id}
                  type="button"
                  aria-label={job.company}
                  aria-current={active ? "true" : undefined}
                  onClick={() => onSelectJob(job.id)}
                  className={cn(
                    "flex min-h-9 flex-1 cursor-pointer items-center justify-center gap-3 rounded-full text-left text-sm transition-colors md:min-h-11 md:justify-start md:px-2 md:py-1",
                    active ? "text-[#e6eef0]" : "text-muted hover:bg-pale/10 hover:text-[#e6eef0]"
                  )}
                >
                  <b
                    className={cn(
                      "grid h-[28px] w-[28px] flex-none place-items-center rounded-full border-2 text-[12px] transition-all md:h-[34px] md:w-[34px] md:text-[15px]",
                      active
                        ? "border-sage bg-sage text-ink shadow-[0_0_18px_rgba(169,208,188,0.6)]"
                        : "border-pale/35 text-[#e6eef0]"
                    )}
                  >
                    {CAREER_ROLES.length - idx}
                  </b>
                  <span className="sr-only md:not-sr-only">{job.company}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="grid min-w-0 gap-5.5">
          {CAREER_ROLES.map((job, idx) => {
            const isOpen = openedFloors.has(idx);
            const isHit = highlightedJobId === job.id;

            return (
              <article
                key={job.id}
                ref={(el) => {
                  floorRefs.current[idx] = el;
                }}
                data-id={job.id}
                className={cn(
                  "pf-floor relative min-h-[260px] scroll-mt-[132px] overflow-hidden rounded-[20px] border border-[rgba(196,208,218,0.19)] p-5 transition-all duration-250 hover:border-sage hover:shadow-[0_18px_42px_rgba(0,0,0,0.3)] sm:rounded-[24px] sm:p-[clamp(24px,3.6vw,44px)] md:min-h-[340px] md:scroll-mt-[90px]",
                  idx % 2 === 1
                    ? "bg-gradient-to-br from-[#203830] to-[#192d27]"
                    : "bg-gradient-to-br from-[#21343b] to-[#1a2a30]",
                  isOpen && "open",
                  isHit && "border-sage shadow-[0_18px_42px_rgba(0,0,0,0.3)]"
                )}
              >
                <p className="font-mono text-[12px] text-muted tabular-nums sm:text-[13px]">
                  Floor {CAREER_ROLES.length - idx} · {job.dates}
                </p>
                <p className="mt-2.5 mb-3.5 border-b border-[rgba(196,208,218,0.19)] pb-3.5 text-[clamp(24px,6.5vw,56px)] leading-[1.1] font-extrabold text-sage sm:mt-3.5 sm:mb-4.5 sm:pb-4.5">
                  {job.focus}
                </p>
                <h3 className="text-[clamp(20px,2.1vw,26px)] leading-snug font-bold">
                  {job.role}
                </h3>
                <p className="mt-1.5 font-semibold text-pale">
                  {job.company} · {job.context}
                  {job.leadership && (
                    <span className="ml-2.5 inline-block rounded-full border border-sage px-2.5 py-0.5 text-xs text-sage">
                      Leadership
                    </span>
                  )}
                </p>

                <ul className="mt-3.5 max-w-[66ch] space-y-1.5">
                  {job.points.map((pt) => (
                    <li
                      key={pt}
                      className="relative pl-4 text-[14.5px] leading-[1.68] text-[#cddadc] before:absolute before:top-[0.78em] before:left-0 before:h-[1.5px] before:w-[7px] before:bg-sage sm:pl-4.5 sm:text-base sm:leading-[1.7]"
                    >
                      {pt}
                    </li>
                  ))}
                </ul>

                <i
                  aria-hidden="true"
                  className="pf-door pf-door-l pointer-events-none absolute inset-y-0 left-0 w-[50.2%] border-r-2 border-[#091211]"
                />
                <i
                  aria-hidden="true"
                  className="pf-door pf-door-r pointer-events-none absolute inset-y-0 right-0 w-[50.2%] border-l-2 border-[#091211]"
                />
              </article>
            );
          })}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 items-start gap-4 border-t border-[rgba(196,208,218,0.19)] pt-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
        <div>
          <h3 className="text-[clamp(20px,2.1vw,26px)] font-bold">How I lead teams</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Management systems &amp; hands-on fluency that remove agency and dev bottlenecks.
          </p>
        </div>
        <ul className="flex flex-wrap gap-1.5">
          {LEADERSHIP_TAGS.map((tag) => (
            <li
              key={tag}
              className="rounded-[9px] border border-pale/12 bg-pale/[0.08] px-3 py-1.5 text-sm leading-snug"
            >
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
