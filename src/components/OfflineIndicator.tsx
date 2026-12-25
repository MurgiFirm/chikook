import React, { useEffect, useState } from 'react';
import { WifiOff, Wifi } from 'lucide-react';
import { useT } from '../i18n';

/** Says so for a few seconds when the connection drops or returns. */
const OfflineIndicator: React.FC = () => {
  const { t } = useT();
  const [note, setNote] = useState<'offline' | 'online' | null>(null);

  useEffect(() => {
    let hide: ReturnType<typeof setTimeout>;
    const show = () => {
      setNote(navigator.onLine ? 'online' : 'offline');
      clearTimeout(hide);
      hide = setTimeout(() => setNote(null), 5000);
    };
    window.addEventListener('online', show);
    window.addEventListener('offline', show);
    return () => {
      clearTimeout(hide);
      window.removeEventListener('online', show);
      window.removeEventListener('offline', show);
    };
  }, []);

  // The status region stays mounted so screen readers notice what appears in it.
  return (
    <div role="status">
      {note && (
        <p className="snack">
          {note === 'online' ? <Wifi aria-hidden="true" /> : <WifiOff aria-hidden="true" />}
          {note === 'online' ? t('online') : t('offline')}
        </p>
      )}
    </div>
  );
};

export default OfflineIndicator;
