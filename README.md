# ContactHover Demo

## Run
```bash
npm i
npm run dev
```

## Usage
```tsx
import { ContactHover } from "./components/contact";

<ContactHover
  label="CONTACT"
  subtitle="Say hello"
  size={120}
  intensity={2}
  grid={{ show: true, cell: 24, stroke: "rgba(0,0,0,0.12)", color: "transparent" }}
  colors={{ bg: "#F04B4B", circle: "#1A1A1A", text: "#FFFFFF", accent: "#F04B4B" }}
  onActivate={() => console.log("activate")}
  ariaLabel="Open contact"
/>
```

## Notes
- Transform-only animations (no layout shift).
- Respects prefers-reduced-motion.
- Keyboard parity: focus ring; Enter/Space triggers.