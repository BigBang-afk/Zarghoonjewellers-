import { useEffect, useRef, useState } from 'react';
import { get, type Card, type Home, type ProductList } from '../api';
import { addRecent, useStore, useT } from '../store';
import { EmptyState, FilterSheet, type Filters } from './parts';
import { ErrorBox, GridSkeleton, Header, OfflineNote, ProductCard, useNav } from '../ui/kit';
import { Icon } from '../ui/Icon';

/** The Shop tab (search box + filters) and the pushed category / collection lists share this. */
export function ProductGrid({ params, showSearch, focus }: { params: Record<string, string>; showSearch?: boolean; focus?: boolean }) {
  const t = useT();
  const { recent, lang } = useStore();
  const [q, setQ] = useState(params.q ?? '');
  const [typed, setTyped] = useState(params.q ?? '');
  const [f, setF] = useState<Filters>({ sort: params.sort ?? 'featured', karat: '', category: params.category ?? '', min: '', max: '', wmin: '', wmax: '' });
  const [items, setItems] = useState<Card[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [offline, setOffline] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [cats, setCats] = useState<{ id: number; name: string }[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const seq = useRef(0);

  useEffect(() => { if (focus) setTimeout(() => input.current?.focus(), 250); }, [focus]);
  useEffect(() => { get<Home>('home').then((h) => setCats(h.categories)).catch(() => undefined); }, []);

  // Search as the customer types (short pause so we don't call on every key).
  useEffect(() => { const h = setTimeout(() => setQ(typed.trim()), 450); return () => clearTimeout(h); }, [typed]);

  const load = (p: number) => {
    const my = ++seq.current;
    setLoading(true); setError('');
    get<ProductList>('products', { q, page: p, per_page: 20, ...f }, { cache: p === 1 })
      .then((r) => {
        if (my !== seq.current) return;
        setItems((old) => (p === 1 ? r.items : [...old, ...r.items]));
        setPage(r.page); setPages(r.pages); setTotal(r.total); setOffline(!!r._offline);
      })
      .catch((e: Error) => { if (my === seq.current) setError(e.message); })
      .finally(() => { if (my === seq.current) setLoading(false); });
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(1); if (q) addRecent(q); }, [q, f, lang]);

  // Endless scroll.
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting && !loading && page < pages) load(page + 1); }, { rootMargin: '600px' });
    io.observe(el);
    return () => io.disconnect();
  });

  const active = [f.karat, f.min, f.max, f.wmin, f.wmax, showSearch ? f.category : ''].filter(Boolean).length;

  return (
    <>
      {showSearch && (
        <div className="searchbar">
          <Icon name="search" size={18} />
          <input ref={input} value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={t('Search jewellery…')}
            enterKeyHint="search" onKeyDown={(e) => { if (e.key === 'Enter') { setQ(typed.trim()); input.current?.blur(); } }} />
          {typed && <button className="icon-btn sm" onClick={() => { setTyped(''); setQ(''); }} aria-label="Clear"><Icon name="close" size={16} /></button>}
        </div>
      )}
      {showSearch && !typed && recent.length > 0 && (
        <div className="chips">{recent.map((r) => <button key={r} className="chip" onClick={() => { setTyped(r); setQ(r); }}>{r}</button>)}</div>
      )}
      <div className="toolbar">
        <span className="muted">{loading && page === 1 ? '…' : `${total} ${t('pieces')}`}</span>
        <button className={'chip' + (active ? ' on' : '')} onClick={() => setSheet(true)}>
          <Icon name="filter" size={16} /> {t('Filters')}{active ? ` · ${active}` : ''}
        </button>
      </div>
      <OfflineNote show={offline} />
      {error && !items.length ? <ErrorBox msg={error} retry={() => load(1)} /> :
        loading && page === 1 && !items.length ? <GridSkeleton /> :
          !items.length ? <EmptyState icon="search" title={t('No pieces found')} text={t('Try another search or clear the filters.')} /> : (
            <div className="grid">{items.map((c) => <ProductCard key={c.id} card={c} />)}</div>
          )}
      {loading && page > 1 && <div className="spinner" />}
      <div ref={sentinel} style={{ height: 1 }} />
      <FilterSheet open={sheet} onClose={() => setSheet(false)} value={f} cats={showSearch ? cats : []}
        onApply={(v) => { setF(v); setSheet(false); }} />
    </>
  );
}

export default function Shop() {
  const t = useT();
  const nav = useNav();
  return (
    <div className="page">
      <Header title={t('Shop')} />
      <ProductGrid key={JSON.stringify(nav.shopParams)} params={nav.shopParams} showSearch focus={nav.shopParams.focus === '1'} />
    </div>
  );
}

export function ListScreen({ title, params }: { title: string; params: Record<string, string> }) {
  return (
    <div className="page">
      <Header title={title} back />
      <ProductGrid params={params} />
    </div>
  );
}
