"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { HERB_ITEMS } from "@/config/site";
import { HerbThumb } from "@/components/HerbThumb";

interface HerbsSectionProps {
  isActive?: boolean;
  useAnchorPlaceholder?: boolean;
  onRequestSceneStep?: (dir: 1 | -1) => void;
}

const ORBIT_PERIOD_SEC = 24; // 1 full revolution ~24s
const ORBIT_SPEED_RAD = (Math.PI * 2) / ORBIT_PERIOD_SEC;
const IDLE_RESUME_MS = 3000;
const AXIS_LOCK_PX = 10;
const COUNT = HERB_ITEMS.length;
const STEP_RAD = (Math.PI * 2) / COUNT;

function wrapAngleDiff(diff: number): number {
  let d = diff % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function HerbsSection({
  isActive = true,
  useAnchorPlaceholder = false,
  onRequestSceneStep,
}: HerbsSectionProps) {
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const stepCbRef = useRef(onRequestSceneStep);
  stepCbRef.current = onRequestSceneStep;

  const [activeHerbIdx, setActiveHerbIdx] = useState(0);
  const [pausedHerbIdx, setPausedHerbIdx] = useState<number | null>(null);
  const [ringDims, setRingDims] = useState({ rx: 300, ry: 156 });
  const [scrubbing, setScrubbing] = useState(false);

  const orbitRef = useRef({
    angle: 0, // rad; herb i is at angle + i * STEP_RAD, where 0 = front-center (bottom)
    velRad: 0, // rad/s inertia velocity after flick
    targetAngle: null as number | null,
    paused: false,
    pausedIdx: null as number | null,
    entryAt: 0,
    idleTimer: 0 as number,
    cardDebounceTimer: 0 as number,
    activeIdx: 0,
    rx: 300,
    ry: 180,
    circleSize: 92,
    scaleMin: 0.78,
    scaleRange: 0.46,
    // Pointer drag & 10px axis-lock state
    ptrId: null as number | null,
    axis: null as "x" | "y" | null,
    moved: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastT: 0,
    lastMoveT: 0,
  });

  // Compute responsive ellipse radii & circle sizes
  useEffect(() => {
    const updateDims = () => {
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;
      const sceneH = Math.max(420, vh - 180);
      const o = orbitRef.current;

      if (vw < 640) {
        const maxHalf = 48; // 84px/2 + gold ring
        o.rx = Math.min(142, Math.max(106, Math.round(vw * 0.5 - 16 - maxHalf)));
        o.ry = Math.min(150, Math.max(132, Math.round(sceneH * 0.27)));
        o.circleSize = 72;
        o.scaleMin = 0.833;
        o.scaleRange = 0.334;
      } else if (vw < 1024) {
        o.rx = Math.min(240, Math.round(vw * 0.5 - 24 - 52));
        o.ry = Math.min(176, Math.round(sceneH * 0.26));
        o.circleSize = 80;
        o.scaleMin = 0.8;
        o.scaleRange = 0.4;
      } else {
        o.rx = Math.min(300, Math.round(vw * 0.5 - 32 - 60));
        o.ry = Math.min(196, Math.max(178, Math.round(sceneH * 0.29)));
        o.circleSize = 92;
        o.scaleMin = 0.783;
        o.scaleRange = 0.457;
      }
      setRingDims({ rx: o.rx, ry: o.ry });
    };

    updateDims();
    window.addEventListener("resize", updateDims, { passive: true });
    return () => window.removeEventListener("resize", updateDims);
  }, []);

  // Main 60fps orbit loop + drag/inertia/snap + 3s idle resume
  useEffect(() => {
    const o = orbitRef.current;
    const isReduced = Boolean(reduced);

    if (!isActive) {
      o.paused = false;
      o.pausedIdx = null;
      o.targetAngle = null;
      o.velRad = 0;
      o.ptrId = null;
      o.axis = null;
      if (o.idleTimer) window.clearTimeout(o.idleTimer);
      if (o.cardDebounceTimer) window.clearTimeout(o.cardDebounceTimer);
      setPausedHerbIdx(null);
      setScrubbing(false);
      return;
    }

    o.entryAt = performance.now();
    let rafId = 0;
    let lastT = 0;

    const scheduleIdleResume = () => {
      if (isReduced) return;
      if (o.idleTimer) window.clearTimeout(o.idleTimer);
      o.idleTimer = window.setTimeout(() => {
        o.paused = false;
        o.pausedIdx = null;
        o.targetAngle = null;
        o.velRad = 0;
        setPausedHerbIdx(null);
      }, IDLE_RESUME_MS);
    };

    const snapToNearestHerb = () => {
      const nearestK = Math.round(-o.angle / STEP_RAD);
      const snapAngle = -nearestK * STEP_RAD;
      const herbIdx = ((nearestK % COUNT) + COUNT) % COUNT;
      o.velRad = 0;
      o.targetAngle = isReduced ? null : snapAngle;
      if (isReduced) o.angle = snapAngle;
      o.paused = true;
      o.pausedIdx = herbIdx;
      o.activeIdx = herbIdx;
      setActiveHerbIdx(herbIdx);
      setPausedHerbIdx(herbIdx);
      scheduleIdleResume();
    };

    const applyPositions = (now: number) => {
      const sinceEntry = now - o.entryAt;
      let frontBestIdx = 0;
      let frontBestCos = -2;

      for (let i = 0; i < COUNT; i++) {
        const el = nodeRefs.current[i];
        if (!el) continue;

        const theta = o.angle + i * STEP_RAD;
        const cosT = Math.cos(theta); // +1 front/lower, -1 back/higher
        const sinT = Math.sin(theta);
        const depth = (cosT + 1) * 0.5;

        if (cosT > frontBestCos) {
          frontBestCos = cosT;
          frontBestIdx = i;
        }

        const x = o.rx * sinT;
        const y = o.ry * cosT;
        const baseScale = o.scaleMin + depth * o.scaleRange;
        const baseOpacity = 0.74 + depth * 0.26;

        const popP = isReduced
          ? 1
          : Math.max(0, Math.min(1, (sinceEntry - i * 90) / 480));
        const popEase = 1 - Math.pow(1 - popP, 3);
        const scale = baseScale * (0.45 + 0.55 * popEase);
        const opacity = baseOpacity * popEase;

        el.style.width = `${o.circleSize}px`;
        el.style.height = `${o.circleSize}px`;
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round(10 + depth * 20));
      }

      if (frontBestIdx !== o.activeIdx && o.targetAngle === null) {
        o.activeIdx = frontBestIdx;
        // Debounce benefit card updates slightly while scrubbing so text never flickers
        if (o.axis === "x") {
          if (o.cardDebounceTimer) window.clearTimeout(o.cardDebounceTimer);
          const nextIdx = frontBestIdx;
          o.cardDebounceTimer = window.setTimeout(() => {
            setActiveHerbIdx(nextIdx);
          }, 80);
        } else {
          setActiveHerbIdx(frontBestIdx);
        }
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (document.hidden || !isActive) {
        lastT = 0;
        return;
      }

      const dt = lastT
        ? Math.min(0.05, Math.max(0.001, (now - lastT) / 1000))
        : 0.016;
      lastT = now;

      const sinceEntry = now - o.entryAt;

      if (!isReduced && o.axis !== "x") {
        if (Math.abs(o.velRad) >= 0.28) {
          // Flick inertia spinning & easing out over ~1.5s
          o.angle += o.velRad * dt;
          o.velRad *= Math.pow(0.06, dt);
          if (Math.abs(o.velRad) < 0.28) {
            snapToNearestHerb();
          }
        } else if (o.targetAngle !== null) {
          // Smooth glide to snapped/tapped herb at front-center
          const diff = wrapAngleDiff(o.targetAngle - o.angle);
          if (Math.abs(diff) < 0.005) {
            o.angle = o.targetAngle;
            o.targetAngle = null;
          } else {
            o.angle += diff * (1 - Math.exp(-8.5 * dt));
          }
        } else if (!o.paused && sinceEntry > 520) {
          o.angle += ORBIT_SPEED_RAD * dt;
        }
      }

      applyPositions(now);

      if (!isReduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerId !== o.ptrId) return;
      const totalDx = e.clientX - o.startX;
      const totalDy = e.clientY - o.startY;

      if (!o.axis) {
        if (Math.hypot(totalDx, totalDy) < AXIS_LOCK_PX) return;
        o.moved = true;
        if (Math.abs(totalDx) >= Math.abs(totalDy) * 1.15) {
          o.axis = "x";
          o.paused = true;
          o.targetAngle = null;
          o.velRad = 0;
          if (o.idleTimer) window.clearTimeout(o.idleTimer);
          setScrubbing(true);
        } else {
          o.axis = "y";
          return;
        }
      }

      if (o.axis === "x") {
        const now = performance.now();
        const stepX = e.clientX - o.lastX;
        const dt = Math.max(0.008, (now - o.lastT) / 1000);
        const deltaRad = stepX / Math.max(80, o.rx); // 1:1 arc scrub with finger
        o.angle += deltaRad;

        if (!isReduced) {
          const instVel = Math.max(-9, Math.min(9, deltaRad / dt));
          o.velRad = o.velRad * 0.45 + instVel * 0.55;
        }

        o.lastX = e.clientX;
        o.lastT = now;
        o.lastMoveT = now;
        applyPositions(now);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== o.ptrId) return;
      const axis = o.axis;
      const totalDy = e.clientY - o.startY;
      o.ptrId = null;
      o.axis = null;
      setScrubbing(false);

      if (axis === "y") {
        if (Math.abs(totalDy) > 42) {
          stepCbRef.current?.(totalDy < 0 ? 1 : -1);
        }
        return;
      }

      if (axis === "x") {
        if (isReduced || performance.now() - o.lastMoveT > 90 || Math.abs(o.velRad) < 0.35) {
          snapToNearestHerb();
          applyPositions(performance.now());
        }
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        lastT = 0;
      } else if (isActive && !isReduced && !rafId) {
        lastT = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    applyPositions(performance.now());
    if (!isReduced) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (o.idleTimer) window.clearTimeout(o.idleTimer);
      if (o.cardDebounceTimer) window.clearTimeout(o.cardDebounceTimer);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [isActive, reduced]);

  const handleOrbitPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const o = orbitRef.current;
    o.ptrId = e.pointerId;
    o.axis = null;
    o.moved = false;
    o.startX = e.clientX;
    o.startY = e.clientY;
    o.lastX = e.clientX;
    const now = performance.now();
    o.lastT = now;
    o.lastMoveT = now;
  };

  const handleHerbTap = (idx: number) => {
    const o = orbitRef.current;
    // Ignore click if pointer just scrubbed horizontally
    if (o.moved) {
      o.moved = false;
      return;
    }

    if (o.idleTimer) {
      window.clearTimeout(o.idleTimer);
      o.idleTimer = 0;
    }

    // Tapping the currently paused front-center herb again resumes orbit
    if (!reduced && o.paused && o.pausedIdx === idx) {
      o.paused = false;
      o.pausedIdx = null;
      o.targetAngle = null;
      o.velRad = 0;
      setPausedHerbIdx(null);
      return;
    }

    // Pause orbit & glide this herb to front-center (θ = 0)
    const desiredAngle = -idx * STEP_RAD;
    const diff = wrapAngleDiff(desiredAngle - o.angle);
    o.velRad = 0;
    o.targetAngle = reduced ? null : o.angle + diff;
    if (reduced) {
      o.angle = desiredAngle;
    }
    o.paused = true;
    o.pausedIdx = idx;
    o.activeIdx = idx;
    setActiveHerbIdx(idx);
    setPausedHerbIdx(idx);

    if (!reduced) {
      o.idleTimer = window.setTimeout(() => {
        o.paused = false;
        o.pausedIdx = null;
        o.targetAngle = null;
        setPausedHerbIdx(null);
      }, IDLE_RESUME_MS);
    }
  };

  const activeHerb = HERB_ITEMS[activeHerbIdx] || HERB_ITEMS[0];

  return (
    <section
      id="herbs"
      aria-label="ভেষজ উপাদানসমূহ"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#F8F5EC] pt-[66px] sm:pt-[82px] pb-4 sm:pb-6 px-3 sm:px-6 border-t border-[#D8DEC8]/70"
    >
      {/* Top Pill Label */}
      <div className="mx-auto flex w-full max-w-[1080px] flex-col items-center">
        <span className="inline-block rounded-full border border-[#D8DEC8] bg-[#E8EFE6] px-3.5 py-1 text-[12px] sm:text-[13px] font-semibold text-[#173524]">
          ১২-হার্বস বোটানিক্যাল ব্লেন্ড · প্রাকৃতিক ভেষজ নির্যাস
        </span>
      </div>

      {/* Center Orbit Stage (works with drag even under reduced-motion, no auto-orbit/inertia) */}
      <div
        ref={stageRef}
        data-herbs-orbit="true"
        onPointerDown={handleOrbitPointerDown}
        style={{ touchAction: "none" }}
        className={`relative mx-auto flex flex-1 max-h-[450px] sm:max-h-[490px] w-full max-w-[820px] select-none items-center justify-center ${
          scrubbing ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Subtle Dashed Gold Elliptical Ring (opacity ~0.35, exact rx/ry) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 overflow-visible -translate-x-1/2 -translate-y-1/2"
          width={ringDims.rx * 2 + 8}
          height={ringDims.ry * 2 + 8}
        >
          <ellipse
            cx={ringDims.rx + 4}
            cy={ringDims.ry + 4}
            rx={ringDims.rx}
            ry={ringDims.ry}
            fill="none"
            stroke="#C8A45D"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />
        </svg>

        {/* Centered Upright Bar Anchor (55-65% mobile, ~34% desktop) Seated Into Photographic Mossy Stone */}
        <div className="pointer-events-none relative z-[14] -mt-10 sm:-mt-16 flex flex-col items-center justify-center">
          {useAnchorPlaceholder ? (
            <div
              data-bar-anchor="2"
              aria-hidden="true"
              className="relative z-10 w-[58vw] max-w-[230px] sm:w-[220px] sm:max-w-none lg:w-[265px] aspect-square"
            />
          ) : (
            <img
              src="./images/bar-upright-cutout.webp"
              alt="Seven Green Herbal Shampoo Bar"
              width={579}
              height={560}
              className="relative z-10 w-[58vw] max-w-[230px] sm:w-[220px] sm:max-w-none lg:w-[265px] h-auto rotate-180 object-contain"
            />
          )}
          <div
            aria-hidden="true"
            className="-mt-8 sm:-mt-9 relative z-[5] h-[16px] w-[46vw] max-w-[180px] sm:h-[22px] sm:w-[220px] rounded-full"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(10, 20, 12, 0.56) 0%, rgba(10, 20, 12, 0.22) 55%, transparent 80%)",
            }}
          />
          <img
            src="./images/moss-stone-cutout.webp"
            alt=""
            width={720}
            height={270}
            aria-hidden="true"
            draggable={false}
            className="-mt-7 sm:-mt-8 w-[68vw] max-w-[270px] sm:w-[280px] sm:max-w-none lg:w-[330px] h-auto object-contain drop-shadow-[0_14px_22px_rgba(16,28,18,0.22)]"
          />
        </div>

        {/* 5 Orbiting Herb Circles */}
        {HERB_ITEMS.map((herb, idx) => {
          const isFrontActive = idx === activeHerbIdx;
          const isPausedSelected = pausedHerbIdx === idx;
          return (
            <button
              key={herb.name}
              ref={(el) => {
                nodeRefs.current[idx] = el;
              }}
              type="button"
              data-herb-circle={idx}
              onClick={() => handleHerbTap(idx)}
              aria-label={`${herb.name} — ${herb.sub}`}
              aria-pressed={isPausedSelected}
              style={{ left: "50%", top: "50%", willChange: "transform, opacity" }}
              className={`absolute min-h-[56px] min-w-[56px] rounded-full bg-white p-1.5 cursor-pointer transition-shadow duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173524] ${
                isFrontActive
                  ? "border-2 border-[#C8A45D] shadow-[0_0_0_5px_rgba(200,164,93,0.26),0_14px_28px_rgba(18,38,25,0.18)]"
                  : "border border-[#D8DEC8] shadow-[0_8px_20px_rgba(18,38,25,0.12)]"
              }`}
            >
              <HerbThumb sheet={herb.sheet} quad={herb.quad} />
            </button>
          );
        })}
      </div>

      {/* Bottom Active Herb Name + Benefit */}
      <div className="mx-auto flex w-full max-w-[460px] flex-col items-center text-center">
        <div className="min-h-[72px] w-full rounded-[18px] border border-[#D8DEC8] bg-white/92 px-4 py-2.5 shadow-[0_1px_2px_rgba(18,38,25,0.06),0_8px_22px_rgba(18,38,25,0.08)]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeHerb.name}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <h3 className="text-[17px] sm:text-[20px] font-bold leading-[1.25] text-[#173524]">
                {activeHerb.name}
              </h3>
              <p className="mt-0.5 text-[13px] sm:text-[14.5px] leading-[1.45] text-[#3B4E41]">
                {activeHerb.sub}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
        <p className="mt-1.5 text-[11.5px] text-[#586B5E]">
          {pausedHerbIdx !== null
            ? "বৃত্তে আবার চাপ দিন অথবা ৩ সেকেন্ড অপেক্ষা করুন"
            : "ডানে-বামে টেনে ঘোরান বা যেকোনো বৃত্তে চাপ দিন"}
        </p>
      </div>
    </section>
  );
}
