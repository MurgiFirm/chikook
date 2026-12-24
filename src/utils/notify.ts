/**
 * Shows a notification through the service worker, which is the only way
 * Android allows. Falls back to the page's own where there is no worker.
 */
export async function notify(title: string, options: NotificationOptions) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    const worker = await navigator.serviceWorker?.getRegistration();
    if (worker) await worker.showNotification(title, options);
    else new Notification(title, options);
  } catch {
    // The alarm on screen still rings.
  }
}
