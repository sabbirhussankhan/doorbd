"use client";

import React, { useEffect, useRef, useState } from "react";
import { fmtTakaBn } from "@/lib/format";

interface AnimatedTakaProps {
  value: number;
  prefix?: string;
  durationMs?: number;
  className?: string;
}

/**
 * Smoothly interpolates numeric Taka amounts on quantity/area changes.
 * Respects prefers-reduced-motion by snapping immediately.
 */
export function AnimatedTaka({
  value,
  prefix = "",
  durationMs = 340,
  className = "",
}: AnimatedTakaProps) {
  const [display, setDisplay] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    const startVal = currentRef.current;
    if (startVal === value) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || durationMs <= 0) {
      currentRef.current = value;
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const t0 = performance.now();

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / durationMs);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - p, 3);
      const next = Math.round(startVal + (value - startVal) * eased);
      currentRef.current = next;
      setDisplay(next);
      if (p < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        currentRef.current = value;
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value, durationMs]);

  return (
    <span className={className}>
      {prefix}
      {fmtTakaBn(display)}
    </span>
  );
}
