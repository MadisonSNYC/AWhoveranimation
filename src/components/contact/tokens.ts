export type IntensityLevel = 0 | 1 | 2 | 3;
export type MotionMode = "harmonic" | "elastic" | "sticky" | "inertial";

export const SPRING = { type: "spring", stiffness: 220, damping: 18, mass: 0.7 } as const;
export const EASE_OUT_QUART = [0.25, 0.9, 0.25, 1] as const;
export const EASE_OUT_CUBIC = [0.22, 0.61, 0.36, 1] as const;

export type IntensitySpec = {
  maxTilt: number;            // deg or px-equiv
  maxScale: number;           // e.g., 1.05
  maxLetterSpacing: number;   // em
};

export const INTENSITY: Record<IntensityLevel, IntensitySpec> = {
  0: { maxTilt: 0, maxScale: 1.0,  maxLetterSpacing: 0     },
  1: { maxTilt: 2, maxScale: 1.02, maxLetterSpacing: 0.005 },
  2: { maxTilt: 4, maxScale: 1.05, maxLetterSpacing: 0.01  },
  3: { maxTilt: 8, maxScale: 1.10, maxLetterSpacing: 0.02  }
};

// Motion modes — tweak feel without code changes elsewhere
export function springFor(mode: MotionMode) {
  switch (mode) {
    case "elastic":  return { type: "spring", stiffness: 260, damping: 12, mass: 0.6 };
    case "sticky":   return { type: "spring", stiffness: 340, damping: 22, mass: 0.8 };
    case "inertial": return { type: "spring", stiffness: 200, damping: 14, mass: 0.75 };
    default:         return { type: "spring", stiffness: 220, damping: 18, mass: 0.7 }; // harmonic
  }
}

// Non-linear response curves (distance in [0,1] → gain in [0,1])
export const curves = {
  easeOutQuad:  (t: number) => 1 - (1 - t) * (1 - t),
  easeOutCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  easeInOutSine:(t: number) => 0.5 * (1 - Math.cos(Math.PI * t))
};

export function mapByCurve(
  dist01: number,
  caps: IntensitySpec,
  which: keyof IntensitySpec,
  curve: (t: number) => number = curves.easeOutCubic
): number {
  const g = curve(Math.min(1, Math.max(0, dist01)));
  const cap = caps[which];
  if (which === "maxScale") return 1 + (cap - 1) * g;
  return cap * g;
}

// Luminance & contrast helpers for adaptive text color
export function parseColorToRGB(s: string): { r:number; g:number; b:number; a:number } {
  const str = s.trim().toLowerCase();
  if (str === "transparent") return { r:0,g:0,b:0,a:0 };
  if (str.startsWith("#")) {
    let h = str.slice(1);
    if (h.length===3) h = h.split("").map(c=>c+c).join("");
    const n = parseInt(h,16);
    return { r:(n>>16)&255, g:(n>>8)&255, b:n&255, a:1 };
  }
  const m = str.match(/^rgba?\(([^)]+)\)$/);
  if (m) {
    const p = m[1].split(",").map(x=>x.trim());
    const r = Number(p[0]), g = Number(p[1]), b = Number(p[2]);
    const a = p[3]!==undefined ? Math.max(0,Math.min(1,Number(p[3]))) : 1;
    return { r, g, b, a };
  }
  return { r:0,g:0,b:0,a:1 };
}
export function relativeLuminance({r,g,b}:{r:number;g:number;b:number}) {
  const toLin = (v:number)=> {
    v/=255; return v<=0.03928? v/12.92 : Math.pow((v+0.055)/1.055,2.4);
  };
  const R=toLin(r), G=toLin(g), B=toLin(b);
  return 0.2126*R + 0.7152*G + 0.0722*B;
}
export function autoTextOn(bg:string) {
  const {r,g,b} = parseColorToRGB(bg);
  const L = relativeLuminance({r,g,b});
  // threshold ~ mid; favor white for mid/dark backgrounds
  return L > 0.45 ? "#000000" : "#FFFFFF";
}