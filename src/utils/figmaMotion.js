// Exact Figma Prototype transition presets extracted from Taskly Figma file:

// Figma EASE_OUT (cubic ease-out)
export const FIGMA_EASE_OUT = [0, 0, 0.58, 1];

// Smooth cubic-bezier easing for content & micro-transitions
export const EASE_SMOOTH = [0.4, 0, 0.2, 1];

// Figma SLOW spring preset (1250.1ms, overdamped / zero bounce)
export const FIGMA_SPRING_SLOW_1250 = {
  type: 'spring',
  duration: 1.25,
  bounce: 0,
};

// Figma SLOW spring preset with 833.4ms duration (Atur Jadwal & Tambah Subtugas overlays)
export const FIGMA_SPRING_SLOW_833 = {
  type: 'spring',
  duration: 0.8334,
  bounce: 0,
};

// Figma QUICK spring preset (mass: 1, stiffness: 300, damping: 20 -> ~744ms)
export const FIGMA_SPRING_QUICK = {
  type: 'spring',
  mass: 1,
  stiffness: 300,
  damping: 20,
};

// Symmetric open & close transitions for bottom sheets, backdrops, and centered popups
export const SHEET_TRANSITION = {
  duration: 0.32,
  ease: EASE_SMOOTH,
};

export const OVERLAY_TRANSITION = {
  duration: 0.28,
  ease: FIGMA_EASE_OUT,
};

export const POPUP_TRANSITION = {
  duration: 0.22,
  ease: EASE_SMOOTH,
};

export const INSTANT_TRANSITION = {
  duration: 0,
};

// Drag-down dismissal thresholds for mobile bottom sheets
export const SHEET_DRAG_CLOSE_OFFSET = 100;
export const SHEET_DRAG_CLOSE_VELOCITY = 500;
