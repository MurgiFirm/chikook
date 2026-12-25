import React from 'react';

/** One mark per step: done, the one to do now, still to come. The words beside it say the same. */
const Progress: React.FC<{ total: number; done: boolean[]; current: number }> = ({ total, done, current }) => (
  <span className="steps-bar" aria-hidden="true">
    {Array.from({ length: total }, (_, i) => (
      <i key={i} className={i === current ? 'now' : done[i] ? 'done' : undefined} />
    ))}
  </span>
);

export default Progress;
