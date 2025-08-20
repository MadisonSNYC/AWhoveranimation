import * as React from "react";
import {
  useMotionValue, useSpring, useTransform, useAnimationFrame, useReducedMotion,
} from "framer-motion";
import { INTENSITY, mapByCurve, springFor, type IntensityLevel, type MotionMode } from "./tokens";

export type MagneticsOpts = {
  rafDrive?: boolean;
  animateGrid?: boolean;
  hoverJitter?: boolean;
  mobile3dTilt?: boolean;
  motionMode?: MotionMode;
  demoPose?: boolean;
};

const isTouchEnv = () =>
  typeof window !== "undefined" &&
  (("ontouchstart" in window) || (navigator.maxTouchPoints ?? 0) > 0);

/** Pointer proximity → springs & derived values (order-invariant) */
export function useMagnetics(intensity: IntensityLevel, opts: MagneticsOpts = {}) {
  const {
    rafDrive = true,
    animateGrid = true,
    hoverJitter = true,
    mobile3dTilt = false,
    motionMode = "harmonic",
    demoPose = false
  } = opts;

  const spec = INTENSITY[intensity];
  const reduceMotion = useReducedMotion();
  const touch = isTouchEnv();

  // targets in refs; set by pointer or demoPose
  const nxT = React.useRef(0);
  const nyT = React.useRef(0);
  const activeGate = React.useRef(0); // 0 idle, 1 hovered/focused/demo

  // base mvs
  const nx = useMotionValue(0);
  const ny = useMotionValue(0);

  // springs per mode
  const springCfg = springFor(motionMode);
  const nxS = useSpring(nx, springCfg);
  const nyS = useSpring(ny, springCfg);

  // dist [0,1], angle in degrees [-180,180]
  const dist = useTransform([nxS, nyS], ([x, y]) => Math.min(1, Math.hypot(x as number, y as number)));
  const angleDeg = useTransform([nxS, nyS], ([x, y]) => (Math.atan2(y as number, x as number) * 180) / Math.PI);

  // tilts & translates
  const tiltXRaw = useTransform(nxS, (v) => v * spec.maxTilt);
  const tiltYRaw = useTransform(nyS, (v) => v * spec.maxTilt);

  const tilt3dGate = useMotionValue(touch && !mobile3dTilt ? 0 : 1);
  React.useEffect(() => { tilt3dGate.set(touch && !mobile3dTilt ? 0 : 1); }, [mobile3dTilt, touch, tilt3dGate]);

  const gridGate = useMotionValue(animateGrid ? 1 : 0);
  React.useEffect(() => { gridGate.set(animateGrid ? 1 : 0); }, [animateGrid, gridGate]);

  const tiltX = useTransform([tiltXRaw, tilt3dGate], ([v, g]) => (v as number) * (g as number));
  const tiltY = useTransform([tiltYRaw, tilt3dGate], ([v, g]) => (v as number) * (g as number));

  const tx = useTransform(nxS, (v) => v * (spec.maxTilt * 0.5));
  const ty = useTransform(nyS, (v) => v * (spec.maxTilt * 0.5));

  const scale = useTransform(dist, (d) => mapByCurve(d, spec, "maxScale"));
  const letterBase = useTransform(nxS, (x) => x * spec.maxLetterSpacing);

  // kinetic LS w/ optional wobble
  const letterEm = useMotionValue(0);
  useAnimationFrame((t) => {
    const base = letterBase.get();
    if (reduceMotion || !hoverJitter) { letterEm.set(base); return; }
    const amp = spec.maxLetterSpacing * 0.5 * dist.get();
    const wobble = Math.sin((t / 1000) * Math.PI * 2 * 3) * amp;
    letterEm.set(base + wobble);
  });

  // rAF-drive pointer → springs
  useAnimationFrame(() => {
    if (!rafDrive) return;
    const targetX = demoPose ? 0 : nxT.current;
    const targetY = demoPose ? 0 : nyT.current;
    nx.set(targetX); ny.set(targetY);
  });

  const onPointerMove: React.PointerEventHandler<HTMLElement> = (e) => {
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const nxVal = (e.clientX - cx) / (r.width / 2);
    const nyVal = (e.clientY - cy) / (r.height / 2);
    nxT.current = Math.max(-1, Math.min(1, nxVal));
    nyT.current = Math.max(-1, Math.min(1, nyVal));
    activeGate.current = 1;
    if (!rafDrive) { nx.set(nxT.current); ny.set(nyT.current); }
  };
  const onPointerLeave: React.PointerEventHandler<HTMLElement> = () => {
    nxT.current = 0; nyT.current = 0; activeGate.current = 0;
    if (!rafDrive) { nx.set(0); ny.set(0); }
  };

  const circleStyle: any = {
    x: tx, y: ty,
    rotateX: useTransform(tiltY, (v) => -v),
    rotateY: tiltX,
    scale, transformPerspective: 600, willChange: "transform"
  };
  const gridStyle: any = {
    skewX: useTransform([tiltX, gridGate], ([v, g]) => (v as number) * 0.5 * (g as number)),
    skewY: useTransform([tiltY, gridGate], ([v, g]) => (v as number) * 0.5 * (g as number)),
    x:     useTransform([tiltX, gridGate], ([v, g]) => (v as number) * 2 * (g as number)),
    y:     useTransform([tiltY, gridGate], ([v, g]) => (v as number) * 2 * (g as number)),
    willChange: "transform"
  };

  return {
    circleStyle, gridStyle, letterEm,
    baseScale: scale,         // ← NEW: expose scale MV
    dist, angleDeg, onPointerMove, onPointerLeave,
    isActiveRef: activeGate
  };
}