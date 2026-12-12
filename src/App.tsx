import { useCallback, useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { useT } from './store';
import { tap } from './native';
import { NavCtx, type Route, type Tab } from './ui/kit';
import { Icon } from './ui/Icon';
import Home from './screens/Home';
import Shop, { ListScreen } from './screens/Shop';
import Product from './screens/Product';
import Rates from './screens/Rates';
import { About, Hallmark, More, Saved, Store } from './screens/Other';

const TABS: { id: Tab; icon: string; label: string }[] = [
  { id: 'home', icon: 'home', label: 'Home' },
  { id: 'shop', icon: 'shop', label: 'Shop' },
  { id: 'rates', icon: 'rate', label: 'Gold Rate' },
  { id: 'saved', icon: 'heart', label: 'Saved' },
  { id: 'more', icon: 'more', label: 'More' },
];

export default function App() {
  const t = useT();
  const [tab, setTabState] = useState<Tab>('home');
  const [seen, setSeen] = useState<Set<Tab>>(new Set(['home']));
  const [stack, setStack] = useState<{ key: number; r: Route }[]>([]);
  const [shopParams, setShopParams] = useState<Record<string, string>>({});
  const [toastMsg, setToastMsg] = useState('');
  const keyRef = useRef(1);
  const stackRef = useRef(stack);
  stackRef.current = stack;

  const push = useCallback((r: Route) => setStack((s) => [...s, { key: keyRef.current++, r }].slice(-12)), []);
  const pop = useCallback(() => setStack((s) => s.slice(0, -1)), []);
  const setTab = useCallback((tb: Tab, params?: Record<string, string>) => {
    setStack([]);
    if (params) setShopParams(params);
    setTabState(tb);
    setSeen((s) => new Set(s).add(tb));
    window.scrollTo(0, 0);
  }, []);
  const toast = useCallback((m: string) => { setToastMsg(m); setTimeout(() => setToastMsg(''), 3800); }, []);

  // Android back button: close a sheet, then go back a screen, then go to Home, then leave the app.
  useEffect(() => {
    SplashScreen.hide().catch(() => undefined);
    const h = CapApp.addListener('backButton', () => {
      const ev = new Event('zj-back', { cancelable: true });
      if (!window.dispatchEvent(ev)) return;
      if (stackRef.current.length) { pop(); return; }
      if (tabRef.current !== 'home') { setTab('home'); return; }
      CapApp.exitApp();
    });
    return () => { h.then((x) => x.remove()); };
  }, [pop, setTab]);
  const tabRef = useRef(tab);
  tabRef.current = tab;

  return (
    <NavCtx.Provider value={{ push, pop, tab, setTab, toast, shopParams }}>
      <div className={'app' + (stack.length ? ' covered' : '')}>
        <main className="tabs-host">
          {TABS.map(({ id }) => seen.has(id) && (
            <div key={id} className="tab-pane" hidden={tab !== id}>
              {id === 'home' && <Home />}
              {id === 'shop' && <Shop />}
              {id === 'rates' && <Rates />}
              {id === 'saved' && <Saved />}
              {id === 'more' && <More />}
            </div>
          ))}
        </main>
        {stack.map(({ key, r }, i) => (
          <div key={key} className="stack-pane" style={{ zIndex: 20 + i }} hidden={i < stack.length - 1}>
            {r.name === 'product' && <Product id={r.id} card={r.card} />}
            {r.name === 'list' && <ListScreen title={r.title} params={r.params} />}
            {r.name === 'hallmark' && <Hallmark no={r.no} />}
            {r.name === 'store' && <Store />}
            {r.name === 'about' && <About />}
          </div>
        ))}
        <nav className="tabbar">
          {TABS.map((x) => (
            <button key={x.id} className={tab === x.id && !stack.length ? 'on' : ''} onClick={() => { tap(); setTab(x.id, x.id === 'shop' ? {} : undefined); }}>
              <Icon name={x.icon} size={22} fill={x.id === 'saved' && tab === 'saved' && !stack.length} />
              <span>{t(x.label)}</span>
            </button>
          ))}
        </nav>
        {toastMsg && <div className="toast" role="status">{toastMsg}</div>}
      </div>
    </NavCtx.Provider>
  );
}
