"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { fmtTakaBn } from "@/lib/format";
import { Bar360Turntable } from "@/components/Bar360Turntable";

interface HeroForestProps {
  isActive?: boolean;
  useAnchorPlaceholder?: boolean;
  onOpenOrder: () => void;
  onScrollToCarousel: () => void;
  onRequestSceneStep?: (dir: 1 | -1) => void;
}

const LEAF_SVGS = [
  '<svg viewBox="0 0 36 48" fill="none"><path d="M18 2C9 10 3 22 6 35C8 41 13 45 18 46C23 45 28 41 30 35C33 22 27 10 18 2Z" fill="CURRENT"/><path d="M18 6V45M18 17L11 12M18 24L25 19M18 32L11 27" stroke="rgba(232,246,218,0.34)" stroke-width="1.3" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 28 52" fill="none"><path d="M14 2C6 12 3 26 6 40C8 46 11 49 14 50C17 49 20 46 22 40C25 26 22 12 14 2Z" fill="CURRENT"/><path d="M14 6V48M14 20L8 16M14 31L20 27" stroke="rgba(232,246,218,0.32)" stroke-width="1.2" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 42 40" fill="none"><path d="M21 3C11 6 3 15 4 26C5 34 12 38 21 37C30 38 37 34 38 26C39 15 31 6 21 3Z" fill="CURRENT"/><path d="M21 6V36M21 15L12 13M21 22L30 20M21 29L13 27" stroke="rgba(232,246,218,0.30)" stroke-width="1.3" stroke-linecap="round"/></svg>',
];

const LEAF_COLORS = ["#265C36", "#347644", "#4B9152", "#1F4F2D", "#69A45A"];

interface LeafParticle {
  el: HTMLDivElement;
  size: number;
  xFrac: number;
  y: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rot: number;
  rotSpd: number;
  ox: number;
  oy: number;
  ovx: number;
  ovy: number;
  orot: number;
  orotV: number;
  rad: number;
  str: number;
}

export function HeroForest({
  isActive = true,
  useAnchorPlaceholder = false,
  onOpenOrder,
  onScrollToCarousel,
  onRequestSceneStep,
}: HeroForestProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const backLeavesRef = useRef<HTMLDivElement | null>(null);
  const frontLeavesRef = useRef<HTMLDivElement | null>(null);
  const [ioVisible, setIoVisible] = useState(true);
  const heroVisible = isActive && ioVisible;
  const [barSize, setBarSize] = useState(232);

  // Compute responsive 360° bar canvas size for 360/390/768/1280
  useEffect(() => {
    const updateSize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw < 480) {
        // Mobile 360/390: product is hero (65-75% of screen width)
        setBarSize(Math.min(280, Math.round(vw * (vh < 700 ? 0.65 : 0.68))));
      } else if (vw < 768) {
        setBarSize(Math.min(290, Math.round(vw * 0.56)));
      } else if (vw < 1024) {
        setBarSize(256);
      } else {
        setBarSize(Math.min(286, Math.max(236, Math.round(vh * 0.34))));
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize, { passive: true });
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Pause hero animations when scrolled offscreen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        setIoVisible(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 18 Depth Forest Leaves + Pointer/Touch Scatter & Smooth Spring Return
  useEffect(() => {
    const backEl = backLeavesRef.current;
    const frontEl = frontLeavesRef.current;
    const secEl = sectionRef.current;
    if (!backEl || !frontEl || !secEl) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    backEl.innerHTML = "";
    frontEl.innerHTML = "";

    const leaves: LeafParticle[] = [];
    const tiers = [
      {
        count: 6,
        cls: "depth-far",
        parent: backEl,
        szMin: 15,
        szMax: 22,
        opMin: 0.4,
        opMax: 0.56,
        vyMin: 15,
        vyMax: 24,
        rad: 125,
        str: 0.65,
      },
      {
        count: 7,
        cls: "depth-mid",
        parent: backEl,
        szMin: 24,
        szMax: 34,
        opMin: 0.72,
        opMax: 0.88,
        vyMin: 24,
        vyMax: 38,
        rad: 165,
        str: 1.0,
      },
      {
        count: 5,
        cls: "depth-fore",
        parent: frontEl,
        szMin: 40,
        szMax: 52,
        opMin: 0.48,
        opMax: 0.7,
        vyMin: 36,
        vyMax: 52,
        rad: 205,
        str: 1.35,
      },
    ];

    let seed = 17;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const initH = secEl.clientHeight || window.innerHeight || 800;
    for (const tier of tiers) {
      for (let i = 0; i < tier.count; i++) {
        const el = document.createElement("div");
        el.className = `forest-leaf pointer-events-none select-none absolute left-0 top-0 will-change-transform ${tier.cls}`;
        const size = tier.szMin + rand() * (tier.szMax - tier.szMin);
        const color = LEAF_COLORS[Math.floor(rand() * LEAF_COLORS.length)];
        const svg = LEAF_SVGS[Math.floor(rand() * LEAF_SVGS.length)].replace(
          "CURRENT",
          color
        );
        el.style.width = `${size.toFixed(1)}px`;
        el.style.height = `${(size * 1.24).toFixed(1)}px`;
        el.style.opacity = (
          tier.opMin +
          rand() * (tier.opMax - tier.opMin)
        ).toFixed(3);
        el.innerHTML = svg;
        tier.parent.appendChild(el);

        leaves.push({
          el,
          size,
          xFrac: 0.04 + rand() * 0.92,
          y: rand() * initH,
          vy: tier.vyMin + rand() * (tier.vyMax - tier.vyMin),
          swayAmp: 14 + rand() * 26,
          swayFreq: 0.65 + rand() * 0.85,
          phase: rand() * Math.PI * 2,
          rot: rand() * 360,
          rotSpd: (rand() - 0.5) * 34,
          ox: 0,
          oy: 0,
          ovx: 0,
          ovy: 0,
          orot: 0,
          orotV: 0,
          rad: tier.rad,
          str: tier.str,
        });
      }
    }

    let ptrActive = false;
    let ptrX = -9999;
    let ptrY = -9999;
    let ptrVX = 0;
    let ptrVY = 0;
    let ptrLastT = 0;

    const recordPointer = (clientX: number, clientY: number) => {
      const rect = secEl.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const now = performance.now();
      const dt = Math.max(0.012, (now - ptrLastT) / 1000);
      if (ptrActive) {
        ptrVX = Math.max(-900, Math.min(900, (x - ptrX) / dt));
        ptrVY = Math.max(-900, Math.min(900, (y - ptrY) / dt));
      } else {
        ptrVX = 0;
        ptrVY = 0;
      }
      ptrX = x;
      ptrY = y;
      ptrLastT = now;
      ptrActive = true;
    };

    const onPtrMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      recordPointer(e.clientX, e.clientY);
    };
    const onPtrDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      recordPointer(e.clientX, e.clientY);
    };
    const onPtrLeave = () => {
      ptrActive = false;
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length) {
        recordPointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length) {
        recordPointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onTouchEnd = () => {
      ptrActive = false;
    };

    secEl.addEventListener("pointermove", onPtrMove, { passive: true });
    secEl.addEventListener("pointerdown", onPtrDown, { passive: true });
    secEl.addEventListener("pointerleave", onPtrLeave, { passive: true });
    secEl.addEventListener("touchstart", onTouchStart, { passive: true });
    secEl.addEventListener("touchmove", onTouchMove, { passive: true });
    secEl.addEventListener("touchend", onTouchEnd, { passive: true });

    let rafId = 0;
    let lastT = 0;

    const tick = (now: number) => {
      rafId = 0;
      if (document.hidden || !heroVisible) {
        lastT = 0;
        return;
      }
      const dt = lastT
        ? Math.min(0.05, Math.max(0.001, (now - lastT) / 1000))
        : 0.016;
      lastT = now;
      const tSec = now * 0.001;
      const W = secEl.clientWidth || window.innerWidth;
      const H = secEl.clientHeight || window.innerHeight;
      const ptrFresh = ptrActive && now - ptrLastT < 260;

      for (let i = 0; i < leaves.length; i++) {
        const lf = leaves[i];
        lf.y += lf.vy * dt;
        if (lf.y > H + 70) {
          lf.y = -64 - (i % 5) * 14;
          lf.ox *= 0.25;
          lf.oy *= 0.25;
        }
        const baseX =
          lf.xFrac * W + Math.sin(tSec * lf.swayFreq + lf.phase) * lf.swayAmp;
        const curX = baseX + lf.ox;
        const curY = lf.y + lf.oy;

        if (ptrFresh) {
          const dx = curX - ptrX;
          const dy = curY - ptrY;
          const dist = Math.hypot(dx, dy);
          if (dist < lf.rad && dist > 1) {
            const falloff = 1 - dist / lf.rad;
            const push = falloff * falloff * 520 * lf.str;
            lf.ovx += ((dx / dist) * push + ptrVX * 0.14 * falloff) * dt;
            lf.ovy += ((dy / dist) * push + ptrVY * 0.14 * falloff) * dt;
            lf.orotV += (dx >= 0 ? 1 : -1) * falloff * 380 * lf.str * dt;
          }
        }

        const damp = Math.pow(0.08, dt);
        lf.ovx = (lf.ovx - lf.ox * 2.6 * dt) * damp;
        lf.ovy = (lf.ovy - lf.oy * 2.6 * dt) * damp;
        lf.ox = Math.max(-180, Math.min(180, lf.ox + lf.ovx * dt));
        lf.oy = Math.max(-140, Math.min(140, lf.oy + lf.ovy * dt));

        lf.orotV = (lf.orotV - lf.orot * 2.4 * dt) * Math.pow(0.1, dt);
        lf.orot += lf.orotV * dt;

        const deg =
          lf.rot +
          Math.sin(tSec * (lf.swayFreq * 1.15) + lf.phase) * 24 +
          tSec * lf.rotSpd +
          lf.orot;
        lf.el.style.transform = `translate3d(${(baseX + lf.ox - lf.size * 0.5).toFixed(1)}px, ${(lf.y + lf.oy - lf.size * 0.6).toFixed(1)}px, 0) rotate(${deg.toFixed(1)}deg)`;
      }

      if (!document.hidden && heroVisible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        lastT = 0;
      } else if (heroVisible && !rafId) {
        lastT = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    if (heroVisible) rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      secEl.removeEventListener("pointermove", onPtrMove);
      secEl.removeEventListener("pointerdown", onPtrDown);
      secEl.removeEventListener("pointerleave", onPtrLeave);
      secEl.removeEventListener("touchstart", onTouchStart);
      secEl.removeEventListener("touchmove", onTouchMove);
      secEl.removeEventListener("touchend", onTouchEnd);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [heroVisible]);

  const unitPriceText = fmtTakaBn(SITE_CONFIG.unitPrice);

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label="হিরো সিন"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#0D2116] pt-[66px] sm:pt-[76px] pb-4 sm:pb-6"
    >
      {/* 1. Lush Dark-Green Forest Background Plate + Canopy Depth + Sunbeam + Mist */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <img
          src="./images/hero-plate.webp"
          alt=""
          width={1920}
          height={1080}
          fetchPriority="high"
          className="h-full w-full object-cover object-center brightness-[0.68] contrast-[1.18] saturate-[1.42] hue-rotate-[-5deg]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 54% 48% at 50% 38%, rgba(164, 214, 146, 0.20) 0%, rgba(28, 72, 42, 0.16) 48%, rgba(8, 25, 15, 0.64) 100%), linear-gradient(to bottom, rgba(8, 26, 16, 0.88) 0%, rgba(13, 42, 25, 0.52) 28%, rgba(15, 48, 28, 0.28) 56%, rgba(8, 24, 15, 0.74) 100%)",
          }}
        />
        <div
          className="absolute inset-x-[10%] -top-[10%] bottom-[18%] mix-blend-screen"
          style={{
            background:
              "radial-gradient(ellipse 46% 64% at 50% 12%, rgba(232, 214, 154, 0.18), rgba(132, 194, 128, 0.08) 46%, transparent 74%)",
          }}
        />
        <div
          className={`absolute inset-0 overflow-hidden ${
            heroVisible ? "" : "mist-paused"
          }`}
        >
          <div
            className="mist-veil-a absolute -left-[18%] -right-[18%] top-[22%] h-[36%] rounded-full"
            style={{
              background:
                "radial-gradient(ellipse 58% 48% at 48% 50%, rgba(182, 224, 186, 0.16), transparent 74%)",
            }}
          />
          <div
            className="mist-veil-b absolute -left-[18%] -right-[18%] top-[52%] h-[34%] rounded-full"
            style={{
              background:
                "radial-gradient(ellipse 62% 45% at 54% 50%, rgba(154, 206, 162, 0.14), transparent 76%)",
            }}
          />
        </div>
      </div>

      {/* 2. Giant Translucent Brand Wordmark behind Leaves & Bar */}
      <h1
        aria-label="SEVEN GREEN"
        className="font-display pointer-events-none select-none absolute left-1/2 top-[15%] sm:top-[16%] z-[2] -translate-x-1/2 whitespace-nowrap text-center text-[clamp(48px,11.5vw,152px)] font-bold leading-none tracking-[-0.01em] text-[#E7F0E0]/[0.14] drop-shadow-[0_4px_28px_rgba(6,18,11,0.36)]"
      >
        SEVEN GREEN
      </h1>

      {/* 3. Far & Mid-Depth Forest Leaves (behind bar) */}
      <div
        ref={backLeavesRef}
        aria-hidden="true"
        className="hero-leaves-layer pointer-events-none absolute inset-0 z-[3] overflow-hidden"
      />

      {/* 4. Center Hero Stage: Proof Arc + 3 Badges + Handwritten Note + Interactive 360° Bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-[680px] flex-1 flex-col items-center justify-center px-3 sm:px-6 pt-2 pb-2">
        {/* Top Row: Proof Badges arranged in a gentle botanical arc with zero header overlap */}
        <div className="relative flex w-full max-w-[460px] flex-col items-center">
          {/* Handwritten Callout + Top Badge */}
          <div className="relative flex w-full items-center justify-center">
            <div className="hidden sm:inline-flex items-center gap-1 -rotate-6 rounded-xl border border-dashed border-[#C8A45D] bg-[#FBF5E6]/95 px-2.5 py-1 text-[13px] font-bold text-[#173524] shadow-[0_4px_14px_rgba(18,38,25,0.18)] absolute left-0 top-3 whitespace-nowrap">
              <span>আসলটা চেনো?</span>
              <svg
                width="22"
                height="16"
                viewBox="0 0 32 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 6 C 12 2, 22 6, 28 16" />
                <path d="M22 16 L 28 16 L 27 10" />
              </svg>
            </div>

            <div className="flex h-[58px] w-[58px] sm:h-[70px] sm:w-[70px] flex-col items-center justify-center rounded-full border-[1.5px] border-[#C8A45D]/75 bg-white/95 p-1 text-center text-[10.5px] sm:text-[11.5px] font-bold leading-[1.16] text-[#173524] shadow-[0_6px_18px_rgba(8,22,14,0.28)] backdrop-blur-md">
              <span>Barcode</span>
              <small className="text-[0.84em] font-semibold text-[#3B4E41]">
                Verified
              </small>
            </div>
          </div>

          {/* Middle Interactive Bar flanked by Left & Right Proof Badges */}
          <div className="relative mt-1 flex w-full items-center justify-center">
            {/* Dashed Botanical Arc behind Bar */}
            <svg
              aria-hidden="true"
              viewBox="0 0 400 220"
              fill="none"
              className="pointer-events-none absolute -top-7 left-1/2 w-[min(96%,420px)] -translate-x-1/2 overflow-visible"
            >
              <path
                d="M 28 196 A 172 172 0 0 1 372 196"
                stroke="rgba(247,242,231,0.62)"
                strokeWidth="2"
                strokeDasharray="5 5"
              />
              <path
                d="M 40 196 A 160 160 0 0 1 360 196"
                stroke="rgba(231,206,150,0.45)"
                strokeWidth="1.2"
              />
            </svg>

            <div className="num absolute left-1 sm:left-2 top-[34%] z-10 flex h-[56px] w-[56px] sm:h-[68px] sm:w-[68px] flex-col items-center justify-center rounded-full border-[1.5px] border-[#C8A45D]/75 bg-white/95 p-1 text-center text-[10.5px] sm:text-[11.5px] font-bold leading-[1.16] text-[#173524] shadow-[0_6px_18px_rgba(8,22,14,0.28)] backdrop-blur-md">
              <span>আসল</span>
              <span>120g</span>
            </div>

            {useAnchorPlaceholder ? (
              <div className="relative z-20 flex flex-col items-center">
                <div
                  data-bar-anchor="0"
                  aria-hidden="true"
                  style={{ width: barSize, height: barSize }}
                  className="pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none mt-1 inline-flex items-center gap-1.5 rounded-full border border-[#E7CE96]/45 bg-[#0C1F14]/75 px-3 py-1 text-[12px] font-semibold text-[#F7F2E7] shadow-[0_4px_14px_rgba(5,14,9,0.35)] backdrop-blur-md"
                >
                  <span>ঘোরান বা কাত করে দেখুন</span>
                </div>
              </div>
            ) : (
              <Bar360Turntable
                active={heroVisible}
                size={barSize}
                onRequestSceneStep={onRequestSceneStep}
              />
            )}

            <div className="num absolute right-1 sm:right-2 top-[34%] z-10 flex h-[56px] w-[56px] sm:h-[68px] sm:w-[68px] flex-col items-center justify-center rounded-full border-[1.5px] border-[#C8A45D]/75 bg-white/95 p-1 text-center text-[10.5px] sm:text-[11.5px] font-bold leading-[1.16] text-[#173524] shadow-[0_6px_18px_rgba(8,22,14,0.28)] backdrop-blur-md">
              <span>40–60</span>
              <small className="text-[0.84em] font-semibold text-[#3B4E41]">
                Wash
              </small>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Foreground Soft-Bokeh Forest Leaves (in front of bar, behind hero dock) */}
      <div
        ref={frontLeavesRef}
        aria-hidden="true"
        className="hero-leaves-layer pointer-events-none absolute inset-0 z-[15] overflow-hidden"
      />

      {/* 6. High-Contrast Cream Glass Hero Dock (Headline, Price, COD, Order CTA) */}
      <div className="relative z-20 mx-auto w-full max-w-[640px] px-3 sm:px-4">
        <div className="rounded-[22px] sm:rounded-[24px] border border-[#C8A45D]/45 bg-[#F8F5EC]/95 px-3.5 py-2.5 sm:px-6 sm:py-4 text-center shadow-[0_2px_6px_rgba(18,38,25,0.12),0_20px_48px_rgba(6,18,11,0.38)] backdrop-blur-md">
          <h2 className="text-[17px] sm:text-[26px] font-bold leading-[1.22] tracking-[-0.01em] text-[#16261C]">
            চুল পড়া, রুক্ষতা আর খুশকি? আর নয়!
          </h2>
          <div className="num mt-0.5 sm:mt-1 flex flex-wrap items-center justify-center gap-2 text-[12.5px] sm:text-[13px] font-semibold text-[#3B4E41]">
            <span className="text-[18px] sm:text-[20px] font-bold text-[#173524]">
              {unitPriceText}
            </span>
            <span>·</span>
            <span>সারা দেশে Cash on Delivery</span>
          </div>
          <div className="mt-2 sm:mt-2.5 flex flex-row items-center justify-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onOpenOrder}
              className="inline-flex min-h-[42px] sm:min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-1.5 sm:gap-2 rounded-[10px] border border-[#C8A45D]/60 bg-gradient-to-br from-[#173524] to-[#234D34] px-3 sm:px-6 text-[14.5px] sm:text-[16px] font-semibold text-[#F7F2E7] shadow-[0_4px_16px_rgba(18,38,25,0.2)] transition-all hover:brightness-110 active:scale-[0.985] cursor-pointer"
            >
              <span>Order করুন</span>
              <span className="num">— {unitPriceText}</span>
            </button>
            <button
              type="button"
              onClick={onScrollToCarousel}
              className="inline-flex min-h-[42px] sm:min-h-[44px] items-center justify-center gap-1 rounded-[10px] border border-[#778B7B] bg-white px-3 sm:px-4 text-[12.5px] sm:text-[13px] font-semibold text-[#16261C] transition-colors hover:bg-[#E8EFE6] cursor-pointer"
            >
              <span>৪টি রূপ</span>
              <ArrowDown className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
