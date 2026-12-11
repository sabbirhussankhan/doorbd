"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Header, type NavSectionId } from "@/components/Header";
import { HeroForest } from "@/components/HeroForest";
import { ProductCarousel } from "@/components/ProductCarousel";
import { HerbsSection } from "@/components/HerbsSection";
import { BenefitsSection } from "@/components/BenefitsSection";
import { ProofSection } from "@/components/ProofSection";
import { FinalPedestal } from "@/components/FinalPedestal";
import { ShopSection } from "@/components/ShopSection";
import { InfoDrawer } from "@/components/InfoDrawer";
import { OrderDrawer } from "@/components/OrderDrawer";
import {
  Bar360Turntable,
  type Bar360Handle,
  type BarPose,
} from "@/components/Bar360Turntable";
import type { ProductItem } from "@/config/site";

const SCENE_COUNT = 6;
const BAR_BASE_SIZE = 240;
const TRAVEL_DUR_MS = 800;

const SCENE_LABELS = [
  "হিরো",
  "৪টি রূপ",
  "ভেষজ উপাদান",
  "উপকারিতা",
  "আসল প্রমাণ",
  "ফাইনাল",
];

const SCENE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface BarAnchor {
  x: number;
  y: number;
  scale: number;
  rotZ: number;
  rotateY: number;
  rotateX: number;
}

const SCENE_BAR_POSES: (BarPose & { rotZ: number })[] = [
  { rotZ: 0, rotateY: -16, rotateX: 0 },   // 0 Hero: center on stone, 360 drag active
  { rotZ: 0, rotateY: 0, rotateX: 0 },     // 1 Carousel: center slot, upright, beside box
  { rotZ: 0, rotateY: 12, rotateX: 4 },    // 2 Herbs: directly under herb arc on mossy stone
  { rotZ: -14, rotateY: -12, rotateX: 18 },// 3 Benefits: lying in hand, ~18° tilt
  { rotZ: -3, rotateY: 14, rotateX: 4 },   // 4 Proof: front face beside original box
  { rotZ: 0, rotateY: -10, rotateX: 16 },  // 5 Final: resting on top of wooden pedestal
];

function easeOutExpoish(t: number): number {
  // Smooth cubic-bezier(0.22, 1, 0.36, 1) approximation
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return 1 - Math.pow(1 - t, 3.2);
}

export function LandingPage() {
  const [activeScene, setActiveScene] = useState(0);
  const [carouselForm, setCarouselForm] = useState(0);
  const [inShopMode, setInShopMode] = useState(false);
  const [shopHeaderDark, setShopHeaderDark] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(false);

  const [selectedQty, setSelectedQty] = useState(1);
  const [activeCustomProduct, setActiveCustomProduct] =
    useState<ProductItem | null>(null);
  const [orderOpen, setOrderOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const barWrapRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<Bar360Handle | null>(null);

  // Persistent bar FLIP / arc tween state
  const anchorsRef = useRef<BarAnchor[]>([]);
  const barLiveRef = useRef<BarAnchor>({
    x: 640,
    y: 360,
    scale: 1,
    rotZ: 0,
    rotateY: -16,
    rotateX: 0,
  });
  const barTweenRef = useRef<{
    active: boolean;
    from: BarAnchor;
    to: BarAnchor;
    startTime: number;
    rafId: number;
  }>({
    active: false,
    from: { x: 640, y: 360, scale: 1, rotZ: 0, rotateY: -16, rotateX: 0 },
    to: { x: 640, y: 360, scale: 1, rotZ: 0, rotateY: -16, rotateX: 0 },
    startTime: 0,
    rafId: 0,
  });

  // Synchronous wheel/touch gesture locking
  const sceneRef = useRef(0);
  const shopRef = useRef(false);
  const drawerRef = useRef(false);
  const reducedRef = useRef(false);
  const stepLockedUntilRef = useRef(0);
  const lastStepTimeRef = useRef(0);
  const lastStepDirRef = useRef<1 | -1>(1);
  const wheelAccRef = useRef(0);
  const lastWheelTimeRef = useRef(0);
  const wheelConsumedRef = useRef(false);
  const consumedSignRef = useRef(0);

  sceneRef.current = activeScene;
  shopRef.current = inShopMode;
  drawerRef.current = orderOpen || infoOpen;
  reducedRef.current = prefersReduced;

  // Detect prefers-reduced-motion: simple fade/flow, no pinning tricks
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Apply GPU transform to the ONE persistent bar wrapper
  const applyBarWrapperTransform = useCallback(
    (pos: BarAnchor, arcX = 0, arcY = 0) => {
      const el = barWrapRef.current;
      if (!el) return;
      el.style.transform = `translate3d(${(pos.x + arcX).toFixed(2)}px, ${(pos.y + arcY).toFixed(2)}px, 0) translate(-50%, -50%) scale(${pos.scale.toFixed(4)}) rotate(${pos.rotZ.toFixed(2)}deg)`;
      el.style.opacity = "1";
    },
    []
  );

  // Measure exact settled (x, y, scale, rotZ) for each [data-bar-anchor="0..5"]
  const measureAllAnchors = useCallback(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const nextAnchors: BarAnchor[] = [];

    for (let i = 0; i < SCENE_COUNT; i++) {
      const anchor = stageEl.querySelector(
        `[data-bar-anchor="${i}"]`
      ) as HTMLElement | null;
      const sceneLayer = anchor?.closest(
        "[data-scene-layer]"
      ) as HTMLElement | null;

      if (!anchor || !sceneLayer) {
        nextAnchors.push({
          x: stageEl.clientWidth * 0.5,
          y: stageEl.clientHeight * 0.45,
          scale: 1,
          rotZ: SCENE_BAR_POSES[i].rotZ,
          rotateY: SCENE_BAR_POSES[i].rotateY,
          rotateX: SCENE_BAR_POSES[i].rotateX,
        });
        continue;
      }

      // Walk layout offsets up to sceneLayer (unaffected by sceneLayer's transition transform)
      let ox = 0;
      let oy = 0;
      let cur: HTMLElement | null = anchor;
      while (cur && cur !== sceneLayer) {
        ox += cur.offsetLeft;
        oy += cur.offsetTop;
        cur = cur.offsetParent as HTMLElement | null;
      }

      let tx = 0;
      let ty = 0;
      const tr = getComputedStyle(anchor).transform;
      if (tr && tr !== "none") {
        const m = new DOMMatrix(tr);
        tx = m.e;
        ty = m.f;
      }

      const w = anchor.offsetWidth || BAR_BASE_SIZE;
      const h = anchor.offsetHeight || BAR_BASE_SIZE;

      nextAnchors.push({
        x: ox + tx + w * 0.5,
        y: oy + ty + h * 0.5,
        scale: w / BAR_BASE_SIZE,
        rotZ: SCENE_BAR_POSES[i].rotZ,
        rotateY: SCENE_BAR_POSES[i].rotateY,
        rotateX: SCENE_BAR_POSES[i].rotateX,
      });
    }

    anchorsRef.current = nextAnchors;
  }, []);

  // Animate persistent bar from its LIVE current position to targetScene (supports mid-way reversal!)
  const startBarTravelTo = useCallback(
    (targetIdx: number, instant = false) => {
      if (reducedRef.current) return;
      measureAllAnchors();
      const target = anchorsRef.current[targetIdx];
      if (!target) return;

      const tw = barTweenRef.current;
      if (tw.rafId) {
        cancelAnimationFrame(tw.rafId);
        tw.rafId = 0;
      }

      if (instant) {
        tw.active = false;
        barLiveRef.current = { ...target };
        applyBarWrapperTransform(target);
        if (targetIdx !== 0) {
          barRef.current?.setPose(target.rotateY, target.rotateX);
        }
        return;
      }

      // Sample live 3D pose (so Hero drag or mid-flight reversal blends seamlessly!)
      const livePose = barRef.current?.getPose();
      const normCurY = ((((livePose?.rotateY ?? barLiveRef.current.rotateY) % 360) + 360) % 360);
      const normTgtY = ((target.rotateY % 360) + 360) % 360;
      let diffY = normTgtY - normCurY;
      if (diffY > 180) diffY -= 360;
      if (diffY < -180) diffY += 360;

      tw.active = true;
      tw.from = {
        ...barLiveRef.current,
        rotateY: normCurY,
        rotateX: livePose?.rotateX ?? barLiveRef.current.rotateX,
      };
      tw.to = {
        ...target,
        rotateY: normCurY + diffY, // shortest angular path, zero face flip
      };
      tw.startTime = performance.now();

      const step = (now: number) => {
        const rawT = (now - tw.startTime) / TRAVEL_DUR_MS;
        if (rawT >= 1) {
          tw.active = false;
          tw.rafId = 0;
          barLiveRef.current = { ...tw.to };
          applyBarWrapperTransform(tw.to);
          barRef.current?.setPose(tw.to.rotateY, tw.to.rotateX);
          return;
        }

        const p = easeOutExpoish(Math.max(0, rawT));
        const cur: BarAnchor = {
          x: tw.from.x + (tw.to.x - tw.from.x) * p,
          y: tw.from.y + (tw.to.y - tw.from.y) * p,
          scale: tw.from.scale + (tw.to.scale - tw.from.scale) * p,
          rotZ: tw.from.rotZ + (tw.to.rotZ - tw.from.rotZ) * p,
          rotateY: tw.from.rotateY + (tw.to.rotateY - tw.from.rotateY) * p,
          rotateX: tw.from.rotateX + (tw.to.rotateX - tw.from.rotateX) * p,
        };

        // Slight parabolic arc path during flight
        const arcEnv = Math.sin(Math.PI * Math.min(1, Math.max(0, rawT)));
        const dy = Math.abs(tw.to.y - tw.from.y);
        const arcX =
          (dy > 40 ? (tw.to.x >= tw.from.x ? 18 : -18) : 0) * arcEnv;
        const arcY = -22 * arcEnv;

        barLiveRef.current = cur;
        applyBarWrapperTransform(cur, arcX, arcY);
        barRef.current?.setPose(cur.rotateY, cur.rotateX);
        tw.rafId = requestAnimationFrame(step);
      };

      tw.rafId = requestAnimationFrame(step);
    },
    [applyBarWrapperTransform, measureAllAnchors]
  );

  // Measure anchors on mount, resize, and stage mutations, snapping live bar cleanly when idle
  useEffect(() => {
    if (prefersReduced) return;
    const syncLayout = () => {
      measureAllAnchors();
      if (!barTweenRef.current.active) {
        startBarTravelTo(sceneRef.current, true);
      }
    };
    syncLayout();
    const tId1 = window.setTimeout(syncLayout, 120);
    const tId2 = window.setTimeout(syncLayout, 360);
    window.addEventListener("resize", syncLayout, { passive: true });
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && stageRef.current) {
      ro = new ResizeObserver(syncLayout);
      ro.observe(stageRef.current);
    }
    return () => {
      window.clearTimeout(tId1);
      window.clearTimeout(tId2);
      window.removeEventListener("resize", syncLayout);
      ro?.disconnect();
      if (barTweenRef.current.rafId) {
        cancelAnimationFrame(barTweenRef.current.rafId);
      }
    };
  }, [prefersReduced, measureAllAnchors, startBarTravelTo]);

  // Lock body/html scroll while inside the pinned 6-scene story
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const anyDrawer = orderOpen || infoOpen;

    if (prefersReduced) {
      html.style.overflow = anyDrawer ? "hidden" : "";
      html.style.height = "";
      html.style.overscrollBehavior = "";
      body.style.overflow = anyDrawer ? "hidden" : "";
      body.style.height = "";
      return;
    }

    if (!inShopMode || anyDrawer) {
      html.style.overflow = "hidden";
      html.style.height = "100svh";
      html.style.overscrollBehavior = "none";
      body.style.overflow = "hidden";
      body.style.height = "100svh";
    } else {
      html.style.overflow = "";
      html.style.height = "";
      html.style.overscrollBehavior = "";
      body.style.overflow = "";
      body.style.height = "";
    }

    return () => {
      html.style.overflow = "";
      html.style.height = "";
      html.style.overscrollBehavior = "";
      body.style.overflow = "";
      body.style.height = "";
    };
  }, [inShopMode, orderOpen, infoOpen, prefersReduced]);

  const enterShopMode = useCallback(
    (smoothScroll = true) => {
      setActiveScene(SCENE_COUNT - 1);
      sceneRef.current = SCENE_COUNT - 1;
      startBarTravelTo(SCENE_COUNT - 1, false);
      setInShopMode(true);
      shopRef.current = true;
      setShopHeaderDark(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const el = document.getElementById("shop");
          if (el) {
            el.scrollIntoView({
              behavior: !smoothScroll || reducedRef.current ? "auto" : "smooth",
              block: "start",
            });
          }
        });
      });
    },
    [startBarTravelTo]
  );

  const exitShopToScene = useCallback(
    (target: number) => {
      const clamped = Math.max(0, Math.min(SCENE_COUNT - 1, target));
      window.scrollTo({ top: 0, behavior: "auto" });
      setInShopMode(false);
      shopRef.current = false;
      setShopHeaderDark(false);
      setActiveScene(clamped);
      sceneRef.current = clamped;
      startBarTravelTo(clamped, false);
      stepLockedUntilRef.current = performance.now() + 850;
      lastStepTimeRef.current = performance.now();
      lastStepDirRef.current = -1;
      wheelAccRef.current = 0;
    },
    [startBarTravelTo]
  );

  const jumpToScene = useCallback(
    (target: number) => {
      const clamped = Math.max(0, Math.min(SCENE_COUNT - 1, target));
      if (reducedRef.current) {
        const ids = [
          "hero",
          "carousel",
          "herbs",
          "benefits",
          "proof",
          "final-pedestal",
        ];
        document
          .getElementById(ids[clamped])
          ?.scrollIntoView({ behavior: "auto", block: "start" });
        setActiveScene(clamped);
        return;
      }
      if (shopRef.current) {
        exitShopToScene(clamped);
      } else {
        const prev = sceneRef.current;
        setActiveScene(clamped);
        sceneRef.current = clamped;
        startBarTravelTo(clamped, false);
        stepLockedUntilRef.current = performance.now() + 850;
        lastStepTimeRef.current = performance.now();
        lastStepDirRef.current = clamped >= prev ? 1 : -1;
        wheelAccRef.current = 0;
      }
    },
    [exitShopToScene, startBarTravelTo]
  );

  const tryStep = useCallback(
    (dir: 1 | -1): boolean => {
      if (reducedRef.current) return false;
      const now = performance.now();
      const isReversal =
        dir !== lastStepDirRef.current && now - lastStepTimeRef.current > 180;

      // Rapid same-direction scroll waits for lock; deliberate mid-way reversal reverses smoothly!
      if (now < stepLockedUntilRef.current && !isReversal) return false;

      if (sceneRef.current === SCENE_COUNT - 1 && dir > 0) {
        stepLockedUntilRef.current = now + 850;
        lastStepTimeRef.current = now;
        lastStepDirRef.current = dir;
        wheelAccRef.current = 0;
        enterShopMode(true);
        return true;
      }

      const next = sceneRef.current + dir;
      if (next < 0 || next >= SCENE_COUNT) return false;

      stepLockedUntilRef.current = now + 850;
      lastStepTimeRef.current = now;
      lastStepDirRef.current = dir;
      wheelAccRef.current = 0;
      setActiveScene(next);
      sceneRef.current = next;
      startBarTravelTo(next, false);
      return true;
    },
    [enterShopMode, startBarTravelTo]
  );

  // Sync header dark/light state while scrolling inside unlocked Shop mode
  useEffect(() => {
    const onScroll = () => {
      if (reducedRef.current) {
        const y = window.scrollY;
        const vh = window.innerHeight || 800;
        const probe = y + Math.min(220, vh * 0.28);
        const herbsEl = document.getElementById("herbs");
        const proofEl = document.getElementById("proof");
        const finalEl = document.getElementById("final-pedestal");
        const shopEl = document.getElementById("shop");
        const heroEl = document.getElementById("hero");
        const hp = y + 56;
        const onHero = heroEl
          ? hp >= heroEl.offsetTop && hp < heroEl.offsetTop + heroEl.offsetHeight - 24
          : y < vh * 0.85;
        const onFinal = finalEl
          ? hp >= finalEl.offsetTop && hp < finalEl.offsetTop + finalEl.offsetHeight - 24
          : false;
        setShopHeaderDark(onHero || onFinal);
        if (shopEl && probe >= shopEl.offsetTop) setActiveScene(5);
        else if (proofEl && probe >= proofEl.offsetTop) setActiveScene(4);
        else if (herbsEl && probe >= herbsEl.offsetTop) setActiveScene(2);
        else setActiveScene(0);
        return;
      }

      if (!shopRef.current) return;
      const vh = window.innerHeight || 800;
      setShopHeaderDark(window.scrollY < vh * 0.42);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Strict 1-gesture = 1-scene Wheel, Touch Swipe, and Keyboard listeners
  useEffect(() => {
    if (prefersReduced) return;

    const onWheel = (e: WheelEvent) => {
      if (drawerRef.current) return;

      if (shopRef.current) {
        if (window.scrollY <= 4 && e.deltaY < -14) {
          e.preventDefault();
          exitShopToScene(SCENE_COUNT - 1);
          wheelConsumedRef.current = true;
          consumedSignRef.current = -1;
          lastWheelTimeRef.current = performance.now();
        }
        return;
      }

      e.preventDefault();

      const now = performance.now();
      const rawDy =
        e.deltaMode === 1
          ? e.deltaY * 32
          : e.deltaMode === 2
            ? e.deltaY * 360
            : e.deltaY;
      if (Math.abs(rawDy) < 0.5) return;

      const sign: 1 | -1 = rawDy > 0 ? 1 : -1;
      const gap = now - lastWheelTimeRef.current;
      lastWheelTimeRef.current = now;

      const isReversal =
        sign !== lastStepDirRef.current && now - lastStepTimeRef.current > 180;

      if (now < stepLockedUntilRef.current && !isReversal) {
        wheelAccRef.current = 0;
        return;
      }

      if (wheelConsumedRef.current) {
        if (gap > 240 || sign !== consumedSignRef.current) {
          wheelConsumedRef.current = false;
          wheelAccRef.current = 0;
        } else {
          wheelAccRef.current = 0;
          return;
        }
      } else if (gap > 240) {
        wheelAccRef.current = 0;
      }

      wheelAccRef.current += rawDy;
      if (Math.abs(wheelAccRef.current) >= 32) {
        const stepDir: 1 | -1 = wheelAccRef.current > 0 ? 1 : -1;
        wheelAccRef.current = 0;
        if (tryStep(stepDir)) {
          wheelConsumedRef.current = true;
          consumedSignRef.current = stepDir;
        }
      }
    };

    let touchStartX = 0;
    let touchStartY = 0;
    let touchTracking = false;

    const onTouchStart = (e: TouchEvent) => {
      if (drawerRef.current || !e.touches.length) return;
      const target = e.target as HTMLElement | null;
      if (
        !shopRef.current &&
        (target?.closest("[data-bar360-hit]") ||
          target?.closest("[data-herbs-orbit]"))
      ) {
        return;
      }
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchTracking = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (drawerRef.current || shopRef.current || !touchTracking) return;
      e.preventDefault();
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (drawerRef.current || !touchTracking) return;
      touchTracking = false;
      if (!e.changedTouches.length) return;
      const dy = touchStartY - e.changedTouches[0].clientY;
      const dx = touchStartX - e.changedTouches[0].clientX;

      if (shopRef.current) {
        if (window.scrollY <= 4 && dy < -48 && Math.abs(dy) > Math.abs(dx) * 1.2) {
          exitShopToScene(SCENE_COUNT - 1);
        }
        return;
      }

      if (Math.abs(dy) > 42 && Math.abs(dy) > Math.abs(dx) * 1.2) {
        tryStep(dy > 0 ? 1 : -1);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (drawerRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (shopRef.current) {
        if ((e.key === "ArrowUp" || e.key === "PageUp") && window.scrollY <= 4) {
          e.preventDefault();
          exitShopToScene(SCENE_COUNT - 1);
        }
        return;
      }

      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        tryStep(1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        tryStep(-1);
      } else if (e.key === "Home") {
        e.preventDefault();
        jumpToScene(0);
      } else if (e.key === "End") {
        e.preventDefault();
        jumpToScene(SCENE_COUNT - 1);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [prefersReduced, exitShopToScene, jumpToScene, tryStep]);

  const activePill: NavSectionId = inShopMode
    ? "shop"
    : activeScene <= 1
      ? "hero"
      : activeScene <= 3
        ? "herbs"
        : "proof";

  const darkHeader = prefersReduced
    ? shopHeaderDark
    : inShopMode
      ? shopHeaderDark
      : activeScene === 0 || activeScene === 5;

  const frostedHeader = prefersReduced ? true : inShopMode || activeScene > 0;

  const handleNavClick = (target: NavSectionId) => {
    if (target === "shop") {
      if (prefersReduced) {
        document.getElementById("shop")?.scrollIntoView({ behavior: "auto" });
      } else {
        enterShopMode(true);
      }
      return;
    }
    const map: Record<Exclude<NavSectionId, "shop">, number> = {
      hero: 0,
      herbs: 2,
      proof: 4,
    };
    jumpToScene(map[target]);
  };

  const openHeroOrder = (qty?: number) => {
    setInfoOpen(false);
    setActiveCustomProduct(null);
    if (typeof qty === "number") setSelectedQty(qty);
    setOrderOpen(true);
  };

  const handleOrderProduct = (prod: ProductItem) => {
    setInfoOpen(false);
    if (prod.isHeroBundle) {
      setActiveCustomProduct(null);
      setSelectedQty(prod.qty || 1);
    } else {
      setActiveCustomProduct(prod);
    }
    setOrderOpen(true);
  };

  const sceneLayerStyle = (idx: number) => {
    const isCurrent = idx === activeScene;
    const isPast = idx < activeScene;
    return {
      zIndex: isCurrent ? 10 : 1,
      opacity: isCurrent ? 1 : 0,
      y: isCurrent ? "0%" : isPast ? "-4%" : "6%",
      scale: isCurrent ? 1 : isPast ? 0.985 : 0.97,
    };
  };

  const currentPose = SCENE_BAR_POSES[activeScene];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full bg-[#F8F5EC] text-[#16261C]">
        <Header
          activePill={activePill}
          darkSurface={darkHeader}
          frosted={frostedHeader}
          onNavigate={handleNavClick}
          onOpenOrder={() => openHeroOrder()}
        />

        <main>
          {prefersReduced ? (
            /* Reduced-motion mode: simple crossfade/flow without pinning */
            <>
              <HeroForest
                isActive
                onOpenOrder={() => openHeroOrder()}
                onScrollToCarousel={() => jumpToScene(1)}
              />
              <ProductCarousel />
              <HerbsSection isActive />
              <BenefitsSection isActive />
              <ProofSection isActive />
              <FinalPedestal
                isActive
                onOpenOrder={() => openHeroOrder()}
                onScrollToShop={() =>
                  document.getElementById("shop")?.scrollIntoView({ behavior: "auto" })
                }
              />
            </>
          ) : (
            /* Pinned 6-Scene Story Stage with ONE persistent traveling 3D bar */
            <div
              id="story-stage"
              ref={stageRef}
              className="relative h-[100svh] w-full overflow-hidden bg-[#0D2116]"
            >
              {/* ONE Persistent 3D Bar traveling across all 6 scenes */}
              <div
                ref={barWrapRef}
                data-traveling-bar="true"
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  zIndex: 15,
                  transformOrigin: "center center",
                  pointerEvents: activeScene === 0 && !inShopMode ? "auto" : "none",
                  willChange: "transform",
                  opacity: 0,
                }}
              >
                <Bar360Turntable
                  ref={barRef}
                  active={!inShopMode}
                  size={BAR_BASE_SIZE}
                  interactive={activeScene === 0 && !inShopMode}
                  targetPose={currentPose}
                  carouselVariant={activeScene === 1 ? carouselForm : null}
                  orbitSway={activeScene === 2 && !inShopMode}
                  showHint={false}
                  onRequestSceneStep={(dir) => tryStep(dir)}
                />
              </div>

              {/* Right-side Scene Progress Dots */}
              {!inShopMode && (
                <nav
                  aria-label="সিন নেভিগেশন"
                  className="fixed right-1.5 sm:right-4 top-1/2 z-30 flex -translate-y-1/2 flex-col items-center gap-1"
                >
                  {SCENE_LABELS.map((label, idx) => {
                    const isCurrent = idx === activeScene;
                    const darkScene = activeScene === 0 || activeScene === 5;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => jumpToScene(idx)}
                        aria-label={`সিন ${idx + 1}: ${label}`}
                        aria-current={isCurrent ? "step" : undefined}
                        className="group flex h-6 w-6 items-center justify-center rounded-full cursor-pointer"
                      >
                        <span
                          className={`block rounded-full transition-all duration-300 ${
                            isCurrent
                              ? darkScene
                                ? "h-2.5 w-2.5 bg-[#E7CE96] ring-4 ring-[#E7CE96]/25"
                                : "h-2.5 w-2.5 bg-[#173524] ring-4 ring-[#173524]/20"
                              : darkScene
                                ? "h-1.5 w-1.5 bg-[#F7F2E7]/40 group-hover:bg-[#F7F2E7]/80"
                                : "h-1.5 w-1.5 bg-[#173524]/30 group-hover:bg-[#173524]/70"
                          }`}
                        />
                      </button>
                    );
                  })}
                </nav>
              )}

              {/* Scene 0: Forest Hero */}
              <motion.div
                data-scene-layer="0"
                aria-hidden={activeScene !== 0}
                initial={false}
                animate={sceneLayerStyle(0)}
                transition={{ duration: 0.8, ease: SCENE_EASE }}
                style={{
                  pointerEvents: activeScene === 0 ? "auto" : "none",
                }}
                className="absolute inset-0 will-change-transform"
              >
                <HeroForest
                  isActive={activeScene === 0 && !inShopMode}
                  useAnchorPlaceholder
                  onOpenOrder={() => openHeroOrder()}
                  onScrollToCarousel={() => jumpToScene(1)}
                  onRequestSceneStep={(dir) => tryStep(dir)}
                />
              </motion.div>

              {/* Scene 1: 4-Form SUNFIZZ Swipe Carousel */}
              <motion.div
                data-scene-layer="1"
                aria-hidden={activeScene !== 1}
                initial={false}
                animate={sceneLayerStyle(1)}
                transition={{ duration: 0.8, ease: SCENE_EASE }}
                style={{
                  pointerEvents: activeScene === 1 ? "auto" : "none",
                }}
                className="absolute inset-0 will-change-transform"
              >
                <ProductCarousel
                  useAnchorPlaceholder
                  onFormChange={setCarouselForm}
                />
              </motion.div>

              {/* Scene 2: 5 Herbal Ingredients Arch */}
              <motion.div
                data-scene-layer="2"
                aria-hidden={activeScene !== 2}
                initial={false}
                animate={sceneLayerStyle(2)}
                transition={{ duration: 0.8, ease: SCENE_EASE }}
                style={{
                  pointerEvents: activeScene === 2 ? "auto" : "none",
                }}
                className="absolute inset-0 will-change-transform"
              >
                <HerbsSection
                  isActive={activeScene === 2}
                  useAnchorPlaceholder
                  onRequestSceneStep={(dir) => tryStep(dir)}
                />
              </motion.div>

              {/* Scene 3: Hand Holding Bar + 3 Stagger Benefit Cards */}
              <motion.div
                data-scene-layer="3"
                aria-hidden={activeScene !== 3}
                initial={false}
                animate={sceneLayerStyle(3)}
                transition={{ duration: 0.8, ease: SCENE_EASE }}
                style={{
                  pointerEvents: activeScene === 3 ? "auto" : "none",
                }}
                className="absolute inset-0 will-change-transform"
              >
                <BenefitsSection
                  isActive={activeScene === 3}
                  useAnchorPlaceholder
                />
              </motion.div>

              {/* Scene 4: Authenticity Proof Rows */}
              <motion.div
                data-scene-layer="4"
                aria-hidden={activeScene !== 4}
                initial={false}
                animate={sceneLayerStyle(4)}
                transition={{ duration: 0.8, ease: SCENE_EASE }}
                style={{
                  pointerEvents: activeScene === 4 ? "auto" : "none",
                }}
                className="absolute inset-0 will-change-transform"
              >
                <ProofSection
                  isActive={activeScene === 4}
                  useAnchorPlaceholder
                />
              </motion.div>

              {/* Scene 5: Final Forest Pedestal + Marquee */}
              <motion.div
                data-scene-layer="5"
                aria-hidden={activeScene !== 5}
                initial={false}
                animate={sceneLayerStyle(5)}
                transition={{ duration: 0.8, ease: SCENE_EASE }}
                style={{
                  pointerEvents: activeScene === 5 ? "auto" : "none",
                }}
                className="absolute inset-0 will-change-transform"
              >
                <FinalPedestal
                  isActive={activeScene === 5}
                  useAnchorPlaceholder
                  onOpenOrder={() => openHeroOrder()}
                  onScrollToShop={() => enterShopMode(true)}
                />
              </motion.div>
            </div>
          )}

          {/* Unlocked Shop Section + Build Your Pack + Footer */}
          <ShopSection
            selectedQty={selectedQty}
            onSelectQty={setSelectedQty}
            onOrderProduct={handleOrderProduct}
            onOrderPack={(q) => openHeroOrder(q)}
            onOpenInfo={() => {
              setOrderOpen(false);
              setInfoOpen(true);
            }}
            onBackToTop={() => jumpToScene(0)}
          />
        </main>

        <InfoDrawer
          open={infoOpen}
          onClose={() => setInfoOpen(false)}
          onOpenOrder={() => openHeroOrder()}
        />

        <OrderDrawer
          open={orderOpen}
          selectedQty={selectedQty}
          activeCustomProduct={activeCustomProduct}
          onSelectQty={setSelectedQty}
          onClose={() => setOrderOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
