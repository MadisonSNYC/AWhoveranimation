# ContactHover Component Demo

A React component showcasing advanced hover animations with magnetic effects, circular wipe transitions, and pond ripple effects.

## Features

- **Magnetic Hover Effects** - Button follows cursor with spring-based animations
- **Circular Wipe Transitions** - Smooth expanding circle transitions with ripple effects
- **Accessibility First** - Respects `prefers-reduced-motion`, keyboard navigation, ARIA support
- **Performance Optimized** - Transform-only animations, no layout shifts
- **Highly Customizable** - Themes, colors, grid patterns, visual effects

## Quick Start

```bash
npm install
npm run dev
```

## Development Commands

```bash
npm run build      # Build for production
npm run test       # Run tests
npm run test:watch # Run tests in watch mode
npm run typecheck  # TypeScript type checking
npm run lint       # Lint code
npm run fmt        # Format code with Prettier
```

## Basic Usage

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

## Advanced Configuration

### Transition Effects
```tsx
<ContactHover
  // Circular wipe transition with pond ripples
  transitionOnActivate={true}
  expandDurationMs={520}
  transitionRipple={{
    count: 3,
    intervalMs: 120,
    bandPx: 2,
    blurPx: 12,
    color: "rgba(255,255,255,0.5)",
    alpha: 0.45
  }}
  transitionSlot={<div>Custom transition content</div>}
  onActivate={() => handleNavigation()}
/>
```

### Visual Effects
```tsx
<ContactHover
  fx={{
    sheen: true,        // Animated light reflection
    halo: 2,           // Glowing border (0-2 intensity)
    lens: false,       // Lens distortion effect
    perimeterText: "CLICK ME" // Text around circle
  }}
  shadow="glow"        // "none" | "soft" | "glow"
  focusMode="ring"     // "ring" | "glow" | "outline"
/>
```

### Performance Options
```tsx
<ContactHover
  perf={{
    rafDrive: true,           // Use requestAnimationFrame
    hoverJitter: true,        // Subtle movement variations
    mobile3dTilt: false,      // 3D tilt on mobile
    motionMode: "harmonic"    // "harmonic" | "elastic" | "sticky" | "inertial"
  }}
/>
```

## Architecture

### Core Components

- **ContactHover** - Main component with magnetic effects and transitions
- **CircleWipe** - Portal-based circular transition overlay
- **TransitionProvider** - Context for managing transition state

### Key Hooks

- **useMagnetics** - Handles pointer-following spring animations
- **useCircleWipe** - Manages circular wipe transition state

### Design Principles

- **Transform-only animations** - No layout shifts for optimal performance
- **Accessibility compliance** - Respects motion preferences and supports keyboard navigation
- **Modular architecture** - Composable effects and customizable themes
- **Type safety** - Full TypeScript coverage with strict configuration

## Tech Stack

- React 19 + TypeScript
- Framer Motion for animations
- Tailwind CSS for styling
- Vite for development and building
- Vitest for testing
- ESLint + Prettier for code quality

## Browser Support

Modern browsers supporting CSS transforms, custom properties, and ES2020 features. Gracefully degrades for reduced motion preferences.