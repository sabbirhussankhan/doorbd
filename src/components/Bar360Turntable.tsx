"use client";

import React, {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { RotateCw } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export interface BarPose {
  rotateY: number;
  rotateX: number;
}

export interface Bar360Handle {
  getPose: () => BarPose;
  setPose: (rotateY: number, rotateX: number) => void;
}

interface Bar360TurntableProps {
  /** Whether the hero/story stage is currently active */
  active: boolean;
  /** Base square size in pixels (scaled by parent wrapper during travel) */
  size: number;
  /** True on Hero (Scene 0) for 360 drag; false on Scenes 1-5 so scroll/swipe is never trapped */
  interactive?: boolean;
  /** Target 3D orientation when interactive is false */
  targetPose?: BarPose;
  /** Active Carousel form (0..3) when on Scene 1 so the same bar morphs to that form; null elsewhere */
  carouselVariant?: number | null;
  /** Gentle float + opposite sway during Herbs orbit scene */
  orbitSway?: boolean;
  /** Show the "ঘোরান বা কাত করে দেখুন" hint pill (Hero only) */
  showHint?: boolean;
  /** Callback when a mostly-vertical drag (>80px) on the bar releases to scene advance */
  onRequestSceneStep?: (dir: 1 | -1) => void;
}

const TILT_MIN = -25;
const TILT_MAX = 25;
const TILT_SENSITIVITY = 0.24; // deg per px
const SCROLL_RELEASE_PX = 80;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export const Bar360Turntable = forwardRef<Bar360Handle, Bar360TurntableProps>(
  function Bar360Turntable(
    {
      active,
      size,
      interactive = true,
      targetPose,
      carouselVariant = null,
      orbitSway = false,
      showHint = true,
      onRequestSceneStep,
    },
    ref
  ) {
  const hitRef = useRef<HTMLDivElement | null>(null);
  const bar3dRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const frameImgRef = useRef<HTMLImageElement | null>(null);
  const stepCbRef = useRef(onRequestSceneStep);
  stepCbRef.current = onRequestSceneStep;
  const applyTransformRef = useRef<() => void>(() => {});

  const rawId = useId();
  const clipId = `bar-tri-clip-${rawId.replace(/:/g, "")}`;

  const [dragging, setDragging] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const [usingFramesState, setUsingFramesState] = useState(false);

  const stateRef = useRef({
    angle: -16, // initial 3/4 view
    autoPhase: -0.7, // starts near -16° inside ±24° gentle sway
    vel: 0,
    tilt: 0,
    tiltVel: 0,
    auto: true,
    dragging: false,
    ptrId: null as number | null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    lastMoveT: 0,
    reduced: false,
    size,
    active,
    interactive,
    orbitSway,
    targetRotateY: targetPose?.rotateY ?? -16,
    targetRotateX: targetPose?.rotateX ?? 0,
    realFrameUrls: [] as string[],
    usingRealFrames: false,
    lastFrameIdx: -1,
  });

  stateRef.current.size = size;
  stateRef.current.active = active;
  stateRef.current.interactive = interactive;
  stateRef.current.orbitSway = orbitSway;
  if (targetPose) {
    stateRef.current.targetRotateY = targetPose.rotateY;
    stateRef.current.targetRotateX = targetPose.rotateX;
  }

  useImperativeHandle(
    ref,
    () => ({
      getPose: () => ({
        rotateY: stateRef.current.angle,
        rotateX: stateRef.current.tilt,
      }),
      setPose: (rotateY: number, rotateX: number) => {
        const st = stateRef.current;
        st.angle = rotateY;
        st.tilt = st.usingRealFrames ? 0 : rotateX;
        st.vel = 0;
        st.tiltVel = 0;
        applyTransformRef.current();
      },
    }),
    []
  );

  // 17 dense extruded CSS 3D depth slices so the bar is thick & solid even at 90°/270°
  const sliceCount = 17;
  const totalDepth = Math.max(28, Math.round(size * 0.16));
  const halfDepth = totalDepth * 0.5;
  const slices = useMemo(() => {
    const arr: { z: number; bg: string }[] = [];
    for (let i = 0; i < sliceCount; i++) {
      const t = i / (sliceCount - 1);
      const z = -halfDepth + 1.5 + t * (totalDepth - 3);
      const edgeDist = Math.abs(t - 0.5) * 2;
      const light = Math.round(100 - edgeDist * 18);
      arr.push({
        z,
        bg: `linear-gradient(160deg, hsl(96 29% ${Math.round(light * 0.37)}%) 0%, hsl(98 32% ${Math.round(light * 0.27)}%) 54%, hsl(100 35% ${Math.round(light * 0.19)}%) 100%)`,
      });
    }
    return arr;
  }, [halfDepth, totalDepth]);

  useEffect(() => {
    const st = stateRef.current;
    const cfg = SITE_CONFIG.bar360;

    st.reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (st.reduced) {
      st.auto = false;
      st.tilt = 0;
      st.tiltVel = 0;
      st.vel = 0;
    }

    // 1. Preload real 24-frame sequence if configured in SITE_CONFIG.bar360
    const urls: string[] = [];
    if (Array.isArray(cfg.frames) && cfg.frames.length > 0) {
      urls.push(...cfg.frames);
    } else if (cfg.usePattern && cfg.framePattern && cfg.frameCount > 0) {
      for (let i = 1; i <= cfg.frameCount; i++) {
        const nn = i < 10 ? `0${i}` : String(i);
        urls.push(cfg.framePattern.replace("{nn}", nn));
      }
    }

    if (urls.length > 0) {
      st.realFrameUrls = urls;
      let loadedCount = 0;
      urls.forEach((src) => {
        const im = new Image();
        im.onload = () => {
          loadedCount++;
          if (!st.usingRealFrames && loadedCount >= 1) {
            st.usingRealFrames = true;
            st.tilt = 0;
            st.tiltVel = 0;
            setUsingFramesState(true);
            applyTransform();
          }
        };
        im.src = src;
      });
    }

    function applyTransform() {
      const normDeg = ((st.angle % 360) + 360) % 360;

      if (st.usingRealFrames && st.realFrameUrls.length > 0) {
        if (bar3dRef.current) {
          bar3dRef.current.style.transform = "none";
        }
        const total = st.realFrameUrls.length;
        const idx = Math.floor((normDeg / 360) * total) % total;
        if (idx !== st.lastFrameIdx && frameImgRef.current) {
          st.lastFrameIdx = idx;
          frameImgRef.current.src = st.realFrameUrls[idx];
        }
      } else if (bar3dRef.current) {
        const rx = st.reduced ? 0 : st.tilt;
        const floatY =
          st.orbitSway && !st.reduced
            ? Math.sin(performance.now() * 0.0018) * 4.5
            : 0;
        bar3dRef.current.style.transform = `translate3d(0, ${floatY.toFixed(2)}px, 0) perspective(920px) rotateX(${rx.toFixed(2)}deg) rotateY(${st.angle.toFixed(2)}deg)`;
      }

      if (shadowRef.current) {
        const rad = (normDeg * Math.PI) / 180;
        const scaleX = 0.72 + 0.28 * Math.abs(Math.cos(rad));
        const shiftY = (st.tilt / TILT_MAX) * 5;
        shadowRef.current.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) scaleX(${scaleX.toFixed(3)})`;
      }

      if (hitRef.current) {
        hitRef.current.setAttribute("aria-valuenow", String(Math.round(normDeg)));
      }
    }

    applyTransformRef.current = applyTransform;

    let rafId = 0;
    let lastTime = 0;

    function tick(now: number) {
      rafId = 0;
      if (document.hidden || !st.active) {
        lastTime = 0;
        return;
      }

      const dt = lastTime
        ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
        : 0.016;
      lastTime = now;

      let moving = false;

      if (!st.reduced) {
        if (!st.interactive) {
          // Non-Hero scenes: LandingPage drives angle & tilt in its unified 0.8s travel tween;
          // only apply gentle opposite sway when settled on Herbs scene.
          if (st.orbitSway) {
            st.angle = st.targetRotateY - Math.sin(now * 0.0011) * 10;
            moving = true;
          }
          st.vel = 0;
          st.tiltVel = 0;
        } else if (st.auto && !st.dragging) {
          // Gentle sway (±24°) until user drags — never turns edge-on into a thin sliver
          st.autoPhase += dt * ((cfg.autoRotateSpeed || 18) * 0.045);
          st.angle = Math.sin(st.autoPhase) * 24;
          moving = true;
        } else if (!st.dragging) {
          if (Math.abs(st.vel) >= 0.8) {
            st.angle += st.vel * dt;
            st.vel *= Math.pow(0.055, dt);
            if (Math.abs(st.vel) < 0.8) st.vel = 0;
            moving = true;
          }

          if (
            !st.usingRealFrames &&
            (Math.abs(st.tilt) >= 0.05 || Math.abs(st.tiltVel) >= 0.2)
          ) {
            const k = 110;
            const c = 16;
            st.tiltVel += (-k * st.tilt - c * st.tiltVel) * dt;
            st.tilt = clamp(st.tilt + st.tiltVel * dt, TILT_MIN, TILT_MAX);
            if (Math.abs(st.tilt) < 0.05 && Math.abs(st.tiltVel) < 0.2) {
              st.tilt = 0;
              st.tiltVel = 0;
            } else {
              moving = true;
            }
          }
        }
      }

      applyTransform();

      const keepRunning =
        !document.hidden &&
        st.active &&
        !st.reduced &&
        (moving ||
          st.dragging ||
          (st.interactive &&
            (st.auto ||
              Math.abs(st.vel) >= 0.8 ||
              (!st.usingRealFrames &&
                (Math.abs(st.tilt) >= 0.05 || Math.abs(st.tiltVel) >= 0.2)))));

      if (keepRunning) {
        rafId = requestAnimationFrame(tick);
      } else {
        lastTime = 0;
      }
    }

    function ensureLoop() {
      applyTransform();
      if (st.reduced) return;
      if (!rafId && !document.hidden && st.active) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    const releaseToPageScroll = (totalDy: number) => {
      st.dragging = false;
      st.ptrId = null;
      st.vel = 0;
      st.tiltVel = 0;
      setDragging(false);
      ensureLoop();

      if (stepCbRef.current) {
        stepCbRef.current(totalDy < 0 ? 1 : -1);
        return;
      }

      const vh = window.innerHeight || 720;
      const behavior: ScrollBehavior = st.reduced ? "auto" : "smooth";
      if (totalDy < 0) {
        document.getElementById("carousel")?.scrollIntoView({ behavior, block: "start" });
      } else {
        window.scrollBy({ top: -vh * 0.85, behavior });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!st.interactive || !st.dragging || e.pointerId !== st.ptrId) return;

      const totalDx = e.clientX - st.startX;
      const totalDy = e.clientY - st.startY;

      if (
        Math.abs(totalDy) > SCROLL_RELEASE_PX &&
        Math.abs(totalDy) > Math.abs(totalDx) * 1.35
      ) {
        releaseToPageScroll(totalDy);
        return;
      }

      const now = performance.now();
      const stepX = e.clientX - st.lastX;
      const stepY = e.clientY - st.lastY;
      const dt = Math.max(0.008, (now - st.lastT) / 1000);

      const deltaDeg = stepX * (cfg.dragSensitivity || 0.46);
      st.angle += deltaDeg;
      const instVel = clamp(deltaDeg / dt, -760, 760);
      st.vel = st.vel * 0.45 + instVel * 0.55;

      if (!st.usingRealFrames && !st.reduced) {
        st.tilt = clamp(
          st.tilt - stepY * TILT_SENSITIVITY,
          TILT_MIN,
          TILT_MAX
        );
        st.tiltVel = 0;
      }

      st.lastX = e.clientX;
      st.lastY = e.clientY;
      st.lastT = now;
      st.lastMoveT = now;
      applyTransform();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== st.ptrId) return;
      if (performance.now() - st.lastMoveT > 90) {
        st.vel = 0;
      }
      st.dragging = false;
      st.ptrId = null;
      setDragging(false);
      ensureLoop();
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        lastTime = 0;
      } else {
        ensureLoop();
      }
    };

    (window as unknown as Record<string, unknown>).__bar360 = {
      getAngle: () => ((st.angle % 360) + 360) % 360,
      getTilt: () => st.tilt,
      setAngle: (deg: number) => {
        st.auto = false;
        st.vel = 0;
        st.angle = deg;
        applyTransform();
      },
      getMode: () => (st.usingRealFrames ? "frames" : "placeholder"),
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    applyTransform();
    ensureLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [active, size, interactive, orbitSway, targetPose?.rotateX, targetPose?.rotateY]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stateRef.current.interactive) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const st = stateRef.current;
    st.ptrId = e.pointerId;
    st.startX = e.clientX;
    st.startY = e.clientY;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    const now = performance.now();
    st.lastT = now;
    st.lastMoveT = now;
    st.auto = false;
    st.vel = 0;
    st.tiltVel = 0;
    st.dragging = true;
    setDragging(true);
    setInteracted(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!stateRef.current.interactive) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const st = stateRef.current;
    st.auto = false;
    setInteracted(true);
    const dir = e.key === "ArrowRight" ? 1 : -1;
    st.angle += dir * 15;
    const hook = (
      window as unknown as Record<string, { setAngle?: (d: number) => void }>
    ).__bar360;
    hook?.setAngle?.(st.angle);
  };

  return (
    <div className="relative z-20 flex flex-col items-center">
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          {/* Upright rounded triangle (point UP, flat base DOWN) */}
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d="M 0.43 0.11 Q 0.50 0.01 0.57 0.11 L 0.92 0.80 Q 0.96 0.92 0.84 0.92 L 0.16 0.92 Q 0.04 0.92 0.08 0.80 Z" />
          </clipPath>
        </defs>
      </svg>

      <div
        ref={hitRef}
        data-bar360-hit={interactive ? "true" : undefined}
        role={interactive ? "slider" : undefined}
        tabIndex={interactive ? 0 : -1}
        aria-label={
          interactive
            ? "Seven Green Herbal Bar — যেকোনো দিকে টেনে ঘোরান বা কাত করুন"
            : undefined
        }
        aria-valuemin={interactive ? 0 : undefined}
        aria-valuemax={interactive ? 360 : undefined}
        aria-valuenow={interactive ? 0 : undefined}
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
        style={{
          width: size,
          height: size,
          touchAction: interactive ? "none" : "auto",
          pointerEvents: interactive ? "auto" : "none",
        }}
        className={`relative flex select-none items-center justify-center rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7CE96] ${
          interactive
            ? dragging
              ? "cursor-grabbing"
              : "cursor-grab"
            : "cursor-default"
        }`}
      >
        {/* Grounded contact shadow */}
        <div
          ref={shadowRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[8%] left-1/2 h-[10%] w-[68%] -translate-x-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(6, 16, 10, 0.58) 0%, rgba(8, 20, 12, 0.22) 55%, transparent 100%)",
          }}
        />

        {usingFramesState ? (
          <img
            ref={frameImgRef}
            src={
              SITE_CONFIG.bar360.frames[0] || "./images/bar-upright-cutout.webp"
            }
            alt="Seven Green Herbal Shampoo Bar 360°"
            draggable={false}
            className="pointer-events-none h-[88%] w-[88%] object-contain drop-shadow-[0_14px_22px_rgba(6,18,11,0.42)]"
          />
        ) : (
          <div className="pointer-events-none relative flex h-full w-full items-center justify-center">
            {/* Core CSS 3D triangular green herbal bar (smooth opacity-only crossfade for Carousel variants) */}
            <div
              ref={bar3dRef}
              className={`pointer-events-none relative h-[84%] w-[84%] transition-opacity duration-500 ease-out ${
                carouselVariant === 2 || carouselVariant === 3
                  ? "opacity-0"
                  : "opacity-100"
              }`}
              style={{
                transformStyle: "preserve-3d",
                willChange: "transform",
              }}
            >
              {slices.map((sl, idx) => (
                <div
                  key={idx}
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    clipPath: `url(#${clipId})`,
                    background: sl.bg,
                    transform: `translateZ(${sl.z.toFixed(2)}px)`,
                  }}
                />
              ))}

              {/* Front Face (texture rotated 180° to match upright point-UP triangle) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{
                  clipPath: `url(#${clipId})`,
                  backfaceVisibility: "hidden",
                  transform: `translateZ(${halfDepth.toFixed(2)}px)`,
                  background:
                    "linear-gradient(155deg, #5B7B46 0%, #425E32 52%, #2C4320 100%)",
                  boxShadow: "inset 0 2px 12px rgba(236, 244, 212, 0.25)",
                }}
              >
                <img
                  src="./images/bar-upright-cutout.webp"
                  alt="Seven Green Herbal Shampoo Bar"
                  draggable={false}
                  className="h-full w-full rotate-180 scale-[1.06] object-cover object-center"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(245, 236, 198, 0.16) 0%, transparent 45%, rgba(10, 24, 14, 0.22) 100%)",
                  }}
                />
              </div>

              {/* Back Face */}
              <div
                className="absolute inset-0 flex flex-col items-center justify-end pb-[24%] text-center"
                style={{
                  clipPath: `url(#${clipId})`,
                  backfaceVisibility: "hidden",
                  transform: `rotateY(180deg) translateZ(${halfDepth.toFixed(2)}px)`,
                  background:
                    "radial-gradient(circle at 42% 30%, #587643 0%, #3F592E 52%, #273B1C 100%)",
                  boxShadow: "inset 0 2px 14px rgba(10, 22, 12, 0.45)",
                }}
              >
                <span className="font-display text-[14px] sm:text-[16px] font-bold tracking-[0.12em] text-[#EAE0BE]/60 drop-shadow-[0_1px_1px_rgba(12,24,14,0.65)]">
                  SEVEN GREEN
                </span>
                <span className="mt-1 text-[10px] font-semibold tracking-[0.08em] text-[#EAE0BE]/45">
                  120g · HERBAL BAR
                </span>
              </div>
            </div>

            {/* Carousel Morph Overlay: Form 2 (Lather Foam) & Form 3 (Mesh Bag) — opacity-only crossfade */}
            <img
              src="./images/form-lather-bar.webp"
              alt="ফেনাসহ Seven Green Herbal Bar"
              draggable={false}
              className={`pointer-events-none absolute inset-0 m-auto h-[90%] w-[90%] object-contain drop-shadow-[0_14px_22px_rgba(18,38,25,0.22)] transition-opacity duration-500 ease-out ${
                carouselVariant === 2 ? "opacity-100" : "opacity-0"
              }`}
            />
            <img
              src="./images/form-meshbag-bar.webp"
              alt="Mesh Bag-এ Seven Green Herbal Bar"
              draggable={false}
              className={`pointer-events-none absolute inset-0 m-auto h-[92%] w-[92%] object-contain drop-shadow-[0_14px_22px_rgba(18,38,25,0.22)] transition-opacity duration-500 ease-out ${
                carouselVariant === 3 ? "opacity-100" : "opacity-0"
              }`}
            />
          </div>
        )}
      </div>

      {showHint && interactive && (
        <div
          aria-hidden="true"
          className={`pointer-events-none mt-1 inline-flex items-center gap-1.5 rounded-full border border-[#E7CE96]/45 bg-[#0C1F14]/75 px-3 py-1 text-[12px] font-semibold text-[#F7F2E7] shadow-[0_4px_14px_rgba(5,14,9,0.35)] backdrop-blur-md transition-opacity duration-300 ${
            interacted ? "opacity-75" : "opacity-100"
          }`}
        >
          <RotateCw className="h-3.5 w-3.5 text-[#E7CE96]" strokeWidth={2.1} />
          <span>ঘোরান বা কাত করে দেখুন</span>
        </div>
      )}
      </div>
    );
  }
);
