import * as React from "react";

export function useFpsMeter(enabled = false) {
  const [fps, setFps] = React.useState(60);
  React.useEffect(() => {
    if (!enabled) return;
    let raf = 0, last = performance.now(), frames = 0, acc = 0;
    const tick = (t: number) => {
      const dt = t - last; last = t; frames++; acc += dt;
      if (acc >= 500) { // update twice per second
        setFps(Math.round((frames / acc) * 1000));
        frames = 0; acc = 0;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [enabled]);
  return fps;
}

export function FpsBadge({ show }: { show?: boolean }) {
  const fps = useFpsMeter(!!show);
  if (!show) return null;
  return (
    <div style={{
      position: "fixed", bottom: 12, right: 12, zIndex: 50,
      padding: "6px 10px", borderRadius: 8,
      background: "rgba(0,0,0,0.6)", color: "white",
      fontSize: 12, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
      pointerEvents: "none"
    }}>
      {fps} FPS
    </div>
  );
}