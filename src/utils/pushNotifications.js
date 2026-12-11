import { apiClient } from '../api/apiClient';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function isPushSupported() {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export function getPushPermission() {
  if (!isPushSupported()) return 'unsupported';
  return Notification.permission; // 'default' | 'granted' | 'denied'
}

export async function subscribeToPushNotifications(activeUser, { sendTest = false } = {}) {
  if (!isPushSupported()) {
    throw new Error('Push notifications are not supported on this browser. On iPhone, tap Share → Add to Home Screen first.');
  }

  const permission = Notification.permission === 'granted'
    ? 'granted'
    : await Notification.requestPermission();

  if (permission !== 'granted') {
    throw new Error('Notification permission was not granted.');
  }

  const reg = await navigator.serviceWorker.register('/sw.js');
  await navigator.serviceWorker.ready;

  const keyRes = await apiClient.get('/push/vapid-public-key');
  const publicKey = keyRes?.publicKey;
  if (!publicKey) {
    throw new Error('Missing VAPID public key from server.');
  }

  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey)
    });
  }

  const userId = activeUser?.id || 'usr-default';
  const userName = activeUser?.name || '';
  await apiClient.post('/push/subscribe', {
    userId,
    userName,
    subscription: sub.toJSON()
  });

  if (sendTest) {
    await apiClient.post('/push/test', { userId }).catch(() => {});
  }

  return { success: true, permission: 'granted' };
}

export async function syncExistingPushSubscription(activeUser) {
  try {
    if (!isPushSupported() || Notification.permission !== 'granted' || !activeUser?.id) return;
    await subscribeToPushNotifications(activeUser, { sendTest: false });
  } catch (_) {
    // Silent background sync
  }
}
