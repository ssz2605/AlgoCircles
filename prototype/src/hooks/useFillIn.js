import { useEffect, useState } from 'react';

/** Returns false first, then true after `delay` ms, so CSS transitions can play on mount. */
export default function useFillIn(delay = 80) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setOn(true), delay);
    return () => clearTimeout(id);
  }, [delay]);
  return on;
}
