import React from 'react';
import { motion } from 'framer-motion';
import { useSteps } from '../store/cookingStore';

const ProgressBar: React.FC = () => {
  const steps = useSteps();

  const completedCount = steps.filter((s) => s.completed).length;
  const totalCount = steps.length;
  const percentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="progress-section">
      {/* M3 Label row */}
      <div className="progress-header">
        <h2>Cooking Progress</h2>
        <span className="progress-count">{completedCount} / {totalCount}</span>
      </div>

      {/* M3 Linear Progress Indicator */}
      <div className="progress-bar-container" role="progressbar" aria-label="Cooking progress" aria-valuetext={`${completedCount} of ${totalCount} steps`} aria-valuenow={Math.round(percentage)} aria-valuemin={0} aria-valuemax={100}>
        <motion.div
          className="progress-bar-fill"
          initial={false}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: [0.2, 0, 0, 1] }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
