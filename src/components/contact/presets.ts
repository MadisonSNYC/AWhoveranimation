export type ContactTheme = "neon" | "noir" | "pastel" | "sunset";

type Colors = { bg: string; circle: string; text: string; accent: string };
type GridCfg = { show?: boolean; cell?: number; stroke?: string; color?: string; animate?: boolean };

export const THEMES: Record<ContactTheme, { colors: Colors; grid: GridCfg }> = {
  neon: {
    colors: { bg: "#0D0F1A", circle: "#10151F", text: "#FFFFFF", accent: "#00E5FF" },
    grid: { show: true, cell: 24, stroke: "rgba(0,229,255,0.18)", color: "transparent", animate: true }
  },
  noir: {
    colors: { bg: "#0A0A0A", circle: "#161616", text: "#FAFAFA", accent: "#9FA4E6" },
    grid: { show: true, cell: 24, stroke: "rgba(255,255,255,0.10)", color: "transparent", animate: true }
  },
  pastel: {
    colors: { bg: "#F6F1F8", circle: "#222222", text: "#FFFFFF", accent: "#FF7AA2" },
    grid: { show: true, cell: 28, stroke: "rgba(0,0,0,0.08)", color: "transparent", animate: true }
  },
  sunset: {
    colors: { bg: "#2A1733", circle: "#1A1325", text: "#FFFFFF", accent: "#F04B4B" },
    grid: { show: true, cell: 24, stroke: "rgba(240,75,75,0.18)", color: "transparent", animate: true }
  }
};

export function resolvePreset(
  theme?: ContactTheme,
  colors?: Partial<Colors>,
  grid?: Partial<GridCfg>
): { colors: Colors; grid: GridCfg } {
  const base = theme ? THEMES[theme] : null;
  const resolvedColors: Colors = {
    bg: colors?.bg ?? base?.colors.bg ?? "#F04B4B",
    circle: colors?.circle ?? base?.colors.circle ?? "#1A1A1A",
    text: colors?.text ?? base?.colors.text ?? "#FFFFFF",
    accent: colors?.accent ?? base?.colors.accent ?? "#F04B4B"
  };
  const resolvedGrid: GridCfg = {
    show: grid?.show ?? base?.grid.show ?? true,
    cell: grid?.cell ?? base?.grid.cell ?? 24,
    stroke: grid?.stroke ?? base?.grid.stroke ?? "rgba(0,0,0,0.12)",
    color: grid?.color ?? base?.grid.color ?? "transparent",
    animate: grid?.animate ?? base?.grid.animate ?? true
  };
  return { colors: resolvedColors, grid: resolvedGrid };
}