import { useEffect, useState, useSyncExternalStore } from 'react';
import { Preferences } from '@capacitor/preferences';
import { setApiLang, type Card } from './api';

// ------------------------------------------------------------------ tiny persisted store
type State = { lang: 'en' | 'ur'; saved: Card[]; name: string; mobile: string; recent: string[] };
let state: State = { lang: 'en', saved: [], name: '', mobile: '', recent: [] };
const subs = new Set<() => void>();

export async function loadStore() {
  try {
    const { value } = await Preferences.get({ key: 'zj.state' });
    if (value) state = { ...state, ...JSON.parse(value) };
  } catch { /* first run */ }
  setApiLang(state.lang);
  applyLang();
  subs.forEach((f) => f());
}

function save() {
  Preferences.set({ key: 'zj.state', value: JSON.stringify(state) }).catch(() => undefined);
  subs.forEach((f) => f());
}

export function setState(patch: Partial<State>) {
  state = { ...state, ...patch };
  if (patch.lang) { setApiLang(patch.lang); applyLang(); }
  save();
}

export function useStore(): State {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
}

function applyLang() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ur' ? 'rtl' : 'ltr';
}

export function toggleSaved(c: Card) {
  const has = state.saved.some((s) => s.id === c.id);
  setState({ saved: has ? state.saved.filter((s) => s.id !== c.id) : [c, ...state.saved].slice(0, 200) });
  return !has;
}
export const isSaved = (id: number) => state.saved.some((s) => s.id === id);

export function addRecent(q: string) {
  q = q.trim();
  if (!q) return;
  setState({ recent: [q, ...state.recent.filter((r) => r.toLowerCase() !== q.toLowerCase())].slice(0, 8) });
}

// ------------------------------------------------------------------ English / Urdu
const UR: Record<string, string> = {
  'Home': 'ہوم', 'Shop': 'خریداری', 'Gold Rate': 'سونے کا ریٹ', 'Saved': 'پسندیدہ', 'More': 'مزید',
  "Today's Gold Rate": 'آج کا سونے کا ریٹ', 'per tola': 'فی تولہ', 'per gram': 'فی گرام', 'per 10 g': 'فی 10 گرام',
  'Updated': 'اپ ڈیٹ', 'View all': 'سب دیکھیں', 'Featured': 'خاص زیورات', 'New Arrivals': 'نئے زیورات', 'Bridal Collection': 'برائیڈل کلیکشن',
  'Shop by Category': 'زمرے کے مطابق', 'Search jewellery…': 'زیورات تلاش کریں…', 'Filters': 'فلٹر', 'Sort': 'ترتیب',
  'Karat': 'قیراط', 'All': 'سب', 'Price': 'قیمت', 'Weight': 'وزن', 'Min': 'کم از کم', 'Max': 'زیادہ سے زیادہ',
  'Apply': 'لاگو کریں', 'Clear': 'صاف کریں', 'Newest': 'نئے پہلے', 'Price: low to high': 'قیمت: کم سے زیادہ', 'Price: high to low': 'قیمت: زیادہ سے کم',
  'Weight: light to heavy': 'وزن: ہلکے سے بھاری', 'Weight: heavy to light': 'وزن: بھاری سے ہلکے', 'pieces': 'زیورات',
  'No pieces found': 'کوئی زیور نہیں ملا', 'Try another search or clear the filters.': 'کوئی اور تلاش کریں یا فلٹر صاف کریں۔',
  'Enquire on WhatsApp': 'واٹس ایپ پر پوچھیں', 'WhatsApp': 'واٹس ایپ پر پوچھیں', 'Reserve': 'محفوظ کریں', 'Share': 'شیئر', 'Call': 'کال',
  'Price breakdown': 'قیمت کی تفصیل', 'Gold value': 'سونے کی قیمت', 'Making': 'بنوائی', 'Stones': 'نگینے', 'Other': 'دیگر', 'Discount': 'رعایت', 'Total': 'کل',
  'Gross weight': 'کل وزن', 'Net gold': 'خالص سونا', 'Stone weight': 'نگینوں کا وزن', 'Hallmark': 'ہال مارک', 'Purity': 'خالص پن',
  'Live price at today\'s rate': 'آج کے ریٹ پر قیمت', 'Fixed price': 'مقررہ قیمت', 'You may also like': 'یہ بھی دیکھیں',
  'Sold': 'فروخت ہو چکا', 'Reserved': 'محفوظ', 'New': 'نیا',
  'Your name': 'آپ کا نام', 'Mobile number': 'موبائل نمبر', 'Message (optional)': 'پیغام (اختیاری)', 'Send': 'بھیجیں', 'Cancel': 'منسوخ',
  'Reserve this piece': 'یہ زیور محفوظ کریں', 'We will hold it for you for': 'ہم اسے آپ کے لیے محفوظ رکھیں گے', 'hours': 'گھنٹے',
  'Gold calculator': 'گولڈ کیلکولیٹر', 'Grams': 'گرام', 'Tola': 'تولہ', 'Estimated gold value': 'سونے کی اندازاً قیمت',
  'Making charges are extra and depend on the design.': 'بنوائی الگ ہے اور ڈیزائن پر منحصر ہے۔',
  'Rate alert': 'ریٹ الرٹ', 'Tell me when the rate per tola is at or below': 'مجھے بتائیں جب ریٹ فی تولہ اتنا یا کم ہو',
  'Set alert': 'الرٹ لگائیں', 'Daily rate on SMS / WhatsApp': 'روزانہ ریٹ ایس ایم ایس / واٹس ایپ پر', 'Subscribe': 'سبسکرائب',
  'Last 30 days': 'پچھلے 30 دن', 'Buying rate (old gold)': 'خرید ریٹ (پرانا سونا)', 'Sell': 'فروخت', 'Buy': 'خرید',
  'Nothing saved yet': 'ابھی کچھ محفوظ نہیں', 'Tap the heart on any piece to keep it here.': 'کسی بھی زیور پر دل دبائیں تاکہ یہاں محفوظ ہو۔',
  'Browse jewellery': 'زیورات دیکھیں', 'Send my list on WhatsApp': 'میری فہرست واٹس ایپ پر بھیجیں',
  'Verify hallmark': 'ہال مارک چیک کریں', 'Enter the hallmark or tag number': 'ہال مارک یا ٹیگ نمبر لکھیں', 'Check': 'چیک کریں',
  'Genuine Zarghoon piece': 'اصلی زرغون زیور', 'Book an appointment': 'ملاقات بُک کریں', 'Bridal set builder': 'برائیڈل سیٹ بنائیں',
  'Custom order': 'اپنی پسند کا آرڈر', 'Gift card': 'گفٹ کارڈ', 'Send a gift from abroad': 'بیرون ملک سے تحفہ بھیجیں',
  'Personal shopper': 'پرسنل شاپر', 'Name pendant': 'نام والا لاکٹ', 'Gift finder': 'تحفہ تلاش کریں', 'Old gold exchange': 'پرانے سونے کا تبادلہ',
  'My purchases & certificates': 'میری خریداری اور سرٹیفکیٹ', 'Visit the shop': 'دکان پر تشریف لائیں', 'Opening hours': 'اوقات',
  'Directions': 'راستہ', 'Language': 'زبان', 'Privacy policy': 'پرائیویسی پالیسی', 'Follow us': 'ہمیں فالو کریں',
  'Services': 'خدمات', 'Trust & guides': 'اعتماد اور رہنمائی', 'Karat guide': 'قیراط گائیڈ', 'Buyback policy': 'واپسی خرید پالیسی', 'Jewellery care': 'زیورات کی دیکھ بھال',
  'You are offline — showing saved data.': 'آپ آف لائن ہیں — محفوظ معلومات دکھائی جا رہی ہیں۔', 'Try again': 'دوبارہ کوشش کریں',
  'Thank you!': 'شکریہ!', 'Please enter your name and mobile number.': 'براہ کرم نام اور موبائل نمبر لکھیں۔',
  'Search': 'تلاش', 'Recent searches': 'حالیہ تلاش', 'Load more': 'مزید دیکھیں', 'Estimate': 'اندازہ',
  'Trust · Purity · Timeless Beauty': 'اعتماد · خالص پن · لازوال خوبصورتی', 'Quick actions': 'فوری',
  'Not found': 'نہیں ملا', 'About the app': 'ایپ کے بارے میں',
};

export function useT() {
  const { lang } = useStore();
  return (s: string) => (lang === 'ur' ? UR[s] ?? s : s);
}

/** Re-render on network change. */
export function useOnline() {
  const [on, setOn] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    const a = () => setOn(true), b = () => setOn(false);
    window.addEventListener('online', a); window.addEventListener('offline', b);
    return () => { window.removeEventListener('online', a); window.removeEventListener('offline', b); };
  }, []);
  return on;
}
