"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { buildMailto, CONTACT_EMAIL, LINKEDIN_URL } from "@/data/marketing";

interface ContactFooterProps {
  onBackToOffice: () => void;
  onBackToTop: () => void;
}

export function ContactFooter({ onBackToOffice, onBackToTop }: ContactFooterProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "fallback">("idle");

  const handleCopy = async () => {
    const finish = (state: "copied" | "fallback") => {
      setCopyState(state);
      window.setTimeout(() => setCopyState("idle"), 1800);
    };

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        finish("copied");
        return;
      }
      const ta = document.createElement("textarea");
      ta.value = CONTACT_EMAIL;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      finish(ok ? "copied" : "fallback");
    } catch {
      finish("fallback");
    }
  };

  return (
    <>
      <section className="px-[var(--side)] py-[clamp(52px,8vw,124px)]">
        <h2 className="text-[clamp(28px,7vw,66px)] leading-[1.08] font-extrabold tracking-[-0.02em]">
          Education &amp; Languages
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <h3 className="border-b border-[rgba(196,208,218,0.19)] pb-4 text-[clamp(20px,2.1vw,26px)] font-bold">
              Education
            </h3>
            <p className="mt-4.5 text-[17px] leading-relaxed text-muted">
              <b className="mb-1 block text-xl text-[#e6eef0]">Islamic Azad University</b>
              Bachelor’s degree in Computer Engineering, Artificial Intelligence track
              <br />
              Expected 2027 — bringing analytical rigor &amp; data thinking to marketing.
            </p>
          </div>
          <div>
            <h3 className="border-b border-[rgba(196,208,218,0.19)] pb-4 text-[clamp(20px,2.1vw,26px)] font-bold">
              Languages
            </h3>
            <dl className="mt-4.5 grid grid-cols-[1fr_auto] gap-x-5 gap-y-3 text-[17px] text-muted">
              <dt className="font-bold text-[#e6eef0]">Persian</dt>
              <dd className="text-right">Native</dd>
              <dt className="font-bold text-[#e6eef0]">English</dt>
              <dd className="text-right">B2, upper-intermediate</dd>
              <dt className="font-bold text-[#e6eef0]">German</dt>
              <dd className="text-right">Beginner</dd>
            </dl>
          </div>
        </div>
      </section>

      <footer
        data-sec="contact"
        className="relative isolate flex min-h-[var(--vh,100dvh)] flex-col justify-between overflow-hidden bg-[#08100f] px-[var(--side)] pt-[calc(76px+env(safe-area-inset-top,0px))] pb-[max(24px,env(safe-area-inset-bottom,0px))] sm:pt-28 sm:pb-7"
      >
        {/* Vintage 1920s/30s cinematic portrait backdrop & film effects */}
        <div aria-hidden="true" className="vintage-film-bg pointer-events-none absolute -inset-2 -z-30" />
        <div aria-hidden="true" className="vintage-film-vignette pointer-events-none absolute inset-0 -z-20" />
        <div aria-hidden="true" className="vintage-film-grain pointer-events-none absolute -inset-4 -z-10" />
        <div aria-hidden="true" className="vintage-film-scratches pointer-events-none absolute inset-0 -z-10" />

        <div className="my-auto py-4 sm:py-6">
          <h2 className="max-w-[14ch] text-[clamp(32px,7.5vw,82px)] leading-[1.04] font-extrabold tracking-[-0.025em] text-[#eef4f1] text-balance [text-shadow:0_4px_28px_rgba(0,0,0,0.65)]">
            Bring me the noise.
            <br />
            Let’s make it a brand.
          </h2>
          <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-[#c3d0cc] [text-shadow:0_2px_14px_rgba(0,0,0,0.75)] sm:mt-5 sm:text-[17.5px]">
            Open to international remote roles as Digital Marketing Manager, Brand Manager, or Head
            of Marketing.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 rounded-[24px] border border-pale/18 bg-[#070d0c]/78 p-5 shadow-[0_28px_64px_rgba(0,0,0,0.58)] backdrop-blur-md sm:mt-10 sm:rounded-[28px] sm:p-[clamp(24px,3.2vw,38px)] md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:gap-0">
            <div className="md:border-r md:border-pale/15 md:pr-8 lg:pr-10">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">Email</p>
              <a
                href={buildMailto()}
                className="mt-2 mb-5 inline-block text-[clamp(16px,4.2vw,32px)] leading-snug font-extrabold break-all text-white underline decoration-pale/75 decoration-2 underline-offset-[6px] transition-colors hover:text-sage hover:decoration-sage sm:mb-6"
              >
                {CONTACT_EMAIL}
              </a>
              <div className="flex flex-wrap gap-2 sm:gap-2.5">
                <a
                  href={buildMailto("Marketing Leadership Role")}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border-[1.5px] border-[#e2e7e5] bg-[#e2e7e5] px-5 py-2.5 text-[14px] font-bold text-[#0c1614] transition hover:-translate-y-0.5 hover:border-white hover:bg-white hover:shadow-[0_10px_26px_rgba(0,0,0,0.4)] sm:min-h-[48px] sm:px-6 sm:text-[15px]"
                >
                  Start a conversation
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  aria-live="polite"
                  onClick={handleCopy}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border border-pale/30 bg-white/[0.03] px-4.5 py-2.5 text-[14px] font-semibold text-[#e6eef0] transition hover:-translate-y-0.5 hover:border-white/60 hover:bg-white/[0.08] sm:min-h-[48px] sm:px-5.5 sm:text-[15px]"
                >
                  {copyState === "copied" ? (
                    <>
                      <Check className="h-4 w-4 text-sage" aria-hidden="true" />
                      Copied
                    </>
                  ) : copyState === "fallback" ? (
                    "Copy from above"
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Copy email
                    </>
                  )}
                </button>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-pale/30 bg-white/[0.03] px-4.5 py-2.5 text-[14px] font-semibold text-[#e6eef0] transition hover:-translate-y-0.5 hover:border-white/60 hover:bg-white/[0.08] sm:min-h-[48px] sm:px-5.5 sm:text-[15px]"
                >
                  LinkedIn
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="border-t border-pale/15 pt-5 md:border-t-0 md:pt-0 md:pl-8 lg:pl-10">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                What are you hiring or building for?
              </p>
              <div className="mt-3 grid gap-2.5">
                {[
                  {
                    subject: "Digital Marketing Manager Role",
                    label: "Digital Marketing Manager role",
                  },
                  {
                    subject: "Brand Manager / Head of Marketing",
                    label: "Brand Manager or Head of Marketing",
                  },
                  {
                    subject: "Marketing Strategy & Campaign Project",
                    label: "Strategy, campaign or growth audit",
                  },
                ].map((topic) => (
                  <a
                    key={topic.label}
                    href={buildMailto(topic.subject)}
                    className="flex min-h-[44px] items-center justify-between rounded-full border border-pale/22 bg-white/[0.025] px-4.5 py-2 text-[14px] font-semibold text-[#eef4f1] transition-all hover:border-sage hover:bg-sage/[0.09] hover:pl-5.5 sm:text-[15px]"
                  >
                    <span>{topic.label}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-pale" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 text-xs text-muted sm:text-sm">
          <span>Zahra Qorbani · Mashhad, Iran · working remotely worldwide</span>
          <div className="flex gap-4.5">
            <button
              type="button"
              onClick={onBackToOffice}
              className="min-h-10 cursor-pointer underline underline-offset-[5px] transition-colors hover:text-sage"
            >
              Back to office
            </button>
            <button
              type="button"
              onClick={onBackToTop}
              className="min-h-10 cursor-pointer underline underline-offset-[5px] transition-colors hover:text-sage"
            >
              Back to top
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
