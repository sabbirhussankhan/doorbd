"use client";

import React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Check } from "lucide-react";
import { PROOF_ROWS } from "@/config/site";

interface ProofSectionProps {
  isActive?: boolean;
  useAnchorPlaceholder?: boolean;
}

export function ProofSection({
  isActive = true,
  useAnchorPlaceholder = false,
}: ProofSectionProps) {
  return (
    <section
      id="proof"
      aria-label="আসল বনাম নকল প্রমাণ"
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-[#EFECE0] pt-[64px] sm:pt-[76px] pb-4 sm:pb-6 px-4 sm:px-6"
    >
      <div className="mx-auto grid w-full max-w-[980px] grid-cols-1 lg:grid-cols-12 items-center gap-4 sm:gap-7">
        {/* Left: Original Box (label/barcode side) + Traveling Bar on Inspection Surface */}
        <motion.div
          initial={{ opacity: 0, rotate: 10, scale: 0.94 }}
          animate={
            isActive
              ? { opacity: 1, rotate: 0, scale: 1 }
              : { opacity: 0, rotate: 10, scale: 0.94 }
          }
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 flex flex-col items-center lg:items-end justify-center order-2 lg:order-1"
        >
          {useAnchorPlaceholder ? (
            <div className="pointer-events-none relative mt-1 lg:mt-0 flex flex-col items-center">
              <div className="relative flex items-end justify-center">
                <img
                  src="./images/product-cutout.webp"
                  alt="Seven Green Original Box with Barcode"
                  width={640}
                  height={559}
                  loading="lazy"
                  className="-mr-8 sm:-mr-8 w-[34vw] max-w-[132px] sm:w-[175px] sm:max-w-none h-auto rotate-[177deg] object-contain drop-shadow-[0_-14px_24px_rgba(18,38,25,0.24)]"
                />
                <div
                  data-bar-anchor="4"
                  aria-hidden="true"
                  className="w-[57vw] max-w-[224px] sm:w-[190px] sm:max-w-none aspect-square"
                />
              </div>
              <img
                src="./images/moss-stone-cutout.webp"
                alt=""
                width={720}
                height={270}
                aria-hidden="true"
                className="-mt-10 sm:-mt-12 w-[72vw] max-w-[285px] sm:w-[345px] sm:max-w-none h-auto object-contain drop-shadow-[0_14px_22px_rgba(16,28,18,0.22)]"
              />
            </div>
          ) : (
            <img
              src="./images/form-box-bar.webp"
              alt="Seven Green Original Box and 120g Herbal Bar"
              width={640}
              height={404}
              loading="lazy"
              className="w-full max-w-[200px] sm:max-w-[340px] lg:max-w-[390px] h-auto object-contain drop-shadow-[0_20px_34px_rgba(18,38,25,0.22)]"
            />
          )}
        </motion.div>

        {/* Right: Sequential Light-Up Authenticity Proof Rows */}
        <div className="lg:col-span-7 flex flex-col gap-2 sm:gap-3.5 order-1 lg:order-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E4F2E8] px-3 py-1 text-[11.5px] sm:text-[12px] font-semibold text-[#175E30]">
              ✓ আসল চেনার ৩টি নিশ্চিত প্রমাণ
            </span>
            <h2 className="mt-1.5 sm:mt-2 text-[20px] sm:text-[30px] font-bold leading-[1.24] text-[#173524]">
              আসল Seven Green চিনবেন কীভাবে?
            </h2>
          </div>

          {PROOF_ROWS.map((row, idx) => (
            <motion.div
              key={row.title}
              initial={{ opacity: 0, y: 22 }}
              animate={isActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
              transition={{
                duration: 0.6,
                delay: isActive ? idx * 0.12 + 0.1 : 0,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex items-start gap-2.5 sm:gap-3 rounded-[14px] sm:rounded-[16px] border-[1.5px] border-[#C8A45D] bg-white p-2.5 sm:p-4 shadow-[0_0_0_3px_rgba(200,164,93,0.16),0_8px_24px_rgba(18,38,25,0.08)]"
            >
              <motion.div
                aria-hidden="true"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={
                  isActive
                    ? { scale: 1, opacity: 1 }
                    : { scale: 0.5, opacity: 0 }
                }
                transition={{
                  type: "spring",
                  stiffness: 380,
                  damping: 16,
                  delay: isActive ? idx * 0.12 + 0.22 : 0,
                }}
                className="mt-0.5 grid h-7 w-7 flex-shrink-0 place-items-center rounded-full bg-[#173524] text-[#E7CE96] shadow-[0_0_12px_rgba(200,164,93,0.5)]"
              >
                <Check className="h-4 w-4" strokeWidth={2.5} />
              </motion.div>
              <div>
                <h3
                  className={`text-[16px] sm:text-[18px] font-bold leading-[1.28] text-[#16261C] ${
                    row.numeric ? "num" : ""
                  }`}
                >
                  {row.title}
                </h3>
                <p className="mt-1 text-[13.5px] sm:text-[14px] leading-[1.52] text-[#3B4E41]">
                  {row.highlight ? (
                    <>
                      বক্সে সোনালি প্রিন্টে স্পষ্ট{" "}
                      <strong>{row.highlight}</strong> লেখা থাকে।
                    </>
                  ) : (
                    row.description
                  )}
                </p>
              </div>
            </motion.div>
          ))}

          <div className="num mt-1 inline-flex self-start -rotate-[1.2deg] items-center gap-2 rounded-[14px] border-[1.5px] border-dashed border-[#C8A45D] bg-[#FBF5E6] px-3.5 py-2 text-[13px] sm:text-[14px] font-bold text-[#5A3B09] shadow-[0_4px_14px_rgba(18,38,25,0.08)]">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" strokeWidth={2.1} />
            <span>“৳২২০-এর নকলে চুল পাটের মতো হয় — review-তেই আছে।”</span>
          </div>
        </div>
      </div>
    </section>
  );
}
