"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, MoveHorizontal } from "lucide-react";
import { PRODUCT_FORMS } from "@/config/site";

interface ProductCarouselProps {
  useAnchorPlaceholder?: boolean;
  onFormChange?: (idx: number) => void;
}

export function ProductCarousel({
  useAnchorPlaceholder = false,
  onFormChange,
}: ProductCarouselProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [dir, setDir] = useState(1);
  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    axis: null as "x" | "y" | null,
  });

  const goForm = (next: number) => {
    const clamped = Math.max(0, Math.min(PRODUCT_FORMS.length - 1, next));
    if (clamped === activeIdx) return;
    setDir(clamped > activeIdx ? 1 : -1);
    setActiveIdx(clamped);
    onFormChange?.(clamped);
  };

  const current = PRODUCT_FORMS[activeIdx];

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      axis: null,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.axis && Math.hypot(dx, dy) > 10) {
      d.axis = Math.abs(dx) >= Math.abs(dy) * 1.15 ? "x" : "y";
      if (d.axis === "y") d.active = false;
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;
    d.active = false;
    const dx = e.clientX - d.startX;
    if (d.axis === "x" && Math.abs(dx) > 36) {
      goForm(activeIdx + (dx < 0 ? 1 : -1));
    }
  };

  return (
    <section
      id="carousel"
      aria-label="প্রোডাক্টের ৪টি রূপ ক্যারোসেল"
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-[#F8F5EC] pt-[66px] sm:pt-[76px] pb-4 sm:pb-6 px-4 sm:px-6"
    >
      {/* Adaptive botanical radial aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[44%] h-[min(560px,90vw)] w-[min(560px,90vw)] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500"
        style={{ background: current.aura }}
      />

      <div className="relative z-10 mx-auto flex max-w-[960px] flex-col items-center">
        {/* Form selector pills */}
        <div
          role="tablist"
          aria-label="প্রোডাক্টের রূপ"
          className="inline-flex flex-wrap justify-center gap-1.5 rounded-full border border-[#D8DEC8] bg-[#EFECE0]/90 p-1.5"
        >
          {PRODUCT_FORMS.map((item, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => goForm(idx)}
                className={`min-h-[34px] rounded-full px-3 sm:px-4 text-[12.5px] sm:text-[13px] font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#173524] text-[#F7F2E7] shadow-[0_3px_10px_rgba(18,38,25,0.2)]"
                    : "text-[#3B4E41] hover:bg-white/70"
                }`}
              >
                {item.chipLabel}
              </button>
            );
          })}
        </div>

        {/* Interactive swipe stage */}
        <div
          data-carousel-stage="true"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{ touchAction: "pan-y" }}
          className="relative mt-3 sm:mt-6 flex h-[272px] sm:h-[310px] w-full items-center justify-center select-none"
        >
          <button
            type="button"
            onClick={() => goForm(activeIdx - 1)}
            disabled={activeIdx === 0}
            aria-label="আগের রূপ"
            className="absolute left-0 sm:left-4 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[#D8DEC8] bg-white/95 text-[#173524] shadow-[0_6px_20px_rgba(18,38,25,0.12)] transition-all hover:bg-[#173524] hover:text-[#F7F2E7] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div
            className="relative flex h-full w-full items-center justify-center overflow-hidden"
            style={{ perspective: 900 }}
          >
            {useAnchorPlaceholder && (
              <div className="pointer-events-none absolute inset-0 flex items-end justify-center pb-1">
                {/* Original Box tucked behind-left of the traveling bar for Form 0 ("Box-সহ bar") */}
                <img
                  src="./images/product-cutout.webp"
                  alt=""
                  width={640}
                  height={559}
                  aria-hidden="true"
                  className={`absolute left-1/2 bottom-3 w-[155px] sm:w-[215px] -translate-x-[76%] rotate-[174deg] object-contain drop-shadow-[0_-14px_22px_rgba(18,38,25,0.22)] transition-all duration-500 ${
                    activeIdx === 0
                      ? "opacity-95 scale-100"
                      : "opacity-0 scale-90"
                  }`}
                />
                <div
                  data-bar-anchor="1"
                  aria-hidden="true"
                  className="w-[74vw] max-w-[290px] sm:w-[275px] sm:max-w-none aspect-square"
                />
              </div>
            )}
            {PRODUCT_FORMS.map((item, idx) => {
              const diff = idx - activeIdx;
              const absD = Math.abs(diff);
              // Center slot is ALWAYS owned by the ONE traveling bar (never render a second bar underneath!)
              const isCenterInPinned = useAnchorPlaceholder && idx === activeIdx;
              const opacity = isCenterInPinned
                ? 0
                : Math.max(0, 1 - absD * 0.58);
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => goForm(idx)}
                  aria-label={item.chipLabel}
                  animate={{
                    x: diff * 235,
                    y: absD * 14,
                    scale: Math.max(0.56, 1 - absD * 0.34),
                    rotate: diff * 4,
                    rotateY: diff * -16,
                    rotateX: absD * 4,
                    opacity,
                  }}
                  transition={{ type: "spring", stiffness: 250, damping: 26, mass: 0.9 }}
                  style={{
                    zIndex: 10 - Math.round(absD * 3),
                    pointerEvents: absD === 1 || (!useAnchorPlaceholder && absD === 0) ? "auto" : "none",
                    transformStyle: "preserve-3d",
                  }}
                  className="absolute flex max-w-[230px] sm:max-w-[300px] items-center justify-center bg-transparent border-0 p-0 cursor-pointer"
                >
                  <img
                    src={item.image}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    draggable={false}
                    className="max-h-[215px] sm:max-h-[285px] w-auto object-contain drop-shadow-[0_18px_28px_rgba(18,38,25,0.22)]"
                  />
                </motion.button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => goForm(activeIdx + 1)}
            disabled={activeIdx === PRODUCT_FORMS.length - 1}
            aria-label="পরের রূপ"
            className="absolute right-0 sm:right-4 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[#D8DEC8] bg-white/95 text-[#173524] shadow-[0_6px_20px_rgba(18,38,25,0.12)] transition-all hover:bg-[#173524] hover:text-[#F7F2E7] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Rolling info panel */}
        <div className="mt-4 w-full max-w-[540px] rounded-[24px] border border-[#D8DEC8] bg-white/92 px-5 py-4 sm:px-6 sm:py-5 text-center shadow-[0_1px_2px_rgba(18,38,25,0.06),0_8px_24px_rgba(18,38,25,0.09)] backdrop-blur-md">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: dir > 0 ? 12 : -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: dir > 0 ? -12 : 12 }}
              transition={{ duration: 0.24 }}
            >
              <div className="num text-[13px] font-semibold text-[#175E30]">
                {current.eyebrow}
              </div>
              <h2 className="num mt-0.5 text-[20px] sm:text-[24px] font-bold leading-[1.3] text-[#16261C]">
                {current.title}
              </h2>
              <p className="mx-auto mt-1 max-w-[48ch] text-[13.5px] sm:text-[14.5px] leading-[1.55] text-[#3B4E41]">
                {current.sub}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-2.5 inline-flex items-center gap-1.5 text-[12px] text-[#586B5E]">
            <MoveHorizontal className="h-3.5 w-3.5" />
            <span>ডানে-বামে টেনে অথবা তীর চিহ্নে চাপ দিয়ে রূপ বদলান</span>
          </div>
        </div>
      </div>
    </section>
  );
}
