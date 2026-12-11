"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { AnimatedTaka } from "@/components/AnimatedTaka";
import { SITE_CONFIG, type ProductItem } from "@/config/site";
import {
  calcPackNetPrice,
  fmtTakaBn,
  resolveProductPrice,
  toBn,
} from "@/lib/format";

interface ShopSectionProps {
  selectedQty: number;
  onSelectQty: (qty: number) => void;
  onOrderProduct: (prod: ProductItem) => void;
  onOrderPack: (qty: number) => void;
  onOpenInfo: () => void;
  onBackToTop: () => void;
}

export function ShopSection({
  selectedQty,
  onSelectQty,
  onOrderProduct,
  onOrderPack,
  onOpenInfo,
  onBackToTop,
}: ShopSectionProps) {
  const builderPrice = calcPackNetPrice(selectedQty);

  return (
    <section
      id="shop"
      aria-label="DOOR BD Shop"
      className="relative z-10 border-t border-[#C8A45D]/35 px-4 sm:px-6 pt-14 sm:pt-16 pb-16 sm:pb-20"
      style={{
        background:
          "radial-gradient(ellipse 70% 35% at 50% 0%, rgba(200, 164, 93, 0.13), transparent 70%), var(--bg)",
      }}
    >
      <div className="mx-auto max-w-[1120px]">
        {/* Shop Header */}
        <header className="mb-8 sm:mb-10 text-center">
          <span className="inline-block rounded-full border border-[#C8A45D]/45 bg-[#FBF5E6] px-3.5 py-1 text-[12px] font-bold tracking-[0.06em] uppercase text-[#173524]">
            DOOR BD SHOP
          </span>
          <h2 className="mt-2.5 text-[28px] sm:text-[38px] font-bold leading-[1.2] text-[#173524]">
            আমাদের প্রোডাক্ট
          </h2>
          <p className="mx-auto mt-2 max-w-[54ch] text-[15px] sm:text-[16px] text-[#3B4E41]">
            সরাসরি ইমপোর্ট করা ১০০% অরিজিনাল হার্বাল ও স্কিনকেয়ার কালেকশন—সারা
            দেশে Cash on Delivery।
          </p>
        </header>

        {/* Expandable Product Grid rendered from SITE_CONFIG.products */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {SITE_CONFIG.products.map((prod, idx) => {
            const pPrice = resolveProductPrice(prod);
            return (
              <motion.article
                key={prod.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.09,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.985 }}
                className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#D8DEC8] bg-white p-5 shadow-[0_1px_2px_rgba(18,38,25,0.06),0_8px_24px_rgba(18,38,25,0.09)] transition-colors duration-300 hover:border-[#C8A45D]"
              >
                <div>
                  <div className="relative grid h-[200px] place-items-center overflow-hidden rounded-[16px] bg-gradient-to-br from-[#EEF3EA] to-[#F6F2E7] p-4">
                    {prod.badge && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#173524] px-2.5 py-0.5 text-[11px] font-bold text-[#E7CE96]">
                        {prod.badge}
                      </span>
                    )}
                    <img
                      src={prod.image}
                      alt={prod.name}
                      width={320}
                      height={240}
                      loading="lazy"
                      className="max-h-[168px] w-auto object-contain drop-shadow-[0_12px_18px_rgba(18,38,25,0.18)]"
                    />
                  </div>
                  <h3 className="mt-3.5 text-[19px] font-bold leading-[1.3] text-[#173524]">
                    {prod.name}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#3B4E41]">
                    {prod.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-[#D8DEC8] pt-3.5">
                  <div>
                    <div className="num text-[21px] font-bold text-[#173524]">
                      {fmtTakaBn(pPrice)}
                    </div>
                    <div className="text-[11.5px] text-[#586B5E]">
                      Cash on Delivery
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOrderProduct(prod)}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-[10px] border border-[#C8A45D]/55 bg-gradient-to-br from-[#173524] to-[#234D34] px-4 text-[14px] font-semibold text-[#F7F2E7] shadow-[0_4px_12px_rgba(18,38,25,0.16)] transition-all hover:brightness-110 active:scale-[0.985] cursor-pointer"
                  >
                    Order করুন
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Stride-Style Build Your Pack */}
        <div
          id="pack-builder"
          className="mt-10 sm:mt-12 grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] items-center gap-6 rounded-[24px] border border-[#C8A45D]/40 bg-gradient-to-br from-[#173524] to-[#0E2417] p-5 sm:p-8 text-[#F7F2E7] shadow-[0_2px_6px_rgba(18,38,25,0.09),0_20px_48px_rgba(18,38,25,0.2)]"
        >
          <div className="min-w-0">
            <span className="inline-flex items-center rounded-full bg-[#FCF3DF] px-2.5 py-0.5 text-[12px] font-semibold text-[#7C4A0A]">
              Build Your Pack
            </span>
            <h3 className="mt-2.5 text-[22px] sm:text-[28px] font-bold leading-[1.25]">
              নিজের মতো ১, ২ বা ৩ পিসের প্যাক সাজান
            </h3>
            <p className="mt-2 text-[14.5px] sm:text-[15px] text-[#D3DEC9]">
              স্লটে ক্লিক করে বার বসান—পছন্দের প্যাক সিলেক্ট করে অর্ডার করলেই
              সেই পরিমাণ নিয়ে অর্ডার ফর্ম খুলে যাবে।
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div
                role="radiogroup"
                aria-label="প্যাক পরিমাণ"
                className="inline-flex gap-1 rounded-full border border-[#F7F2E7]/18 bg-white/10 p-1"
              >
                {[1, 2, 3].map((q) => {
                  const active = selectedQty === q;
                  return (
                    <button
                      key={q}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => onSelectQty(q)}
                      className={`num min-h-[36px] rounded-full px-3.5 text-[13.5px] font-bold transition-colors cursor-pointer ${
                        active
                          ? "bg-[#C8A45D] text-[#142318]"
                          : "text-[#F7F2E7] hover:bg-white/10"
                      }`}
                    >
                      {toBn(q)} পিস
                    </button>
                  );
                })}
              </div>

              <div className="num text-[20px] sm:text-[22px] font-bold text-[#E7CE96]">
                {toBn(selectedQty)} পিস · <AnimatedTaka value={builderPrice} />
              </div>
            </div>

            <div className="mt-5">
              <button
                type="button"
                onClick={() => onOrderPack(selectedQty)}
                className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#F0D9A3] bg-gradient-to-br from-[#D9B770] to-[#B89043] px-6 text-[15.5px] font-bold text-[#152318] shadow-[0_8px_24px_rgba(10,24,15,0.32)] transition-all hover:brightness-105 active:scale-[0.985] cursor-pointer"
              >
                <span>এই প্যাক Order করুন</span>
                <AnimatedTaka value={builderPrice} prefix="— " className="num" />
              </button>
            </div>
          </div>

          <div
            role="group"
            aria-label="প্যাকের বার স্লট"
            className="grid grid-cols-3 gap-2.5 sm:gap-3"
          >
            {[1, 2, 3].map((slotQty) => {
              const filled = slotQty <= selectedQty;
              return (
                <button
                  key={slotQty}
                  type="button"
                  onClick={() => onSelectQty(slotQty)}
                  aria-label={`${toBn(slotQty)} পিস সিলেক্ট করুন`}
                  className={`relative grid aspect-square place-items-center rounded-[16px] border-[1.5px] p-2 transition-all cursor-pointer ${
                    filled
                      ? "border-solid border-[#E7CE96] bg-[#C8A45D]/18"
                      : "border-dashed border-[#E7CE96]/45 bg-white/[0.06] hover:bg-white/10"
                  }`}
                >
                  <span
                    className={`font-bold text-[22px] text-[#E7CE96]/55 transition-opacity ${
                      filled ? "opacity-0" : "opacity-100"
                    }`}
                  >
                    +
                  </span>
                  <motion.img
                    src="./images/bar-upright-cutout.webp"
                    alt={`Seven Green Bar ${slotQty}`}
                    width={70}
                    height={68}
                    loading="lazy"
                    initial={false}
                    animate={
                      filled
                        ? { opacity: 1, y: 0, scale: 1 }
                        : { opacity: 0, y: -18, scale: 0.72 }
                    }
                    transition={{
                      type: "spring",
                      stiffness: 340,
                      damping: 18,
                      mass: 0.8,
                    }}
                    className="pointer-events-none absolute w-[68%] h-auto object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer with Usage/FAQ Drawer Trigger + Messenger & WhatsApp */}
        <footer className="mt-10 sm:mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#D8DEC8] pt-6 text-[13.5px] text-[#586B5E]">
          <div>
            <strong className="text-[#173524]">{SITE_CONFIG.brandName}</strong>{" "}
            · ১০০% অরিজিনাল গ্যারান্টি
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenInfo}
              className="inline-flex min-h-[40px] items-center justify-center rounded-[10px] border border-[#778B7B] bg-white px-3.5 text-[13px] font-semibold text-[#16261C] transition-colors hover:bg-[#E8EFE6] cursor-pointer"
            >
              ব্যবহারবিধি · রিভিউ · FAQ
            </button>
            <a
              href={SITE_CONFIG.messengerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center justify-center rounded-[10px] border border-[#778B7B] bg-white px-3.5 text-[13px] font-semibold text-[#16261C] transition-colors hover:bg-[#E8EFE6]"
            >
              Messenger
            </a>
            <a
              href={`https://wa.me/${SITE_CONFIG.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center justify-center rounded-[10px] border border-[#778B7B] bg-white px-3.5 text-[13px] font-semibold text-[#16261C] transition-colors hover:bg-[#E8EFE6]"
            >
              WhatsApp
            </a>
            <button
              type="button"
              onClick={onBackToTop}
              className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-[10px] border border-[#778B7B] bg-white px-3.5 text-[13px] font-semibold text-[#16261C] transition-colors hover:bg-[#E8EFE6] cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>শুরুতে ফিরুন</span>
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}
