import { useMemo, useState } from 'react';
import { fmt, get, type RatesFull } from '../api';
import { useLoad } from '../hooks';
import { useT } from '../store';
import { ContactForm } from './parts';
import { ErrorBox, Field, Header, OfflineNote, Sheet, Skeleton, useNav } from '../ui/kit';
import { Icon } from '../ui/Icon';

export default function Rates() {
  const t = useT();
  const nav = useNav();
  const { data, error, loading, reload } = useLoad(() => get<RatesFull>('rates', { days: 30 }));
  const [karat, setKarat] = useState('21K');
  const [unit, setUnit] = useState<'g' | 'tola'>('tola');
  const [amount, setAmount] = useState('1');
  const [sheet, setSheet] = useState<'' | 'alert' | 'daily'>('');
  const [target, setTarget] = useState('');

  const rates = data?.rates;
  const tola = rates?.tola_grams ?? 11.664;
  const cur = rates?.karats.find((k) => k.karat === karat) ?? rates?.karats[0];
  const series = useMemo(() => data?.history[cur?.karat ?? karat] ?? [], [data, cur, karat]);
  const g = parseFloat(amount) || 0;
  const weightG = unit === 'tola' ? g * tola : g;
  const value = cur ? weightG * cur.gram : 0;

  if (!data && error) return <div className="page"><Header title={t('Gold Rate')} /><ErrorBox msg={error} retry={reload} /></div>;

  return (
    <div className="page">
      <Header title={t('Gold Rate')} />
      <OfflineNote show={(data as { _offline?: boolean } | null)?._offline} />
      <div className="tabs">
        {(rates?.karats ?? []).map((k) => <button key={k.karat} className={k.karat === cur?.karat ? 'on' : ''} onClick={() => setKarat(k.karat)}>{k.karat}</button>)}
      </div>

      {loading && !data ? <Skeleton h={180} /> : cur && (
        <div className="rate-big">
          <span className="eyebrow">{cur.karat} · {t('per tola')}</span>
          <div className="rate-big-num">{fmt(cur.tola)}</div>
          <div className="rate-sub">
            <div><small>{t('per gram')}</small><b>{fmt(cur.gram)}</b></div>
            <div><small>{t('per 10 g')}</small><b>{fmt(cur.ten_gram)}</b></div>
            {cur.buy_gram && cur.buy_gram < cur.gram ? <div><small>{t('Buying rate (old gold)')}</small><b>{fmt(cur.buy_gram * tola)}</b></div> : null}
          </div>
          <div className="muted small">{t('Updated')}: {rates?.updated_at}</div>
        </div>
      )}

      {data?.advice && <div className={'advice card ' + data.advice.mood}>{data.advice.text}</div>}

      {series.length > 1 && (
        <div className="card">
          <div className="sec-head"><h2>{t('Last 30 days')}</h2><span className="muted small">{cur?.karat} · {t('per tola')}</span></div>
          <Chart points={series.map((s) => ({ d: s.d, v: s.g * tola }))} />
        </div>
      )}

      <div className="card">
        <div className="sec-head"><h2><Icon name="calc" size={18} /> {t('Gold calculator')}</h2></div>
        <div className="two">
          <Field label={unit === 'tola' ? t('Tola') : t('Grams')}>
            <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} />
          </Field>
          <div className="seg">
            <button className={unit === 'tola' ? 'on' : ''} onClick={() => setUnit('tola')}>{t('Tola')}</button>
            <button className={unit === 'g' ? 'on' : ''} onClick={() => setUnit('g')}>{t('Grams')}</button>
          </div>
        </div>
        <div className="calc-out">
          <small>{t('Estimated gold value')} · {cur?.karat}</small>
          <b>{fmt(value)}</b>
          <small className="muted">{weightG.toFixed(3)} g · {t('Making charges are extra and depend on the design.')}</small>
        </div>
        <button className="link" onClick={() => nav.push({ name: 'list', title: `${cur?.karat ?? ''} ≈ ${fmt(value)}`, params: { karat: cur?.karat ?? '', max: String(Math.round(value * 1.35)), min: String(Math.round(value * 0.7)), sort: 'price_asc' } })}>
          {t('Browse jewellery')} <Icon name="chevron" size={14} className="flip" />
        </button>
      </div>

      <div className="two-cards">
        <button className="action-card" onClick={() => { setTarget(cur ? String(Math.round(cur.tola * 0.98 / 100) * 100) : ''); setSheet('alert'); }}>
          <Icon name="bell" size={24} /><b>{t('Rate alert')}</b><small>{t('Tell me when the rate per tola is at or below')}…</small>
        </button>
        <button className="action-card" onClick={() => setSheet('daily')}>
          <Icon name="wa" size={24} /><b>{t('Daily rate on SMS / WhatsApp')}</b><small>{t('Subscribe')}</small>
        </button>
      </div>

      <Sheet open={sheet === 'alert'} onClose={() => setSheet('')} title={t('Rate alert')}>
        <Field label={`${t('Tell me when the rate per tola is at or below')} (${cur?.karat})`}>
          <input inputMode="numeric" value={target} onChange={(e) => setTarget(e.target.value.replace(/\D/g, ''))} />
        </Field>
        <ContactForm action="alert" extra={{ karat: cur?.karat ?? '21K', target_tola: Number(target) || 0 }} submitLabel={t('Set alert')}
          onDone={(m) => { setSheet(''); nav.toast(m); }} />
      </Sheet>
      <Sheet open={sheet === 'daily'} onClose={() => setSheet('')} title={t('Daily rate on SMS / WhatsApp')}>
        <ContactForm action="subscribe" submitLabel={t('Subscribe')} onDone={(m) => { setSheet(''); nav.toast(m); }} />
      </Sheet>
    </div>
  );
}

function Chart({ points }: { points: { d: string; v: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 340, H = 150, P = 8;
  const vs = points.map((p) => p.v);
  const lo = Math.min(...vs), hi = Math.max(...vs);
  const span = hi - lo || 1;
  const x = (i: number) => P + (i * (W - 2 * P)) / Math.max(1, points.length - 1);
  const y = (v: number) => H - P - ((v - lo) / span) * (H - 2 * P - 16);
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join('');
  const area = `${line}L${x(points.length - 1)},${H}L${x(0)},${H}Z`;
  const h = hover ?? points.length - 1;
  const up = vs[vs.length - 1] >= vs[0];
  return (
    <div className="chart">
      <div className="chart-read">
        <b>{fmt(points[h].v)}</b>
        <span className="muted small">{new Date(points[h].d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
        <span className={'delta ' + (up ? 'up' : 'down')}>{up ? '▲' : '▼'} {fmt(Math.abs(vs[vs.length - 1] - vs[0]))}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} style={{ direction: "ltr" }}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); const i = Math.round(((e.clientX - r.left) / r.width) * (points.length - 1)); setHover(Math.max(0, Math.min(points.length - 1, i))); }}
        onPointerLeave={() => setHover(null)}>
        <defs><linearGradient id="gfill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d8b46a" stopOpacity=".35" /><stop offset="1" stopColor="#d8b46a" stopOpacity="0" /></linearGradient></defs>
        <path d={area} fill="url(#gfill)" />
        <path d={line} fill="none" stroke="#d8b46a" strokeWidth="2" strokeLinejoin="round" />
        <line x1={x(h)} x2={x(h)} y1={0} y2={H} stroke="#d8b46a" strokeOpacity=".3" />
        <circle cx={x(h)} cy={y(points[h].v)} r="4" fill="#0b0b0c" stroke="#f0d595" strokeWidth="2" />
      </svg>
      <div className="chart-axis muted small"><span>{fmt(lo)}</span><span>{fmt(hi)}</span></div>
    </div>
  );
}
