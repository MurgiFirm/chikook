import { useEffect, useState } from 'react';

/** For something that can't be undone: the first tap asks, a second within 3 seconds does it. */
export function useConfirmTap(action: () => void) {
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (!asking) return;
    const id = setTimeout(() => setAsking(false), 3000);
    return () => clearTimeout(id);
  }, [asking]);
  const tap = () => {
    if (asking) action();
    setAsking(!asking);
  };
  return [asking, tap] as const;
}
