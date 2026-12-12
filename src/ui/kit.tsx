import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { fmt, grams, type Card } from '../api';
import { isSaved, toggleSaved, useStore, useT } from '../store';
import { tap } from '../native';
import { Icon } from './Icon';

// ------------------------------------------------------------------ navigation
export type Route =
  | { name: 'product'; id: number; card?: Card }
  | { name: 'list'; title: string; params: Record<string, string> }
  | { name: 'hallmark'; no?: string }
  | { name: 'store' }
  | { name: 'about' };

export type Tab = 'home' | 'shop' | 'rates' | 'saved' | 'more';

type Nav = {
  push: (r: Route) => void; pop: () => void; tab: Tab; setTab: (t: Tab, shopParams?: Record<string, string>) => void;
  toast: (msg: string) => void; shopParams: Record<string, string>;
};
export const NavCtx = createContext<Nav>(null as unknown as Nav);
export const useNav = () => useContext(NavCtx);

// ------------------------------------------------------------------ pieces
export function Header({ title, back, right }: { title: ReactNode; back?: boolean; right?: ReactNode }) {
  const nav = useNav();
  return (
    <header className="hdr">
      {back ? <button className="icon-btn" aria-label="Back" onClick={nav.pop}><Icon name="back" className="flip" /></button> : <span className="hdr-sp" />}
      <h1 className="hdr-title">{title}</h1>
      <div className="hdr-right">{right ?? <span className="hdr-sp" />}</div>
    </header>
  );
}

export function Heart({ card, size = 20 }: { card: Card; size?: number }) {
  useStore();
  const on = isSaved(card.id);
  return (
    <button className={'heart' + (on ? ' on' : '')} aria-label="Save"
      onClick={(e) => { e.stopPropagation(); tap(); toggleSaved(card); }}>
      <Icon name="heart" size={size} fill={on} />
    </button>
  );
}

export function Badge({ card }: { card: Card }) {
  const t = useT();
  if (card.state === 'sold') return <span className="badge muted">{t('Sold')}</span>;
  if (card.state === 'reserved') return <span className="badge muted">{t('Reserved')}</span>;
  if (card.is_new) return <span className="badge">{t('New')}</span>;
  return null;
}

export function ProductCard({ card, wide = false }: { card: Card; wide?: boolean }) {
  const nav = useNav();
  return (
    <article className={'pcard' + (wide ? ' wide' : '')} onClick={() => { tap(); nav.push({ name: 'product', id: card.id, card }); }}>
      <div className="pcard-img">
        <Img src={card.image} alt={card.name} />
        <Badge card={card} />
        <Heart card={card} />
      </div>
      <div className="pcard-body">
        <div className="pcard-name">{card.name}</div>
        <div className="pcard-meta">{card.karat} · {grams(card.gross)}</div>
        <div className="pcard-price">{card.price > 0 ? fmt(card.price) : '—'}</div>
      </div>
    </article>
  );
}

export function Img({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const [ok, setOk] = useState(true);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { setOk(true); setLoaded(false); }, [src]);
  if (!src || !ok) return <div className={'img-ph ' + className}><span>ZJ</span></div>;
  return <img className={className + (loaded ? ' in' : '')} src={src} alt={alt} loading="lazy" decoding="async"
    onLoad={() => setLoaded(true)} onError={() => setOk(false)} />;
}

export function Section({ title, action, onAction, children }: { title: string; action?: string; onAction?: () => void; children: ReactNode }) {
  return (
    <section className="sec">
      <div className="sec-head">
        <h2>{title}</h2>
        {action && <button className="link" onClick={onAction}>{action}<Icon name="chevron" size={14} className="flip" /></button>}
      </div>
      {children}
    </section>
  );
}

export function Rail({ items }: { items: Card[] }) {
  return <div className="rail">{items.map((c) => <ProductCard key={c.id} card={c} wide />)}</div>;
}

export function Skeleton({ h = 180, r = 16 }: { h?: number; r?: number }) {
  return <div className="sk" style={{ height: h, borderRadius: r }} />;
}

export function GridSkeleton() {
  return <div className="grid">{Array.from({ length: 6 }).map((_, i) => <div key={i}><Skeleton h={170} /><Skeleton h={14} r={6} /><Skeleton h={14} r={6} /></div>)}</div>;
}

export function ErrorBox({ msg, retry }: { msg: string; retry: () => void }) {
  const t = useT();
  return (
    <div className="empty">
      <Icon name="info" size={36} />
      <p>{msg}</p>
      <button className="btn ghost" onClick={retry}>{t('Try again')}</button>
    </div>
  );
}

export function OfflineNote({ show }: { show?: boolean }) {
  const t = useT();
  return show ? <div className="offline">{t('You are offline — showing saved data.')}</div> : null;
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: Event) => { e.preventDefault(); onClose(); };
    window.addEventListener('zj-back', h);
    return () => window.removeEventListener('zj-back', h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="sheet-grab" />
        <div className="sheet-head"><h3>{title}</h3><button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" /></button></div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}

export function Row({ icon, title, sub, onClick }: { icon: string; title: string; sub?: string; onClick: () => void }) {
  return (
    <button className="row" onClick={() => { tap(); onClick(); }}>
      <span className="row-ic"><Icon name={icon} size={20} /></span>
      <span className="row-txt"><b>{title}</b>{sub && <small>{sub}</small>}</span>
      <Icon name="chevron" size={16} className="row-go flip" />
    </button>
  );
}
