/** Not all of these are in the DOM types yet. */
interface AlertOptions extends NotificationOptions {
  renotify?: boolean;
  requireInteraction?: boolean;
  vibrate?: number[];
}

const fallback = new Map<string, Notification>();

/**
 * Shows a notification through the service worker, which is the only way
 * Android allows. Falls back to the page's own where there is no worker.
 */
export async function notify(title: string, options: AlertOptions & { tag: string }) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  // Sound again if the same timer rings twice, and stay until it is answered.
  const alert: AlertOptions = { ...options, renotify: true, requireInteraction: true, vibrate: [400, 200, 400] };
  try {
    const worker = await navigator.serviceWorker?.getRegistration();
    if (worker) await worker.showNotification(title, alert);
    else fallback.set(options.tag, new Notification(title, alert));
  } catch {
    // The alarm on screen still rings.
  }
}

/** Takes the alert away once the timer was answered in the app. */
export async function clearNotification(tag: string) {
  fallback.get(tag)?.close();
  fallback.delete(tag);
  try {
    const worker = await navigator.serviceWorker?.getRegistration();
    (await worker?.getNotifications({ tag }))?.forEach((n) => n.close());
  } catch {
    // Nothing to take away.
  }
}
