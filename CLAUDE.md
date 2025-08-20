# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `npm run dev` - Start development server with Vite
- `npm run build` - Build for production (TypeScript compilation + Vite build)
- `npm run preview` - Preview production build
- `npm run test` - Run tests with Vitest
- `npm run test:watch` - Run tests in watch mode
- `npm run typecheck` - Type checking with TypeScript (no emit)
- `npm run lint` - Lint code with ESLint
- `npm run fmt` - Format code with Prettier

## Architecture

This is a React + TypeScript demo application showcasing a `ContactHover` component with sophisticated animation effects.

### Core Component: ContactHover

Located in `src/components/contact/ContactHover.tsx`, this is the main component featuring:

- **Magnetic hover effects** via `useMagnetics` hook - creates pointer-following animations
- **Framer Motion animations** - transform-only animations respecting `prefers-reduced-motion`
- **Circular wipe transitions** - pond ripple effect during activation via `useCircleWipe`
- **Configurable theming** - colors, grid patterns, visual effects
- **Accessibility support** - ARIA labels, keyboard navigation, focus states

### Key Supporting Files

- `src/components/contact/useMagnetics.ts` - Custom hook for pointer-following spring animations
- `src/components/contact/presets.ts` - Theme presets and color resolution
- `src/components/contact/tokens.ts` - Type definitions and utility functions
- `src/transition/CircleWipe.tsx` - Portal-based circular wipe transition with ripple effects
- `src/transition/TransitionProvider.tsx` - Context provider for transition state management

### Component Organization

The ContactHover component exports are centralized through `src/components/contact/index.ts`. The main app renders `ContactDemo` route which showcases the component.

### Technology Stack

- **React 19** - Latest React with concurrent features
- **TypeScript** - Strict typing throughout
- **Framer Motion** - Animation library for smooth transforms and springs
- **Tailwind CSS** - Utility-first CSS framework
- **Vite** - Build tool and dev server
- **Vitest** - Unit testing framework
- **ESLint + Prettier** - Code quality and formatting

### Performance Considerations

- Uses `transform` properties exclusively for animations (no layout thrashing)
- Respects `prefers-reduced-motion` for accessibility
- RAF-driven magnetics with optional performance settings
- CSS containment with `contain: layout paint size`

### Development Notes

- All animations are transform-based to avoid layout shifts
- The component uses CSS custom properties for theming
- TypeScript is configured with strict settings
- Tests are set up with Testing Library and jsdom environment