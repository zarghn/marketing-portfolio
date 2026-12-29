"use client";

import { useState } from "react";
import {
  DELIVERABLES,
  LEADERSHIP_SCOPES,
  type DeliverableCategory,
} from "@/data/marketing";
import { cn } from "@/lib/cn";

type FilterValue = "all" | DeliverableCategory;

const FILTERS: Array<{ value: FilterValue; label: string }> = [
  { value: "all", label: "All (10)" },
  { value: "strategy", label: "Strategy & Brand" },
  { value: "execution", label: "Campaigns & Media" },
  { value: "analytics", label: "Analytics & Ops" },
];

export function MarketingPlaybook({ onLayoutChange }: { onLayoutChange: () => void }) {
  const [filter, setFilter] = useState<FilterValue>("all");

  const visibleDeliverables =
    filter === "all"
      ? DELIVERABLES
      : DELIVERABLES.filter((d) => d.category === filter);

  const handleFilter = (next: FilterValue) => {
    setFilter(next);
    requestAnimationFrame(onLayoutChange);
  };

  return (
    <section
      data-sec="playbook"
      className="border-y border-[rgba(196,208,218,0.19)] bg-gradient-to-b from-[#101d1c] via-[#14242a] to-[#111f1e] px-[var(--side)] py-[clamp(52px,8vw,124px)]"
    >
      <span className="mb-2.5 inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-sage sm:mb-3">
        Leadership Scope &amp; Executive Outputs
      </span>
      <h2 className="text-[clamp(28px,7vw,66px)] leading-[1.08] font-extrabold tracking-[-0.02em]">
        Roles &amp; Deliverables
      </h2>
      <p className="mt-3 max-w-[58ch] text-[15.5px] leading-relaxed text-muted sm:mt-4 sm:text-lg">
        The exact strategic ownership and tangible marketing documents you can expect from day
        one—built for senior marketing leadership.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {LEADERSHIP_SCOPES.map((scope) => (
          <article
            key={scope.title}
            className="flex flex-col gap-3 rounded-[22px] border border-[rgba(196,208,218,0.19)] bg-[#081110]/55 p-[clamp(22px,2.6vw,30px)] transition-all duration-250 hover:-translate-y-0.5 hover:border-sage hover:bg-[#0e1c1a]/75"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-sage">
              {scope.tag}
            </span>
            <h3 className="text-[clamp(22px,2.2vw,28px)] leading-tight font-bold text-white">
              {scope.title}
            </h3>
            <p className="text-[15.5px] leading-relaxed text-muted">{scope.desc}</p>
            <div className="mt-auto border-t border-pale/15 pt-3.5 font-mono text-[12px] leading-normal text-pale">
              {scope.focus}
            </div>
          </article>
        ))}
      </div>

      <div className="mt-16 flex flex-wrap items-end justify-between gap-5">
        <div>
          <span className="mb-2 inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-sage">
            The 10-Document Standard
          </span>
          <h3 className="text-[clamp(26px,3.2vw,40px)] leading-tight font-extrabold">
            What I deliver
          </h3>
        </div>

        <div
          role="tablist"
          aria-label="Filter deliverables"
          className="grid w-full grid-cols-2 gap-1.5 rounded-2xl border border-[rgba(196,208,218,0.19)] bg-[#060e0d]/55 p-1.5 sm:flex sm:w-auto sm:flex-wrap sm:rounded-full"
        >
          {FILTERS.map((f) => {
            const active = filter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleFilter(f.value)}
                className={cn(
                  "min-h-9 cursor-pointer rounded-xl px-3 py-1.5 text-[12px] font-semibold transition-colors sm:rounded-full sm:px-4 sm:text-[13px]",
                  active ? "bg-sage text-ink" : "text-muted hover:text-white"
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {visibleDeliverables.map((doc) => (
          <article
            key={doc.code}
            className="flex flex-col items-start gap-2.5 rounded-[18px] border border-[rgba(196,208,218,0.19)] bg-[#101e1c]/75 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-sage/65 hover:bg-[#162a27]/85 sm:flex-row sm:gap-4 sm:p-5"
          >
            <span className="flex-none rounded-lg border border-sage/35 bg-sage/[0.08] px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.08em] text-sage">
              {doc.code}
            </span>
            <div>
              <h4 className="text-lg leading-snug font-bold text-white">{doc.title}</h4>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">{doc.desc}</p>
              <span className="mt-2.5 inline-block font-mono text-[11px] uppercase tracking-[0.1em] text-pale/70">
                {doc.label}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
