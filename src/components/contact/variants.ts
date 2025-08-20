import type { Variants } from 'framer-motion';
import { SPRING } from './tokens';

export const circleVariants: Variants = {
  idle: {
    rotateX: 0,
    rotateY: 0,
    scale: 1,
    transition: SPRING
  },
  hover: (custom: { tiltX: number; tiltY: number; scale: number }) => ({
    rotateX: custom.tiltX,
    rotateY: custom.tiltY,
    scale: custom.scale,
    transition: SPRING
  }),
  active: {
    scale: 0.95,
    transition: SPRING
  }
};

export const gridVariants: Variants = {
  idle: {
    skewX: 0,
    skewY: 0,
    x: 0,
    y: 0,
    transition: SPRING
  },
  hover: (custom: { skewX: number; skewY: number; x: number; y: number }) => ({
    skewX: custom.skewX,
    skewY: custom.skewY,
    x: custom.x,
    y: custom.y,
    transition: SPRING
  })
};

export const labelVariants: Variants = {
  idle: {
    scale: 1,
    '--ls': '0em',
    transition: SPRING
  },
  hover: (custom: { letterSpacing: number }) => ({
    scale: 1.02,
    '--ls': `${custom.letterSpacing}em`,
    transition: SPRING
  })
};

export const subtitleVariants: Variants = {
  idle: {
    opacity: 0.7,
    y: 0,
    transition: SPRING
  },
  hover: {
    opacity: 0.5,
    y: 2,
    transition: SPRING
  }
};