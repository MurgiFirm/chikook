import React from 'react';
import { useT } from '../i18n';
import { useUndo } from '../undo';

/** Offers back a timer that was just lost. */
const UndoSnack: React.FC = () => {
  const { t } = useT();
  const offer = useUndo((s) => s.offer);
  return (
    <div role="status">
      {offer && (
        <p className="snack">
          {t(offer.words)}
          <button type="button" onClick={offer.undo}>{t('undo')}</button>
        </p>
      )}
    </div>
  );
};

export default UndoSnack;
