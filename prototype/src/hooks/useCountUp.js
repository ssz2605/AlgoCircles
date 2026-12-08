import { useEffect, useState } from 'react';

/** Animates a number from `from` to `to` with an ease-out curve. */
export default function useCountUp(to, { from = 0, duration = 1800, delay = 300 } = {}) {
  const [value, setValue] = useState(from);
  useEffect(() => {
    setValue(from);
    let raf;
    let startTs;
    const timer = setTimeout(() => {
      const tick = (ts) => {
        if (startTs === undefined) startTs = ts;
        const p = Math.min((ts - startTs) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        setValue(from + (to - from) * eased);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [to, from, duration, delay]);
  return Math.round(value);
}
