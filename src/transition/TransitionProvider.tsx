import * as React from "react";
import { CircleWipeOverlay } from "./CircleWipe";
import type { CircleWipeAPI } from "./CircleWipe";

type Ctx = { circle: CircleWipeAPI };
const TransitionCtx = React.createContext<Ctx | null>(null);

export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<Parameters<typeof CircleWipeOverlay>[0]["state"]>(null);

  const api: CircleWipeAPI = React.useMemo(() => ({
    start: (opts) => setState({
      playing: true,
      cx: opts.cx, cy: opts.cy,
      bg: opts.bg ?? "#000",
      renderNext: opts.renderNext,
      durationMs: opts.durationMs ?? 600,
      fadeMs: opts.fadeMs ?? 180,
      ripple: opts.ripple,
      onCommit: opts.onCommit
    })
  }), []);

  return (
    <TransitionCtx.Provider value={{ circle: api }}>
      {children}
      <CircleWipeOverlay state={state} onFinish={() => setState(null)} />
    </TransitionCtx.Provider>
  );
}

export function useCircleWipe() {
  const ctx = React.useContext(TransitionCtx);
  if (!ctx) throw new Error("useCircleWipe must be used within <TransitionProvider>");
  return ctx.circle;
}