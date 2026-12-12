import { get, fmt, type Home as HomeData } from '../api';
import { useLoad } from '../hooks';
import { useT } from '../store';
import { openSite, whatsapp } from '../native';
import { ErrorBox, Img, OfflineNote, Rail, Section, Skeleton, useNav } from '../ui/kit';
import { Icon } from '../ui/Icon';

export default function Home() {
  const t = useT();
  const nav = useNav();
  const { data, error, loading, reload } = useLoad(() => get<HomeData>('home'));

  if (!data && error) return <div className="page"><Brand /><ErrorBox msg={error} retry={reload} /></div>;
  const d = data;
  const main = d?.rates.karats.filter((k) => ['24K', '22K', '21K'].includes(k.karat)) ?? [];

  return (
    <div className="page home">
      <Brand />
      <OfflineNote show={(d as { _offline?: boolean } | null)?._offline} />

      {d?.announcement && (
        <button className="announce" onClick={() => d.announcement?.link && openSite(d.announcement.link)}>
          <Icon name="spark" size={16} /> <span>{d.announcement.text}</span>
        </button>
      )}

      <button className="search-fake" onClick={() => nav.setTab('shop', { focus: '1' })}>
        <Icon name="search" size={18} /> <span>{t('Search jewellery…')}</span>
      </button>

      {/* Today's rate */}
      <div className="rate-hero" onClick={() => nav.setTab('rates')} role="button">
        <div className="rate-hero-top">
          <span className="eyebrow">{t("Today's Gold Rate")}</span>
          <span className="live"><i /> {d?.rates.updated_at || '…'}</span>
        </div>
        {loading && !d ? <Skeleton h={64} r={10} /> : (
          <div className="rate-row">
            {main.map((k) => (
              <div key={k.karat} className="rate-cell">
                <span className="rk">{k.karat}</span>
                <b>{fmt(k.tola)}</b>
                <small>{t('per tola')}</small>
              </div>
            ))}
          </div>
        )}
        {d?.advice && <div className={'advice ' + d.advice.mood}>{d.advice.text}</div>}
      </div>

      {d?.festival && (
        <div className="festival">
          <div>
            <span className="eyebrow">{d.festival.code ? 'Code ' + d.festival.code : 'Offer'}</span>
            <h3>{d.festival.title}</h3>
            {d.festival.text && <p>{d.festival.text}</p>}
          </div>
          <Icon name="gift" size={34} />
        </div>
      )}

      <div className="quick">
        {[
          { i: 'calendar', l: t('Book an appointment'), go: () => openSite('/appointment.php') },
          { i: 'crown', l: t('Bridal set builder'), go: () => openSite('/bridal-builder.php') },
          { i: 'shield', l: t('Verify hallmark'), go: () => nav.push({ name: 'hallmark' }) },
          { i: 'swap', l: t('Old gold exchange'), go: () => openSite('/gold-calculator.php') },
        ].map((q) => (
          <button key={q.i} className="quick-btn" onClick={q.go}><span><Icon name={q.i} size={22} /></span>{q.l}</button>
        ))}
      </div>

      {(d?.categories.length ?? 0) > 0 && (
        <Section title={t('Shop by Category')}>
          <div className="cats">
            {d!.categories.map((c) => (
              <button key={c.id} className="cat" onClick={() => nav.push({ name: 'list', title: c.name, params: { category: String(c.id) } })}>
                <div className="cat-img"><Img src={c.image} alt={c.name} /></div>
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        </Section>
      )}

      {loading && !d && <div className="rail">{[1, 2, 3].map((i) => <div key={i} style={{ minWidth: 170 }}><Skeleton h={220} /></div>)}</div>}

      {(d?.featured.length ?? 0) > 0 && (
        <Section title={t('Featured')} action={t('View all')} onAction={() => nav.push({ name: 'list', title: t('Featured'), params: { sort: 'featured' } })}>
          <Rail items={d!.featured} />
        </Section>
      )}
      {(d?.new.length ?? 0) > 0 && (
        <Section title={t('New Arrivals')} action={t('View all')} onAction={() => nav.push({ name: 'list', title: t('New Arrivals'), params: { sort: 'newest' } })}>
          <Rail items={d!.new} />
        </Section>
      )}
      {(d?.bridal.length ?? 0) > 0 && (
        <Section title={t('Bridal Collection')} action={t('View all')} onAction={() => nav.push({ name: 'list', title: t('Bridal Collection'), params: { q: 'set' } })}>
          <Rail items={d!.bridal} />
        </Section>
      )}

      {d && (
        <div className="visit" onClick={() => nav.push({ name: 'store' })} role="button">
          <div>
            <span className="eyebrow">{t('Visit the shop')}</span>
            <h3>{d.shop.name}</h3>
            <p>{d.shop.address || 'Liaquat Bazar, Quetta'}</p>
            {d.shop.hours && <p className="muted"><Icon name="clock" size={14} /> {d.shop.hours}</p>}
          </div>
          <div className="visit-actions">
            {d.shop.whatsapp && <button className="round gold" aria-label="WhatsApp" onClick={(e) => { e.stopPropagation(); whatsapp(d.shop.whatsapp, 'Assalam o Alaikum, I am contacting you from the Zarghoon Jewellers app.'); }}><Icon name="wa" /></button>}
            <button className="round" aria-label="Map" onClick={(e) => { e.stopPropagation(); nav.push({ name: 'store' }); }}><Icon name="pin" /></button>
          </div>
        </div>
      )}
      <p className="foot">{t('Trust · Purity · Timeless Beauty')}</p>
    </div>
  );
}

function Brand() {
  return (
    <div className="brand">
      <img src="./emblem.png" alt="" className="brand-mark" />
      <div>
        <div className="brand-name">Zarghoon</div>
        <div className="brand-sub">J E W E L L E R S</div>
      </div>
    </div>
  );
}
