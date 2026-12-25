import { useEffect } from 'react';

/** Paints the phone's status bar in the colour at the top of the screen. */
export function useBarColor(selector: string, variable: string, ...changes: unknown[]) {
  useEffect(() => {
    const box = document.querySelector(selector);
    const color = box && getComputedStyle(box).getPropertyValue(variable).trim();
    if (color) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selector, variable, ...changes]);
}
