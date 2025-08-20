import * as React from "react";
import {
  motion, useReducedMotion, useTransform, useMotionValue,
  useAnimationFrame, animate
} from "framer-motion";
import { useMagnetics, type MagneticsOpts } from "./useMagnetics";
import { type IntensityLevel, autoTextOn, parseColorToRGB } from "./tokens";
import { resolvePreset, type ContactTheme } from "./presets";
import { useCircleWipe } from "../../transition/TransitionProvider";

export type ContactHoverProps = {
  label?: string;
  subtitle?: string;
  size?: number;
  intensity?: IntensityLevel;
  theme?: ContactTheme;
  grid?: { type?: "square"|"iso"|"polar"; show?: boolean; cell?: number; stroke?: string; color?: string; animate?: boolean };
  colors?: { bg?: string; circle?: string; text?: string; accent?: string };
  perf?: { rafDrive?: boolean; hoverJitter?: boolean; mobile3dTilt?: boolean; motionMode?: "harmonic"|"elastic"|"sticky"|"inertial" };
  focusMode?: "ring" | "glow" | "outline";
  shadow?: "none" | "soft" | "glow";
  fx?: { sheen?: boolean; halo?: 0|1|2; lens?: boolean; perimeterText?: string };
  holdToActivateMs?: number;
  adaptiveContrast?: boolean;
  demoPose?: boolean;
  /** Content to reveal inside the circular wipe before commit */
  transitionSlot?: React.ReactNode;
  /** Pond-ripple config for the wipe */
  transitionRipple?: {
    count?: 0|1|2|3; intervalMs?: number; bandPx?: number; blurPx?: number; color?: string; alpha?: number;
  };
  /** NEW — play ripple + expand, then call onActivate */
  transitionOnActivate?: boolean;           // default true
  /** NEW — expand animation duration */
  expandDurationMs?: number;                // default 520
  /** NEW — ripple color override (defaults to accent) */
  rippleColor?: string;
  onActivate?: () => void;
  className?: string;
  ariaLabel?: string;
};

type CSSVars = React.CSSProperties & {
  "--ch-bg"?: string;
  "--ch-circle"?: string;
  "--ch-text"?: string;
  "--ch-accent"?: string;
  "--grid-stroke"?: string;
  "--cell"?: string;
  "--ls"?: string;
  "--ring"?: string;
};

export default function ContactHover(props: ContactHoverProps) {
  const {
    label = "GO",
    subtitle,
    size = 120,
    intensity = 2,
    theme,
    grid,
    colors,
    perf = { rafDrive: true, hoverJitter: true, mobile3dTilt: false, motionMode: "harmonic" },
    fx = { sheen: true, halo: 1, lens: false, perimeterText: "" },
    holdToActivateMs = 0,
    adaptiveContrast = true,
    demoPose = false,
    rippleColor,
    onActivate,
    className = "",
    ariaLabel = "Open contact"
  } = props;

  const prefersReduced = useReducedMotion();

  // Theme resolve + adaptive contrast
  const { colors: effColors0, grid: effGrid0 } = resolvePreset(theme, colors, grid);
  const effGrid = { type: grid?.type ?? "square", ...effGrid0 };
  const effColors = { ...effColors0 };
  if (adaptiveContrast && (!colors || !colors.text)) effColors.text = autoTextOn(effColors.circle);
  const acc = parseColorToRGB(rippleColor ?? effColors.accent);

  // Magnetics (pointer springs etc.)
  const magOpts: MagneticsOpts = {
    rafDrive: perf.rafDrive !== false,
    animateGrid: effGrid.animate !== false,
    hoverJitter: prefersReduced ? false : perf.hoverJitter !== false,
    mobile3dTilt: perf.mobile3dTilt === true,
    motionMode: perf.motionMode ?? "harmonic",
    demoPose
  };
  const {
    circleStyle, gridStyle, letterEm, dist, angleDeg,
    onPointerMove, onPointerLeave, baseScale
  } = useMagnetics(intensity, magOpts);

  const lsStr = useTransform(letterEm, (v) => `${Math.max(-0.06, Math.min(0.06, v)).toFixed(3)}em`);

  const vars: CSSVars = {
    "--ch-bg": effColors.bg,
    "--ch-circle": effColors.circle,
    "--ch-text": effColors.text,
    "--ch-accent": effColors.accent,
    "--grid-stroke": effGrid.stroke ?? "rgba(0,0,0,0.12)",
    "--cell": `${effGrid.cell ?? 24}px`,
    "--ls": "0em",
    "--ring": "0deg"
  };

  // Focus/shadow classes
  const focusCls =
    (props.focusMode ?? "ring") === "glow" ? "ch-focus-glow" :
    (props.focusMode ?? "ring") === "outline" ? "ch-focus-outline" : "ch-focus-ring";
  const shadowCls =
    (props.shadow ?? "none") === "glow" ? "ch-shadow-glow" :
    (props.shadow ?? "none") === "soft" ? "ch-shadow-soft" : "";

  // ----- HOLD-TO-ACTIVATE (unchanged behavior) -----
  const progressDeg = useMotionValue(0);
  const holdRef = React.useRef<{ t0:number; active:boolean }>({ t0:0, active:false });
  useAnimationFrame((t) => {
    if (!holdRef.current.active) return;
    const ms = Math.max(0, holdToActivateMs || 0);
    if (ms <= 0) return;
    const pct = Math.min(1, (t - holdRef.current.t0) / ms);
    progressDeg.set(360 * pct);
    if (pct >= 1) {
      holdRef.current.active = false;
      progressDeg.set(0);
      runClickTransition();     // ← now goes through the new transition
    }
  });
  function beginHold() { if (holdToActivateMs>0 && !prefersReduced) { holdRef.current.t0 = performance.now(); holdRef.current.active = true; } }
  function cancelHold() { holdRef.current.active = false; progressDeg.set(0); }

  // ----- TRANSITION: ripple + expand (pre-nav) -----
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const btnRef = React.useRef<HTMLButtonElement>(null);
  const circleWipe = useCircleWipe();

  const [rippling, setRippling] = React.useState(false);
  const rippleScale = useMotionValue(0.2);
  const rippleAlpha = useMotionValue(0.0);

  async function runClickTransition() {
    if (prefersReduced || props.transitionOnActivate === false) {
      onActivate?.();
      return;
    }

    // Optional tactile ripple on button itself
    setRippling(true);
    rippleScale.set(0.2);
    rippleAlpha.set(0.35);
    animate(rippleScale, 2.0, { duration: 0.28, ease: [0.12, 0.8, 0.22, 1] });
    animate(rippleAlpha, 0,   { duration: 0.28, ease: [0.12, 0.8, 0.22, 1] });

    // center of the button in viewport
    const rect = btnRef.current?.getBoundingClientRect();
    const cx = (rect?.left ?? window.innerWidth/2) + (rect?.width ?? 0)/2;
    const cy = (rect?.top ?? window.innerHeight/2) + (rect?.height ?? 0)/2;

    // Kick off the **portal** circular wipe with pond ripples
    circleWipe.start({
      cx, cy,
      bg: effColors.circle,
      renderNext: props.transitionSlot ?? null,
      durationMs: props.expandDurationMs ?? 520,
      fadeMs: 180,
      ripple: {
        count: props.transitionRipple?.count ?? 3,
        intervalMs: props.transitionRipple?.intervalMs ?? 120,
        bandPx: props.transitionRipple?.bandPx ?? 2,
        blurPx: props.transitionRipple?.blurPx ?? 12,
        color:  props.transitionRipple?.color ?? `rgba(${acc.r}, ${acc.g}, ${acc.b}, 0.55)`,
        alpha:  props.transitionRipple?.alpha ?? 0.45
      },
      onCommit: async () => { onActivate?.(); }
    });
  }

  const onKeyDown: React.KeyboardEventHandler<HTMLButtonElement> = (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); runClickTransition(); }
  };

  // FX: sheen/halo (your latest stable versions) ------------
  const sheenRot = angleDeg;
  const sheenOpacity = useTransform(dist, (d) => (fx.sheen ? Math.min(0.35, 0.1 + d * 0.3) : 0));

  const haloEdgeShadowMV = useTransform(dist, (d) => {
    const a = fx.halo ? Math.max(0.30, Math.min(0.85, 0.30 + d * 0.5)) : 0;
    return `inset 0 0 0 2px rgba(${acc.r}, ${acc.g}, ${acc.b}, ${a})`;
  });
  const haloGlowShadowMV = useTransform(dist, (d) => {
    const a = fx.halo && fx.halo > 1 ? Math.max(0.14, Math.min(0.55, 0.14 + d * 0.38)) : 0;
    return `inset 0 0 12px 2px rgba(${acc.r}, ${acc.g}, ${acc.b}, ${a})`;
  });

  const ringOuter = size * 1.45;
  const ringCxCy  = ringOuter / 2;
  const ringR     = (size / 2) + 12;

  return (
    <motion.div
      ref={wrapperRef}
      className={`relative w-full aspect-[16/9] sm:aspect-square overflow-hidden rounded-2xl bg-[var(--ch-bg)] [contain:layout_paint_size] ${className ?? ""}`}
      style={vars}
      onPointerMove={prefersReduced ? undefined : onPointerMove}
      onPointerLeave={(e) => { cancelHold(); onPointerLeave(e); }}
    >
      {effGrid.show && (
        <motion.div
          className={`absolute inset-0 ${effGrid.type === "iso" ? "ch-grid-iso" : effGrid.type === "polar" ? "ch-grid-polar" : "ch-grid-square"}`}
          style={{ ...gridStyle, backgroundColor: effGrid.color ?? "transparent" }}
        />
      )}

      <motion.button
        ref={btnRef}
        type="button"
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                    rounded-full bg-[var(--ch-circle)] text-[var(--ch-text)]
                    flex items-center justify-center select-none preserve-3d overflow-hidden
                    ${focusCls} ${shadowCls}`}
        style={{ width: size, height: size, ...circleStyle, scale: baseScale }}
        whileTap={{ scale: prefersReduced ? 0.98 : 0.95 }}
        whileFocus={{ scale: prefersReduced ? 1.01 : 1.05 }}
        onPointerDown={(e) => { if (holdToActivateMs>0 && !prefersReduced) { e.preventDefault(); beginHold(); } }}
        onPointerUp={() => { if (holdToActivateMs>0 && !prefersReduced) cancelHold(); }}
        onClick={() => { if (!(holdToActivateMs>0) || prefersReduced) runClickTransition(); }}
        onKeyDown={onKeyDown}
        aria-label={ariaLabel}
        role="button"
        tabIndex={0}
      >
        {/* Sheen */}
        {fx.sheen && (
          <motion.div className="ch-sheen" style={{ opacity: sheenOpacity }} aria-hidden>
            <motion.div style={{ position:"absolute", inset:0, rotate: sheenRot, willChange:"transform" } as React.CSSProperties} />
          </motion.div>
        )}

        {/* Halo (edge + glow), clipped by overflow-hidden */}
        {fx.halo ? (
          <div className="ch-halo" aria-hidden>
            <motion.div className="ring" style={{ boxShadow: haloEdgeShadowMV }} />
            {fx.halo > 1 && <motion.div className="ring" style={{ boxShadow: haloGlowShadowMV }} />}
          </div>
        ) : null}

        {/* RIPPLE (edge + soft), plays on click */}
        {rippling && (
          <>
            <motion.span
              aria-hidden
              style={{
                position:"absolute", left:"50%", top:"50%", translate:"-50% -50%",
                width:"100%", height:"100%", borderRadius:9999,
                scale: rippleScale, opacity: rippleAlpha,
                boxShadow: `0 0 0 2px rgba(${acc.r}, ${acc.g}, ${acc.b}, 0.9)`
              }}
              onAnimationComplete={() => setRippling(false)}
            />
            <motion.span
              aria-hidden
              style={{
                position:"absolute", left:"50%", top:"50%", translate:"-50% -50%",
                width:"100%", height:"100%", borderRadius:9999,
                scale: rippleScale, opacity: rippleAlpha,
                boxShadow: `0 0 12px 2px rgba(${acc.r}, ${acc.g}, ${acc.b}, 0.35)`
              }}
            />
          </>
        )}

        {/* Label */}
        <motion.span
          className="pointer-events-none [letter-spacing:var(--ls)] text-base md:text-lg font-medium leading-none"
          style={{ "--ls": lsStr } as React.CSSProperties}
        >
          {label}
        </motion.span>

        {/* Perimeter text (if you kept it) */}
        {fx.perimeterText ? (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ transformOrigin:"center" }}
          >
            <svg width={ringOuter} height={ringOuter} viewBox={`0 0 ${ringOuter} ${ringOuter}`}>
              <defs>
                <path id="ch-ring-path"
                  d={`M ${ringCxCy},${ringCxCy} m -${ringR},0 a ${ringR},${ringR} 0 1,1 ${ringR*2},0 a ${ringR},${ringR} 0 1,1 -${ringR*2},0`}
                  fill="none" />
              </defs>
              <text style={{ fontSize: 12, letterSpacing: 1, fill: "var(--ch-text)" }}>
                <textPath href="#ch-ring-path" startOffset="0%">
                  {` \u2022 ${fx.perimeterText} `.repeat(6)}
                </textPath>
              </text>
            </svg>
          </motion.div>
        ) : null}
      </motion.button>

      {subtitle && (
        <motion.div
          className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center text-sm text-[var(--ch-text)] opacity-80 pointer-events-none"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}
        >
          {subtitle}
        </motion.div>
      )}
    </motion.div>
  );
}