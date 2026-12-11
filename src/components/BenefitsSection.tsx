"use client";

import React from "react";
import { motion } from "framer-motion";
import { BENEFIT_ITEMS } from "@/config/site";
import { HerbThumb } from "@/components/HerbThumb";

interface BenefitsSectionProps {
  isActive?: boolean;
  useAnchorPlaceholder?: boolean;
}

export function BenefitsSection({
  isActive = true,
  useAnchorPlaceholder = false,
}: BenefitsSectionProps) {
  return (
    <section
      id="benefits"
      aria-label="হাতে বার ও উপকারিতা"
      className="relative flex min-h-[100svh] w-full flex-col justify-start lg:justify-center overflow-hidden bg-[#E8EFE6] pt-[74px] sm:pt-[86px] pb-5 sm:pb-6 px-4 sm:px-6"
    >
      <div className="mx-auto grid w-full max-w-[1100px] grid-cols-1 lg:grid-cols-12 items-center gap-6 sm:gap-8 lg:gap-10">
        {/* Hand holding flat herbal bar visual */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={isActive ? { opacity: 1, x: 0 } : { opacity: 0, x: -24 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 mt-14 lg:mt-0 flex items-center justify-center order-2 lg:order-1"
        >
          <div className="relative w-[92vw] max-w-[340px] sm:max-w-[460px] aspect-[960/420]">
            <img
              src="./images/hand-cutout.webp"
              alt=""
              width={960}
              height={338}
              loading="lazy"
              className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-auto object-contain"
            />
            {useAnchorPlaceholder ? (
              <div
                data-bar-anchor="3"
                aria-hidden="true"
                className="pointer-events-none absolute left-[38%] sm:left-[48%] bottom-[4%] sm:bottom-[16%] w-[53vw] max-w-[208px] sm:w-[220px] sm:max-w-none aspect-square -translate-x-1/2"
              />
            ) : (
              <img
                src="./images/bar-flat-cutout.webp"
                alt="Seven Green Herbal Shampoo Bar Lying Flat"
                width={600}
                height={239}
                loading="lazy"
                className="pointer-events-none absolute left-[46%] bottom-[34%] w-[44%] -translate-x-1/2 -rotate-[5.5deg] object-contain drop-shadow-[0_10px_18px_rgba(18,38,25,0.28)]"
              />
            )}
            <img
              src="./images/hand-fingers.webp"
              alt=""
              width={960}
              height={338}
              loading="lazy"
              className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-auto object-contain"
            />
          </div>
        </motion.div>

        {/* 3 Juno-Style Slide-In Benefit Cards */}
        <div className="lg:col-span-6 flex flex-col gap-1.5 sm:gap-4 order-1 lg:order-2">
          {BENEFIT_ITEMS.map((item, idx) => (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 24 }}
              animate={isActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              transition={{
                duration: 0.6,
                delay: isActive ? idx * 0.08 + 0.1 : 0,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex items-center gap-2.5 sm:gap-4 rounded-[14px] sm:rounded-[16px] border border-[#C8A45D]/40 bg-white p-2.5 sm:p-4 shadow-[0_1px_2px_rgba(18,38,25,0.06),0_8px_24px_rgba(18,38,25,0.09)]"
            >
              <div className="h-[46px] w-[46px] sm:h-[64px] sm:w-[64px] flex-shrink-0 rounded-full border border-[#C8A45D]/45 bg-[#F8F5EC] p-[3px]">
                <HerbThumb sheet={item.sheet} quad={item.quad} />
              </div>
              <div>
                <h3
                  className={`text-[16px] sm:text-[21px] font-bold leading-[1.22] text-[#173524] ${
                    item.numeric ? "num" : ""
                  }`}
                >
                  {item.title}
                </h3>
                <p
                  className={`mt-0.5 sm:mt-1 text-[12.5px] sm:text-[14.5px] leading-[1.42] sm:leading-[1.55] text-[#3B4E41] ${
                    item.numeric ? "num" : ""
                  }`}
                >
                  {item.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
