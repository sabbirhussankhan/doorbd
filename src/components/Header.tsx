"use client";

import React from "react";
import { motion } from "framer-motion";

export type NavSectionId = "hero" | "herbs" | "proof" | "shop";

interface HeaderProps {
  activePill: NavSectionId;
  darkSurface: boolean;
  frosted?: boolean;
  onNavigate: (target: NavSectionId) => void;
  onOpenOrder: () => void;
}

const NAV_ITEMS: { id: NavSectionId; full: string; short?: string }[] = [
  { id: "hero", full: "হোম" },
  { id: "herbs", full: "ভেষজ" },
  { id: "proof", full: "আসল প্রমাণ", short: "প্রমাণ" },
  { id: "shop", full: "Shop" },
];

export function Header({
  activePill,
  darkSurface,
  frosted = false,
  onNavigate,
  onOpenOrder,
}: HeaderProps) {
  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 border-b ${
        darkSurface
          ? frosted
            ? "bg-[#112418]/85 text-[#F7F2E7] border-[#F7F2E7]/15 backdrop-blur-xl shadow-[0_8px_28px_rgba(6,18,11,0.28)]"
            : "bg-transparent text-[#F7F2E7] border-transparent"
          : "bg-[#F8F5EC]/86 text-[#16261C] border-[#16261C]/10 backdrop-blur-xl shadow-[0_6px_24px_rgba(18,38,25,0.08)]"
      }`}
    >
      <nav
        aria-label="মূল নেভিগেশন"
        className="mx-auto flex max-w-[1280px] items-center justify-between gap-1.5 sm:gap-3 px-2.5 sm:px-6 py-2 sm:py-3"
      >
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("hero");
          }}
          className="font-display inline-flex min-h-[36px] sm:min-h-[40px] items-center gap-1 whitespace-nowrap text-[17px] sm:text-[24px] font-bold tracking-[0.04em] leading-none"
        >
          DOOR{" "}
          <span className={darkSurface ? "text-[#E7CE96]" : "text-[#C8A45D]"}>
            BD
          </span>
        </a>

        <div
          className={`relative inline-flex items-center rounded-full p-1 border transition-colors duration-300 ${
            darkSurface
              ? "bg-[#112418]/55 border-[#F7F2E7]/25"
              : "bg-white/65 border-white/90 shadow-[0_1px_2px_rgba(18,38,25,0.06),0_8px_20px_rgba(18,38,25,0.08)]"
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePill === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative z-10 inline-flex min-h-[32px] sm:min-h-[36px] items-center justify-center rounded-full px-2 sm:px-4 text-[12px] sm:text-[14px] font-semibold whitespace-nowrap transition-opacity cursor-pointer ${
                  isActive ? "opacity-100" : "opacity-78 hover:opacity-100"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-pill-active"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className={`absolute inset-0 -z-10 rounded-full ${
                      darkSurface
                        ? "bg-[#F7F2E7]/20 ring-1 ring-[#E7CE96]/45"
                        : "bg-white shadow-[0_2px_8px_rgba(18,38,25,0.12)]"
                    }`}
                  />
                )}
                {item.short ? (
                  <>
                    <span className="hidden sm:inline">{item.full}</span>
                    <span className="sm:hidden">{item.short}</span>
                  </>
                ) : (
                  item.full
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenOrder}
          className={`inline-flex min-h-[36px] sm:min-h-[40px] items-center justify-center rounded-full px-3 sm:px-4 text-[12px] sm:text-[14px] font-semibold whitespace-nowrap border transition-transform active:scale-[0.98] cursor-pointer ${
            darkSurface
              ? "bg-[#C8A45D] text-[#152318] border-[#E7CE96] hover:brightness-105"
              : "bg-[#173524] text-[#F7F2E7] border-[#C8A45D]/55 hover:bg-[#0F2619]"
          }`}
        >
          Order
        </button>
      </nav>
    </header>
  );
}
