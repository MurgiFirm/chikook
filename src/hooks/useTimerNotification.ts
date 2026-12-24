import { useState } from 'react';

export const useTimerNotification = () => {
  const [permission, setPermission] = useState<NotificationPermission>(() =>
    'Notification' in window ? Notification.permission : 'default'
  );

  const requestPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    }
    return permission;
  };

  return {
    permission,
    requestPermission,
    isSupported: 'Notification' in window,
  };
};
