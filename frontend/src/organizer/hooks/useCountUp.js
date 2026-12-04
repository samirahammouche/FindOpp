import { useEffect, useState } from "react";

/** KPI numbers count up from 0 (like the Overview of the design). */
export function useCountUp(target, duration = 1200, delay = 250) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!target || reduce) {
      setValue(target || 0);
      return undefined;
    }
    let frame;
    let start;
    const step = (now) => {
      start ??= now;
      const progress = Math.min((now - start) / duration, 1);
      setValue(Math.round(target * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    const timer = setTimeout(() => (frame = requestAnimationFrame(step)), delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [target, duration, delay]);

  return value;
}
