// Async loader for Motion LazyMotion domMax features (layoutId + drag gestures)
export const loadMotionFeatures = () =>
  import('motion/react').then((mod) => mod.domMax);
