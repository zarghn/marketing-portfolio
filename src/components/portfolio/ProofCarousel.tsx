"use client";

import type { RefObject } from "react";
import { PROOF_ITEMS, type ProofItem } from "@/data/marketing";
import { cn } from "@/lib/cn";

interface ProofCarouselProps {
  sectionRef: RefObject<HTMLElement | null>;
  trackRef: RefObject<HTMLUListElement | null>;
  countNumberRef: RefObject<HTMLElement | null>;
  activeSlide: number;
  onSelectSlide: (index: number) => void;
}

const HEART_PATH = "M0 7C-14-2-9-14 0-6C9-14 14-2 0 7Z";

const MAP_DOTS: Array<[number, number]> = [];
for (let y = 30; y <= 170; y += 20) {
  for (let x = 20; x <= 380; x += 20) {
    MAP_DOTS.push([x, y]);
  }
}

const STACK_PILLS: Array<[string, number, number, number]> = [
  ["Marketing Strategy", -120, -10, -14],
  ["Brand Positioning", 130, 12, 11],
  ["Campaigns & Media", -90, 18, 9],
  ["KPI Dashboards", 110, -16, -10],
  ["Team Leadership", -40, 30, 16],
];

function PhoneShape({ x, y, rot, fill }: { x: number; y: number; rot: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect
        x="-44"
        y="-78"
        width="88"
        height="156"
        rx="14"
        fill={fill}
        stroke="#c4d0da"
        strokeOpacity="0.5"
        strokeWidth="2"
      />
      <path d="M-12 -18L20 0L-12 18Z" fill="#eef3f5" />
      <path
        d="M-30 56h38M-30 66h24"
        stroke="#eef3f5"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.5"
      />
    </g>
  );
}

function ProofVisual({
  id,
  countNumberRef,
}: {
  id: ProofItem["id"];
  countNumberRef: RefObject<HTMLElement | null>;
}) {
  switch (id) {
    case "views":
      return (
        <svg viewBox="0 0 400 200" aria-hidden="true" className="h-full w-full">
          <PhoneShape x={110} y={108} rot={-10} fill="#31505a" />
          <PhoneShape x={290} y={108} rot={10} fill="#3f5e50" />
          <PhoneShape x={200} y={98} rot={0} fill="#12201e" />
          {[
            [148, 150],
            [258, 132],
            [236, 166],
            [164, 96],
            [272, 74],
          ].map(([hx, hy], idx) => (
            <g key={idx} transform={`translate(${hx} ${hy})`}>
              <path
                className="hrt"
                style={{ ["--n" as string]: idx }}
                d={HEART_PATH}
                fill="#a9d0bc"
              />
            </g>
          ))}
        </svg>
      );

    case "followers":
      return (
        <div
          aria-hidden="true"
          className="flex w-full flex-col items-center gap-4 p-3"
        >
          <b
            ref={countNumberRef}
            className="text-[clamp(32px,8.5vw,72px)] leading-none font-extrabold text-sage tabular-nums"
          >
            500,000+
          </b>
          <div className="grid w-full max-w-[380px] grid-cols-[repeat(20,1fr)] gap-1 sm:gap-1.5">
            {Array.from({ length: 60 }, (_, idx) => (
              <i
                key={idx}
                className="count-dot aspect-square rounded-full"
                style={{ ["--n" as string]: idx }}
              />
            ))}
          </div>
        </div>
      );

    case "paris":
      return (
        <svg viewBox="0 0 400 200" aria-hidden="true" className="h-full w-full">
          <g fill="#c4d0da" opacity="0.16">
            {MAP_DOTS.map(([dx, dy], idx) => (
              <circle key={idx} cx={dx} cy={dy} r="1.8" />
            ))}
          </g>
          <path
            className="arc"
            pathLength={1}
            d="M320 140C270 30 150 20 80 84"
            fill="none"
            stroke="#a9d0bc"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="320" cy="140" r="7" fill="#eef3f5" />
          <circle
            className="ping"
            cx="80"
            cy="84"
            r="16"
            fill="none"
            stroke="#a9d0bc"
            strokeWidth="2"
          />
          <circle cx="80" cy="84" r="7" fill="#a9d0bc" />
          <g fill="#eef3f5" fontSize="16" fontWeight="700" textAnchor="middle">
            <text x="320" y="170">Mashhad</text>
            <text x="80" y="118">Paris</text>
          </g>
        </svg>
      );

    case "studio":
      return (
        <svg viewBox="0 0 400 200" aria-hidden="true" className="h-full w-full">
          {[
            ["#6d8a91", -110, -40],
            ["#678a77", 110, -40],
            ["#c4d0da", -110, 40],
            ["#a9d0bc", 110, 40],
          ].map(([color, dx, dy], idx) => (
            <circle
              key={idx}
              className="mate"
              style={{
                ["--dx" as string]: `${dx}px`,
                ["--dy" as string]: `${dy}px`,
              }}
              cx={idx % 2 ? 224 : 176}
              cy={idx < 2 ? 78 : 122}
              r="38"
              fill={String(color)}
              fillOpacity="0.88"
            />
          ))}
          <text
            className="four"
            x="200"
            y="108"
            textAnchor="middle"
            fontSize="24"
            fontWeight="800"
            fill="#101f1d"
          >
            Bamzi
          </text>
        </svg>
      );

    case "system":
      return (
        <div
          aria-hidden="true"
          className="flex flex-col items-center justify-center gap-1 py-2 sm:gap-1.5"
        >
          {STACK_PILLS.map(([label, x, y, rot], idx) => (
            <span
              key={label}
              className={cn(
                "stack-pill rounded-full px-3 py-0.5 text-[11.5px] leading-normal font-bold text-ink sm:px-4.5 sm:py-1 sm:text-[clamp(13px,1.7vw,17px)]",
                idx % 2 === 1 ? "bg-sage" : "bg-pale"
              )}
              style={{
                ["--x" as string]: `${x}px`,
                ["--y" as string]: `${y}px`,
                ["--r" as string]: `${rot}deg`,
                ["--n" as string]: idx,
              }}
            >
              {label}
            </span>
          ))}
        </div>
      );
  }
}

export function ProofCarousel({
  sectionRef,
  trackRef,
  countNumberRef,
  activeSlide,
  onSelectSlide,
}: ProofCarouselProps) {
  return (
    <section
      ref={sectionRef}
      data-sec="why"
      className="pf-proof h-[calc(var(--vh,700px)*2.8)] bg-slate-deep md:h-[calc(var(--vh,700px)*3.4)]"
    >
      <div className="pf-pin sticky top-0 flex h-[var(--vh,700px)] flex-col justify-center gap-4 overflow-hidden pt-14 sm:gap-6 sm:pt-16">
        <div className="flex items-baseline justify-between gap-3 px-[var(--side)] sm:gap-5">
          <h2 className="text-[clamp(28px,7vw,66px)] leading-[1.08] font-extrabold tracking-[-0.02em]">
            Proof of growth
          </h2>
          <p aria-hidden="true" className="shrink-0 text-sm text-muted tabular-nums sm:text-lg">
            <b className="text-[24px] text-sage sm:text-[34px]">{activeSlide + 1}</b> / {PROOF_ITEMS.length}
          </p>
        </div>

        <ul
          ref={trackRef}
          className="flex w-max gap-3.5 px-[var(--side)] will-change-transform sm:gap-5"
        >
          {PROOF_ITEMS.map((item, idx) => (
            <li
              key={item.id}
              onClick={() => onSelectSlide(idx)}
              className={cn(
                "pf-slide flex h-[min(420px,calc(var(--vh,700px)-185px))] min-h-[260px] w-[min(86vw,600px)] flex-col gap-3 rounded-[22px] border border-[rgba(196,208,218,0.19)] p-4 sm:h-[min(460px,calc(var(--vh,700px)-220px))] sm:min-h-[300px] sm:w-[min(82vw,600px)] sm:gap-4.5 sm:rounded-[26px] sm:p-[clamp(18px,2.6vw,30px)]",
                idx % 2 === 1
                  ? "bg-gradient-to-br from-[#254138] to-[#1c322b]"
                  : "bg-gradient-to-br from-[#243b47] to-[#1c2e38]",
                activeSlide === idx ? "on cursor-default" : "cursor-pointer"
              )}
            >
              <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-white/[0.04] bg-[#06100f]/50">
                <ProofVisual id={item.id} countNumberRef={countNumberRef} />
              </div>
              <p className="text-[clamp(16px,4.2vw,30px)] leading-[1.3] font-extrabold sm:leading-[1.26]">
                {item.text}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
