import * as React from "react";
import { createPortal } from "react-dom";
import { motion, useMotionValue, animate, useReducedMotion } from "framer-motion";

export type RippleOpts = {
  /** number of waves (0–3) */
  count?: 0 | 1 | 2 | 3;
  /** ms between wave starts */
  intervalMs?: number;       // default 120
  /** ring thickness (px) */
  bandPx?: number;           // default 2
  /** extra blur on ring (px) */
  blurPx?: number;           // default 12
  /** rgba/css color for waves (usually accent) */
  color?: string;            // default 'rgba(255,255,255,0.5)'
  /** starting alpha for wave 1 (0..1) */
  alpha?: number;            // default 0.45
};

type CircleWipeState = {
  playing: boolean;
  cx: number;
  cy: number;
  bg: string;
  renderNext?: React.ReactNode;   // <<< transition slot content
  durationMs: number;
  fadeMs: number;
  ripple?: RippleOpts;
  onCommit?: () => void | Promise<void>;
};

export function CircleWipeOverlay({
  state, onFinish,
}: { state: CircleWipeState | null; onFinish: () => void }) {
  const reduced = useReducedMotion();
  const [host, setHost] = React.useState<HTMLElement | null>(null);

  React.useEffect(() => {
    let el = document.getElementById("transition-root");
    if (!el) { el = document.createElement("div"); el.id = "transition-root"; document.body.appendChild(el); }
    setHost(el);
  }, []);

  // main wipe values
  const radius = useMotionValue(0);
  const opacity = useMotionValue(0);

  // 3 ripple waves (always create the hooks → invariant)
  const w1s = useMotionValue(0); const w1a = useMotionValue(0);
  const w2s = useMotionValue(0); const w2a = useMotionValue(0);
  const w3s = useMotionValue(0); const w3a = useMotionValue(0);

  React.useEffect(() => {
    if (!state || !host) return;

    const vw = window.innerWidth, vh = window.innerHeight;
    const maxR = Math.hypot(
      Math.max(state.cx, vw - state.cx),
      Math.max(state.cy, vh - state.cy)
    );
    const targetR = maxR * 1.1;

    // prep base overlay
    opacity.set(1);
    radius.set(0);

    // ---- ripples (pond style) ----
    const r = state.ripple ?? {};
    const count = reduced ? 0 : Math.max(0, Math.min(3, (r.count ?? 2)));
    const interval = (r.intervalMs ?? 120) / 1000;
    const baseAlpha = Math.max(0, Math.min(1, r.alpha ?? 0.45));

    // all waves share same target (normalized by container size)
    // we scale waves within an absolute box sized to 2*targetR so scale->radius.
    const playWave = (s: typeof w1s, a: typeof w1a, delay = 0) => {
      s.set(0.15); a.set(baseAlpha);
      const ease = [0.12, 0.8, 0.22, 1];
      animate(s, 1, { duration: (state.durationMs / 1000) * 0.9, delay, ease });
      animate(a, 0, { duration: (state.durationMs / 1000) * 0.9, delay, ease });
    };

    if (count >= 1) playWave(w1s, w1a, 0);
    if (count >= 2) playWave(w2s, w2a, interval);
    if (count >= 3) playWave(w3s, w3a, interval * 2);

    // ---- base wipe expand → commit → fade ----
    const mainEase = [0.2, 0.8, 0.2, 1];
    animate(radius, targetR, {
      duration: state.durationMs / 1000, ease: mainEase
    }).finished.then(async () => {
      if (state.onCommit) await state.onCommit();
      await animate(opacity, 0, { duration: state.fadeMs / 1000 }).finished;
      onFinish();
    });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, host]);

  if (!state || !host) return null;

  const vw = window.innerWidth, vh = window.innerHeight;
  const vwR = Math.hypot(
    Math.max(state.cx, vw - state.cx),
    Math.max(state.cy, vh - state.cy)
  ) * 1.1;
  const diameter = vwR * 2;

  // layer styles
  const wrapperStyle: React.CSSProperties = {
    position: "fixed", inset: 0, zIndex: 9999, pointerEvents: "none",
  };
  const maskStyle: React.CSSProperties = {
    position: "absolute", inset: 0, background: state.bg,
    WebkitMaskImage: `radial-gradient(circle at ${state.cx}px ${state.cy}px, black 0px, black calc(var(--r)*1px), transparent calc(var(--r)*1px + 1px))`,
    maskImage: `radial-gradient(circle at ${state.cx}px ${state.cy}px, black 0px, black calc(var(--r)*1px), transparent calc(var(--r)*1px + 1px))`,
  };

  const rip = state.ripple ?? {};
  const band = rip.bandPx ?? 2;
  const blur = rip.blurPx ?? 12;
  const color = rip.color ?? "rgba(255,255,255,0.5)";

  const ringBase: React.CSSProperties = {
    position: "absolute",
    left: state.cx - vwR,
    top: state.cy - vwR,
    width: diameter,
    height: diameter,
    borderRadius: 999999,
    boxSizing: "border-box",
    pointerEvents: "none",
    filter: blur > 0 ? `blur(${blur}px)` : "none",
  };

  return createPortal(
    <motion.div style={{ ...wrapperStyle, opacity }} aria-hidden>
      {/* Masked next scene reveal */}
      <motion.div style={{ ...maskStyle, "--r": radius } as React.CSSProperties}>
        <div style={{ position:"absolute", inset:0, pointerEvents:"none" }}>
          {state.renderNext}
        </div>
      </motion.div>

      {/* Pond-style ripples (above mask, fade as they travel) */}
      <motion.div style={{ position:"absolute", inset:0, pointerEvents:"none" }}>
        <motion.div style={{
          ...ringBase,
          transformOrigin: "50% 50%",
          scale: w1s,
          border: `${band}px solid ${color}`,
          opacity: w1a
        }}/>
        <motion.div style={{
          ...ringBase,
          transformOrigin: "50% 50%",
          scale: w2s,
          border: `${band}px solid ${color}`,
          opacity: w2a
        }}/>
        <motion.div style={{
          ...ringBase,
          transformOrigin: "50% 50%",
          scale: w3s,
          border: `${band}px solid ${color}`,
          opacity: w3a
        }}/>
      </motion.div>
    </motion.div>,
    host
  );
}

export type CircleWipeAPI = {
  start: (opts: {
    cx: number; cy: number;
    bg?: string;
    renderNext?: React.ReactNode;
    durationMs?: number;
    fadeMs?: number;
    ripple?: RippleOpts;
    onCommit?: () => void | Promise<void>;
  }) => void;
};