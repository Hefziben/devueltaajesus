import { registerSW } from 'virtual:pwa-register';

let initialized = false;

/**
 * Registers the PWA Service Worker and aggressively checks for new builds
 * every time the app is opened, resumed from background (visibilitychange),
 * focused, or regains connectivity.
 */
export function initPwaAutoUpdate(onUpdating?: () => void): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  let swRegistration: ServiceWorkerRegistration | undefined;
  let reloading = false;

  const checkForUpdates = () => {
    if (!swRegistration) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    void swRegistration.update().catch(() => {
      // Ignore transient network errors when offline
    });
  };

  const updateSW = registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      swRegistration = registration;
      // Check immediately upon opening the app
      checkForUpdates();
    },
    onNeedRefresh() {
      onUpdating?.();
      void updateSW(true);
    },
  });

  // When a new Service Worker takes control, reload once to show the latest build
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloading) return;
      reloading = true;
      onUpdating?.();
      window.location.reload();
    });
  }

  // Check for changes every time the user returns to the PWA on Android/desktop
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkForUpdates();
    }
  });

  window.addEventListener('focus', checkForUpdates);
  window.addEventListener('online', checkForUpdates);
}
