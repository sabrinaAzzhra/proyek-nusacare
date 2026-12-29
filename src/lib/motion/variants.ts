import { type Transition, type Variants } from "framer-motion";

/**
 * NusaCare Standard Transitions according to Design System:
 * - Default interaction: 150–220ms with cubic-bezier(0.22, 1, 0.36, 1)
 * - Large transitions: 280–450ms
 * - Marker pulse: 1.8–2.4s infinite
 */

export const standardEase = [0.22, 1, 0.36, 1] as const;

export const standardTransition: Transition = {
  duration: 0.2, // 200ms
  ease: standardEase,
};

export const largeTransition: Transition = {
  duration: 0.35, // 350ms
  ease: standardEase,
};

export const springTransition: Transition = {
  type: "spring",
  damping: 28,
  stiffness: 300,
  mass: 0.8,
};

// Modal Animation Variants
export const modalOverlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

export const modalContentVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 8 },
  visible: { opacity: 1, scale: 1, y: 0, transition: standardTransition },
  exit: { opacity: 0, scale: 0.96, y: 4, transition: { duration: 0.15 } },
};

// Drawer (Slide from Right)
export const drawerVariants: Variants = {
  hidden: { x: "100%", opacity: 0.8 },
  visible: { x: 0, opacity: 1, transition: largeTransition },
  exit: { x: "100%", opacity: 0.8, transition: { duration: 0.25, ease: standardEase } },
};

// Bottom Sheet (Slide from Bottom)
export const bottomSheetVariants: Variants = {
  hidden: { y: "100%", opacity: 0 },
  visible: { y: 0, opacity: 1, transition: springTransition },
  exit: { y: "100%", opacity: 0, transition: { duration: 0.2, ease: standardEase } },
};

// Tooltip / Dropdown Menu
export const dropdownVariants: Variants = {
  hidden: { opacity: 0, y: -4, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: standardTransition },
  exit: { opacity: 0, y: -4, scale: 0.97, transition: { duration: 0.12 } },
};

// Toast Variants
export const toastVariants: Variants = {
  hidden: { opacity: 0, y: -16, scale: 0.9 },
  visible: { opacity: 1, y: 0, scale: 1, transition: standardTransition },
  exit: { opacity: 0, scale: 0.9, transition: { duration: 0.15 } },
};

// Subtle Logo Floating Animation for Loading Screen
export const floatVariants: Variants = {
  initial: { y: 0 },
  animate: {
    y: [-3, 3, -3],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};
