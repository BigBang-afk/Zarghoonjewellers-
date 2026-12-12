import { useEffect, useState } from 'react';
import { post } from '../api';
import { setState, useStore, useT } from '../store';
import { Field, Sheet } from '../ui/kit';
import { Icon } from '../ui/Icon';

export type Filters = { sort: string; karat: string; category: string; min: string; max: string; wmin: string; wmax: string };

export function EmptyState({ icon, title, text, action, onAction }: { icon: string; title: string; text: string; action?: string; onAction?: () => void }) {
  return (
    <div className="empty">
      <span className="empty-ic"><Icon name={icon} size={30} /></span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && <button className="btn" onClick={onAction}>{action}</button>}
    </div>
  );
}

export function FilterSheet({ open, onClose, value, onApply, cats }: {
  open: boolean; onClose: () => void; value: Filters; onApply: (f: Filters) => void; cats: { id: number; name: string }[];
}) {
  const t = useT();
  const [f, setF] = useState(value);
  useEffect(() => { if (open) setF(value); }, [open, value]);
  const set = (k: keyof Filters, v: string) => setF({ ...f, [k]: v });
  const sorts: [string, string][] = [
    ['featured', t('Featured')], ['newest', t('Newest')], ['price_asc', t('Price: low to high')], ['price_desc', t('Price: high to low')],
    ['weight_asc', t('Weight: light to heavy')], ['weight_desc', t('Weight: heavy to light')],
  ];
  const budgets: [string, string, string][] = [['', '100000', '< 1 lac'], ['100000', '300000', '1–3 lac'], ['300000', '700000', '3–7 lac'], ['700000', '', '7 lac +']];
  return (
    <Sheet open={open} onClose={onClose} title={t('Filters')}>
      <h4>{t('Sort')}</h4>
      <div className="chips wrap">{sorts.map(([k, l]) => <button key={k} className={'chip' + (f.sort === k ? ' on' : '')} onClick={() => set('sort', k)}>{l}</button>)}</div>
      <h4>{t('Karat')}</h4>
      <div className="chips wrap">{['', '24K', '22K', '21K', '18K'].map((k) => <button key={k} className={'chip' + (f.karat === k ? ' on' : '')} onClick={() => set('karat', k)}>{k || t('All')}</button>)}</div>
      {cats.length > 0 && <>
        <h4>Category</h4>
        <div className="chips wrap">
          <button className={'chip' + (!f.category ? ' on' : '')} onClick={() => set('category', '')}>{t('All')}</button>
          {cats.map((c) => <button key={c.id} className={'chip' + (f.category === String(c.id) ? ' on' : '')} onClick={() => set('category', String(c.id))}>{c.name}</button>)}
        </div>
      </>}
      <h4>{t('Price')}</h4>
      <div className="chips wrap">{budgets.map(([a, b, l]) => (
        <button key={l} className={'chip' + (f.min === a && f.max === b ? ' on' : '')} onClick={() => setF({ ...f, min: a, max: b })}>{l}</button>
      ))}</div>
      <div className="two">
        <Field label={t('Min') + ' (Rs)'}><input inputMode="numeric" value={f.min} onChange={(e) => set('min', e.target.value.replace(/\D/g, ''))} /></Field>
        <Field label={t('Max') + ' (Rs)'}><input inputMode="numeric" value={f.max} onChange={(e) => set('max', e.target.value.replace(/\D/g, ''))} /></Field>
      </div>
      <h4>{t('Weight')} (g)</h4>
      <div className="two">
        <Field label={t('Min')}><input inputMode="decimal" value={f.wmin} onChange={(e) => set('wmin', e.target.value.replace(/[^\d.]/g, ''))} /></Field>
        <Field label={t('Max')}><input inputMode="decimal" value={f.wmax} onChange={(e) => set('wmax', e.target.value.replace(/[^\d.]/g, ''))} /></Field>
      </div>
      <div className="sheet-actions">
        <button className="btn ghost" onClick={() => onApply({ sort: 'featured', karat: '', category: '', min: '', max: '', wmin: '', wmax: '' })}>{t('Clear')}</button>
        <button className="btn" onClick={() => onApply(f)}>{t('Apply')}</button>
      </div>
    </Sheet>
  );
}

/** Name + mobile form used for enquiry, reserve, rate alert and daily rate. Remembers the customer's details. */
export function ContactForm({ action, extra, submitLabel, note, message, onDone }: {
  action: string; extra?: Record<string, string | number>; submitLabel: string; note?: string; message?: boolean;
  onDone: (msg: string) => void;
}) {
  const t = useT();
  const st = useStore();
  const [name, setName] = useState(st.name);
  const [mobile, setMobile] = useState(st.mobile);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const send = async () => {
    if (!name.trim() || mobile.replace(/\D/g, '').length < 10) { setErr(t('Please enter your name and mobile number.')); return; }
    setBusy(true); setErr('');
    try {
      const r = await post(action, { name: name.trim(), mobile: mobile.trim(), ...(message ? { message: msg } : {}), ...(extra ?? {}) });
      setState({ name: name.trim(), mobile: mobile.trim() });
      onDone(r.message || t('Thank you!'));
    } catch (e) {
      setErr((e as Error).message);
    } finally { setBusy(false); }
  };
  return (
    <div className="form">
      {note && <p className="muted">{note}</p>}
      <Field label={t('Your name')}><input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={100} /></Field>
      <Field label={t('Mobile number')}><input value={mobile} onChange={(e) => setMobile(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="03XX XXXXXXX" maxLength={16} /></Field>
      {message && <Field label={t('Message (optional)')}><textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={3} maxLength={1000} /></Field>}
      {err && <div className="err">{err}</div>}
      <button className="btn block" disabled={busy} onClick={send}>{busy ? '…' : submitLabel}</button>
    </div>
  );
}
