import { Browser } from '@capacitor/browser';
import { Share } from '@capacitor/share';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Capacitor } from '@capacitor/core';
import { SITE } from './api';

const native = Capacitor.isNativePlatform();

/** Pages of our own website open inside the app (Chrome custom tab, branded black). */
export async function openSite(path: string) {
  const url = path.startsWith('http') ? path : SITE + (path.startsWith('/') ? path : '/' + path);
  if (native) await Browser.open({ url, toolbarColor: '#0b0b0c', presentationStyle: 'fullscreen' });
  else window.open(url, '_blank', 'noopener');
}

/** WhatsApp, phone calls and maps go to the phone's own apps. */
export function openExternal(url: string) {
  if (native) window.location.href = url;
  else window.open(url, '_blank', 'noopener');
}

export function whatsapp(number: string, text: string) {
  const n = (number || '').replace(/\D/g, '').replace(/^0/, '92');
  openExternal('https://wa.me/' + n + '?text=' + encodeURIComponent(text));
}

export function call(number: string) {
  openExternal('tel:' + (number || '').replace(/[^\d+]/g, ''));
}

export async function share(title: string, text: string, url: string) {
  try {
    if (native || (navigator as Navigator & { share?: unknown }).share) await Share.share({ title, text, url, dialogTitle: title });
    else await navigator.clipboard.writeText(url);
  } catch { /* user closed the share sheet */ }
}

export function tap() {
  if (native) Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined);
}
