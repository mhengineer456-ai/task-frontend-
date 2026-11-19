/**
 * Enterprise Client Device Fingerprinting Utility
 * Generates a persistent browser device signature and readable device name
 * for real-time unauthorized device login detection.
 */

function generateUUID() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'dev-' + Math.random().toString(36).substring(2, 15) + '-' + Date.now().toString(36);
}

function parseDeviceName() {
  if (typeof navigator === 'undefined') return 'Enterprise Workstation';

  const ua = navigator.userAgent || '';
  let os = 'Unknown OS';
  if (/Windows NT 10.0/i.test(ua)) os = 'Windows 10/11';
  else if (/Windows NT 6.3/i.test(ua)) os = 'Windows 8.1';
  else if (/Windows NT 6.1/i.test(ua)) os = 'Windows 7';
  else if (/Macintosh|Mac OS X/i.test(ua)) os = 'macOS';
  else if (/Android/i.test(ua)) os = 'Android Device';
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS Device';
  else if (/Linux/i.test(ua)) os = 'Linux';

  let browser = 'Browser';
  if (/Edg\//i.test(ua)) browser = 'Microsoft Edge';
  else if (/Chrome\//i.test(ua)) browser = 'Google Chrome';
  else if (/Firefox\//i.test(ua)) browser = 'Mozilla Firefox';
  else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) browser = 'Apple Safari';
  else if (/Opera|OPR\//i.test(ua)) browser = 'Opera';

  const screenRes = typeof window !== 'undefined' && window.screen 
    ? `${window.screen.width}x${window.screen.height}` 
    : '';

  return `${os} • ${browser}${screenRes ? ` (${screenRes})` : ''}`;
}

export function getDeviceFingerprint() {
  try {
    const STORAGE_KEY = 'taskpulse_device_sig_v1';
    let storedId = localStorage.getItem(STORAGE_KEY);
    if (!storedId) {
      storedId = generateUUID();
      localStorage.setItem(STORAGE_KEY, storedId);
    }

    const deviceName = parseDeviceName();
    return {
      deviceFingerprint: storedId,
      deviceName
    };
  } catch (err) {
    return {
      deviceFingerprint: 'client-ephemeral-' + Date.now(),
      deviceName: 'Web Browser Workstation'
    };
  }
}
