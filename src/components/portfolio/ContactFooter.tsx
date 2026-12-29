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
        className="flex min-h-full flex-col justify-center bg-[radial-gradient(90%_70%_at_50%_0%,#2c4a41_0%,#101e1c_100%)] px-[var(--side)] pt-16 pb-[max(28px,env(safe-area-inset-bottom,0px))] sm:pt-24 sm:pb-8"
      >
        <h2 className="max-w-[19ch] text-[clamp(30px,8vw,84px)] leading-[1.06] font-extrabold tracking-[-0.02em] text-balance">
          Bring me the noise.
          <br />
          Let’s make it a brand.
        </h2>
        <p className="mt-3 max-w-[58ch] text-[15.5px] leading-relaxed text-muted sm:mt-4 sm:text-lg">
          Open to international remote roles as Digital Marketing Manager, Brand Manager, or Head
          of Marketing.
        </p>

        <div className="mt-7 grid grid-cols-1 gap-6 rounded-[22px] border border-[rgba(196,208,218,0.19)] bg-[#08100f]/55 p-5 shadow-[0_24px_56px_rgba(0,0,0,0.35)] backdrop-blur-md sm:mt-8.5 sm:gap-7 sm:rounded-[26px] sm:p-[clamp(22px,3.4vw,40px)] md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-12">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Email</p>
            <a
              href={buildMailto()}
              className="mt-2 mb-5 inline-block text-[clamp(16px,4.4vw,34px)] leading-snug font-extrabold break-all underline decoration-sage decoration-2 underline-offset-[6px] transition-colors hover:text-sage sm:mb-5.5 sm:underline-offset-[7px]"
            >
              {CONTACT_EMAIL}
            </a>
            <div className="flex flex-wrap gap-2 sm:gap-2.5">
              <a
                href={buildMailto("Marketing Leadership Role")}
                className="inline-flex min-h-[46px] items-center justify-center rounded-full border-[1.5px] border-pale bg-pale px-5 py-2.5 text-[14.5px] font-bold text-ink transition hover:-translate-y-0.5 hover:border-white hover:bg-white hover:shadow-[0_10px_26px_rgba(0,0,0,0.35)] sm:min-h-[50px] sm:px-6.5 sm:py-3 sm:text-base"
              >
                Start a conversation
              </a>
              <button
                type="button"
                aria-live="polite"
                onClick={handleCopy}
                className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full border-[1.5px] border-[#e6eef0]/45 px-5 py-2.5 text-[14.5px] font-bold transition hover:-translate-y-0.5 hover:border-white hover:bg-white/[0.08] sm:min-h-[50px] sm:px-6 sm:py-3 sm:text-base"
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
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border-[1.5px] border-[#e6eef0]/45 px-5 py-2.5 text-[14.5px] font-bold transition hover:-translate-y-0.5 hover:border-white hover:bg-white/[0.08] sm:min-h-[50px] sm:px-6 sm:py-3 sm:text-base"
              >
                LinkedIn
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
              What are you hiring or building for?
            </p>
            <div className="mt-3 grid gap-2">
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
                  className="flex min-h-[46px] items-center justify-between rounded-xl border border-[rgba(196,208,218,0.19)] bg-white/[0.02] px-4 py-2 font-semibold transition-all hover:border-sage hover:bg-sage/[0.07] hover:pl-5.5"
                >
                  <span>{topic.label}</span>
                  <ArrowUpRight className="h-4 w-4 text-sage" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-pale/12 pt-5 text-sm text-muted">
          <span>Zahra Qorbany · Mashhad, Iran · working remotely worldwide</span>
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
