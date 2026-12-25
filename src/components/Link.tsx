import React from 'react';
import { navigate } from '../router';

/** A real link (open in a new tab, copy it) that moves between pages without a reload. */
const Link: React.FC<React.ComponentProps<'a'> & { href: string; go?: () => void }> = ({ go, onClick, ...props }) => (
  <a
    {...props}
    onClick={(e) => {
      onClick?.(e);
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (go) go();
      else navigate(props.href);
    }}
  />
);

export default Link;
