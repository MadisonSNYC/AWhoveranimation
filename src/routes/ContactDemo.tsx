import * as React from "react";
import { ContactHover } from "../components/contact";
import { THEMES, type ContactTheme } from "../components/contact/presets";
import { FpsBadge } from "../components/dev/useFpsMeter";
import { useReducedMotion } from "framer-motion";
import type { ContactHoverProps } from "../components/contact/ContactHover";

/* ---------- Color utils ---------- */
function clamp01(n: number) { return Math.max(0, Math.min(1, n)); }
function hexToRgb(hex: string) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map(c => c + c).join("");
  const int = Number.isNaN(parseInt(h, 16)) ? 0 : parseInt(h, 16);
  return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
}
function rgbToHex(r: number, g: number, b: number) {
  const toHex = (v: number) => Math.max(0, Math.min(255, v|0)).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}
function parseCssColor(s?: string): { hex: string; a: number; transparent: boolean } {
  if (!s) return { hex: "#000000", a: 1, transparent: false };
  const str = s.trim().toLowerCase();
  if (str === "transparent") return { hex: "#000000", a: 0, transparent: true };
  if (str.startsWith("#")) {
    const { r, g, b } = hexToRgb(str);
    return { hex: rgbToHex(r, g, b), a: 1, transparent: false };
  }
  const m = str.match(/^rgba?\(([^)]+)\)$/);
  if (m) {
    const parts = m[1].split(",").map(p => p.trim());
    const r = Number(parts[0]); const g = Number(parts[1]); const b = Number(parts[2]);
    const a = parts[3] !== undefined ? clamp01(Number(parts[3])) : 1;
    return { hex: rgbToHex(r, g, b), a, transparent: a === 0 };
  }
  return { hex: "#000000", a: 1, transparent: false };
}
function toRgbaString(hex: string, a: number) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp01(a)})`;
}

/* ---------- Clickable fields (NO effect-driven parent updates) ---------- */
function ColorField({
  label, value, onChange
}: { label: string; value: string; onChange: (css: string) => void }) {
  const parsed = React.useMemo(() => parseCssColor(value), [value]);
  // pure controlled -> user event directly calls onChange
  return (
    <div className="flex items-center justify-between gap-3">
      <label className="opacity-80 text-sm">{label}</label>
      <input
        aria-label={label}
        type="color"
        className="h-8 w-10 cursor-pointer bg-transparent border border-neutral-700 rounded"
        value={parsed.hex}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function ColorAlphaField({
  label, value, onChange, allowTransparent
}: {
  label: string;
  value: string;
  onChange: (css: string) => void;
  allowTransparent?: boolean;
}) {
  const parsed = React.useMemo(() => parseCssColor(value), [value]);
  const [hex, setHex] = React.useState(parsed.hex);
  const [alpha, setAlpha] = React.useState(parsed.a);
  const [transparent, setTransparent] = React.useState(parsed.transparent);

  // Sync local UI when parent value changes — DO NOT call onChange here.
  React.useEffect(() => {
    setHex(parsed.hex);
    setAlpha(parsed.a);
    setTransparent(parsed.transparent);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const commit = React.useCallback((nextHex: string, nextAlpha: number, isTransparent: boolean) => {
    if (isTransparent && allowTransparent) {
      onChange("transparent");
    } else {
      onChange(toRgbaString(nextHex, nextAlpha));
    }
  }, [onChange, allowTransparent]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label className="opacity-80 text-sm">{label}</label>
        <input
          aria-label={label}
          type="color"
          className="h-8 w-10 cursor-pointer bg-transparent border border-neutral-700 rounded"
          value={hex}
          onChange={(e) => {
            const nextHex = e.target.value;
            setHex(nextHex);
            if (!transparent) commit(nextHex, alpha, false);
          }}
        />
      </div>

      {allowTransparent && (
        <label className="flex items-center gap-2 text-xs opacity-80">
          <input
            type="checkbox"
            checked={transparent}
            onChange={(e) => {
              const t = e.target.checked;
              setTransparent(t);
              commit(hex, alpha, t);
            }}
          />
          Transparent
        </label>
      )}

      {!transparent && (
        <div>
          <div className="flex justify-between text-xs opacity-70">
            <span>Alpha</span><span>{Math.round(alpha * 100)}%</span>
          </div>
          <input
            type="range" min={0} max={100}
            value={Math.round(alpha * 100)}
            onChange={(e) => {
              const a = Number(e.target.value) / 100;
              setAlpha(a);
              commit(hex, a, false);
            }}
            className="w-full"
          />
        </div>
      )}
    </div>
  );
}

const DEFAULTS: Required<ContactHoverProps> = {
  label: "CONTACT",
  subtitle: "Say hello",
  size: 120,
  intensity: 2,
  grid: { show: true, cell: 24, stroke: "rgba(0,0,0,0.12)", color: "transparent", animate: true },
  colors: { bg: "#F04B4B", circle: "#1A1A1A", text: "#FFFFFF", accent: "#F04B4B" },
  perf: { rafDrive: true, hoverJitter: true, mobile3dTilt: false },
  onActivate: () => {},
  className: "",
  ariaLabel: "Open contact"
} as any;

export default function ContactDemo() {
  const prefersReduced = useReducedMotion();
  const [props, setProps] = React.useState<ContactHoverProps>({
    ...DEFAULTS,
    theme: "noir" as ContactTheme,
    perf: { rafDrive: true, hoverJitter: true, mobile3dTilt: false, motionMode:"harmonic" },
    grid: { ...DEFAULTS.grid, animate: true, type:"square" } as any,
    focusMode: "ring",
    shadow: "none",
    fx: { sheen:true, halo:1, lens:false, perimeterText:"CONTACT" },
    holdToActivateMs: 0,
    adaptiveContrast: true,
    demoPose: false,
    transitionOnActivate: true,
    expandDurationMs: 520,
    rippleColor: undefined,
    transitionRipple: { count: 3, intervalMs: 120, bandPx: 2, blurPx: 12, color: undefined, alpha: 0.45 },
    transitionSlot: undefined
  });
  const [showFps, setShowFps] = React.useState(false);
  const [slotKind, setSlotKind] = React.useState<"none"|"card"|"sunset"|"noir">("none");

  const update = <K extends keyof ContactHoverProps>(k: K, v: ContactHoverProps[K]) =>
    setProps((p) => (Object.is(p[k], v) ? p : { ...p, [k]: v }));

  const updateNested = <K extends "grid" | "colors" | "perf" | "fx", NK extends keyof Required<ContactHoverProps>[K]>(
    k: K,
    nk: NK,
    v: any
  ) => setProps((p) => {
    const prev = (p[k] as any) ?? {};
    if (Object.is(prev[nk], v)) return p;
    return { ...p, [k]: { ...prev, [nk]: v } };
  });

  function applyTheme(t: ContactTheme) {
    // Set theme and clear manual overrides so preset shows as-is
    setProps((p) => ({
      ...p,
      theme: t,
      colors: undefined,
      grid: undefined
    }));
  }

  // Transition slot previews (memoized so identity is stable)
  const slotPreview = React.useMemo(() => {
    if (slotKind === "card") {
      return (
        <div style={{
          width:"100%", height:"100%", display:"grid", placeItems:"center",
          background:"radial-gradient(circle at 30% 25%, #181B28, #0F1220 55%, #0A0C18 85%)",
          color:"#fff", fontSize:48, letterSpacing:"0.08em"
        }}>
          NEXT
        </div>
      );
    }
    if (slotKind === "sunset") {
      return (
        <div style={{
          width:"100%", height:"100%", background:
            "radial-gradient(1100px 500px at 20% 15%, #FFB199, transparent 60%), linear-gradient(180deg,#2A1733 0%, #0E0A12 100%)"
        }}/>
      );
    }
    if (slotKind === "noir") {
      return (
        <div style={{
          width:"100%", height:"100%", background:
            "radial-gradient(circle at 50% 40%, #0E121A 0%, #070A10 55%, #05070C 90%)"
        }}/>
      );
    }
    return undefined;
  }, [slotKind]);

  // If preview kind changes, reflect it on the component props (guard identity)
  React.useEffect(() => {
    setProps(p => ({ ...p, transitionSlot: slotPreview }));
  }, [slotPreview]);

  return (
    <div className="min-h-dvh bg-neutral-950 text-neutral-50">
      <div className="mx-auto max-w-6xl p-6 grid gap-6 md:grid-cols-[360px,1fr]">
        {/* Controls */}
        <section className="rounded-xl border border-neutral-800 p-4 bg-neutral-900/50 max-h-[calc(100vh-3rem)] overflow-y-auto">
          <h2 className="text-lg font-semibold mb-3">ContactHover — Controls</h2>

          {/* Theme presets */}
          <div className="mb-3">
            <label className="block mb-1 opacity-80 text-sm">Theme preset</label>
            <div className="grid grid-cols-2 gap-2">
              {(["noir","neon","pastel","sunset"] as ContactTheme[]).map((t) => (
                <button
                  key={t}
                  onClick={() => applyTheme(t)}
                  className={`rounded-md px-2 py-1 text-sm border border-neutral-700 hover:border-neutral-500 ${props.theme===t ? "bg-neutral-800" : "bg-neutral-900"}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <button
              onClick={() => setProps((p) => ({ ...p, colors: undefined, grid: undefined }))}
              className="mt-2 rounded-md bg-neutral-800 hover:bg-neutral-700 px-2 py-1 text-xs border border-neutral-700"
              title="Remove manual color/grid overrides so preset is visible"
            >
              Clear overrides
            </button>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <label className="block mb-1 opacity-80">Label</label>
              <input className="w-full rounded-md bg-neutral-800 px-2 py-1"
                value={props.label ?? ""}
                onChange={(e) => update("label", e.target.value)} />
            </div>

            <div>
              <label className="block mb-1 opacity-80">Subtitle</label>
              <input className="w-full rounded-md bg-neutral-800 px-2 py-1"
                value={props.subtitle ?? ""}
                onChange={(e) => update("subtitle", e.target.value)} />
            </div>

            <div>
              <label className="block mb-1 opacity-80">Size (px): {props.size ?? 120}</label>
              <input type="range" min={80} max={200} step={2}
                className="w-full"
                value={props.size ?? 120}
                onChange={(e) => update("size", Number(e.target.value))} />
            </div>

            <div>
              <label className="block mb-1 opacity-80">Intensity: {props.intensity ?? 2}</label>
              <input type="range" min={0} max={3} step={1}
                className="w-full"
                value={props.intensity ?? 2}
                onChange={(e) => update("intensity", Number(e.target.value) as any)} />
            </div>

            <div className="mt-4 border-t border-neutral-800 pt-3">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox"
                  checked={!!props.grid?.show}
                  onChange={(e) => updateNested("grid", "show", e.target.checked)} />
                <span>Show grid</span>
              </label>

              <div className="mt-3">
                <label className="block mb-1 opacity-80">
                  Grid cell (px): {props.grid?.cell ?? 24}
                </label>
                <input type="range" min={12} max={48} step={2} className="w-full"
                  value={props.grid?.cell ?? 24}
                  onChange={(e) => updateNested("grid", "cell", Number(e.target.value))} />
              </div>

              <div className="mt-2 grid grid-cols-1 gap-3">
                <ColorAlphaField
                  label="Grid stroke"
                  value={props.grid?.stroke ?? "rgba(0,0,0,0.12)"}
                  onChange={(css) => updateNested("grid", "stroke", css)}
                />
                <ColorAlphaField
                  label="Grid background"
                  value={props.grid?.color ?? "transparent"}
                  allowTransparent
                  onChange={(css) => updateNested("grid", "color", css)}
                />
              </div>
            </div>

            <div className="mt-4 border-t border-neutral-800 pt-3">
              <h3 className="font-medium mb-2">Performance</h3>
              <label className="block mb-2">
                <input type="checkbox" className="mr-2"
                  checked={props.perf?.rafDrive !== false}
                  onChange={(e) => updateNested("perf", "rafDrive", e.target.checked)} />
                rAF drive pointer → springs
              </label>
              <label className="block mb-2">
                <input type="checkbox" className="mr-2"
                  checked={props.perf?.hoverJitter !== false}
                  onChange={(e) => updateNested("perf", "hoverJitter", e.target.checked)} />
                Hover jitter (letter-spacing wobble)
              </label>
              <label className="block mb-2">
                <input type="checkbox" className="mr-2"
                  checked={!!props.grid?.animate}
                  onChange={(e) => updateNested("grid", "animate", e.target.checked)} />
                Animate grid (parallax/skew)
              </label>
              <label className="block mb-2">
                <input type="checkbox" className="mr-2"
                  checked={props.perf?.mobile3dTilt === true}
                  onChange={(e) => updateNested("perf", "mobile3dTilt", e.target.checked)} />
                Allow 3D tilt on mobile
              </label>
              <label className="block">
                <input type="checkbox" className="mr-2"
                  checked={showFps}
                  onChange={(e) => setShowFps(e.target.checked)} />
                Show FPS badge
              </label>
            </div>

            <div className="mt-4 border-t border-neutral-800 pt-3">
              <h3 className="font-medium mb-2">Theme (clickable)</h3>
              <div className="grid grid-cols-2 gap-3">
                <ColorField
                  label="colors.bg"
                  value={props.colors?.bg ?? "#F04B4B"}
                  onChange={(hex) => updateNested("colors", "bg", hex)}
                />
                <ColorField
                  label="colors.circle"
                  value={props.colors?.circle ?? "#1A1A1A"}
                  onChange={(hex) => updateNested("colors", "circle", hex)}
                />
                <ColorField
                  label="colors.text"
                  value={props.colors?.text ?? "#FFFFFF"}
                  onChange={(hex) => updateNested("colors", "text", hex)}
                />
                <ColorField
                  label="colors.accent"
                  value={props.colors?.accent ?? "#F04B4B"}
                  onChange={(hex) => updateNested("colors", "accent", hex)}
                />
              </div>
            </div>

            <div className="mt-4 border-t border-neutral-800 pt-3">
              <h3 className="font-medium mb-2">Motion</h3>
              <label className="block mb-2 text-sm">
                Mode
                <select
                  className="ml-2 rounded bg-neutral-800 px-2 py-1 border border-neutral-700"
                  value={props.perf?.motionMode ?? "harmonic"}
                  onChange={(e)=>updateNested("perf" as any,"motionMode" as any,e.target.value)}
                >
                  <option value="harmonic">harmonic</option>
                  <option value="elastic">elastic</option>
                  <option value="sticky">sticky</option>
                  <option value="inertial">inertial</option>
                </select>
              </label>
            </div>

            <div className="mt-4 border-t border-neutral-800 pt-3">
              <h3 className="font-medium mb-2">Grid Type</h3>
              <select
                className="rounded bg-neutral-800 px-2 py-1 border border-neutral-700"
                value={props.grid?.type ?? "square"}
                onChange={(e)=>updateNested("grid" as any,"type" as any,e.target.value)}
              >
                <option value="square">square</option>
                <option value="iso">iso</option>
                <option value="polar">polar</option>
              </select>
            </div>

            <div className="mt-4 border-t border-neutral-800 pt-3">
              <h3 className="font-medium mb-2">FX</h3>
              <label className="block text-sm mb-1">
                <input type="checkbox" className="mr-2"
                  checked={!!props.fx?.sheen}
                  onChange={(e)=>updateNested("fx" as any,"sheen" as any,e.target.checked)} />
                Sheen
              </label>
              <label className="block text-sm mb-1">
                Halo intensity
                <input type="range" min={0} max={2} step={1} className="ml-2 align-middle"
                  value={(props.fx?.halo ?? 1) as number}
                  onChange={(e)=>updateNested("fx" as any,"halo" as any, Number(e.target.value))}/>
              </label>
              <label className="block text-sm mb-1">
                <input type="checkbox" className="mr-2"
                  checked={!!props.fx?.lens}
                  onChange={(e)=>updateNested("fx" as any,"lens" as any,e.target.checked)} />
                Lens warp
              </label>
              <label className="block text-sm">
                Perimeter text
                <input className="w-full rounded-md bg-neutral-800 px-2 py-1 mt-1"
                  value={props.fx?.perimeterText ?? ""}
                  onChange={(e)=>updateNested("fx" as any,"perimeterText" as any,e.target.value)} />
              </label>
            </div>

            <div className="mt-4 border-t border-neutral-800 pt-3">
              <h3 className="font-medium mb-2">Activation</h3>
              <label className="block text-sm mb-1">
                Hold to activate (ms): {props.holdToActivateMs ?? 0}
                <input type="range" min={0} max={900} step={50} className="w-full"
                  value={props.holdToActivateMs ?? 0}
                  onChange={(e)=>update("holdToActivateMs", Number(e.target.value))}/>
              </label>
              <label className="block text-sm">
                <input type="checkbox" className="mr-2"
                  checked={!!props.adaptiveContrast}
                  onChange={(e)=>update("adaptiveContrast", e.target.checked)} />
                Adaptive contrast
              </label>
              <label className="block text-sm">
                <input type="checkbox" className="mr-2"
                  checked={!!props.demoPose}
                  onChange={(e)=>update("demoPose", e.target.checked)} />
                Demo pose (centered hover)
              </label>
            </div>

            <div className="mt-4 border-t border-neutral-800 pt-3">
              <h3 className="font-medium mb-2">Focus & Shadow</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <label className="flex items-center gap-2">
                  <span>Focus</span>
                  <select
                    className="ml-auto rounded bg-neutral-800 px-2 py-1 border border-neutral-700"
                    value={props.focusMode ?? "ring"}
                    onChange={(e) => update("focusMode", e.target.value as any)}
                  >
                    <option value="ring">ring</option>
                    <option value="glow">glow</option>
                    <option value="outline">outline</option>
                  </select>
                </label>
                <label className="flex items-center gap-2">
                  <span>Shadow</span>
                  <select
                    className="ml-auto rounded bg-neutral-800 px-2 py-1 border border-neutral-700"
                    value={props.shadow ?? "none"}
                    onChange={(e) => update("shadow", e.target.value as any)}
                  >
                    <option value="none">none</option>
                    <option value="soft">soft</option>
                    <option value="glow">glow</option>
                  </select>
                </label>
              </div>
            </div>

            {/* ===== Transition / Wipe ===== */}
            <div className="mt-4 border-t border-neutral-800 pt-3">
              <h3 className="font-medium mb-2">Wipe Transition</h3>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={props.transitionOnActivate !== false}
                  onChange={(e)=>update("transitionOnActivate", e.target.checked)}
                />
                Play pond-ripple wipe on activate
              </label>
              <div className="mt-3">
                <label className="block mb-1 opacity-80 text-sm">
                  Wipe duration (ms): {props.expandDurationMs ?? 520}
                </label>
                <input
                  type="range" min={360} max={900} step={10}
                  className="w-full"
                  value={props.expandDurationMs ?? 520}
                  onChange={(e)=>update("expandDurationMs", Number(e.target.value))}
                />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <label className="flex items-center gap-2">
                  Ripple color uses accent
                  <input
                    type="checkbox"
                    className="ml-auto"
                    checked={props.rippleColor === undefined}
                    onChange={(e)=>update("rippleColor", e.target.checked ? undefined : (props.colors?.accent ?? "#00E5FF"))}
                  />
                </label>
                <div className="flex items-center justify-between gap-2">
                  <span>Ripple color</span>
                  <input
                    type="color"
                    aria-label="Ripple color"
                    className="h-7 w-9 rounded border border-neutral-700 bg-transparent"
                    disabled={props.rippleColor === undefined}
                    value={parseCssColor(props.rippleColor ?? props.colors?.accent ?? "#00E5FF").hex}
                    onChange={(e)=>update("rippleColor", e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* ===== Pond Ripple Options ===== */}
            <div className="mt-4 border-t border-neutral-800 pt-3">
              <h3 className="font-medium mb-2">Ripple (pond) Options</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <label className="block">
                  Waves: {props.transitionRipple?.count ?? 3}
                  <input type="range" min={0} max={3} step={1}
                    className="w-full"
                    value={props.transitionRipple?.count ?? 3}
                    onChange={(e)=>setProps(p=>({ ...p, transitionRipple: { ...(p.transitionRipple||{}), count: Number(e.target.value) as any } }))}
                  />
                </label>
                <label className="block">
                  Interval (ms): {props.transitionRipple?.intervalMs ?? 120}
                  <input type="range" min={60} max={240} step={10}
                    className="w-full"
                    value={props.transitionRipple?.intervalMs ?? 120}
                    onChange={(e)=>setProps(p=>({ ...p, transitionRipple: { ...(p.transitionRipple||{}), intervalMs: Number(e.target.value) } }))}
                  />
                </label>
                <label className="block">
                  Band (px): {props.transitionRipple?.bandPx ?? 2}
                  <input type="range" min={1} max={6} step={1}
                    className="w-full"
                    value={props.transitionRipple?.bandPx ?? 2}
                    onChange={(e)=>setProps(p=>({ ...p, transitionRipple: { ...(p.transitionRipple||{}), bandPx: Number(e.target.value) } }))}
                  />
                </label>
                <label className="block">
                  Blur (px): {props.transitionRipple?.blurPx ?? 12}
                  <input type="range" min={0} max={24} step={1}
                    className="w-full"
                    value={props.transitionRipple?.blurPx ?? 12}
                    onChange={(e)=>setProps(p=>({ ...p, transitionRipple: { ...(p.transitionRipple||{}), blurPx: Number(e.target.value) } }))}
                  />
                </label>
                <div className="flex items-center justify-between gap-2">
                  <span>Wave color</span>
                  <input
                    type="color"
                    aria-label="Wave color"
                    className="h-7 w-9 rounded border border-neutral-700 bg-transparent"
                    value={parseCssColor(props.transitionRipple?.color || props.rippleColor || props.colors?.accent || "#00E5FF").hex}
                    onChange={(e)=>setProps(p=>({ ...p, transitionRipple: { ...(p.transitionRipple||{}), color: e.target.value } }))}
                  />
                </div>
                <label className="block">
                  Wave alpha: {Math.round(((props.transitionRipple?.alpha ?? 0.45) * 100))}
                  <input type="range" min={10} max={100} step={5}
                    className="w-full"
                    value={Math.round((props.transitionRipple?.alpha ?? 0.45) * 100)}
                    onChange={(e)=>setProps(p=>({ ...p, transitionRipple: { ...(p.transitionRipple||{}), alpha: Number(e.target.value)/100 } }))}
                  />
                </label>
              </div>
            </div>

            {/* ===== Transition Slot (preview content) ===== */}
            <div className="mt-4 border-t border-neutral-800 pt-3">
              <h3 className="font-medium mb-2">Transition Slot (preview)</h3>
              <div className="grid grid-cols-4 gap-2">
                {(["none","card","sunset","noir"] as const).map(k => (
                  <button key={k}
                    onClick={()=>setSlotKind(k)}
                    className={`rounded-md px-2 py-1 text-sm border border-neutral-700 hover:border-neutral-500 ${slotKind===k ? "bg-neutral-800" : "bg-neutral-900"}`}>
                    {k}
                  </button>
                ))}
              </div>
              {prefersReduced && (
                <p className="mt-2 text-xs opacity-70">
                  Reduced motion is ON — wipe will be skipped.
                </p>
              )}
            </div>

            <div className="mt-4 border-t border-neutral-800 pt-3">
              <button
                onClick={() => alert("onActivate() fired")}
                className="w-full rounded-md bg-neutral-200 text-neutral-900 py-2 font-medium hover:bg-white"
              >
                Test onActivate
              </button>
            </div>
          </div>
        </section>

        {/* Preview */}
        <section className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-4">
          <div className="aspect-[16/9] sm:aspect-square">
            <ContactHover
              {...props}
              onActivate={() => alert("onActivate() fired")}
            />
          </div>
          <p className="mt-3 text-xs opacity-70">
            Tip: move the pointer around the circle; Tab to focus; Enter/Space to activate.
            Enable "Reduce Motion" in your OS to test the a11y fallback.
          </p>
        </section>
      </div>
      <FpsBadge show={showFps} />
    </div>
  );
}