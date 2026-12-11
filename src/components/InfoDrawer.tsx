"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { FAQ_ITEMS, HOW_TO_USE_STEPS, SITE_CONFIG } from "@/config/site";
import { fmtTakaBn, toBn } from "@/lib/format";

interface InfoDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenOrder: () => void;
}

export function InfoDrawer({ open, onClose, onOpenOrder }: InfoDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-[#0C1810]/60 backdrop-blur-[4px] transition-opacity duration-200 ${
          open
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="infoDrawerTitle"
        aria-hidden={!open}
        className={`fixed top-0 right-0 bottom-0 z-[60] flex w-full max-w-[560px] flex-col bg-[#F8F5EC] shadow-[0_2px_6px_rgba(18,38,25,0.09),0_20px_48px_rgba(18,38,25,0.28)] transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#D8DEC8] bg-[#F8F5EC] px-5 py-4">
          <h2
            id="infoDrawerTitle"
            className="text-[20px] sm:text-[22px] font-bold leading-[1.25] text-[#173524]"
          >
            আসল চেনার উপায়, ব্যবহারবিধি ও FAQ
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="grid h-11 w-11 flex-shrink-0 place-items-center rounded-[10px] border border-[#778B7B] bg-white text-[#16261C] hover:bg-[#E8EFE6] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
          {/* Authenticity Comparison */}
          <section className="rounded-[16px] border border-[#D8DEC8] bg-white p-4 shadow-[0_1px_2px_rgba(18,38,25,0.06)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[18px] font-bold text-[#16261C]">
                আসল বনাম বাজারের নকল
              </h3>
              <span className="inline-flex items-center rounded-full bg-[#E4F2E8] px-2.5 py-0.5 text-[12px] font-semibold text-[#175E30]">
                ✓ ১০০% অরিজিনাল ইমপোর্ট
              </span>
            </div>
            <table className="mt-3 w-full border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[#D8DEC8] text-left text-[#586B5E]">
                  <th className="py-2 pr-2 font-semibold">বিষয়</th>
                  <th className="py-2 pr-2 font-semibold">DOOR BD অরিজিনাল</th>
                  <th className="py-2 font-semibold">বাজারের নকল</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[#D8DEC8]">
                  <td className="py-2.5 pr-2 font-bold">ওজন</td>
                  <td className="py-2.5 pr-2">
                    <span className="num inline-flex rounded-full bg-[#E4F2E8] px-2 py-0.5 text-[12px] font-semibold text-[#175E30]">
                      ✓ পূর্ণ 120g
                    </span>
                  </td>
                  <td className="py-2.5">
                    <span className="num inline-flex rounded-full bg-[#FCEBEC] px-2 py-0.5 text-[12px] font-semibold text-[#9E1C2B]">
                      ✕ মাত্র 50g–80g
                    </span>
                  </td>
                </tr>
                <tr className="border-b border-[#D8DEC8]">
                  <td className="py-2.5 pr-2 font-bold">বারকোড</td>
                  <td className="num py-2.5 pr-2 font-bold">
                    {SITE_CONFIG.barcode}
                  </td>
                  <td className="py-2.5 text-[#3B4E41]">ভুল বা বারকোডবিহীন</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-2 font-bold">বক্সের লেখা</td>
                  <td className="py-2.5 pr-2 font-bold">
                    Cacumen Biotae / Isatis Indigotica
                  </td>
                  <td className="py-2.5 text-[#3B4E41]">ঝাপসা প্রিন্ট</td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* 3-Step Usage */}
          <section className="rounded-[16px] border border-[#D8DEC8] bg-white p-4 shadow-[0_1px_2px_rgba(18,38,25,0.06)]">
            <h3 className="text-[18px] font-bold text-[#16261C]">
              ব্যবহারের নিয়ম (৩টি ধাপ)
            </h3>
            <ol className="mt-3 flex flex-col gap-3">
              {HOW_TO_USE_STEPS.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-[14.5px]">
                  <span className="num grid h-7 w-7 flex-shrink-0 place-items-center rounded-full bg-[#173524] text-[13px] font-bold text-[#E7CE96]">
                    {toBn(i + 1)}
                  </span>
                  <span className="text-[#3B4E41]">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* FAQ */}
          <section className="rounded-[16px] border border-[#D8DEC8] bg-white p-4 shadow-[0_1px_2px_rgba(18,38,25,0.06)]">
            <h3 className="text-[18px] font-bold text-[#16261C]">
              সচরাচর জিজ্ঞাসিত প্রশ্ন (FAQ)
            </h3>
            <div className="mt-2 divide-y divide-[#D8DEC8]">
              {FAQ_ITEMS.map((item, i) => (
                <details
                  key={item.q}
                  open={i === 0}
                  className="group py-2.5 text-[14.5px]"
                >
                  <summary className="cursor-pointer font-semibold text-[#16261C] list-none flex items-center justify-between gap-2">
                    <span>{item.q}</span>
                    <span className="text-[#586B5E] transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[#3B4E41]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </section>

          <button
            type="button"
            onClick={onOpenOrder}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[10px] border border-[#C8A45D]/55 bg-gradient-to-br from-[#173524] to-[#234D34] px-6 text-[16px] font-semibold text-[#F7F2E7] shadow-[0_4px_16px_rgba(18,38,25,0.18)] hover:brightness-110 cursor-pointer"
          >
            <span>অর্ডার ফর্মে যান</span>
            <span className="num">— {fmtTakaBn(SITE_CONFIG.unitPrice)}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
