// Talks to zarghoonjewellers.com/app-api.php. The last good answer of every GET is kept,
// so the app still opens (with yesterday's rates and pieces) when there is no internet.

export const SITE = 'https://zarghoonjewellers.com';
const API = SITE + '/app-api.php';

export type Card = {
  id: number; slug: string; sku: string; name: string; karat: string; net: number; gross: number;
  price: number; discount: number; image: string; state: 'available' | 'sold' | 'reserved'; is_new: boolean; featured: boolean;
};
export type Rate = { karat: string; gram: number; tola: number; ten_gram: number; buy_gram: number | null; date: string; updated: string };
export type Rates = { tola_grams: number; karats: Rate[]; updated_at: string };
export type Shop = {
  name: string; tagline: string; phone: string; whatsapp: string; email: string; address: string; hours: string;
  map: string; website: string; instagram: string; facebook: string; tiktok: string; reserve_hours: number;
};
export type Category = { id: number; slug: string; name: string; count: number; image: string };
export type Advice = { karat: string; mood: 'good' | 'high' | 'normal'; text: string; today: number; avg7: number; low30: number; high30: number } | null;
export type Home = {
  shop: Shop; rates: Rates; announcement: { text: string; link: string } | null;
  festival: { title: string; text: string; code: string } | null; advice: Advice;
  categories: Category[]; featured: Card[]; new: Card[]; bridal: Card[];
};
export type Product = Card & {
  images: string[]; category: { id: number; slug: string; name: string } | null; description: string; stone_weight: number;
  breakdown: { pricing: 'live' | 'fixed'; weight: number; rate: number; gold: number; making: number; stones: number; other: number; discount: number; total: number };
  fineness: string; url: string; related: Card[];
};
export type ProductList = { items: Card[]; total: number; page: number; pages: number };
export type RatesFull = { rates: Rates; history: Record<string, { d: string; g: number }[]>; advice: Advice };
export type Hallmark = {
  hallmark: string; name?: string; category?: string; karat?: string; fineness?: string; gross?: number; net?: number;
  added?: string; status?: string; photo?: string; product_url?: string; updated_at?: string;
};

export class ApiError extends Error {
  constructor(message: string, public status = 0) { super(message); }
}

const CACHE = 'zj.cache.';
let langNow = 'en';
export const setApiLang = (l: string) => { langNow = l; };
const currentLang = () => (langNow === 'ur' ? 'ur' : undefined);

function qs(params: Record<string, string | number | undefined | null>) {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') u.set(k, String(v));
  return u.toString();
}

export async function get<T>(action: string, params: Record<string, string | number | undefined | null> = {}, opts: { cache?: boolean } = {}): Promise<T & { _offline?: boolean }> {
  const url = API + '?' + qs({ action, lang: currentLang(), ...params });
  const key = CACHE + url;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 15000);
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    clearTimeout(t);
    const data = await res.json().catch(() => null);
    if (!res.ok || !data || data.ok === false) throw new ApiError(data?.error || 'Could not load. Please try again.', res.status);
    if (opts.cache !== false) {
      try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* storage full: fine */ }
    }
    return data;
  } catch (e) {
    if (e instanceof ApiError && e.status >= 400 && e.status < 500) throw e;
    const old = (() => { try { return localStorage.getItem(key); } catch { return null; } })();
    if (old) return { ...JSON.parse(old), _offline: true };
    throw e instanceof ApiError ? e : new ApiError('No internet connection. Please check and try again.');
  }
}

export async function post(action: string, body: Record<string, string | number>): Promise<{ message?: string; ref?: string; hours?: number }> {
  let res: Response;
  try {
    res = await fetch(API + '?action=' + encodeURIComponent(action), {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ action, ...body }),
    });
  } catch {
    throw new ApiError('No internet connection. Please check and try again.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data || data.ok === false) throw new ApiError(data?.error || 'Something went wrong. Please try again.', res.status);
  return data;
}

export const fmt = (n: number) => 'Rs ' + Math.round(n).toLocaleString('en-PK');
export const grams = (n: number) => (Math.round(n * 1000) / 1000).toString() + ' g';
