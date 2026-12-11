"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, Download, ShieldAlert, X } from "lucide-react";
import { AnimatedTaka } from "@/components/AnimatedTaka";
import {
  SITE_CONFIG,
  type DeliveryAreaKey,
  type ProductItem,
} from "@/config/site";
import {
  calcPackNetPrice,
  computeOrderMath,
  fmtTakaBn,
  fmtTakaEn,
  getOrCreateLeadId,
  toBn,
} from "@/lib/format";
import {
  downloadReceiptPNG,
  formatReceiptDateTime,
  type ReceiptData,
} from "@/lib/receipt";

interface OrderDrawerProps {
  open: boolean;
  selectedQty: number;
  activeCustomProduct: ProductItem | null;
  onSelectQty: (qty: number) => void;
  onClose: () => void;
}

const BD_PHONE_RE = /^(?:\+?88)?01[3-9]\d{8}$/;

export function OrderDrawer({
  open,
  selectedQty,
  activeCustomProduct,
  onSelectQty,
  onClose,
}: OrderDrawerProps) {
  const [area, setArea] = useState<DeliveryAreaKey>("inside_dhaka");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [walletLast, setWalletLast] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [shotFile, setShotFile] = useState<File | null>(null);
  const [copied, setCopied] = useState(false);

  const [touched, setTouched] = useState({
    name: false,
    phone: false,
    address: false,
    wallet: false,
  });
  const [formAlert, setFormAlert] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<
    "idle" | "saving" | "saved"
  >("idle");
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const leadIdRef = useRef("");
  const lastLeadHashRef = useRef("");
  const orderSubmittedRef = useRef(false);
  const leadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    leadIdRef.current = getOrCreateLeadId();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const t = setTimeout(() => {
      if (!receipt) nameInputRef.current?.focus();
    }, 260);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(t);
    };
  }, [open, onClose, receipt]);

  const m = computeOrderMath(selectedQty, area, activeCustomProduct);

  const sendToSheet = useCallback(
    async (payload: Record<string, string | number>, useBeacon = false) => {
      if (!SITE_CONFIG.sheetEndpoint) return;
      const body = JSON.stringify(payload);
      try {
        if (useBeacon && navigator.sendBeacon) {
          navigator.sendBeacon(
            SITE_CONFIG.sheetEndpoint,
            new Blob([body], { type: "text/plain;charset=utf-8" })
          );
          return;
        }
        await fetch(SITE_CONFIG.sheetEndpoint, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body,
        });
      } catch {
        // Silent fallback when offline or blocked
      }
    },
    []
  );

  // Silent Abandoned-Lead Capture (Partial)
  const syncPartialLead = useCallback(
    (useBeacon = false) => {
      if (orderSubmittedRef.current) return;
      const cleanName = fullName.trim();
      const cleanPhone = phone.replace(/[\s-]/g, "").trim();
      const cleanAddr = address.trim();
      if (cleanPhone.length < 10 && cleanName.length < 2) return;

      const cur = computeOrderMath(selectedQty, area, activeCustomProduct);
      const hash = [
        cleanName,
        cleanPhone,
        cleanAddr,
        cur.areaKey,
        cur.qty,
        cur.prodNet,
        walletLast.trim(),
      ].join("|");
      if (hash === lastLeadHashRef.current) return;
      lastLeadHashRef.current = hash;

      setAutosaveStatus("saving");
      void sendToSheet(
        {
          lead_id: leadIdRef.current,
          status: "Partial",
          source: "DOOR BD Seven Green Next.js Landing Page",
          product: cur.itemTitle,
          full_name: cleanName,
          phone: cleanPhone,
          address: cleanAddr,
          area: cur.areaLabel,
          quantity: cur.qty,
          product_price: cur.prodNet,
          delivery_charge: cur.deliv,
          advance_required: cur.adv,
          cod_due: cur.codDue,
          wallet_last_number: walletLast.trim(),
        },
        useBeacon
      );
      setTimeout(() => {
        setAutosaveStatus("saved");
      }, 650);
    },
    [
      fullName,
      phone,
      address,
      selectedQty,
      area,
      activeCustomProduct,
      walletLast,
      sendToSheet,
    ]
  );

  useEffect(() => {
    if (!open || orderSubmittedRef.current) return;
    if (leadTimerRef.current) clearTimeout(leadTimerRef.current);
    leadTimerRef.current = setTimeout(() => {
      syncPartialLead(false);
    }, 1500);
    return () => {
      if (leadTimerRef.current) clearTimeout(leadTimerRef.current);
    };
  }, [open, syncPartialLead]);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "hidden") syncPartialLead(true);
    };
    const onHide = () => syncPartialLead(true);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", onHide);
    };
  }, [syncPartialLead]);

  const nameError =
    touched.name && fullName.trim().length < 2
      ? "অনুগ্রহ করে আপনার সম্পূর্ণ নাম লিখুন।"
      : "";
  const phoneClean = phone.replace(/[\s-]/g, "").trim();
  const phoneError =
    touched.phone && !BD_PHONE_RE.test(phoneClean)
      ? "সঠিক ১১ ডিজিটের বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।"
      : "";
  const addrError =
    touched.address && address.trim().length < 6
      ? "ডেলিভারির জন্য সম্পূর্ণ ঠিকানা লিখুন।"
      : "";
  const walletError =
    touched.wallet && walletLast.trim().length < 4
      ? "যে নম্বর থেকে অ্যাডভান্স পাঠিয়েছেন তার শেষ ৪ ডিজিট বা পুরো নম্বর দিন।"
      : "";

  const handleCopyWallet = () => {
    const num = SITE_CONFIG.walletNumber;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(num).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      });
    } else {
      const ta = document.createElement("textarea");
      ta.value = num;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || honeypot) return;

    setTouched({ name: true, phone: true, address: true, wallet: true });
    setFormAlert("");

    const validName = fullName.trim().length >= 2;
    const validPhone = BD_PHONE_RE.test(phoneClean);
    const validAddr = address.trim().length >= 6;
    const validWallet = walletLast.trim().length >= 4;

    if (!validName || !validPhone || !validAddr || !validWallet) {
      setFormAlert(
        "অনুগ্রহ করে উপরে লাল চিহ্নিত তথ্যগুলো সঠিকভাবে পূরণ করুন।"
      );
      return;
    }

    if (shotFile && shotFile.size > 3 * 1024 * 1024) {
      setFormAlert("রসিদের ফাইল ৩ MB-এর বেশি হতে পারবে না।");
      return;
    }

    setSubmitting(true);
    const orderId =
      "DBD-" +
      Date.now().toString(36).slice(-4).toUpperCase() +
      "-" +
      Math.floor(100 + Math.random() * 900);
    const dateStr = formatReceiptDateTime(new Date());

    const payload: Record<string, string | number> = {
      lead_id: leadIdRef.current,
      order_id: orderId,
      status: "Complete",
      source: "DOOR BD Seven Green Next.js Landing Page",
      product: m.itemTitle,
      full_name: fullName.trim(),
      phone: phoneClean,
      address: address.trim(),
      area: m.areaLabel,
      quantity: m.qty,
      product_price: m.prodNet,
      delivery_charge: m.deliv,
      advance_required: m.adv,
      cod_due: m.codDue,
      wallet_last_number: walletLast.trim(),
      receipt_name: "",
      receipt_data: "",
    };

    const finalize = () => {
      orderSubmittedRef.current = true;
      void sendToSheet(payload, false);
      setReceipt({
        id: orderId,
        date: dateStr,
        name: payload.full_name as string,
        phone: payload.phone as string,
        address: payload.address as string,
        areaLabel: m.areaLabel,
        itemLabel: m.itemTitle,
        prodNet: m.prodNet,
        deliv: m.deliv,
        adv: m.adv,
        codDue: m.codDue,
        lastNum: payload.wallet_last_number as string,
      });
      setSubmitting(false);
    };

    if (shotFile) {
      const reader = new FileReader();
      reader.onload = () => {
        payload.receipt_name = shotFile.name;
        payload.receipt_data = String(reader.result || "").split(",")[1] || "";
        finalize();
      };
      reader.onerror = finalize;
      reader.readAsDataURL(shotFile);
    } else {
      finalize();
    }
  };

  const drawerImage =
    activeCustomProduct?.image || "./images/form-box-bar.webp";
  const drawerTitle =
    activeCustomProduct?.name || "Seven Green Shampoo Bar";
  const unitPriceCaption = activeCustomProduct
    ? `মূল্য: ${fmtTakaBn(m.rawProd)} · অরিজিনাল কালেকশন`
    : `মূল্য: ${fmtTakaBn(SITE_CONFIG.unitPrice)} / পিস · Barcode ${SITE_CONFIG.barcode}`;

  return (
    <>
      <motion.div
        onClick={onClose}
        aria-hidden="true"
        initial={false}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className={`fixed inset-0 z-50 bg-[#0C1810]/60 backdrop-blur-[4px] ${
          open ? "pointer-events-auto" : "pointer-events-none"
        }`}
      />

      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="orderDrawerTitle"
        aria-hidden={!open}
        initial={false}
        animate={{ x: open ? 0 : "102%" }}
        transition={{ type: "spring", stiffness: 320, damping: 32, mass: 0.9 }}
        className="fixed top-0 right-0 bottom-0 z-[60] flex w-full max-w-[560px] flex-col bg-[#F8F5EC] shadow-[0_2px_6px_rgba(18,38,25,0.09),0_20px_48px_rgba(18,38,25,0.28)] will-change-transform"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#D8DEC8] bg-[#F8F5EC] px-5 py-4">
          <h2
            id="orderDrawerTitle"
            className="text-[20px] sm:text-[22px] font-bold leading-[1.25] text-[#173524]"
          >
            অর্ডার কনফার্ম করুন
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
          {receipt ? (
            <div className="flex flex-col gap-4">
              <div className="inline-flex items-center gap-2 self-start rounded-full bg-[#E4F2E8] px-3 py-1 text-[13px] font-semibold text-[#175E30]">
                <Check className="h-4 w-4" strokeWidth={2.5} />
                <span>অর্ডার সফলভাবে গ্রহণ করা হয়েছে!</span>
              </div>
              <p className="text-[14.5px] text-[#3B4E41]">
                খুব শীঘ্রই আমাদের প্রতিনিধি আপনার মোবাইল নম্বরে কল করে অর্ডারটি
                ভেরিফাই করবেন। নিচে আপনার অর্ডার রসিদ ডাউনলোড করে রাখুন।
              </p>

              <div className="rounded-[16px] border border-[#D8DEC8] bg-white p-4 text-[14px] shadow-[0_1px_2px_rgba(18,38,25,0.06)]">
                <div className="mb-2 flex items-center justify-between border-b border-dashed border-[#D8DEC8] pb-2 font-bold">
                  <span className="text-[#173524]">
                    DOOR BD · Order #{receipt.id}
                  </span>
                  <span className="num text-[12px] text-[#586B5E]">
                    {receipt.date}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span>নাম ও ফোন</span>
                  <strong className="num text-right">
                    {receipt.name} · {receipt.phone}
                  </strong>
                </div>
                <div className="flex justify-between py-1 gap-4">
                  <span>ঠিকানা</span>
                  <strong className="text-right">
                    {receipt.address} ({receipt.areaLabel})
                  </strong>
                </div>
                <div className="flex justify-between py-1">
                  <span>প্রোডাক্ট</span>
                  <strong>{receipt.itemLabel}</strong>
                </div>
                <div className="num flex justify-between py-1">
                  <span>প্রোডাক্ট + ডেলিভারি</span>
                  <span>
                    {fmtTakaBn(receipt.prodNet)} + {fmtTakaBn(receipt.deliv)}
                  </span>
                </div>
                <div className="num flex justify-between py-1 font-semibold text-[#175E30]">
                  <span>অ্যাডভান্স ({receipt.lastNum})</span>
                  <span>− {fmtTakaBn(receipt.adv)}</span>
                </div>
                <div className="num mt-2 flex justify-between border-t border-[#D8DEC8] pt-2 text-[17px] font-bold text-[#173524]">
                  <span>হাতে পেয়ে বাকি (COD)</span>
                  <span>{fmtTakaBn(receipt.codDue)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => downloadReceiptPNG(receipt)}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[10px] border border-[#C8A45D]/55 bg-gradient-to-br from-[#173524] to-[#234D34] px-6 text-[16px] font-semibold text-[#F7F2E7] shadow-[0_4px_16px_rgba(18,38,25,0.2)] hover:brightness-110 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>অর্ডার রসিদ ডাউনলোড করুন (PNG)</span>
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-4"
            >
              {/* Product Mini Summary */}
              <div className="flex items-center gap-3.5 rounded-[16px] border border-[#D8DEC8] bg-[#EFECE0] p-3.5">
                <img
                  src={drawerImage}
                  alt={drawerTitle}
                  width={64}
                  height={64}
                  className="h-16 w-16 flex-shrink-0 rounded-[12px] border border-[#D8DEC8] bg-white object-contain p-1"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-[16px] text-[#16261C]">
                      {drawerTitle}
                    </strong>
                    <span className="num inline-flex rounded-full bg-[#E4F2E8] px-2.5 py-0.5 text-[12px] font-semibold text-[#175E30]">
                      ✓ 120g আসল
                    </span>
                  </div>
                  <div className="num mt-0.5 text-[12.5px] text-[#3B4E41]">
                    {unitPriceCaption}
                  </div>
                </div>
              </div>

              {/* Pack Selector (Hero Product) */}
              {!activeCustomProduct && (
                <div className="flex flex-col gap-2">
                  <label className="text-[13.5px] font-semibold text-[#16261C]">
                    ১. প্যাক সিলেক্ট করুন
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map((q) => {
                      const active = selectedQty === q;
                      return (
                        <button
                          key={q}
                          type="button"
                          onClick={() => onSelectQty(q)}
                          className={`flex min-h-[60px] flex-col items-center justify-center rounded-[10px] border-[1.5px] px-2 py-2 text-center transition-all cursor-pointer ${
                            active
                              ? "border-[#173524] bg-[#E8EFE6] shadow-[0_0_0_1px_#173524]"
                              : "border-[#778B7B] bg-white hover:border-[#173524]"
                          }`}
                        >
                          <span className="num text-[14.5px] font-bold text-[#16261C]">
                            {toBn(q)} পিস
                          </span>
                          <span className="num text-[12.5px] text-[#3B4E41]">
                            {fmtTakaBn(calcPackNetPrice(q))}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Delivery Area */}
              <div className="flex flex-col gap-2">
                <label className="text-[13.5px] font-semibold text-[#16261C]">
                  ২. ডেলিভারি এলাকা বেছে নিন
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      {
                        key: "inside_dhaka" as const,
                        title: "ঢাকার ভিতরে",
                        sub: "ডেলিভারি ৳৮০ · অ্যাডভান্স ৳১০০",
                      },
                      {
                        key: "outside_dhaka" as const,
                        title: "ঢাকার বাইরে",
                        sub: "ডেলিভারি ৳১৫০ · অ্যাডভান্স ৳২০০",
                      },
                    ] as const
                  ).map((opt) => {
                    const active = area === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setArea(opt.key)}
                        className={`flex min-h-[62px] flex-col items-center justify-center rounded-[10px] border-[1.5px] px-2.5 py-2 text-center transition-all cursor-pointer ${
                          active
                            ? "border-[#173524] bg-[#E8EFE6] shadow-[0_0_0_1px_#173524]"
                            : "border-[#778B7B] bg-white hover:border-[#173524]"
                        }`}
                      >
                        <span className="text-[15px] font-bold text-[#16261C]">
                          {opt.title}
                        </span>
                        <span className="num mt-0.5 text-[12px] text-[#3B4E41]">
                          {opt.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Itemized Bill */}
              <div className="num rounded-[16px] border border-[#D8DEC8] bg-[#EFECE0] p-4 text-[14.5px]">
                <div className="flex justify-between py-1">
                  <span>
                    {activeCustomProduct
                      ? activeCustomProduct.name
                      : `প্রোডাক্ট মূল্য (${toBn(m.qty)} পিস)`}
                  </span>
                  <AnimatedTaka value={m.rawProd} />
                </div>
                {m.discount > 0 && (
                  <div className="flex justify-between py-1 text-[#175E30]">
                    <span>কম্বো ডিসকাউন্ট</span>
                    <AnimatedTaka value={m.discount} prefix="− " />
                  </div>
                )}
                <div className="flex justify-between py-1">
                  <span>ডেলিভারি চার্জ ({m.areaLabel})</span>
                  <AnimatedTaka value={m.deliv} prefix="+ " />
                </div>
                <div className="flex justify-between py-1 font-semibold">
                  <span>মোট বিল</span>
                  <AnimatedTaka value={m.totalBill} />
                </div>
                <div className="flex justify-between py-1 font-semibold text-[#175E30]">
                  <span>এখন অ্যাডভান্স পাঠাবেন ({m.areaLabel})</span>
                  <AnimatedTaka value={m.adv} prefix="− " />
                </div>
                <div className="mt-2 flex justify-between border-t border-dashed border-[#778B7B] pt-2 text-[18px] font-bold text-[#173524]">
                  <span>পণ্য হাতে পেয়ে দেবেন (COD)</span>
                  <AnimatedTaka value={m.codDue} />
                </div>
                <p className="mt-1.5 text-[12px] text-[#586B5E]">
                  মোট বিল <AnimatedTaka value={m.totalBill} /> থেকে আপনার{" "}
                  <AnimatedTaka value={m.adv} /> অ্যাডভান্স বাদ দিয়ে পণ্য হাতে
                  পেয়ে বাকি <AnimatedTaka value={m.codDue} /> দেবেন।
                </p>
              </div>

              {/* Customer Details */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="orderFullName"
                  className="text-[13.5px] font-semibold text-[#16261C]"
                >
                  আপনার নাম <span className="text-[#9E1C2B]">*</span>
                </label>
                <input
                  ref={nameInputRef}
                  id="orderFullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                  placeholder="যেমন: নুসরাত জাহান"
                  className={`min-h-[44px] w-full rounded-[10px] border-[1.5px] bg-white px-3.5 text-[16px] text-[#16261C] focus:outline-2 focus:outline-offset-2 focus:outline-[#173524] ${
                    nameError ? "border-[#9E1C2B]" : "border-[#778B7B]"
                  }`}
                />
                {nameError && (
                  <p className="text-[12.5px] font-semibold text-[#9E1C2B]">
                    {nameError}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="orderPhone"
                  className="text-[13.5px] font-semibold text-[#16261C]"
                >
                  মোবাইল নম্বর (১১ ডিজিট){" "}
                  <span className="text-[#9E1C2B]">*</span>
                </label>
                <input
                  id="orderPhone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                  placeholder="01XXXXXXXXX"
                  className={`num min-h-[44px] w-full rounded-[10px] border-[1.5px] bg-white px-3.5 text-[16px] text-[#16261C] focus:outline-2 focus:outline-offset-2 focus:outline-[#173524] ${
                    phoneError ? "border-[#9E1C2B]" : "border-[#778B7B]"
                  }`}
                />
                {phoneError && (
                  <p className="text-[12.5px] font-semibold text-[#9E1C2B]">
                    {phoneError}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="orderAddress"
                  className="text-[13.5px] font-semibold text-[#16261C]"
                >
                  সম্পূর্ণ ডেলিভারি ঠিকানা{" "}
                  <span className="text-[#9E1C2B]">*</span>
                </label>
                <textarea
                  id="orderAddress"
                  autoComplete="street-address"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, address: true }))}
                  placeholder="বাসা/ফ্ল্যাট নং, রোড, এলাকা, থানা ও জেলা"
                  rows={3}
                  className={`w-full rounded-[10px] border-[1.5px] bg-white px-3.5 py-2.5 text-[16px] text-[#16261C] focus:outline-2 focus:outline-offset-2 focus:outline-[#173524] ${
                    addrError ? "border-[#9E1C2B]" : "border-[#778B7B]"
                  }`}
                />
                {addrError && (
                  <p className="text-[12.5px] font-semibold text-[#9E1C2B]">
                    {addrError}
                  </p>
                )}
              </div>

              {/* Dynamic Mobile Wallet Advance Box */}
              <div className="flex flex-col gap-3 rounded-[16px] border border-[#E6C57F] bg-[#FCF3DF] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="num text-[15.5px] text-[#7C4A0A]">
                    অ্যাডভান্স {fmtTakaBn(m.adv)} Send Money করুন
                  </strong>
                  <span className="inline-flex rounded-full bg-white/80 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#7C4A0A]">
                    bKash / Nagad
                  </span>
                </div>
                <p className="text-[13px] text-[#3B4E41]">
                  {m.areaLabel} অর্ডার কনফার্ম করতে নিচের নম্বরে{" "}
                  {fmtTakaBn(m.adv)} ({fmtTakaEn(m.adv)}) Send Money করে আপনার
                  নম্বরের শেষ ৪ ডিজিট দিন।
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#E6C57F] bg-white px-3.5 py-2.5">
                  <div>
                    <div className="text-[11.5px] text-[#586B5E]">
                      bKash / Nagad Personal
                    </div>
                    <div className="num text-[19px] font-bold tracking-[0.04em] text-[#173524]">
                      {SITE_CONFIG.walletNumber}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyWallet}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] border border-[#778B7B] bg-[#F8F5EC] px-3 text-[13px] font-semibold text-[#16261C] hover:bg-[#E8EFE6] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-[#175E30]" />
                        <span>কপি হয়েছে ✓</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>কপি করুন</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="orderWalletLast"
                    className="text-[13.5px] font-semibold text-[#16261C]"
                  >
                    যে নম্বর থেকে পাঠিয়েছেন (শেষ ৪ ডিজিট বা পুরো নম্বর){" "}
                    <span className="text-[#9E1C2B]">*</span>
                  </label>
                  <input
                    id="orderWalletLast"
                    type="text"
                    inputMode="numeric"
                    required
                    value={walletLast}
                    onChange={(e) => setWalletLast(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, wallet: true }))}
                    placeholder="যেমন: শেষ ৪ ডিজিট অথবা পুরো নম্বর"
                    className={`num min-h-[44px] w-full rounded-[10px] border-[1.5px] bg-white px-3.5 text-[16px] text-[#16261C] focus:outline-2 focus:outline-offset-2 focus:outline-[#173524] ${
                      walletError ? "border-[#9E1C2B]" : "border-[#778B7B]"
                    }`}
                  />
                  {walletError && (
                    <p className="text-[12.5px] font-semibold text-[#9E1C2B]">
                      {walletError}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="orderWalletShot"
                    className="text-[13px] font-semibold text-[#16261C]"
                  >
                    পেমেন্ট স্ক্রিনশট (ঐচ্ছিক, সর্বোচ্চ ৩ MB)
                  </label>
                  <input
                    id="orderWalletShot"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) =>
                      setShotFile(e.target.files?.[0] ?? null)
                    }
                    className="min-h-[42px] w-full rounded-[10px] border border-[#778B7B] bg-white px-3 py-2 text-[13.5px]"
                  />
                </div>
              </div>

              {/* Honeypot anti-spam */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                aria-hidden="true"
                className="absolute -left-[9999px] opacity-0"
              />

              {/* Autosave indicator */}
              <div className="flex items-center gap-2 text-[12px] text-[#586B5E]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    autosaveStatus === "saved"
                      ? "bg-[#175E30]"
                      : autosaveStatus === "saving"
                        ? "bg-[#C8A45D]"
                        : "bg-[#778B7B]/40"
                  }`}
                />
                <span>
                  {autosaveStatus === "saved"
                    ? "তথ্য সুরক্ষিতভাবে সংরক্ষিত আছে।"
                    : autosaveStatus === "saving"
                      ? "তথ্য সংরক্ষণ হচ্ছে..."
                      : "আপনার তথ্য নিরাপদে সংরক্ষিত থাকে।"}
                </span>
              </div>

              {formAlert && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-[10px] border border-[#9E1C2B]/40 bg-[#FCEBEC] px-3.5 py-2.5 text-[13.5px] font-semibold text-[#9E1C2B]"
                >
                  <ShieldAlert className="mt-0.5 h-4 w-4 flex-shrink-0" />
                  <span>{formAlert}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[10px] border border-[#C8A45D]/55 bg-gradient-to-br from-[#173524] to-[#234D34] px-6 text-[16px] font-semibold text-[#F7F2E7] shadow-[0_4px_16px_rgba(18,38,25,0.22)] transition-all hover:brightness-110 disabled:opacity-70 cursor-pointer"
              >
                <span>
                  {submitting
                    ? "অর্ডার সাবমিট হচ্ছে..."
                    : `অর্ডার কনফার্ম করুন — COD ${fmtTakaBn(m.codDue)}`}
                </span>
              </button>
            </form>
          )}
        </div>
      </motion.aside>
    </>
  );
}
