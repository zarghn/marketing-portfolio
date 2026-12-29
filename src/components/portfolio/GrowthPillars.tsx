"use client";

import { companyById, MARKETING_PILLARS, type MarketingPillar } from "@/data/marketing";
import { cn } from "@/lib/cn";

interface GrowthPillarsProps {
  highlightedIndex: number | null;
  onJumpToJob: (jobId: string) => void;
}

function PillarArt({ artKey }: { artKey: MarketingPillar["artKey"] }) {
  switch (artKey) {
    case "foundation":
      return (
        <>
          <g fill="none" stroke="currentColor" strokeWidth="2">
            <path
              d="M30 20C110 20 120 48 200 48M30 48H200M30 76C110 76 120 48 200 48M200 48H262"
              opacity="0.6"
            />
            <circle cx="276" cy="48" r="14" />
          </g>
          <circle
            className="art-mover"
            style={{ ["--mx" as string]: "232px" }}
            cx="36"
            cy="48"
            r="6"
            fill="currentColor"
          />
        </>
      );
    case "acquisition":
      return (
        <>
          <g>
            <rect x="30" y="24" width="48" height="48" rx="8" fill="#3b5563" />
            <rect x="88" y="24" width="48" height="48" rx="24" fill="#6d8a91" />
            <rect x="146" y="24" width="48" height="48" rx="8" fill="#c4d0da" />
            <rect x="204" y="24" width="48" height="48" rx="24" fill="#678a77" />
          </g>
          <rect
            className="art-mover"
            style={{ ["--mx" as string]: "174px" }}
            x="24"
            y="18"
            width="60"
            height="60"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </>
      );
    case "retention":
      return (
        <>
          <path d="M30 76C120 76 140 20 290 20" fill="none" stroke="currentColor" strokeWidth="2" />
          <g stroke="currentColor" opacity="0.35">
            <path d="M30 84h260M30 80v8M95 80v8M160 80v8M225 80v8M290 80v8" />
          </g>
          <circle
            className="art-mover"
            style={{ ["--mx" as string]: "260px", ["--my" as string]: "-56px" }}
            cx="30"
            cy="76"
            r="8"
            fill="currentColor"
          />
        </>
      );
    case "analytics":
      return (
        <>
          <g fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="30" y="14" width="260" height="68" rx="8" />
            <path d="M30 32h260M120 32v50" />
          </g>
          <g fill="currentColor" opacity="0.35">
            <rect x="44" y="44" width="62" height="6" />
            <rect x="44" y="58" width="46" height="6" />
          </g>
          <rect
            className="art-mover"
            style={{ ["--mx" as string]: "96px" }}
            x="136"
            y="46"
            width="48"
            height="22"
            rx="11"
            fill="currentColor"
          />
        </>
      );
  }
}

export function GrowthPillars({ highlightedIndex, onJumpToJob }: GrowthPillarsProps) {
  return (
    <section
      data-sec="skills"
      className="px-[var(--side)] py-[clamp(52px,8vw,124px)]"
    >
      <span className="mb-2.5 inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-sage sm:mb-3">
        Core Marketing Architecture
      </span>
      <h2 className="text-[clamp(28px,7vw,66px)] leading-[1.08] font-extrabold tracking-[-0.02em]">
        How I build growth
      </h2>
      <p className="mt-3 max-w-[58ch] text-[15.5px] leading-relaxed text-muted sm:mt-4 sm:text-lg">
        Every channel, campaign, and budget decision runs on one connected system—from competitive
        positioning to performance attribution.
      </p>

      <div className="mt-11 grid grid-cols-1 gap-4.5 md:grid-cols-2">
        {MARKETING_PILLARS.map((pillar, idx) => {
          const isHit = highlightedIndex === idx;
          return (
            <article
              key={pillar.id}
              data-pillar-index={idx}
              style={{ ["--a" as string]: pillar.accent }}
              className={cn(
                "pf-area flex scroll-mt-[90px] flex-col gap-4 rounded-[24px] border border-[rgba(196,208,218,0.19)] bg-gradient-to-b from-[#172926] to-surface-2 p-[clamp(22px,3vw,34px)] transition-all duration-250 hover:-translate-y-0.5 hover:border-[var(--a)] hover:shadow-[0_18px_40px_rgba(0,0,0,0.3)]",
                isHit && "hit -translate-y-0.5 border-[var(--a)] shadow-[0_18px_40px_rgba(0,0,0,0.3)]"
              )}
            >
              <svg
                viewBox="0 0 320 96"
                aria-hidden="true"
                className="h-20 w-full rounded-[14px] border border-white/[0.04] bg-black/25 text-[var(--a)] sm:h-24"
              >
                <PillarArt artKey={pillar.artKey} />
              </svg>

              <h3 className="text-[clamp(20px,2.1vw,26px)] leading-snug font-bold">
                <span className="mb-1 block font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--a)]">
                  {pillar.step}
                </span>
                {pillar.title}
              </h3>

              <p className="text-base leading-relaxed text-muted">{pillar.desc}</p>

              <ul aria-label="Capabilities" className="flex flex-wrap gap-1.5">
                {pillar.skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-[9px] border border-pale/12 bg-pale/[0.08] px-2.5 py-1 text-[12.5px] leading-snug sm:px-3 sm:py-1.5 sm:text-sm"
                  >
                    {skill}
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex flex-wrap items-center gap-x-3.5 gap-y-1 border-t border-[rgba(196,208,218,0.19)] pt-3.5 text-sm text-muted">
                <span>Proven at</span>
                {pillar.roles.map((roleId) => (
                  <button
                    key={roleId}
                    type="button"
                    onClick={() => onJumpToJob(roleId)}
                    className="min-h-9 cursor-pointer font-semibold text-[#e6eef0] underline decoration-[var(--a)] decoration-2 underline-offset-[5px] transition-colors hover:text-[var(--a)]"
                  >
                    {companyById(roleId)}
                  </button>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
