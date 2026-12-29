import fs from "node:fs";
import path from "node:path";

let totalChecks = 0;

function ok(msg) {
  totalChecks += 1;
  console.log(`\u2714 [${totalChecks}] ${msg}`);
}

function patchFile(relPath, edits) {
  const fullPath = path.resolve(relPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`File not found: ${relPath}`);
  }
  const raw = fs.readFileSync(fullPath, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  let content = raw.replace(/\r\n/g, "\n");

  for (const edit of edits) {
    const { label, from, to, count = 1 } = edit;
    const parts = content.split(from);
    const found = parts.length - 1;
    if (found !== count) {
      throw new Error(
        `Match error in ${relPath} for "${label}": expected ${count} occurrence(s), found ${found}.`
      );
    }
    content = parts.join(to);
    ok(`${relPath} -> ${label}`);
  }

  fs.writeFileSync(fullPath, content.replace(/\n/g, eol), "utf8");
}

// 1. Remove OpenNext shim & dependency
{
  const pkgPath = path.resolve("package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  if (pkg.devDependencies && "@opennextjs/cloudflare" in pkg.devDependencies) {
    delete pkg.devDependencies["@opennextjs/cloudflare"];
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n", "utf8");
    ok("package.json -> Removed @opennextjs/cloudflare from devDependencies");
  } else {
    ok("package.json -> @opennextjs/cloudflare already absent");
  }

  const shimDir = path.resolve("tools/opennext-shim");
  if (fs.existsSync(shimDir)) {
    fs.rmSync(shimDir, { recursive: true, force: true });
    ok("tools/opennext-shim -> Deleted directory");
  }
  const toolsDir = path.resolve("tools");
  if (fs.existsSync(toolsDir) && fs.readdirSync(toolsDir).length === 0) {
    fs.rmdirSync(toolsDir);
    ok("tools -> Removed empty parent directory");
  }
}

// 2. Tab title "Severance" + green marketing SVG favicon (no new file)
patchFile("src/app/layout.tsx", [
  {
    label: 'Set page title to "Severance" and add inline green marketing SVG favicon',
    from:
      'export const metadata: Metadata = {\n' +
      '  title: "Refinement Floor \u2014 Zahra Qorbany | Digital Marketing & Brand Strategy",\n' +
      '  description:\n' +
      '    "Interactive 3D office scene and digital marketing portfolio of Zahra Qorbany \u2014 Digital Marketing Manager, Brand Strategist, and Head of Marketing.",\n' +
      '  openGraph: {\n' +
      '    title: "Refinement Floor \u2014 Zahra Qorbany",\n' +
      '    description:\n' +
      '      "Full-funnel marketing strategy, brand positioning, campaign architecture, and executive deliverables.",\n' +
      '    type: "website",\n' +
      '  },\n' +
      '};',
    to:
      'const MARKETING_FAVICON =\n' +
      '  "data:image/svg+xml," +\n' +
      '  encodeURIComponent(\n' +
      '    \'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0d1615"/><rect x="1" y="1" width="30" height="30" rx="7" fill="none" stroke="#74d9ab" stroke-opacity="0.5" stroke-width="1.5"/><rect x="6" y="20" width="4" height="6" rx="1.2" fill="#74d9ab" fill-opacity="0.55"/><rect x="14" y="15" width="4" height="11" rx="1.2" fill="#74d9ab" fill-opacity="0.82"/><rect x="22" y="10" width="4" height="16" rx="1.2" fill="#b9ffd9"/><path d="M6.5 15.5L13.5 10L18 12.2L25.5 6" fill="none" stroke="#b9ffd9" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 6H25.5V10.5" fill="none" stroke="#b9ffd9" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>\'\n' +
      '  );\n\n' +
      'export const metadata: Metadata = {\n' +
      '  title: "Severance",\n' +
      '  description:\n' +
      '    "Interactive 3D office scene and digital marketing portfolio of Zahra Qorbany \u2014 Digital Marketing Manager, Brand Strategist, and Head of Marketing.",\n' +
      '  icons: {\n' +
      '    icon: [{ url: MARKETING_FAVICON, type: "image/svg+xml" }],\n' +
      '    shortcut: MARKETING_FAVICON,\n' +
      '  },\n' +
      '  openGraph: {\n' +
      '    title: "Severance",\n' +
      '    description:\n' +
      '      "Full-funnel marketing strategy, brand positioning, campaign architecture, and executive deliverables.",\n' +
      '    type: "website",\n' +
      '  },\n' +
      '};',
  },
]);

// 3. Remove desk lamp light, warm desk decal & bright bulb material
patchFile("src/lib/three/cubicle.ts", [
  {
    label: "Remove lampLight from OfficeBuildResult interface",
    from: "  spotLight: THREE.SpotLight;\n  lampLight: THREE.PointLight;\n  syncClock: () => void;",
    to: "  spotLight: THREE.SpotLight;\n  syncClock: () => void;",
  },
  {
    label: "Remove desk lamp PointLight from scene",
    from:
      "  const lampLight = new THREE.PointLight(0xffd29a, 1.1 * PI, 2.4, 1.6);\n" +
      "  lampLight.position.set(0.5, 1.1, 0.4);\n" +
      "  scene.add(lampLight);",
    to: "  // Desk lamp point light removed",
  },
  {
    label: "Turn off self-lit lamp bulb material",
    from: "  const bulbM = new THREE.MeshBasicMaterial({ color: 0xffe6b4 });",
    to: "  const bulbM = std(0x9ea39d, 0.55);",
  },
  {
    label: "Remove warm additive lamp glow decal on desk",
    from: "    addDecal(0.62, 0.62, 0xffc27a, 0.34, 0.52, 0.772, 0.45, true, g);",
    to: "    // Desk lamp warm glow decal removed",
  },
  {
    label: "Remove lampLight from buildOfficeWorld return",
    from: "  return { screens, spotLight, lampLight, syncClock };",
    to: "  return { screens, spotLight, syncClock };",
  },
]);

// 4. SceneController: remove lampLight refs + improve mobile framing, touch & letterbox digit bounds
patchFile("src/lib/three/sceneController.ts", [
  {
    label: "Remove lampLight class field",
    from: "  private spotLight: THREE.SpotLight;\n  private lampLight: THREE.PointLight;\n  private clockTimer: number;",
    to: "  private spotLight: THREE.SpotLight;\n  private clockTimer: number;",
  },
  {
    label: "Remove lampLight constructor assignment",
    from:
      "    this.screens = built.screens;\n" +
      "    this.spotLight = built.spotLight;\n" +
      "    this.lampLight = built.lampLight;\n" +
      "    this.clockTimer = window.setInterval(built.syncClock, 15000);",
    to:
      "    this.screens = built.screens;\n" +
      "    this.spotLight = built.spotLight;\n" +
      "    this.clockTimer = window.setInterval(built.syncClock, 15000);",
  },
  {
    label: "Keep floating digits inside thicker cinematic letterbox & mobile safe bounds",
    from:
      "    const nx = Math.random() * 1.62 - 0.81;\n" +
      "    const ny = Math.random() * 1.48 - 0.74;",
    to:
      "    const isPortrait = this.width / this.height < 0.85;\n" +
      "    const xSpread = isPortrait ? 0.66 : 0.76;\n" +
      "    const ySpread = isPortrait ? 0.44 : 0.54;\n" +
      "    const nx = (Math.random() * 2 - 1) * xSpread;\n" +
      "    const ny = (Math.random() * 2 - 1) * ySpread;",
  },
  {
    label: "Widen portrait mobile FOV so full cubicle fits cleanly",
    from: "    const rawFov = 26 + clamp01((1 - aspect) / 0.44) * 14;",
    to: "    const rawFov = 26 + clamp01((1 - aspect) / 0.52) * 23;",
  },
  {
    label: "Restrict pointer camera parallax to mouse only (prevent touch tap jumps)",
    from:
      "  private handleWindowPointerMove = (e: PointerEvent) => {\n" +
      "    if (this.pfTarget === 1) return;",
    to:
      "  private handleWindowPointerMove = (e: PointerEvent) => {\n" +
      '    if (this.pfTarget === 1 || e.pointerType !== "mouse") return;',
  },
  {
    label: "Remove lampLight intensity animation in tick loop",
    from:
      "    if (!this.reducedMotion) {\n" +
      "      this.spotLight.intensity = (0.06 + Math.sin(t * 23) * 0.002) * Math.PI;\n" +
      "      this.lampLight.intensity = (0.92 + Math.sin(t * 3.1) * 0.03) * Math.PI;\n" +
      "    }",
    to:
      "    if (!this.reducedMotion) {\n" +
      "      this.spotLight.intensity = (0.06 + Math.sin(t * 23) * 0.002) * Math.PI;\n" +
      "    }",
  },
]);

// 5. globals.css: thicker cinematic letterbox bars + mobile spacing & no-scrollbar utility
patchFile("src/app/globals.css", [
  {
    label: "Add responsive --side and --letterbox CSS variables",
    from:
      "  :root {\n" +
      "    color-scheme: dark;\n" +
      "    --side: max(20px, calc((100% - 1140px) / 2));\n" +
      "    --vh: 100dvh;\n" +
      "  }",
    to:
      "  :root {\n" +
      "    color-scheme: dark;\n" +
      "    --side: max(16px, calc((100% - 1140px) / 2));\n" +
      "    --vh: 100dvh;\n" +
      "    --letterbox: clamp(26px, 4.4vh, 46px);\n" +
      "  }\n\n" +
      "  @media (min-width: 640px) {\n" +
      "    :root {\n" +
      "      --side: max(24px, calc((100% - 1140px) / 2));\n" +
      "    }\n" +
      "  }",
  },
  {
    label: "Increase cinematic top/bottom black letterbox bars & add .no-scrollbar",
    from:
      "/* Cinematic letterbox on widescreen viewports */\n" +
      ".letterbox {\n" +
      "  height: 0;\n" +
      "  transition: height 1.5s cubic-bezier(0.22, 1, 0.36, 1);\n" +
      "}\n\n" +
      "@media (min-aspect-ratio: 6/5) {\n" +
      "  .letterbox {\n" +
      "    height: 3.6vh;\n" +
      "  }\n" +
      "  .hud-top-safe {\n" +
      "    padding-top: calc(18px + 3.6vh);\n" +
      "  }\n" +
      "  .hud-bottom-safe {\n" +
      "    padding-bottom: calc(14px + 3.6vh);\n" +
      "  }\n" +
      "}",
    to:
      "/* Cinematic letterbox bars */\n" +
      ".letterbox {\n" +
      "  height: var(--letterbox);\n" +
      "  transition: height 1.2s cubic-bezier(0.22, 1, 0.36, 1);\n" +
      "}\n\n" +
      ".hud-top-safe {\n" +
      "  padding-top: calc(12px + var(--letterbox) + env(safe-area-inset-top, 0px));\n" +
      "}\n\n" +
      ".hud-bottom-safe {\n" +
      "  padding-bottom: calc(12px + var(--letterbox) + env(safe-area-inset-bottom, 0px));\n" +
      "}\n\n" +
      "@media (min-aspect-ratio: 6/5) {\n" +
      "  :root {\n" +
      "    --letterbox: clamp(58px, 8.8vh, 108px);\n" +
      "  }\n" +
      "  .hud-top-safe {\n" +
      "    padding-top: calc(16px + var(--letterbox));\n" +
      "  }\n" +
      "  .hud-bottom-safe {\n" +
      "    padding-bottom: calc(14px + var(--letterbox));\n" +
      "  }\n" +
      "}\n\n" +
      ".no-scrollbar {\n" +
      "  -ms-overflow-style: none;\n" +
      "  scrollbar-width: none;\n" +
      "}\n" +
      ".no-scrollbar::-webkit-scrollbar {\n" +
      "  display: none;\n" +
      "}",
  },
  {
    label: "Make floating digit font size responsive on mobile",
    from:
      "  padding: 14px;\n" +
      "  min-width: 44px;\n" +
      "  min-height: 44px;\n" +
      "  font-size: 28px;",
    to:
      "  padding: 12px;\n" +
      "  min-width: 44px;\n" +
      "  min-height: 44px;\n" +
      "  font-size: clamp(22px, 5vw, 28px);",
  },
]);

// 6. RefinementExperience.tsx: touch deadzone & touchend cleanup
patchFile("src/components/RefinementExperience.tsx", [
  {
    label: "Add mobile touch deadzone and touchend reset",
    from:
      "    const onTouchMove = (e: TouchEvent) => {\n" +
      "      if (portfolioOpenRef.current || touchPrevY == null) return;\n" +
      "      const ctrl = controllerRef.current;\n" +
      "      if (!ctrl) return;\n" +
      "      const y = e.touches[0].clientY;\n" +
      "      if (ctrl.isReadyToEnter() && touchPrevY - y > 8) {\n" +
      "        openPortfolio();\n" +
      "        touchPrevY = y;\n" +
      "        return;\n" +
      "      }\n" +
      "      ctrl.nudgeScroll((touchPrevY - y) * 0.0016);\n" +
      "      touchPrevY = y;\n" +
      "      e.preventDefault();\n" +
      "    };",
    to:
      "    const onTouchMove = (e: TouchEvent) => {\n" +
      "      if (portfolioOpenRef.current || touchPrevY == null) return;\n" +
      "      const ctrl = controllerRef.current;\n" +
      "      if (!ctrl) return;\n" +
      "      const y = e.touches[0].clientY;\n" +
      "      const dy = touchPrevY - y;\n" +
      "      if (Math.abs(dy) < 2) return;\n" +
      "      if (ctrl.isReadyToEnter() && dy > 8) {\n" +
      "        openPortfolio();\n" +
      "        touchPrevY = y;\n" +
      "        return;\n" +
      "      }\n" +
      "      ctrl.nudgeScroll(dy * 0.0016);\n" +
      "      touchPrevY = y;\n" +
      "      e.preventDefault();\n" +
      "    };\n\n" +
      "    const onTouchEnd = () => {\n" +
      "      touchPrevY = null;\n" +
      "    };",
  },
  {
    label: "Bind and clean up touchend listener",
    from:
      '    window.addEventListener("touchmove", onTouchMove, { passive: false });\n' +
      '    window.addEventListener("keydown", onKeyDown);\n\n' +
      "    return () => {\n" +
      '      window.removeEventListener("wheel", onWheel);\n' +
      '      window.removeEventListener("touchstart", onTouchStart);\n' +
      '      window.removeEventListener("touchmove", onTouchMove);\n' +
      '      window.removeEventListener("keydown", onKeyDown);\n' +
      "    };",
    to:
      '    window.addEventListener("touchmove", onTouchMove, { passive: false });\n' +
      '    window.addEventListener("touchend", onTouchEnd, { passive: true });\n' +
      '    window.addEventListener("keydown", onKeyDown);\n\n' +
      "    return () => {\n" +
      '      window.removeEventListener("wheel", onWheel);\n' +
      '      window.removeEventListener("touchstart", onTouchStart);\n' +
      '      window.removeEventListener("touchmove", onTouchMove);\n' +
      '      window.removeEventListener("touchend", onTouchEnd);\n' +
      '      window.removeEventListener("keydown", onKeyDown);\n' +
      "    };",
  },
]);

// 7. StageHud.tsx: mobile HUD layout + letterbox clearance
patchFile("src/components/stage/StageHud.tsx", [
  {
    label: "Make top HUD compact & non-overlapping on mobile",
    from:
      "      <header\n" +
      "        className={cn(\n" +
      '          "hud-top-safe pointer-events-none absolute inset-x-0 top-0 z-[3] flex items-start justify-between gap-4 px-[max(18px,env(safe-area-inset-left,0px))] pt-[max(18px,env(safe-area-inset-top,0px))] transition-opacity duration-[1500ms]",\n' +
      '          introActive && "opacity-0"\n' +
      "        )}\n" +
      "      >\n" +
      '        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8c978f] leading-relaxed">\n' +
      '          <span className="inline-flex items-center gap-2 text-[15px] font-semibold tracking-[0.24em] text-[#e9f1ea]">\n' +
      "            <i\n" +
      '              aria-hidden="true"\n' +
      '              className="animate-led h-[7px] w-[7px] rounded-full bg-glow shadow-[0_0_10px_#b9ffd9]"\n' +
      "            />\n" +
      "            Desk 04\n" +
      "          </span>\n" +
      "          <div>Marketing &amp; Brand Refinement \u00b7 Section 7</div>\n" +
      "          <p\n" +
      "            className={cn(\n" +
      '              "mt-2 max-w-[28ch] text-[12px] normal-case tracking-[0.03em] text-[#c2ccc5] [text-shadow:0_1px_10px_#000,0_0_3px_#000] transition-opacity duration-700",\n' +
      '              hintDismissed && "opacity-0"\n' +
      "            )}\n" +
      "          >\n" +
      "            Click 10 glowing numbers. Move your mouse to look around.\n" +
      "          </p>\n" +
      "        </div>\n\n" +
      "        <div\n" +
      '          aria-live="polite"\n' +
      '          className="min-w-0 text-right font-mono text-[11px] uppercase tracking-[0.2em] text-[#8c978f]"\n' +
      "        >\n" +
      '          Sorted{" "}\n' +
      "          <b\n" +
      "            ref={countRef}\n" +
      '            className="text-[15px] tracking-[0.12em] text-[#e9f1ea] tabular-nums"\n' +
      "          >\n" +
      "            {formattedCount}\n" +
      '          </b>{" "}\n' +
      "          / {totalCount}\n" +
      '          <div className="relative mt-2 ml-auto h-[3px] w-[140px] max-w-[36vw] overflow-hidden rounded-full bg-[rgba(185,255,217,0.22)]">',
    to:
      "      <header\n" +
      "        className={cn(\n" +
      '          "hud-top-safe pointer-events-none absolute inset-x-0 top-0 z-[3] flex items-start justify-between gap-2.5 px-[max(14px,env(safe-area-inset-left,0px))] transition-opacity duration-[1500ms] sm:gap-4 sm:px-[max(18px,env(safe-area-inset-left,0px))]",\n' +
      '          introActive && "opacity-0"\n' +
      "        )}\n" +
      "      >\n" +
      '        <div className="min-w-0 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#8c978f] leading-relaxed sm:text-[11px] sm:tracking-[0.2em]">\n' +
      '          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold tracking-[0.18em] text-[#e9f1ea] sm:gap-2 sm:text-[15px] sm:tracking-[0.24em]">\n' +
      "            <i\n" +
      '              aria-hidden="true"\n' +
      '              className="animate-led h-[7px] w-[7px] shrink-0 rounded-full bg-glow shadow-[0_0_10px_#b9ffd9]"\n' +
      "            />\n" +
      "            Desk 04\n" +
      "          </span>\n" +
      '          <div className="truncate">Marketing &amp; Brand Refinement \u00b7 Sec 7</div>\n' +
      "          <p\n" +
      "            className={cn(\n" +
      '              "mt-1.5 max-w-[26ch] text-[11px] normal-case tracking-[0.02em] text-[#c2ccc5] [text-shadow:0_1px_10px_#000,0_0_3px_#000] transition-opacity duration-700 sm:mt-2 sm:max-w-[28ch] sm:text-[12px] sm:tracking-[0.03em]",\n' +
      '              hintDismissed && "opacity-0"\n' +
      "            )}\n" +
      "          >\n" +
      '            <span className="sm:hidden">Tap 10 glowing numbers or swipe up.</span>\n' +
      '            <span className="hidden sm:inline">\n' +
      "              Click 10 glowing numbers. Move your mouse to look around.\n" +
      "            </span>\n" +
      "          </p>\n" +
      "        </div>\n\n" +
      "        <div\n" +
      '          aria-live="polite"\n' +
      '          className="shrink-0 text-right font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#8c978f] sm:text-[11px] sm:tracking-[0.2em]"\n' +
      "        >\n" +
      '          Sorted{" "}\n' +
      "          <b\n" +
      "            ref={countRef}\n" +
      '            className="text-[13px] tracking-[0.1em] text-[#e9f1ea] tabular-nums sm:text-[15px] sm:tracking-[0.12em]"\n' +
      "          >\n" +
      "            {formattedCount}\n" +
      '          </b>{" "}\n' +
      "          / {totalCount}\n" +
      '          <div className="relative mt-1.5 ml-auto h-[3px] w-[86px] overflow-hidden rounded-full bg-[rgba(185,255,217,0.22)] sm:mt-2 sm:w-[140px]">',
  },
  {
    label: "Adjust bottom HUD, scroll cue & enter button for thicker letterbox and mobile",
    from:
      "      <footer\n" +
      "        className={cn(\n" +
      '          "hud-bottom-safe pointer-events-none absolute inset-x-0 bottom-0 z-[3] flex flex-col items-center gap-2 px-4 pb-[max(22px,env(safe-area-inset-bottom,0px))] text-center transition-all duration-500",\n' +
      '          introActive && "opacity-0",\n' +
      '          hideBottomHud && "invisible opacity-0"\n' +
      "        )}\n" +
      "      >\n" +
      "        <p\n" +
      "          className={cn(\n" +
      '            "max-w-[32ch] font-display text-[clamp(17px,2.3vw,25px)] font-semibold leading-tight text-white text-balance [text-shadow:0_2px_16px_rgba(0,0,0,0.92),0_0_4px_rgba(0,0,0,0.85)] transition-all duration-400",\n' +
      '            captionSwapping && "translate-y-1.5 opacity-0"\n' +
      "          )}\n" +
      "        >\n" +
      "          {caption}\n" +
      "        </p>\n\n" +
      '        <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">\n' +
      "          {shiftComplete && (\n" +
      "            <button\n" +
      '              type="button"\n' +
      "              onClick={onRestartShift}\n" +
      '              className="pointer-events-auto min-h-[46px] cursor-pointer rounded-full border border-glow/55 bg-[#0b1a15]/80 px-5 font-mono text-[12px] font-semibold uppercase tracking-[0.16em] text-glow backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-glow hover:text-floor focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white"\n' +
      "            >\n" +
      "              Start another shift\n" +
      "            </button>\n" +
      "          )}\n\n" +
      "          <button\n" +
      "            ref={openBtnRef}\n" +
      '            type="button"\n' +
      "            onClick={onWalkIn}\n" +
      "            className={cn(\n" +
      '              "pointer-events-auto inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full border border-white/35 bg-[#e9f2f0] px-6 font-sans text-[15px] font-bold tracking-[-0.01em] text-[#0d1d1a] shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_14px_34px_rgba(0,0,0,0.55),0_0_22px_rgba(185,255,217,0.28)] active:scale-[0.98] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#8fc7d4]",\n' +
      '              shiftComplete && "animate-pf-pulse"\n' +
      "            )}\n" +
      "          >\n" +
      "            View marketing portfolio\n" +
      '            <ArrowRight className="h-4 w-4" aria-hidden="true" />\n' +
      "          </button>\n" +
      "        </div>\n\n" +
      '        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#aab9af]/65">\n' +
      "          a fan scene inspired by severance\n" +
      "        </span>\n" +
      "      </footer>\n\n" +
      "      <div\n" +
      '        aria-hidden="true"\n' +
      "        className={cn(\n" +
      '          "pointer-events-none absolute right-6 bottom-[max(36px,calc(20px+3.6vh))] z-[3] hidden items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#c2ccc5] [text-shadow:0_1px_10px_#000] transition-opacity duration-500 md:inline-flex",\n' +
      '          showScrollCue ? "opacity-100" : "opacity-0"\n' +
      "        )}\n" +
      "      >\n" +
      "        scroll to sit down\n" +
      '        <ArrowDown className="animate-cue-bob h-3.5 w-3.5" />\n' +
      "      </div>\n\n" +
      "      <button\n" +
      '        type="button"\n' +
      "        onClick={onOpenDirect}\n" +
      "        className={cn(\n" +
      '          "absolute bottom-[11%] left-1/2 z-[4] inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#6ae0ee] bg-[#061226]/80 px-7 py-3.5 font-mono text-[12px] font-semibold uppercase tracking-[0.22em] whitespace-nowrap text-[#eaffff] shadow-[0_10px_30px_rgba(0,0,0,0.55),0_0_24px_rgba(95,214,230,0.22)] backdrop-blur-md transition-all duration-400 hover:bg-[#5fd6e6]/25 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",\n' +
      "          showEnterButton\n" +
      '            ? "pointer-events-auto translate-y-0 cursor-pointer opacity-100"\n' +
      '            : "pointer-events-none translate-y-1.5 opacity-0"\n' +
      "        )}\n" +
      "      >",
    to:
      "      <footer\n" +
      "        className={cn(\n" +
      '          "hud-bottom-safe pointer-events-none absolute inset-x-0 bottom-0 z-[3] flex flex-col items-center gap-1.5 px-4 text-center transition-all duration-500 sm:gap-2",\n' +
      '          introActive && "opacity-0",\n' +
      '          hideBottomHud && "invisible opacity-0"\n' +
      "        )}\n" +
      "      >\n" +
      "        <p\n" +
      "          className={cn(\n" +
      '            "max-w-[30ch] font-display text-[clamp(15px,4.2vw,25px)] font-semibold leading-tight text-white text-balance [text-shadow:0_2px_16px_rgba(0,0,0,0.92),0_0_4px_rgba(0,0,0,0.85)] transition-all duration-400 sm:max-w-[32ch]",\n' +
      '            captionSwapping && "translate-y-1.5 opacity-0"\n' +
      "          )}\n" +
      "        >\n" +
      "          {caption}\n" +
      "        </p>\n\n" +
      '        <div className="mt-0.5 flex flex-wrap items-center justify-center gap-2 sm:mt-1 sm:gap-2.5">\n' +
      "          {shiftComplete && (\n" +
      "            <button\n" +
      '              type="button"\n' +
      "              onClick={onRestartShift}\n" +
      '              className="pointer-events-auto min-h-[42px] cursor-pointer rounded-full border border-glow/55 bg-[#0b1a15]/80 px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-glow backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-glow hover:text-floor focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white sm:min-h-[46px] sm:px-5 sm:text-[12px] sm:tracking-[0.16em]"\n' +
      "            >\n" +
      "              Start another shift\n" +
      "            </button>\n" +
      "          )}\n\n" +
      "          <button\n" +
      "            ref={openBtnRef}\n" +
      '            type="button"\n' +
      "            onClick={onWalkIn}\n" +
      "            className={cn(\n" +
      '              "pointer-events-auto inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-white/35 bg-[#e9f2f0] px-5 font-sans text-[14px] font-bold tracking-[-0.01em] text-[#0d1d1a] shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_14px_34px_rgba(0,0,0,0.55),0_0_22px_rgba(185,255,217,0.28)] active:scale-[0.98] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#8fc7d4] sm:min-h-[46px] sm:px-6 sm:text-[15px]",\n' +
      '              shiftComplete && "animate-pf-pulse"\n' +
      "            )}\n" +
      "          >\n" +
      "            View marketing portfolio\n" +
      '            <ArrowRight className="h-4 w-4" aria-hidden="true" />\n' +
      "          </button>\n" +
      "        </div>\n\n" +
      '        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#aab9af]/65 sm:text-[11px]">\n' +
      "          a fan scene inspired by severance\n" +
      "        </span>\n" +
      "      </footer>\n\n" +
      "      <div\n" +
      '        aria-hidden="true"\n' +
      "        className={cn(\n" +
      '          "pointer-events-none absolute right-6 bottom-[calc(18px+var(--letterbox))] z-[3] hidden items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#c2ccc5] [text-shadow:0_1px_10px_#000] transition-opacity duration-500 md:inline-flex",\n' +
      '          showScrollCue ? "opacity-100" : "opacity-0"\n' +
      "        )}\n" +
      "      >\n" +
      "        scroll to sit down\n" +
      '        <ArrowDown className="animate-cue-bob h-3.5 w-3.5" />\n' +
      "      </div>\n\n" +
      "      <button\n" +
      '        type="button"\n' +
      "        onClick={onOpenDirect}\n" +
      "        className={cn(\n" +
      '          "absolute bottom-[max(12%,calc(22px+var(--letterbox)))] left-1/2 z-[4] inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#6ae0ee] bg-[#061226]/85 px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap text-[#eaffff] shadow-[0_10px_30px_rgba(0,0,0,0.55),0_0_24px_rgba(95,214,230,0.22)] backdrop-blur-md transition-all duration-400 hover:bg-[#5fd6e6]/25 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:px-7 sm:py-3.5 sm:text-[12px] sm:tracking-[0.22em]",\n' +
      "          showEnterButton\n" +
      '            ? "pointer-events-auto translate-y-0 cursor-pointer opacity-100"\n' +
      '            : "pointer-events-none translate-y-1.5 opacity-0"\n' +
      "        )}\n" +
      "      >",
  },
]);

// 8. PortfolioOverlay.tsx: mobile scrollable nav, hero layout, ribbons & safe pull-to-exit
patchFile("src/components/portfolio/PortfolioOverlay.tsx", [
  {
    label: "Open elevator doors earlier on mobile viewports",
    from: "        if (ft < m.vh * 0.78) nextOpened.add(f);",
    to: "        if (ft < m.vh * 0.88) nextOpened.add(f);",
  },
  {
    label: "Prevent accidental pull-down close on mobile touch",
    from:
      "      onTouchMove={(e) => {\n" +
      "        if (!open || touchStartYRef.current == null) return;\n" +
      "        if (e.touches[0].clientY - touchStartYRef.current > 75 && canExitAtTop()) {\n" +
      "          onClose();\n" +
      "        }\n" +
      "      }}",
    to:
      "      onTouchMove={(e) => {\n" +
      "        if (!open || touchStartYRef.current == null) return;\n" +
      "        if (e.touches[0].clientY - touchStartYRef.current > 125 && canExitAtTop()) {\n" +
      "          touchStartYRef.current = null;\n" +
      "          onClose();\n" +
      "        }\n" +
      "      }}\n" +
      "      onTouchEnd={() => {\n" +
      "        touchStartYRef.current = null;\n" +
      "      }}",
  },
  {
    label: "Fix clipped glass navbar on mobile (scrollable links + pinned Office button)",
    from:
      "      {/* Floating glass nav */}\n" +
      "      <nav\n" +
      '        aria-label="Portfolio sections"\n' +
      '        className="absolute top-[calc(12px+env(safe-area-inset-top,0px))] left-1/2 z-[8] flex max-w-[calc(100vw-16px)] -translate-x-1/2 items-center gap-0.5 overflow-hidden rounded-full border border-pale/22 bg-[#0b1413]/86 p-1 whitespace-nowrap shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_14px_36px_rgba(0,0,0,0.48)] backdrop-blur-xl sm:p-1.5"\n' +
      "      >\n" +
      "        {NAV_ITEMS.map((item) => (\n" +
      "          <button\n" +
      "            key={item.id}\n" +
      '            type="button"\n' +
      '            aria-current={activeNav === item.id ? "true" : undefined}\n' +
      "            onClick={() => handleNavJump(item.id)}\n" +
      "            className={cn(\n" +
      '              "min-h-9 cursor-pointer rounded-full px-2 py-1.5 text-[12px] font-semibold transition-colors sm:min-h-10 sm:px-3.5 sm:text-[13.5px]",\n' +
      "              activeNav === item.id\n" +
      '                ? "bg-pale/16 text-white"\n' +
      '                : "text-muted hover:bg-pale/16 hover:text-white"\n' +
      "            )}\n" +
      "          >\n" +
      "            {item.label}\n" +
      "          </button>\n" +
      "        ))}\n\n" +
      "        <button\n" +
      '          type="button"\n' +
      "          onClick={onClose}\n" +
      '          aria-label="Back to office"\n' +
      '          className="ml-1 min-h-9 cursor-pointer rounded-full bg-pale px-2.5 py-1.5 text-[12px] font-semibold text-ink transition-colors hover:bg-white sm:min-h-10 sm:px-3.5 sm:text-[13.5px]"\n' +
      "        >\n" +
      '          <span className="hidden md:inline">Back to office</span>\n' +
      '          <span className="md:hidden">Office</span>\n' +
      "        </button>\n\n" +
      "        <span\n" +
      "          ref={progRef}\n" +
      '          aria-hidden="true"\n' +
      '          className="absolute right-5 bottom-0 left-5 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#74d9ab] to-sage will-change-transform"\n' +
      "        />\n" +
      "      </nav>",
    to:
      "      {/* Floating glass nav */}\n" +
      "      <nav\n" +
      '        aria-label="Portfolio sections"\n' +
      '        className="absolute top-[calc(10px+env(safe-area-inset-top,0px))] left-1/2 z-[8] flex w-max max-w-[calc(100vw-16px)] -translate-x-1/2 items-center gap-1 overflow-hidden rounded-full border border-pale/22 bg-[#0b1413]/90 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_14px_36px_rgba(0,0,0,0.48)] backdrop-blur-xl sm:top-[calc(12px+env(safe-area-inset-top,0px))] sm:p-1.5"\n' +
      "      >\n" +
      '        <div className="no-scrollbar flex min-w-0 items-center gap-0.5 overflow-x-auto whitespace-nowrap">\n' +
      "          {NAV_ITEMS.map((item) => (\n" +
      "            <button\n" +
      "              key={item.id}\n" +
      '              type="button"\n' +
      '              aria-current={activeNav === item.id ? "true" : undefined}\n' +
      "              onClick={() => handleNavJump(item.id)}\n" +
      "              className={cn(\n" +
      '                "min-h-9 shrink-0 cursor-pointer rounded-full px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors sm:min-h-10 sm:px-3.5 sm:text-[13.5px]",\n' +
      "                activeNav === item.id\n" +
      '                  ? "bg-pale/16 text-white"\n' +
      '                  : "text-muted hover:bg-pale/16 hover:text-white"\n' +
      "              )}\n" +
      "            >\n" +
      "              {item.label}\n" +
      "            </button>\n" +
      "          ))}\n" +
      "        </div>\n\n" +
      "        <button\n" +
      '          type="button"\n' +
      "          onClick={onClose}\n" +
      '          aria-label="Back to office"\n' +
      '          className="min-h-9 shrink-0 cursor-pointer rounded-full bg-pale px-3 py-1.5 text-[11.5px] font-semibold whitespace-nowrap text-ink transition-colors hover:bg-white sm:ml-0.5 sm:min-h-10 sm:px-3.5 sm:text-[13.5px]"\n' +
      "        >\n" +
      '          <span className="hidden md:inline">Back to office</span>\n' +
      '          <span className="md:hidden">Office</span>\n' +
      "        </button>\n\n" +
      "        <span\n" +
      "          ref={progRef}\n" +
      '          aria-hidden="true"\n' +
      '          className="pointer-events-none absolute right-5 bottom-0 left-5 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#74d9ab] to-sage will-change-transform"\n' +
      "        />\n" +
      "      </nav>",
  },
  {
    label: "Improve Hero typography, CTA stacking, pillar cards & ribbons on mobile",
    from:
      "          <header\n" +
      '            data-sec="top"\n' +
      '            className="relative isolate flex min-h-[var(--vh,100dvh)] flex-col justify-between gap-4.5 bg-[radial-gradient(95%_75%_at_50%_28%,#2c4741_0%,#172a27_46%,#0d1615_100%)] px-[var(--side)] pt-[calc(78px+env(safe-area-inset-top,0px))] pb-6 text-center"\n' +
      "          >\n" +
      "            <div\n" +
      '              aria-hidden="true"\n' +
      '              className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[22%] overflow-hidden opacity-40 [mask-image:linear-gradient(#000_35%,transparent)] [perspective:420px]"\n' +
      "            >\n" +
      '              <div className="pf-ceil-grid absolute -inset-x-[60%] top-0 h-[320%]" />\n' +
      "            </div>\n\n" +
      '            <h1 className="sr-only">\n' +
      "              Noise in. Brand out. Zahra Qorbany \u2014 Digital Marketing Manager, Brand Strategist\n" +
      "              &amp; Head of Marketing.\n" +
      "            </h1>\n\n" +
      "            <ParticleHeadline ref={headlineRef} reducedMotion={reducedMotion} />\n\n" +
      '            <div className="flex flex-col items-center gap-3.5">\n' +
      '              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-sage">\n' +
      "                Zahra Qorbany \u00b7 Digital Marketing Manager &amp; Brand Strategist\n" +
      "              </p>\n" +
      '              <p className="max-w-[48ch] text-[clamp(18px,2.1vw,25px)] leading-[1.42] font-semibold text-balance">\n' +
      "                I turn business goals into full-funnel marketing strategies, high-converting\n" +
      "                campaigns, and sharp brand positioning built for measurable growth.\n" +
      "              </p>\n" +
      '              <div className="flex flex-wrap justify-center gap-2.5">\n' +
      "                <button\n" +
      '                  type="button"\n' +
      '                  onClick={() => handleNavJump("contact")}\n' +
      '                  className="inline-flex min-h-[50px] cursor-pointer items-center justify-center rounded-full border-[1.5px] border-pale bg-pale px-6.5 py-3 text-base font-bold text-ink transition hover:-translate-y-0.5 hover:border-white hover:bg-white hover:shadow-[0_10px_26px_rgba(0,0,0,0.35)]"\n' +
      "                >\n" +
      "                  Let\u2019s grow your brand\n" +
      "                </button>\n" +
      "                <button\n" +
      '                  type="button"\n' +
      '                  onClick={() => handleNavJump("playbook")}\n' +
      '                  className="inline-flex min-h-[50px] cursor-pointer items-center justify-center rounded-full border-[1.5px] border-[#e6eef0]/45 px-6.5 py-3 text-base font-bold transition hover:-translate-y-0.5 hover:border-white hover:bg-white/[0.08]"\n' +
      "                >\n" +
      "                  See my 10 deliverables\n" +
      "                </button>\n" +
      "              </div>\n" +
      "            </div>\n\n" +
      '            <div className="mt-2 grid grid-cols-2 gap-2 text-left md:grid-cols-4 md:gap-2.5">\n' +
      "              {HERO_BINS.map((bin, idx) => (\n" +
      "                <button\n" +
      "                  key={bin.title}\n" +
      '                  type="button"\n' +
      "                  onClick={() => handlePillarJump(idx)}\n" +
      '                  className="cursor-pointer rounded-2xl border border-[rgba(196,208,218,0.19)] bg-[#e8edef]/[0.045] p-3 backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:border-sage hover:bg-[#e8edef]/[0.11] md:p-4"\n' +
      "                >\n" +
      '                  <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-sage/85">\n' +
      "                    <span>0{idx + 1}</span>\n" +
      '                    <span aria-hidden="true">\u2197</span>\n' +
      "                  </div>\n" +
      '                  <b className="block text-[15px] leading-snug md:text-[17px]">{bin.title}</b>\n' +
      '                  <span className="mt-0.5 block text-xs leading-snug text-muted md:text-[13px]">\n' +
      "                    {bin.subtitle}\n" +
      "                  </span>\n" +
      "                </button>\n" +
      "              ))}\n" +
      "            </div>\n" +
      "          </header>\n\n" +
      "          {/* Crossed scroll ribbons */}\n" +
      '          <div className="relative h-[196px] overflow-hidden" aria-hidden="true">\n' +
      '            <div className="absolute top-[70px] -left-[5%] w-[110%] rotate-[2.5deg] overflow-hidden bg-[#243946] py-3 text-[clamp(22px,3vw,36px)] font-extrabold whitespace-nowrap text-pale">\n' +
      '              <div ref={ribbonBackRef} className="inline-block will-change-transform">\n' +
      "                {ribbonBackText}\n" +
      "              </div>\n" +
      "            </div>\n" +
      '            <div className="absolute top-[70px] -left-[5%] w-[110%] -rotate-[3deg] overflow-hidden bg-sage py-3 text-[clamp(22px,3vw,36px)] font-extrabold whitespace-nowrap text-ink shadow-[0_12px_30px_rgba(0,0,0,0.35)]">',
    to:
      "          <header\n" +
      '            data-sec="top"\n' +
      '            className="relative isolate flex min-h-[var(--vh,100dvh)] flex-col justify-between gap-3.5 bg-[radial-gradient(95%_75%_at_50%_28%,#2c4741_0%,#172a27_46%,#0d1615_100%)] px-[var(--side)] pt-[calc(66px+env(safe-area-inset-top,0px))] pb-5 text-center sm:gap-4.5 sm:pt-[calc(78px+env(safe-area-inset-top,0px))] sm:pb-6"\n' +
      "          >\n" +
      "            <div\n" +
      '              aria-hidden="true"\n' +
      '              className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[22%] overflow-hidden opacity-40 [mask-image:linear-gradient(#000_35%,transparent)] [perspective:420px]"\n' +
      "            >\n" +
      '              <div className="pf-ceil-grid absolute -inset-x-[60%] top-0 h-[320%]" />\n' +
      "            </div>\n\n" +
      '            <h1 className="sr-only">\n' +
      "              Noise in. Brand out. Zahra Qorbany \u2014 Digital Marketing Manager, Brand Strategist\n" +
      "              &amp; Head of Marketing.\n" +
      "            </h1>\n\n" +
      "            <ParticleHeadline ref={headlineRef} reducedMotion={reducedMotion} />\n\n" +
      '            <div className="flex flex-col items-center gap-2.5 sm:gap-3.5">\n' +
      '              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-sage sm:text-xs sm:tracking-[0.16em]">\n' +
      "                Zahra Qorbany \u00b7 Digital Marketing Manager &amp; Brand Strategist\n" +
      "              </p>\n" +
      '              <p className="max-w-[46ch] text-[clamp(15.5px,4vw,25px)] leading-[1.45] font-semibold text-balance sm:max-w-[48ch] sm:leading-[1.42]">\n' +
      "                I turn business goals into full-funnel marketing strategies, high-converting\n" +
      "                campaigns, and sharp brand positioning built for measurable growth.\n" +
      "              </p>\n" +
      '              <div className="flex w-full max-w-[420px] flex-col justify-center gap-2 sm:w-auto sm:max-w-none sm:flex-row sm:flex-wrap sm:gap-2.5">\n' +
      "                <button\n" +
      '                  type="button"\n' +
      '                  onClick={() => handleNavJump("contact")}\n' +
      '                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full border-[1.5px] border-pale bg-pale px-5 py-2.5 text-[14.5px] font-bold text-ink transition hover:-translate-y-0.5 hover:border-white hover:bg-white hover:shadow-[0_10px_26px_rgba(0,0,0,0.35)] sm:min-h-[50px] sm:w-auto sm:px-6.5 sm:py-3 sm:text-base"\n' +
      "                >\n" +
      "                  Let\u2019s grow your brand\n" +
      "                </button>\n" +
      "                <button\n" +
      '                  type="button"\n' +
      '                  onClick={() => handleNavJump("playbook")}\n' +
      '                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full border-[1.5px] border-[#e6eef0]/45 px-5 py-2.5 text-[14.5px] font-bold transition hover:-translate-y-0.5 hover:border-white hover:bg-white/[0.08] sm:min-h-[50px] sm:w-auto sm:px-6.5 sm:py-3 sm:text-base"\n' +
      "                >\n" +
      "                  See my 10 deliverables\n" +
      "                </button>\n" +
      "              </div>\n" +
      "            </div>\n\n" +
      '            <div className="mt-1 grid grid-cols-2 gap-2 text-left sm:mt-2 md:grid-cols-4 md:gap-2.5">\n' +
      "              {HERO_BINS.map((bin, idx) => (\n" +
      "                <button\n" +
      "                  key={bin.title}\n" +
      '                  type="button"\n' +
      "                  onClick={() => handlePillarJump(idx)}\n" +
      '                  className="cursor-pointer rounded-2xl border border-[rgba(196,208,218,0.19)] bg-[#e8edef]/[0.045] p-2.5 backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:border-sage hover:bg-[#e8edef]/[0.11] sm:p-3 md:p-4"\n' +
      "                >\n" +
      '                  <div className="mb-1 flex items-center justify-between font-mono text-[10px] text-sage/85 sm:mb-1.5 sm:text-[11px]">\n' +
      "                    <span>0{idx + 1}</span>\n" +
      '                    <span aria-hidden="true">\u2197</span>\n' +
      "                  </div>\n" +
      '                  <b className="block text-[13.5px] leading-snug sm:text-[15px] md:text-[17px]">{bin.title}</b>\n' +
      '                  <span className="mt-0.5 block text-[11px] leading-snug text-muted sm:text-xs md:text-[13px]">\n' +
      "                    {bin.subtitle}\n" +
      "                  </span>\n" +
      "                </button>\n" +
      "              ))}\n" +
      "            </div>\n" +
      "          </header>\n\n" +
      "          {/* Crossed scroll ribbons */}\n" +
      '          <div className="relative h-[132px] overflow-hidden sm:h-[196px]" aria-hidden="true">\n' +
      '            <div className="absolute top-[46px] -left-[5%] w-[110%] rotate-[2.5deg] overflow-hidden bg-[#243946] py-2 text-[clamp(16px,4.5vw,36px)] font-extrabold whitespace-nowrap text-pale sm:top-[70px] sm:py-3">\n' +
      '              <div ref={ribbonBackRef} className="inline-block will-change-transform">\n' +
      "                {ribbonBackText}\n" +
      "              </div>\n" +
      "            </div>\n" +
      '            <div className="absolute top-[46px] -left-[5%] w-[110%] -rotate-[3deg] overflow-hidden bg-sage py-2 text-[clamp(16px,4.5vw,36px)] font-extrabold whitespace-nowrap text-ink shadow-[0_12px_30px_rgba(0,0,0,0.35)] sm:top-[70px] sm:py-3">',
  },
]);

// 9. ParticleHeadline.tsx: mobile sizing & legibility
patchFile("src/components/portfolio/ParticleHeadline.tsx", [
  {
    label: "Improve line-break threshold on small phones",
    from: '      const lines = w < 600 && h > 240 ? ["NOISE", "IN.", "BRAND", "OUT."] : ["NOISE IN.", "BRAND OUT."];',
    to: '      const lines = w < 480 && h > 210 ? ["NOISE", "IN.", "BRAND", "OUT."] : ["NOISE IN.", "BRAND OUT."];',
  },
  {
    label: "Boost ghost headline clarity on mobile",
    from: "          fg.globalAlpha = (w < 700 ? 0.55 : 0.42) * Math.max(0, 1 - gone * 2.2);",
    to: "          fg.globalAlpha = (w < 700 ? 0.68 : 0.42) * Math.max(0, 1 - gone * 2.2);",
  },
  {
    label: "Balance ParticleHeadline height on mobile",
    from: '        className="relative min-h-[170px] flex-[1_1_220px] touch-pan-y"',
    to: '        className="relative min-h-[130px] flex-[1_1_155px] touch-pan-y sm:min-h-[170px] sm:flex-[1_1_220px]"',
  },
]);

// 10. ScrollStory.tsx: fix mobile text overflow & Brand DNA off-screen clipping
patchFile("src/components/portfolio/ScrollStory.tsx", [
  {
    label: "Tighten ScrollStory scroll length on mobile",
    from: '      className="pf-story h-[calc(var(--vh,700px)*4.6)]"',
    to: '      className="pf-story h-[calc(var(--vh,700px)*3.4)] md:h-[calc(var(--vh,700px)*4.6)]"',
  },
  {
    label: "Adjust step vertical padding & spacing on mobile",
    from: '"pf-step absolute inset-0 flex flex-col items-center justify-center gap-8 px-[var(--side)] py-20 text-center"',
    to: '"pf-step absolute inset-0 flex flex-col items-center justify-center gap-5 px-[var(--side)] py-16 text-center sm:gap-8 sm:py-20"',
    count: 6,
  },
  {
    label: "Scale ScrollStory headlines cleanly on narrow mobile screens",
    from: 'className="max-w-[14ch] text-[clamp(40px,7.2vw,98px)] leading-[1.18] font-extrabold text-balance"',
    to: 'className="max-w-[15ch] text-[clamp(28px,7.5vw,98px)] leading-[1.18] font-extrabold text-balance sm:max-w-[14ch]"',
    count: 5,
  },
  {
    label: "Center Brand DNA tag under word on mobile so it never clips off-screen",
    from: 'className="pf-design-tag absolute top-full left-full mt-3.5 -ml-1.5 rounded-r-[14px] rounded-bl-[14px] bg-sage px-3 py-1.5 text-[15px] leading-snug whitespace-nowrap text-ink"',
    to: 'className="pf-design-tag absolute top-full left-1/2 mt-2.5 -translate-x-1/2 rounded-full bg-sage px-2.5 py-1 text-[12px] leading-snug whitespace-nowrap text-ink sm:left-full sm:mt-3.5 sm:-ml-1.5 sm:translate-x-0 sm:rounded-none sm:rounded-r-[14px] sm:rounded-bl-[14px] sm:px-3 sm:py-1.5 sm:text-[15px]"',
  },
  {
    label: "Compact ROAS badge on mobile",
    from: 'className="pf-toast rounded-full bg-sage px-5 py-2.5 text-base font-bold text-ink"',
    to: 'className="pf-toast rounded-full bg-sage px-4 py-2 text-sm font-bold text-ink sm:px-5 sm:py-2.5 sm:text-base"',
  },
  {
    label: "Compact track() subtitle on mobile",
    from: 'className="-mt-3.5 text-[19px] text-muted"',
    to: 'className="-mt-2 text-[14.5px] text-muted sm:-mt-3.5 sm:text-[19px]"',
  },
  {
    label: "Scale final step heading & role pills on mobile",
    from:
      '          <p className="text-[clamp(36px,6vw,80px)] leading-[1.16] font-extrabold text-balance">\n' +
      "            Built for growth.\n" +
      "            <br />\n" +
      "            Led with clarity.\n" +
      "          </p>\n" +
      '          <ul className="flex max-w-[820px] flex-wrap justify-center gap-3">\n' +
      "            {TARGET_PILLS.map((label, i) => (\n" +
      "              <li\n" +
      "                key={label}\n" +
      "                className={cn(\n" +
      '                  "rounded-full border border-pale/40 bg-pale/5 px-5 py-2.5 text-base",',
    to:
      '          <p className="text-[clamp(28px,6.8vw,80px)] leading-[1.16] font-extrabold text-balance">\n' +
      "            Built for growth.\n" +
      "            <br />\n" +
      "            Led with clarity.\n" +
      "          </p>\n" +
      '          <ul className="flex max-w-[820px] flex-wrap justify-center gap-2 sm:gap-3">\n' +
      "            {TARGET_PILLS.map((label, i) => (\n" +
      "              <li\n" +
      "                key={label}\n" +
      "                className={cn(\n" +
      '                  "rounded-full border border-pale/40 bg-pale/5 px-3.5 py-1.5 text-[13px] sm:px-5 sm:py-2.5 sm:text-base",',
  },
  {
    label: "Adjust bottom step indicator spacing on mobile",
    from: 'className="absolute inset-x-0 bottom-6 z-[2] flex justify-center gap-2"',
    to: 'className="absolute inset-x-0 bottom-4 z-[2] flex justify-center gap-2 sm:bottom-6"',
  },
]);

// 11. ProofCarousel.tsx: mobile slide proportions, visuals & typography
patchFile("src/components/portfolio/ProofCarousel.tsx", [
  {
    label: "Make 500K followers visual responsive inside mobile cards",
    from:
      '          <b\n' +
      '            ref={countNumberRef}\n' +
      '            className="text-[clamp(38px,6vw,72px)] leading-none font-extrabold text-sage tabular-nums"\n' +
      "          >\n" +
      "            500,000+\n" +
      "          </b>\n" +
      '          <div className="grid w-full max-w-[380px] grid-cols-[repeat(20,1fr)] gap-1.5">',
    to:
      '          <b\n' +
      '            ref={countNumberRef}\n' +
      '            className="text-[clamp(32px,8.5vw,72px)] leading-none font-extrabold text-sage tabular-nums"\n' +
      "          >\n" +
      "            500,000+\n" +
      "          </b>\n" +
      '          <div className="grid w-full max-w-[380px] grid-cols-[repeat(20,1fr)] gap-1 sm:gap-1.5">',
  },
  {
    label: "Prevent stacked system pills from clipping in mobile cards",
    from:
      '        <div\n' +
      '          aria-hidden="true"\n' +
      '          className="flex flex-col items-center justify-center gap-1.5"\n' +
      "        >\n" +
      "          {STACK_PILLS.map(([label, x, y, rot], idx) => (\n" +
      "            <span\n" +
      "              key={label}\n" +
      "              className={cn(\n" +
      '                "stack-pill rounded-full px-4.5 py-1 text-[clamp(13px,1.7vw,17px)] leading-normal font-bold text-ink",',
    to:
      '        <div\n' +
      '          aria-hidden="true"\n' +
      '          className="flex flex-col items-center justify-center gap-1 py-2 sm:gap-1.5"\n' +
      "        >\n" +
      "          {STACK_PILLS.map(([label, x, y, rot], idx) => (\n" +
      "            <span\n" +
      "              key={label}\n" +
      "              className={cn(\n" +
      '                "stack-pill rounded-full px-3 py-0.5 text-[11.5px] leading-normal font-bold text-ink sm:px-4.5 sm:py-1 sm:text-[clamp(13px,1.7vw,17px)]",',
  },
  {
    label: "Fix ProofCarousel mobile card height, header & caption sizing",
    from:
      '      className="pf-proof h-[calc(var(--vh,700px)*3.4)] bg-slate-deep"\n' +
      "    >\n" +
      '      <div className="pf-pin sticky top-0 flex h-[var(--vh,700px)] flex-col justify-center gap-6 overflow-hidden pt-16">\n' +
      '        <div className="flex items-baseline justify-between gap-5 px-[var(--side)]">\n' +
      '          <h2 className="text-[clamp(36px,5.4vw,66px)] leading-[1.08] font-extrabold tracking-[-0.02em]">\n' +
      "            Proof of growth\n" +
      "          </h2>\n" +
      '          <p aria-hidden="true" className="text-lg text-muted tabular-nums">\n' +
      '            <b className="text-[34px] text-sage">{activeSlide + 1}</b> / {PROOF_ITEMS.length}\n' +
      "          </p>\n" +
      "        </div>\n\n" +
      "        <ul\n" +
      "          ref={trackRef}\n" +
      '          className="flex w-max gap-5 px-[var(--side)] will-change-transform"\n' +
      "        >\n" +
      "          {PROOF_ITEMS.map((item, idx) => (\n" +
      "            <li\n" +
      "              key={item.id}\n" +
      "              onClick={() => onSelectSlide(idx)}\n" +
      "              className={cn(\n" +
      '                "pf-slide flex h-[min(460px,calc(var(--vh,700px)-220px))] min-h-[300px] w-[min(82vw,600px)] flex-col gap-4.5 rounded-[26px] border border-[rgba(196,208,218,0.19)] p-[clamp(18px,2.6vw,30px)]",\n' +
      "                idx % 2 === 1\n" +
      '                  ? "bg-gradient-to-br from-[#254138] to-[#1c322b]"\n' +
      '                  : "bg-gradient-to-br from-[#243b47] to-[#1c2e38]",\n' +
      '                activeSlide === idx ? "on cursor-default" : "cursor-pointer"\n' +
      "              )}\n" +
      "            >\n" +
      '              <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-white/[0.04] bg-[#06100f]/50">\n' +
      "                <ProofVisual id={item.id} countNumberRef={countNumberRef} />\n" +
      "              </div>\n" +
      '              <p className="text-[clamp(20px,2.5vw,30px)] leading-[1.26] font-extrabold">',
    to:
      '      className="pf-proof h-[calc(var(--vh,700px)*2.8)] bg-slate-deep md:h-[calc(var(--vh,700px)*3.4)]"\n' +
      "    >\n" +
      '      <div className="pf-pin sticky top-0 flex h-[var(--vh,700px)] flex-col justify-center gap-4 overflow-hidden pt-14 sm:gap-6 sm:pt-16">\n' +
      '        <div className="flex items-baseline justify-between gap-3 px-[var(--side)] sm:gap-5">\n' +
      '          <h2 className="text-[clamp(28px,7vw,66px)] leading-[1.08] font-extrabold tracking-[-0.02em]">\n' +
      "            Proof of growth\n" +
      "          </h2>\n" +
      '          <p aria-hidden="true" className="shrink-0 text-sm text-muted tabular-nums sm:text-lg">\n' +
      '            <b className="text-[24px] text-sage sm:text-[34px]">{activeSlide + 1}</b> / {PROOF_ITEMS.length}\n' +
      "          </p>\n" +
      "        </div>\n\n" +
      "        <ul\n" +
      "          ref={trackRef}\n" +
      '          className="flex w-max gap-3.5 px-[var(--side)] will-change-transform sm:gap-5"\n' +
      "        >\n" +
      "          {PROOF_ITEMS.map((item, idx) => (\n" +
      "            <li\n" +
      "              key={item.id}\n" +
      "              onClick={() => onSelectSlide(idx)}\n" +
      "              className={cn(\n" +
      '                "pf-slide flex h-[min(420px,calc(var(--vh,700px)-185px))] min-h-[260px] w-[min(86vw,600px)] flex-col gap-3 rounded-[22px] border border-[rgba(196,208,218,0.19)] p-4 sm:h-[min(460px,calc(var(--vh,700px)-220px))] sm:min-h-[300px] sm:w-[min(82vw,600px)] sm:gap-4.5 sm:rounded-[26px] sm:p-[clamp(18px,2.6vw,30px)]",\n' +
      "                idx % 2 === 1\n" +
      '                  ? "bg-gradient-to-br from-[#254138] to-[#1c322b]"\n' +
      '                  : "bg-gradient-to-br from-[#243b47] to-[#1c2e38]",\n' +
      '                activeSlide === idx ? "on cursor-default" : "cursor-pointer"\n' +
      "              )}\n" +
      "            >\n" +
      '              <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-white/[0.04] bg-[#06100f]/50">\n' +
      "                <ProofVisual id={item.id} countNumberRef={countNumberRef} />\n" +
      "              </div>\n" +
      '              <p className="text-[clamp(16px,4.2vw,30px)] leading-[1.3] font-extrabold sm:leading-[1.26]">',
  },
]);

// 12. GrowthPillars.tsx: mobile padding, heading & skill pills
patchFile("src/components/portfolio/GrowthPillars.tsx", [
  {
    label: "Improve GrowthPillars spacing & typography on mobile",
    from:
      '      className="px-[var(--side)] py-[clamp(72px,10vw,124px)]"\n' +
      "    >\n" +
      '      <span className="mb-3 inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-sage">\n' +
      "        Core Marketing Architecture\n" +
      "      </span>\n" +
      '      <h2 className="text-[clamp(36px,5.4vw,66px)] leading-[1.08] font-extrabold tracking-[-0.02em]">\n' +
      "        How I build growth\n" +
      "      </h2>\n" +
      '      <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-muted">',
    to:
      '      className="px-[var(--side)] py-[clamp(52px,8vw,124px)]"\n' +
      "    >\n" +
      '      <span className="mb-2.5 inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-sage sm:mb-3">\n' +
      "        Core Marketing Architecture\n" +
      "      </span>\n" +
      '      <h2 className="text-[clamp(28px,7vw,66px)] leading-[1.08] font-extrabold tracking-[-0.02em]">\n' +
      "        How I build growth\n" +
      "      </h2>\n" +
      '      <p className="mt-3 max-w-[58ch] text-[15.5px] leading-relaxed text-muted sm:mt-4 sm:text-lg">',
  },
  {
    label: "Refine GrowthPillars SVG height and skill pills on mobile",
    from:
      '                className="h-24 w-full rounded-[14px] border border-white/[0.04] bg-black/25 text-[var(--a)]"',
    to:
      '                className="h-20 w-full rounded-[14px] border border-white/[0.04] bg-black/25 text-[var(--a)] sm:h-24"',
  },
  {
    label: "Scale skill pills cleanly on mobile",
    from: '                    className="rounded-[9px] border border-pale/12 bg-pale/[0.08] px-3 py-1.5 text-sm leading-snug"',
    to: '                    className="rounded-[9px] border border-pale/12 bg-pale/[0.08] px-2.5 py-1 text-[12.5px] leading-snug sm:px-3 sm:py-1.5 sm:text-sm"',
  },
]);

// 13. MarketingPlaybook.tsx: 2x2 mobile filter tabs & stacked deliverable cards
patchFile("src/components/portfolio/MarketingPlaybook.tsx", [
  {
    label: "Improve MarketingPlaybook heading & padding on mobile",
    from:
      '      className="border-y border-[rgba(196,208,218,0.19)] bg-gradient-to-b from-[#101d1c] via-[#14242a] to-[#111f1e] px-[var(--side)] py-[clamp(72px,10vw,124px)]"\n' +
      "    >\n" +
      '      <span className="mb-3 inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-sage">\n' +
      "        Leadership Scope &amp; Executive Outputs\n" +
      "      </span>\n" +
      '      <h2 className="text-[clamp(36px,5.4vw,66px)] leading-[1.08] font-extrabold tracking-[-0.02em]">\n' +
      "        Roles &amp; Deliverables\n" +
      "      </h2>\n" +
      '      <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-muted">',
    to:
      '      className="border-y border-[rgba(196,208,218,0.19)] bg-gradient-to-b from-[#101d1c] via-[#14242a] to-[#111f1e] px-[var(--side)] py-[clamp(52px,8vw,124px)]"\n' +
      "    >\n" +
      '      <span className="mb-2.5 inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-sage sm:mb-3">\n' +
      "        Leadership Scope &amp; Executive Outputs\n" +
      "      </span>\n" +
      '      <h2 className="text-[clamp(28px,7vw,66px)] leading-[1.08] font-extrabold tracking-[-0.02em]">\n' +
      "        Roles &amp; Deliverables\n" +
      "      </h2>\n" +
      '      <p className="mt-3 max-w-[58ch] text-[15.5px] leading-relaxed text-muted sm:mt-4 sm:text-lg">',
  },
  {
    label: "Use clean 2x2 filter grid on mobile and stack DOC badge above text",
    from:
      '        <div\n' +
      '          role="tablist"\n' +
      '          aria-label="Filter deliverables"\n' +
      '          className="flex flex-wrap gap-1.5 rounded-full border border-[rgba(196,208,218,0.19)] bg-[#060e0d]/55 p-1.5"\n' +
      "        >\n" +
      "          {FILTERS.map((f) => {\n" +
      "            const active = filter === f.value;\n" +
      "            return (\n" +
      "              <button\n" +
      "                key={f.value}\n" +
      '                type="button"\n' +
      '                role="tab"\n' +
      "                aria-selected={active}\n" +
      "                onClick={() => handleFilter(f.value)}\n" +
      "                className={cn(\n" +
      '                  "min-h-9 cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors",\n' +
      '                  active ? "bg-sage text-ink" : "text-muted hover:text-white"\n' +
      "                )}\n" +
      "              >\n" +
      "                {f.label}\n" +
      "              </button>\n" +
      "            );\n" +
      "          })}\n" +
      "        </div>\n" +
      "      </div>\n\n" +
      '      <div className="mt-6 grid grid-cols-1 gap-3.5 md:grid-cols-2">\n' +
      "        {visibleDeliverables.map((doc) => (\n" +
      "          <article\n" +
      "            key={doc.code}\n" +
      '            className="flex items-start gap-4 rounded-[18px] border border-[rgba(196,208,218,0.19)] bg-[#101e1c]/75 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-sage/65 hover:bg-[#162a27]/85"',
    to:
      '        <div\n' +
      '          role="tablist"\n' +
      '          aria-label="Filter deliverables"\n' +
      '          className="grid w-full grid-cols-2 gap-1.5 rounded-2xl border border-[rgba(196,208,218,0.19)] bg-[#060e0d]/55 p-1.5 sm:flex sm:w-auto sm:flex-wrap sm:rounded-full"\n' +
      "        >\n" +
      "          {FILTERS.map((f) => {\n" +
      "            const active = filter === f.value;\n" +
      "            return (\n" +
      "              <button\n" +
      "                key={f.value}\n" +
      '                type="button"\n' +
      '                role="tab"\n' +
      "                aria-selected={active}\n" +
      "                onClick={() => handleFilter(f.value)}\n" +
      "                className={cn(\n" +
      '                  "min-h-9 cursor-pointer rounded-xl px-3 py-1.5 text-[12px] font-semibold transition-colors sm:rounded-full sm:px-4 sm:text-[13px]",\n' +
      '                  active ? "bg-sage text-ink" : "text-muted hover:text-white"\n' +
      "                )}\n" +
      "              >\n" +
      "                {f.label}\n" +
      "              </button>\n" +
      "            );\n" +
      "          })}\n" +
      "        </div>\n" +
      "      </div>\n\n" +
      '      <div className="mt-6 grid grid-cols-1 gap-3.5 md:grid-cols-2">\n' +
      "        {visibleDeliverables.map((doc) => (\n" +
      "          <article\n" +
      "            key={doc.code}\n" +
      '            className="flex flex-col items-start gap-2.5 rounded-[18px] border border-[rgba(196,208,218,0.19)] bg-[#101e1c]/75 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-sage/65 hover:bg-[#162a27]/85 sm:flex-row sm:gap-4 sm:p-5"',
  },
]);

// 14. CareerElevator.tsx: mobile sticky bar clearance, exact year row height & card typography
patchFile("src/components/portfolio/CareerElevator.tsx", [
  {
    label: "Improve CareerElevator header & sticky mobile elevator controls",
    from:
      '      className="bg-surface-2 px-[var(--side)] py-[clamp(72px,10vw,124px)]"\n' +
      "    >\n" +
      '      <span className="mb-3 inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-sage">\n' +
      "        Track Record\n" +
      "      </span>\n" +
      '      <h2 className="text-[clamp(36px,5.4vw,66px)] leading-[1.08] font-extrabold tracking-[-0.02em]">\n' +
      "        Experience &amp; Leadership\n" +
      "      </h2>\n" +
      '      <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-muted">\n' +
      "        Take the elevator down through my marketing career. The newest floor is at the top.\n" +
      "      </p>\n\n" +
      '      <div className="mt-12 grid grid-cols-1 items-start gap-5 md:grid-cols-[256px_minmax(0,1fr)] md:gap-9">\n' +
      '        <aside className="sticky top-[68px] z-[2] flex items-center gap-2.5 rounded-full border border-[rgba(196,208,218,0.19)] bg-gradient-to-br from-[#233532] to-[#101c1a] p-2 shadow-[0_20px_44px_rgba(0,0,0,0.35)] md:top-[90px] md:block md:rounded-[22px] md:p-3.5">\n' +
      "          <div\n" +
      '            aria-hidden="true"\n' +
      '            className="pf-screen-scan relative overflow-hidden rounded-full border border-sage/15 bg-[#06100f] px-3 py-0.5 shadow-[inset_0_0_26px_rgba(143,199,212,0.16)] md:rounded-xl md:p-4"\n' +
      "          >\n" +
      '            <div className="h-9 overflow-hidden font-mono text-[20px] leading-9 font-semibold text-sage [text-shadow:0_0_16px_rgba(169,208,188,0.55)] md:h-[62px] md:text-[52px] md:leading-[62px]">\n' +
      "              <div\n" +
      "                ref={yearTrackRef}\n" +
      '                className="transition-transform duration-500 ease-[cubic-bezier(0.5,0,0.2,1)] will-change-transform"\n' +
      "              >\n" +
      "                {CAREER_ROLES.map((job) => (\n" +
      '                  <span key={job.id} className="block">\n' +
      "                    {job.year}\n" +
      "                  </span>\n" +
      "                ))}\n" +
      "              </div>\n" +
      "            </div>\n" +
      '            <p className="mt-1 hidden text-sm text-muted md:block">\n' +
      "              {CAREER_ROLES[activeFloor]?.company}\n" +
      "            </p>\n" +
      "          </div>\n\n" +
      "          <div\n" +
      '            role="group"\n' +
      '            aria-label="Go to a role"\n' +
      '            className="flex flex-1 justify-between md:mt-3 md:grid md:gap-1.5"\n' +
      "          >\n" +
      "            {CAREER_ROLES.map((job, idx) => {\n" +
      "              const active = idx === activeFloor;\n" +
      "              return (\n" +
      "                <button\n" +
      "                  key={job.id}\n" +
      '                  type="button"\n' +
      "                  aria-label={job.company}\n" +
      '                  aria-current={active ? "true" : undefined}\n' +
      "                  onClick={() => onSelectJob(job.id)}\n" +
      "                  className={cn(\n" +
      '                    "flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-3 rounded-full text-left text-sm transition-colors md:justify-start md:px-2 md:py-1",\n' +
      '                    active ? "text-[#e6eef0]" : "text-muted hover:bg-pale/10 hover:text-[#e6eef0]"\n' +
      "                  )}\n" +
      "                >\n" +
      "                  <b\n" +
      "                    className={cn(\n" +
      '                      "grid h-[30px] w-[30px] flex-none place-items-center rounded-full border-2 text-[13px] transition-all md:h-[34px] md:w-[34px] md:text-[15px]",',
    to:
      '      className="bg-surface-2 px-[var(--side)] py-[clamp(52px,8vw,124px)]"\n' +
      "    >\n" +
      '      <span className="mb-2.5 inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-sage sm:mb-3">\n' +
      "        Track Record\n" +
      "      </span>\n" +
      '      <h2 className="text-[clamp(28px,7vw,66px)] leading-[1.08] font-extrabold tracking-[-0.02em]">\n' +
      "        Experience &amp; Leadership\n" +
      "      </h2>\n" +
      '      <p className="mt-3 max-w-[58ch] text-[15.5px] leading-relaxed text-muted sm:mt-4 sm:text-lg">\n' +
      "        Take the elevator down through my marketing career. The newest floor is at the top.\n" +
      "      </p>\n\n" +
      '      <div className="mt-8 grid grid-cols-1 items-start gap-4 sm:mt-12 md:grid-cols-[256px_minmax(0,1fr)] md:gap-9">\n' +
      '        <aside className="sticky top-[calc(64px+env(safe-area-inset-top,0px))] z-[2] flex items-center gap-1.5 rounded-full border border-[rgba(196,208,218,0.19)] bg-gradient-to-br from-[#233532] to-[#101c1a] p-1.5 shadow-[0_20px_44px_rgba(0,0,0,0.35)] sm:gap-2.5 sm:p-2 md:top-[90px] md:block md:rounded-[22px] md:p-3.5">\n' +
      "          <div\n" +
      '            aria-hidden="true"\n' +
      '            className="pf-screen-scan relative shrink-0 overflow-hidden rounded-full border border-sage/15 bg-[#06100f] px-2.5 py-0.5 shadow-[inset_0_0_26px_rgba(143,199,212,0.16)] sm:px-3 md:rounded-xl md:p-4"\n' +
      "          >\n" +
      '            <div className="h-8 overflow-hidden font-mono text-[16px] leading-8 font-semibold text-sage [text-shadow:0_0_16px_rgba(169,208,188,0.55)] md:h-[62px] md:text-[52px] md:leading-[62px]">\n' +
      "              <div\n" +
      "                ref={yearTrackRef}\n" +
      '                className="transition-transform duration-500 ease-[cubic-bezier(0.5,0,0.2,1)] will-change-transform"\n' +
      "              >\n" +
      "                {CAREER_ROLES.map((job) => (\n" +
      '                  <span key={job.id} className="block h-8 leading-8 md:h-[62px] md:leading-[62px]">\n' +
      "                    {job.year}\n" +
      "                  </span>\n" +
      "                ))}\n" +
      "              </div>\n" +
      "            </div>\n" +
      '            <p className="mt-1 hidden text-sm text-muted md:block">\n' +
      "              {CAREER_ROLES[activeFloor]?.company}\n" +
      "            </p>\n" +
      "          </div>\n\n" +
      "          <div\n" +
      '            role="group"\n' +
      '            aria-label="Go to a role"\n' +
      '            className="flex flex-1 justify-between md:mt-3 md:grid md:gap-1.5"\n' +
      "          >\n" +
      "            {CAREER_ROLES.map((job, idx) => {\n" +
      "              const active = idx === activeFloor;\n" +
      "              return (\n" +
      "                <button\n" +
      "                  key={job.id}\n" +
      '                  type="button"\n' +
      "                  aria-label={job.company}\n" +
      '                  aria-current={active ? "true" : undefined}\n' +
      "                  onClick={() => onSelectJob(job.id)}\n" +
      "                  className={cn(\n" +
      '                    "flex min-h-9 flex-1 cursor-pointer items-center justify-center gap-3 rounded-full text-left text-sm transition-colors md:min-h-11 md:justify-start md:px-2 md:py-1",\n' +
      '                    active ? "text-[#e6eef0]" : "text-muted hover:bg-pale/10 hover:text-[#e6eef0]"\n' +
      "                  )}\n" +
      "                >\n" +
      "                  <b\n" +
      "                    className={cn(\n" +
      '                      "grid h-[28px] w-[28px] flex-none place-items-center rounded-full border-2 text-[12px] transition-all md:h-[34px] md:w-[34px] md:text-[15px]",',
  },
  {
    label: "Improve floor card proportions & typography on mobile",
    from:
      '                  "pf-floor relative min-h-[340px] scroll-mt-[140px] overflow-hidden rounded-[24px] border border-[rgba(196,208,218,0.19)] p-[clamp(24px,3.6vw,44px)] transition-all duration-250 hover:border-sage hover:shadow-[0_18px_42px_rgba(0,0,0,0.3)] md:scroll-mt-[90px]",\n' +
      "                  idx % 2 === 1\n" +
      '                    ? "bg-gradient-to-br from-[#203830] to-[#192d27]"\n' +
      '                    : "bg-gradient-to-br from-[#21343b] to-[#1a2a30]",\n' +
      '                  isOpen && "open",\n' +
      '                  isHit && "border-sage shadow-[0_18px_42px_rgba(0,0,0,0.3)]"\n' +
      "                )}\n" +
      "              >\n" +
      '                <p className="font-mono text-[13px] text-muted tabular-nums">\n' +
      "                  Floor {CAREER_ROLES.length - idx} \u00b7 {job.dates}\n" +
      "                </p>\n" +
      '                <p className="mt-3.5 mb-4.5 border-b border-[rgba(196,208,218,0.19)] pb-4.5 text-[clamp(32px,5vw,56px)] leading-[1.1] font-extrabold text-sage">',
    to:
      '                  "pf-floor relative min-h-[260px] scroll-mt-[132px] overflow-hidden rounded-[20px] border border-[rgba(196,208,218,0.19)] p-5 transition-all duration-250 hover:border-sage hover:shadow-[0_18px_42px_rgba(0,0,0,0.3)] sm:rounded-[24px] sm:p-[clamp(24px,3.6vw,44px)] md:min-h-[340px] md:scroll-mt-[90px]",\n' +
      "                  idx % 2 === 1\n" +
      '                    ? "bg-gradient-to-br from-[#203830] to-[#192d27]"\n' +
      '                    : "bg-gradient-to-br from-[#21343b] to-[#1a2a30]",\n' +
      '                  isOpen && "open",\n' +
      '                  isHit && "border-sage shadow-[0_18px_42px_rgba(0,0,0,0.3)]"\n' +
      "                )}\n" +
      "              >\n" +
      '                <p className="font-mono text-[12px] text-muted tabular-nums sm:text-[13px]">\n' +
      "                  Floor {CAREER_ROLES.length - idx} \u00b7 {job.dates}\n" +
      "                </p>\n" +
      '                <p className="mt-2.5 mb-3.5 border-b border-[rgba(196,208,218,0.19)] pb-3.5 text-[clamp(24px,6.5vw,56px)] leading-[1.1] font-extrabold text-sage sm:mt-3.5 sm:mb-4.5 sm:pb-4.5">',
  },
  {
    label: "Adjust role bullet readability on mobile",
    from: '                      className="relative pl-4.5 text-base leading-[1.7] text-[#cddadc] before:absolute before:top-[0.78em] before:left-0 before:h-[1.5px] before:w-[7px] before:bg-sage"',
    to: '                      className="relative pl-4 text-[14.5px] leading-[1.68] text-[#cddadc] before:absolute before:top-[0.78em] before:left-0 before:h-[1.5px] before:w-[7px] before:bg-sage sm:pl-4.5 sm:text-base sm:leading-[1.7]"',
  },
]);

// 15. ContactFooter.tsx: responsive typography, email wrapping & safe-area footer padding
patchFile("src/components/portfolio/ContactFooter.tsx", [
  {
    label: "Refine Education & ContactFooter mobile layout and typography",
    from:
      '      <section className="px-[var(--side)] py-[clamp(72px,10vw,124px)]">\n' +
      '        <h2 className="text-[clamp(36px,5.4vw,66px)] leading-[1.08] font-extrabold tracking-[-0.02em]">',
    to:
      '      <section className="px-[var(--side)] py-[clamp(52px,8vw,124px)]">\n' +
      '        <h2 className="text-[clamp(28px,7vw,66px)] leading-[1.08] font-extrabold tracking-[-0.02em]">',
  },
  {
    label: "Scale footer heading, email, buttons & bottom safe-area on mobile",
    from:
      '        className="flex min-h-full flex-col justify-center bg-[radial-gradient(90%_70%_at_50%_0%,#2c4a41_0%,#101e1c_100%)] px-[var(--side)] pt-24 pb-8"\n' +
      "      >\n" +
      '        <h2 className="max-w-[19ch] text-[clamp(40px,min(6.4vw,10vh),84px)] leading-[1.06] font-extrabold tracking-[-0.02em] text-balance">\n' +
      "          Bring me the noise.\n" +
      "          <br />\n" +
      "          Let\u2019s make it a brand.\n" +
      "        </h2>\n" +
      '        <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-muted">\n' +
      "          Open to international remote roles as Digital Marketing Manager, Brand Manager, or Head\n" +
      "          of Marketing.\n" +
      "        </p>\n\n" +
      '        <div className="mt-8.5 grid grid-cols-1 gap-7 rounded-[26px] border border-[rgba(196,208,218,0.19)] bg-[#08100f]/55 p-[clamp(22px,3.4vw,40px)] shadow-[0_24px_56px_rgba(0,0,0,0.35)] backdrop-blur-md md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-12">\n' +
      "          <div>\n" +
      '            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Email</p>\n' +
      "            <a\n" +
      "              href={buildMailto()}\n" +
      '              className="mt-2 mb-5.5 inline-block text-[clamp(18px,2.7vw,34px)] leading-snug font-extrabold break-all underline decoration-sage decoration-2 underline-offset-[7px] transition-colors hover:text-sage"\n' +
      "            >\n" +
      "              {CONTACT_EMAIL}\n" +
      "            </a>\n" +
      '            <div className="flex flex-wrap gap-2.5">\n' +
      "              <a\n" +
      '                href={buildMailto("Marketing Leadership Role")}\n' +
      '                className="inline-flex min-h-[50px] items-center justify-center rounded-full border-[1.5px] border-pale bg-pale px-6.5 py-3 text-base font-bold text-ink transition hover:-translate-y-0.5 hover:border-white hover:bg-white hover:shadow-[0_10px_26px_rgba(0,0,0,0.35)]"\n' +
      "              >\n" +
      "                Start a conversation\n" +
      "              </a>\n" +
      "              <button\n" +
      '                type="button"\n' +
      '                aria-live="polite"\n' +
      "                onClick={handleCopy}\n" +
      '                className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-full border-[1.5px] border-[#e6eef0]/45 px-6 py-3 text-base font-bold transition hover:-translate-y-0.5 hover:border-white hover:bg-white/[0.08]"\n' +
      "              >",
    to:
      '        className="flex min-h-full flex-col justify-center bg-[radial-gradient(90%_70%_at_50%_0%,#2c4a41_0%,#101e1c_100%)] px-[var(--side)] pt-16 pb-[max(28px,env(safe-area-inset-bottom,0px))] sm:pt-24 sm:pb-8"\n' +
      "      >\n" +
      '        <h2 className="max-w-[19ch] text-[clamp(30px,8vw,84px)] leading-[1.06] font-extrabold tracking-[-0.02em] text-balance">\n' +
      "          Bring me the noise.\n" +
      "          <br />\n" +
      "          Let\u2019s make it a brand.\n" +
      "        </h2>\n" +
      '        <p className="mt-3 max-w-[58ch] text-[15.5px] leading-relaxed text-muted sm:mt-4 sm:text-lg">\n' +
      "          Open to international remote roles as Digital Marketing Manager, Brand Manager, or Head\n" +
      "          of Marketing.\n" +
      "        </p>\n\n" +
      '        <div className="mt-7 grid grid-cols-1 gap-6 rounded-[22px] border border-[rgba(196,208,218,0.19)] bg-[#08100f]/55 p-5 shadow-[0_24px_56px_rgba(0,0,0,0.35)] backdrop-blur-md sm:mt-8.5 sm:gap-7 sm:rounded-[26px] sm:p-[clamp(22px,3.4vw,40px)] md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-12">\n' +
      "          <div>\n" +
      '            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Email</p>\n' +
      "            <a\n" +
      "              href={buildMailto()}\n" +
      '              className="mt-2 mb-5 inline-block text-[clamp(16px,4.4vw,34px)] leading-snug font-extrabold break-all underline decoration-sage decoration-2 underline-offset-[6px] transition-colors hover:text-sage sm:mb-5.5 sm:underline-offset-[7px]"\n' +
      "            >\n" +
      "              {CONTACT_EMAIL}\n" +
      "            </a>\n" +
      '            <div className="flex flex-wrap gap-2 sm:gap-2.5">\n' +
      "              <a\n" +
      '                href={buildMailto("Marketing Leadership Role")}\n' +
      '                className="inline-flex min-h-[46px] items-center justify-center rounded-full border-[1.5px] border-pale bg-pale px-5 py-2.5 text-[14.5px] font-bold text-ink transition hover:-translate-y-0.5 hover:border-white hover:bg-white hover:shadow-[0_10px_26px_rgba(0,0,0,0.35)] sm:min-h-[50px] sm:px-6.5 sm:py-3 sm:text-base"\n' +
      "              >\n" +
      "                Start a conversation\n" +
      "              </a>\n" +
      "              <button\n" +
      '                type="button"\n' +
      '                aria-live="polite"\n' +
      "                onClick={handleCopy}\n" +
      '                className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full border-[1.5px] border-[#e6eef0]/45 px-5 py-2.5 text-[14.5px] font-bold transition hover:-translate-y-0.5 hover:border-white hover:bg-white/[0.08] sm:min-h-[50px] sm:px-6 sm:py-3 sm:text-base"\n' +
      "              >",
  },
  {
    label: "Match LinkedIn button sizing on mobile",
    from: 'className="inline-flex min-h-[50px] items-center justify-center gap-1.5 rounded-full border-[1.5px] border-[#e6eef0]/45 px-6 py-3 text-base font-bold transition hover:-translate-y-0.5 hover:border-white hover:bg-white/[0.08]"',
    to: 'className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border-[1.5px] border-[#e6eef0]/45 px-5 py-2.5 text-[14.5px] font-bold transition hover:-translate-y-0.5 hover:border-white hover:bg-white/[0.08] sm:min-h-[50px] sm:px-6 sm:py-3 sm:text-base"',
  },
]);

console.log(`\nAll ${totalChecks} edits applied and verified successfully!`);
