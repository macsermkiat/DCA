import { useEffect, useState } from "react";

// Debounce a rapidly-changing value. Used so the screen-reader live region
// announces a SETTLED net-benefit value (~300ms after the slider stops) rather
// than a flood of intermediate numbers while dragging.
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
