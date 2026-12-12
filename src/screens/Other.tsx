import { useEffect, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { ApiError, fmt, get, grams, type Hallmark as H, type Home } from '../api';
import { useLoad } from '../hooks';
import { setState, useStore, useT } from '../store';
import { call, openExternal, openSite, whatsapp } from '../native';
import { EmptyState } from './parts';
import { Field, Header, Img, ProductCard, Row, useNav } from '../ui/kit';
import { Icon } from '../ui/Icon';

// ------------------------------------------------------------------ Saved
export function Saved() {
  const t = useT();
  const nav = useNav();
  const { saved } = useStore();
  const shop = useLoad(() => get<Home>('home'));
  const total = saved.reduce((s, c) => s + (c.price || 0), 0);
  return (
    <div className="page">
      <Header title={t('Saved')} />
      {!saved.length ? (
        <EmptyState icon="heart" title={t('Nothing saved yet')} text={t('Tap the heart on any piece to keep it here.')} action={t('Browse jewellery')} onAction={() => nav.setTab('shop')} />
      ) : <>
        <div className="toolbar"><span className="muted">{saved.length} {t('pieces')} · {fmt(total)}</span></div>
        <div className="grid">{saved.map((c) => <ProductCard key={c.id} card={c} />)}</div>
        {shop.data?.shop.whatsapp && (
          <button className="btn wa block mt" onClick={() => whatsapp(shop.data!.shop.whatsapp,
            'Assalam o Alaikum, I like these pieces (from the app):\n' + saved.map((c) => `• ${c.name} — ${c.sku} — ${c.karat} ${grams(c.gross)} — ${fmt(c.price)}`).join('\n'))}>
            <Icon name="wa" size={20} /> {t('Send my list on WhatsApp')}
          </button>
        )}
      </>}
    </div>
  );
}

// ------------------------------------------------------------------ More
export function More() {
  const t = useT();
  const nav = useNav();
  const { lang } = useStore();
  const shop = useLoad(() => get<Home>('home')).data?.shop;
  return (
    <div className="page">
      <Header title={t('More')} />
      <div className="lang-switch">
        <Icon name="lang" size={20} /><span>{t('Language')}</span>
        <div className="seg">
          <button className={lang === 'en' ? 'on' : ''} onClick={() => setState({ lang: 'en' })}>English</button>
          <button className={lang === 'ur' ? 'on' : ''} onClick={() => setState({ lang: 'ur' })}>اردو</button>
        </div>
      </div>

      <h4 className="group">{t('Services')}</h4>
      <div className="rows">
        <Row icon="calendar" title={t('Book an appointment')} sub="Bridal · video call · visit" onClick={() => openSite('/appointment.php')} />
        <Row icon="crown" title={t('Bridal set builder')} onClick={() => openSite('/bridal-builder.php')} />
        <Row icon="pen" title={t('Custom order')} onClick={() => openSite('/custom-order.php')} />
        <Row icon="diamond" title={t('Name pendant')} onClick={() => openSite('/name-pendant.php')} />
        <Row icon="user" title={t('Personal shopper')} onClick={() => openSite('/personal-shopper.php')} />
        <Row icon="gift" title={t('Gift finder')} onClick={() => openSite('/gift-finder.php')} />
        <Row icon="gift" title={t('Gift card')} onClick={() => openSite('/gift-card.php')} />
        <Row icon="globe" title={t('Send a gift from abroad')} onClick={() => openSite('/gift-abroad.php')} />
        <Row icon="swap" title={t('Old gold exchange')} onClick={() => openSite('/gold-calculator.php')} />
        <Row icon="receipt" title={t('My purchases & certificates')} onClick={() => openSite('/my.php')} />
      </div>

      <h4 className="group">{t('Trust & guides')}</h4>
      <div className="rows">
        <Row icon="shield" title={t('Verify hallmark')} onClick={() => nav.push({ name: 'hallmark' })} />
        <Row icon="book" title={t('Karat guide')} onClick={() => openSite('/guide.php?g=karat')} />
        <Row icon="swap" title={t('Buyback policy')} onClick={() => openSite('/guide.php?g=buyback')} />
        <Row icon="spark" title={t('Jewellery care')} onClick={() => openSite('/guide.php?g=care')} />
      </div>

      <h4 className="group">{t('Visit the shop')}</h4>
      <div className="rows">
        <Row icon="pin" title={shop?.name ?? 'Zarghoon Jewellers'} sub={shop?.address || 'Liaquat Bazar, Quetta'} onClick={() => nav.push({ name: 'store' })} />
        {shop?.phone && <Row icon="phone" title={t('Call')} sub={shop.phone} onClick={() => call(shop.phone)} />}
        {shop?.whatsapp && <Row icon="wa" title="WhatsApp" sub={'+' + shop.whatsapp} onClick={() => whatsapp(shop.whatsapp, 'Assalam o Alaikum')} />}
      </div>

      {(shop?.instagram || shop?.facebook || shop?.tiktok) && <>
        <h4 className="group">{t('Follow us')}</h4>
        <div className="socials">
          {shop.instagram && <button className="round" aria-label="Instagram" onClick={() => openExternal(shop.instagram)}><Icon name="ig" /></button>}
          {shop.facebook && <button className="round" aria-label="Facebook" onClick={() => openExternal(shop.facebook)}><Icon name="fb" /></button>}
          {shop.tiktok && <button className="round" aria-label="TikTok" onClick={() => openExternal(shop.tiktok)}><Icon name="tiktok" /></button>}
        </div>
      </>}

      <div className="rows mt">
        <Row icon="info" title={t('About the app')} onClick={() => nav.push({ name: 'about' })} />
        <Row icon="shield" title={t('Privacy policy')} onClick={() => openSite('/privacy-policy.php')} />
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Hallmark check
export function Hallmark({ no }: { no?: string }) {
  const t = useT();
  const [value, setValue] = useState(no ?? '');
  const [res, setRes] = useState<H | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const check = async (v = value) => {
    if (!v.trim()) return;
    setBusy(true); setErr(''); setRes(null);
    try { setRes((await get<{ hallmark: H }>('hallmark', { no: v.trim() }, { cache: false })).hallmark); }
    catch (e) { setErr(e instanceof ApiError ? e.message : t('Not found')); }
    finally { setBusy(false); }
  };
  useEffect(() => { if (no) check(no); /* eslint-disable-next-line */ }, []);
  return (
    <div className="page">
      <Header title={t('Verify hallmark')} back />
      <div className="card center">
        <span className="seal"><Icon name="shield" size={34} /></span>
        <p className="muted">{t('Enter the hallmark or tag number')}</p>
        <Field label="">
          <input value={value} onChange={(e) => setValue(e.target.value.toUpperCase())} placeholder="ZJ000123" autoCapitalize="characters"
            onKeyDown={(e) => e.key === 'Enter' && check()} />
        </Field>
        <button className="btn block" disabled={busy} onClick={() => check()}>{busy ? '…' : t('Check')}</button>
      </div>
      {err && <div className="card err-card"><Icon name="info" /> {err}</div>}
      {res && (
        <div className="card cert">
          <div className="cert-head"><Icon name="shield" size={22} /> <b>{t('Genuine Zarghoon piece')}</b></div>
          {res.photo && <div className="cert-img"><Img src={res.photo} alt={res.name ?? ''} /></div>}
          <dl>
            <dt>{t('Hallmark')}</dt><dd>{res.hallmark}</dd>
            {res.name && <><dt>Item</dt><dd>{res.name}</dd></>}
            {res.karat && <><dt>{t('Purity')}</dt><dd>{res.karat}{res.fineness ? ` · ${res.fineness}` : ''}</dd></>}
            {!!res.gross && <><dt>{t('Gross weight')}</dt><dd>{grams(res.gross)}</dd></>}
            {!!res.net && <><dt>{t('Net gold')}</dt><dd>{grams(res.net)}</dd></>}
            {res.added && <><dt>Date</dt><dd>{res.added}</dd></>}
            {res.status && <><dt>Status</dt><dd>{res.status === 'InStock' ? 'In stock' : res.status}</dd></>}
          </dl>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Store
export function Store() {
  const t = useT();
  const s = useLoad(() => get<Home>('home')).data?.shop;
  return (
    <div className="page">
      <Header title={t('Visit the shop')} back />
      <div className="store-hero">
        <img src="./emblem.png" alt="" />
        <h2>{s?.name ?? 'Zarghoon Jewellers'}</h2>
        <p className="muted">{s?.tagline}</p>
      </div>
      <div className="rows">
        <Row icon="pin" title={t('Directions')} sub={s?.address || 'Liaquat Bazar, Quetta'} onClick={() => s?.map && openExternal(s.map)} />
        {s?.hours && <Row icon="clock" title={t('Opening hours')} sub={s.hours} onClick={() => undefined} />}
        {s?.phone && <Row icon="phone" title={t('Call')} sub={s.phone} onClick={() => call(s.phone)} />}
        {s?.whatsapp && <Row icon="wa" title="WhatsApp" sub={'+' + s.whatsapp} onClick={() => whatsapp(s.whatsapp, 'Assalam o Alaikum')} />}
        <Row icon="calendar" title={t('Book an appointment')} onClick={() => openSite('/appointment.php')} />
      </div>
    </div>
  );
}

export function About() {
  const t = useT();
  const [ver, setVer] = useState('1.0.0');
  useEffect(() => { CapApp.getInfo().then((i) => setVer(`${i.version} (${i.build})`)).catch(() => undefined); }, []);
  return (
    <div className="page">
      <Header title={t('About the app')} back />
      <div className="store-hero">
        <img src="./emblem.png" alt="" />
        <h2>Zarghoon Jewellers</h2>
        <p className="muted">{t('Trust · Purity · Timeless Beauty')}</p>
        <p className="muted small">Version {ver}</p>
      </div>
      <div className="card">
        <p>Live gold rates, the full collection with today's prices, hallmark verification and direct WhatsApp contact with the shop in Liaquat Bazar, Quetta.</p>
        <p className="muted small">Prices follow the day's gold rate and can change. Final price is confirmed at the shop.</p>
      </div>
    </div>
  );
}
