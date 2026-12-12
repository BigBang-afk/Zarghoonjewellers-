import { useRef, useState } from 'react';
import { fmt, get, grams, type Card, type Home, type Product as P } from '../api';
import { useLoad } from '../hooks';
import { useT } from '../store';
import { share, whatsapp } from '../native';
import { ContactForm } from './parts';
import { Badge, ErrorBox, Header, Heart, Img, OfflineNote, Rail, Section, Sheet, Skeleton, useNav } from '../ui/kit';
import { Icon } from '../ui/Icon';

export default function Product({ id, card }: { id: number; card?: Card }) {
  const t = useT();
  const nav = useNav();
  const { data, error, reload } = useLoad(() => get<{ product: P }>('product', { id }), [id]);
  const shop = useLoad(() => get<Home>('home'));
  const [slide, setSlide] = useState(0);
  const [sheet, setSheet] = useState<'' | 'reserve' | 'enquiry'>('');
  const [zoom, setZoom] = useState('');
  const strip = useRef<HTMLDivElement>(null);

  const p = data?.product;
  const c: Card | undefined = p ?? card;
  const wa = shop.data?.shop.whatsapp ?? '';
  const images = p?.images.length ? p.images : c?.image ? [c.image] : [];
  const available = (p?.state ?? c?.state) === 'available';

  const enquire = () => {
    if (!c) return;
    const text = `Assalam o Alaikum, I am interested in this piece (from the app):\n${c.name}\nTag: ${c.sku}\n${c.karat} · ${grams(c.gross)} · ${fmt(c.price)}\n${p?.url ?? ''}`;
    if (wa) whatsapp(wa, text); else setSheet('enquiry');
  };

  if (error && !c) return <div className="page"><Header title="" back /><ErrorBox msg={error} retry={reload} /></div>;

  return (
    <div className="page product">
      <Header title={c?.karat ?? ''} back right={c && <div className="hdr-actions">
        <button className="icon-btn" aria-label={t('Share')} onClick={() => share(c.name, `${c.name} · ${fmt(c.price)} — Zarghoon Jewellers`, p?.url ?? '')}><Icon name="share" /></button>
        <Heart card={c} size={22} />
      </div>} />
      <OfflineNote show={(data as { _offline?: boolean } | null)?._offline} />

      <div className="gallery">
        <div className="gallery-strip" ref={strip}
          onScroll={(e) => { const el = e.currentTarget; setSlide(Math.round(Math.abs(el.scrollLeft) / el.clientWidth)); }}>
          {images.length ? images.map((src, i) => (
            <div className="gallery-slide" key={src + i} onClick={() => setZoom(src)}><Img src={src} alt={c?.name ?? ''} /></div>
          )) : <div className="gallery-slide"><Skeleton h={360} r={0} /></div>}
        </div>
        {images.length > 1 && <div className="dots">{images.map((_, i) => <i key={i} className={i === slide ? 'on' : ''} />)}</div>}
        {c && <Badge card={c} />}
      </div>

      {c && (
        <div className="pd">
          <div className="pd-sku">{c.sku}{p?.category ? ' · ' + p.category.name : ''}</div>
          <h2 className="pd-name">{c.name}</h2>
          <div className="pd-price">{c.price > 0 ? fmt(c.price) : '—'}</div>
          <div className="pd-note">{p?.breakdown.pricing === 'fixed' ? t('Fixed price') : t("Live price at today's rate")}</div>

          <div className="specs">
            <div><small>{t('Karat')}</small><b>{c.karat}{p?.fineness ? ` (${p.fineness})` : ''}</b></div>
            <div><small>{t('Gross weight')}</small><b>{grams(c.gross)}</b></div>
            <div><small>{t('Net gold')}</small><b>{grams(c.net)}</b></div>
            {!!p?.stone_weight && <div><small>{t('Stone weight')}</small><b>{grams(p.stone_weight)}</b></div>}
          </div>

          {p && p.breakdown.pricing === 'live' && (
            <div className="breakdown">
              <h4>{t('Price breakdown')}</h4>
              <Line l={`${t('Gold value')} (${grams(p.breakdown.weight)} × ${fmt(p.breakdown.rate)}/g)`} v={p.breakdown.gold} />
              {p.breakdown.making > 0 && <Line l={t('Making')} v={p.breakdown.making} />}
              {p.breakdown.stones > 0 && <Line l={t('Stones')} v={p.breakdown.stones} />}
              {p.breakdown.other > 0 && <Line l={t('Other')} v={p.breakdown.other} />}
              {p.breakdown.discount > 0 && <Line l={t('Discount')} v={-p.breakdown.discount} />}
              <div className="bd-total"><span>{t('Total')}</span><b>{fmt(p.breakdown.total)}</b></div>
            </div>
          )}

          {p?.description && <p className="pd-desc">{p.description}</p>}

          <div className="trust">
            <span><Icon name="shield" size={18} /> {t('Hallmark')} {c.sku}</span>
            <button className="link" onClick={() => nav.push({ name: 'hallmark', no: c.sku })}>{t('Verify hallmark')}</button>
          </div>
        </div>
      )}

      {(p?.related.length ?? 0) > 0 && <Section title={t('You may also like')}><Rail items={p!.related} /></Section>}
      <div style={{ height: 96 }} />

      {c && (
        <div className="cta-bar">
          {available && <button className="btn ghost" onClick={() => setSheet('reserve')}>{t('Reserve')}</button>}
          <button className="btn wa" onClick={enquire}><Icon name="wa" size={20} /> {t('Enquire on WhatsApp')}</button>
        </div>
      )}

      <Sheet open={sheet === 'reserve'} onClose={() => setSheet('')} title={t('Reserve this piece')}>
        <ContactForm action="reserve" extra={{ product_id: id }} submitLabel={t('Reserve')}
          note={`${t('We will hold it for you for')} ${shop.data?.shop.reserve_hours ?? 48} ${t('hours')}.`}
          onDone={(m) => { setSheet(''); nav.toast(m); reload(); }} />
      </Sheet>
      <Sheet open={sheet === 'enquiry'} onClose={() => setSheet('')} title={t('Enquire on WhatsApp')}>
        <ContactForm action="enquiry" extra={{ product_id: id }} message submitLabel={t('Send')} onDone={(m) => { setSheet(''); nav.toast(m); }} />
      </Sheet>
      {zoom && <div className="zoom" onClick={() => setZoom('')}><img src={zoom} alt="" /><button className="icon-btn zoom-x" aria-label="Close"><Icon name="close" /></button></div>}
    </div>
  );
}

function Line({ l, v }: { l: string; v: number }) {
  return <div className="bd-line"><span>{l}</span><span>{v < 0 ? '− ' + fmt(-v) : fmt(v)}</span></div>;
}
