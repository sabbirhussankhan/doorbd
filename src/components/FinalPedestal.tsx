"use client";

import React, { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { fmtTakaBn } from "@/lib/format";

interface FinalPedestalProps {
  isActive?: boolean;
  useAnchorPlaceholder?: boolean;
  onOpenOrder: () => void;
  onScrollToShop: () => void;
}

export function FinalPedestal({
  isActive = true,
  useAnchorPlaceholder = false,
  onOpenOrder,
  onScrollToShop,
}: FinalPedestalProps) {
  const unitPrice = fmtTakaBn(SITE_CONFIG.unitPrice);
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Parallax: background text moves slower than foreground pedestal bar
  const textY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [-12, 12]);
  const pedestalY = useTransform(
    scrollYProgress,
    [0, 1],
    reduced ? [0, 0] : [32, -32]
  );

  return (
    <section
      ref={sectionRef}
      id="final-pedestal"
      aria-label="ফাইনাল ফরেস্ট পেডেস্টাল সিন"
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-end gap-2 sm:gap-4 overflow-hidden bg-[#112418] pt-[70px] sm:pt-[86px] pb-[19svh] sm:pb-[21.5svh] px-4 text-center text-[#F7F2E7]"
    >
      {/* Background Sunlit Forest Wooden Pedestal */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        <img
          src="./images/final-plate.webp"
          alt=""
          width={1920}
          height={1080}
          loading="lazy"
          className="h-full w-full object-cover object-bottom"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(10,24,15,0.68) 0%, rgba(10,24,15,0.36) 48%, rgba(10,24,15,0.12) 82%)",
          }}
        />
      </div>

      {/* Top Arched Ribbon + Headline + Actions (slower parallax layer) */}
      <motion.div
        style={{ y: textY }}
        initial={{ opacity: 0, y: 20 }}
        animate={isActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.6, delay: isActive ? 0.12 : 0, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto w-full max-w-[740px]"
      >
        {/* Subtle Gold Marquee Strip */}
        <div
          aria-hidden="true"
          className="mx-auto mb-3 max-w-[680px] overflow-hidden rounded-full border border-[#E7CE96]/40 bg-[#C8A45D]/20 py-1.5 backdrop-blur-sm"
        >
          <div className="marquee-track flex w-max gap-6 text-[13px] sm:text-[14px] font-bold tracking-[0.06em] text-[#F5E6C2]">
            {Array.from({ length: 8 }).map((_, idx) => (
              <span key={idx} className="whitespace-nowrap">
                আসল Seven Green • বারকোড ভেরিফাইড 120g •
              </span>
            ))}
          </div>
        </div>

        <h2 className="text-[24px] sm:text-[36px] font-bold leading-[1.22] tracking-[-0.01em] text-[#F7F2E7]">
          বন থেকে, সরাসরি তোমার চুলে।
        </h2>
        <p className="num mt-2 text-[14px] sm:text-[16px] font-semibold text-[#E7CE96]">
          অরিজিনাল 120g হার্বাল বার · {unitPrice} · সারা দেশে Cash on Delivery
        </p>

        <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenOrder}
            className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#F0D9A3] bg-gradient-to-br from-[#D9B770] to-[#B89043] px-6 text-[16px] font-bold text-[#152318] shadow-[0_8px_24px_rgba(10,24,15,0.34)] transition-all hover:brightness-105 active:scale-[0.985] cursor-pointer"
          >
            <span>Order করুন</span>
            <span className="num">— {unitPrice}</span>
          </button>

          <button
            type="button"
            onClick={onScrollToShop}
            className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-full border border-[#E7CE96]/58 bg-[#112418]/50 px-5 text-[14px] font-semibold text-[#F7F2E7] backdrop-blur-md transition-colors hover:bg-[#112418]/75 cursor-pointer"
          >
            <span>নিচে DOOR BD Shop ও প্যাক দেখুন</span>
            <ArrowDown className="h-4 w-4" />
          </button>
        </div>
      </motion.div>

      {/* Resting Flat Bar over the Wooden Pedestal / Travel Anchor */}
      {useAnchorPlaceholder ? (
        <div
          data-bar-anchor="5"
          aria-hidden="true"
          className="relative z-10 w-[58vw] max-w-[230px] sm:w-[225px] sm:max-w-none aspect-square pointer-events-none"
        />
      ) : (
        <motion.div
          style={{ y: pedestalY }}
          initial={{ opacity: 0, y: 20, scale: 0.94 }}
          animate={
            isActive
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 20, scale: 0.94 }
          }
          transition={{ duration: 0.6, delay: isActive ? 0.2 : 0, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mt-6 sm:mt-10 mb-3 sm:mb-8 flex justify-center"
        >
          <img
            src="./images/bar-flat-cutout.webp"
            alt="Seven Green Herbal Shampoo Bar on Pedestal"
            width={600}
            height={239}
            loading="lazy"
            className="w-[180px] sm:w-[240px] h-auto object-contain drop-shadow-[0_18px_22px_rgba(0,0,0,0.55)]"
          />
        </motion.div>
      )}
    </section>
  );
}
