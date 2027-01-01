       
import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import SquadBuilder from './SquadBuilder';
import {
  Activity, ArrowUpRight, BarChart3, Bell, ChevronDown,
  CircleHelp, Crosshair, Gauge, Globe2, Menu, Search,
  ShieldAlert, Sparkles, Trophy, Users, X
} from 'lucide-react';

type Player = {
  id: number; web_name: string; team: number; element_type: number;
  now_cost: number; total_points: number; form: string;
  selected_by_percent: string; status: string; news?: string;
  minutes: number; goals_scored: number; assists: number;
  points_per_game: string;
};

type Bootstrap = {
  elements: Player[];
  teams: { id: number; name: string; short_name: string }[];
  events: {
    id: number; name: string; is_current: boolean;
    is_next: boolean; finished: boolean; deadline_time: string;
  }[];
};

const money = (n: number) => `£${(n / 10).toFixed(1)}m`;

const words = {
  EN: {
    overview: 'Overview', squad: 'Squad Builder',
    analysis: 'Team Analysis', captain: 'Captain AI',
    players: 'Player Lab', fixtures: 'Fixture Matrix',
    alerts: 'Alerts', workspace: 'WORKSPACE',
    status: 'LIVE DATA', connecting: 'CONNECTING',
    heroLabel: 'THE NEXT EDGE IN FANTASY',
    hero1: 'Think sharper.', hero2: 'Play FERAX.',
    heroSub1: 'Your Fantasy Premier League command centre.',
    heroSub2: 'Data-led decisions. No guesswork.',
    build: 'BUILD YOUR SQUAD', import: 'IMPORT TEAM',
    liveOverview: 'LIVE OVERVIEW',
    gameweek: 'Gameweek intelligence',
    currentGW: 'CURRENT GAMEWEEK',
    tracked: 'PLAYERS TRACKED', engine: 'DATA ENGINE',
    score: 'FERAX AI SCORE',
    database: 'Official player database',
    connected: 'CONNECTED', standby: 'STANDBY',
    activate: 'Activate after squad setup',
    market: 'MARKET RADAR', top: 'Top performers',
    search: 'Search player...', player: 'PLAYER',
    club: 'CLUB', price: 'PRICE', points: 'POINTS',
    form: 'FORM', syncing: 'Synchronising player database…',
    noPlayers: 'No player data available yet.',
    openLab: 'OPEN PLAYER LAB', edge: 'THE FERAX EDGE',
    every: 'Every decision,', withEdge: 'with an edge.',
    edgeText: 'Turn player data, fixture difficulty and form into a smarter weekly strategy.',
    captainIntel: 'Captain intelligence',
    captainDesc: 'Compare upside, form and fixtures.',
    diagnostics: 'Squad diagnostics',
    diagnosticsDesc: 'Find weak spots before deadline.',
    risk: 'Risk signals',
    riskDesc: 'Track minutes, injuries and rotation.',
    footer1: 'BUILT FOR THE NEXT GAMEWEEK.',
    footer2: 'DATA FROM FPL PUBLIC API',
    help: 'Help', manager: 'Manager workspace',
    free: 'Free access', season: '2026 / 27',
    modalEyebrow: 'CONNECT YOUR FPL PROFILE',
    modalTitle: 'Import your team.',
    modalDesc: 'Enter your public Fantasy Premier League Team ID. No password or account login required.',
    teamId: 'FPL TEAM ID', continue: 'CONTINUE',
    enterId: 'Enter your Team ID first.',
    notConnected: 'Team import module is not connected yet.',
    privacy: 'Your Team ID is public profile information. We never ask for your FPL password.',
    pending: 'Live data connection pending',
    checkApi: 'Check the Cloudflare Pages API function.',
    deadline: 'Deadline',
    menu: 'Menu'
  },
  AR: {
    overview: 'الرئيسية', squad: 'بناء الفريق',
    analysis: 'تحليل الفريق', captain: 'اختيار الكابتن',
    players: 'مختبر اللاعبين', fixtures: 'جدول المباريات',
    alerts: 'التنبيهات', workspace: 'مساحة العمل',
    status: 'بيانات مباشرة', connecting: 'جاري الاتصال',
    heroLabel: 'خطوتك القادمة في الفانتسي',
    hero1: 'فكّر بذكاء.', hero2: 'العب FERAX.',
    heroSub1: 'مركزك المتكامل لإدارة فانتسي الدوري الإنجليزي.',
    heroSub2: 'قرارات مبنية على البيانات، بلا تخمين.',
    build: 'ابنِ فريقك', import: 'استيراد فريقي',
    liveOverview: 'نظرة مباشرة',
    gameweek: 'تحليلات الجولة',
    currentGW: 'الجولة الحالية',
    tracked: 'اللاعبون المتابعون', engine: 'محرك البيانات',
    score: 'تقييم FERAX AI',
    database: 'قاعدة بيانات اللاعبين الرسمية',
    connected: 'متصل', standby: 'بانتظار الاتصال',
    activate: 'يتفعّل بعد إعداد الفريق',
    market: 'سوق اللاعبين', top: 'أفضل اللاعبين',
    search: 'ابحث عن لاعب...', player: 'اللاعب',
    club: 'النادي', price: 'السعر', points: 'النقاط',
    form: 'الفورمة', syncing: 'جاري تحميل بيانات اللاعبين…',
    noPlayers: 'لا توجد بيانات للاعبين حالياً.',
    openLab: 'افتح مختبر اللاعبين', edge: 'ميزة FERAX',
    every: 'كل قرار،', withEdge: 'بأفضلية.',
    edgeText: 'حوّل بيانات اللاعبين وصعوبة المباريات والفورمة إلى استراتيجية أسبوعية أذكى.',
    captainIntel: 'ذكاء اختيار الكابتن',
    captainDesc: 'قارن الفورمة والفرص والمباريات.',
    diagnostics: 'تشخيص الفريق',
    diagnosticsDesc: 'اكتشف نقاط الضعف قبل الموعد.',
    risk: 'إشارات المخاطر',
    riskDesc: 'تابع الدقائق والإصابات والتدوير.',
    footer1: 'مصمم للجولة القادمة.',
    footer2: 'البيانات من واجهة FPL الرسمية',
    help: 'مساعدة', manager: 'مساحة المدير',
    free: 'وصول مجاني', season: '2026 / 27',
    modalEyebrow: 'اربط حساب فانتسي',
    modalTitle: 'استورد فريقك.',
    modalDesc: 'أدخل رقم فريقك العام في فانتسي الدوري الإنجليزي. لا نطلب كلمة المرور أو تسجيل الدخول.',
    teamId: 'رقم فريق FPL', continue: 'متابعة',
    enterId: 'أدخل رقم فريقك أولاً.',
    notConnected: 'ميزة استيراد الفريق لم يتم ربطها بعد.',
    privacy: 'رقم الفريق معلومة عامة. لن نطلب كلمة مرور حسابك.',
    pending: 'الاتصال بالبيانات المباشرة قيد الانتظار',
    checkApi: 'تحقق من وظيفة API في Cloudflare Pages.',
    deadline: 'موعد الإغلاق',
    menu: 'القائمة'
  }
};

export default function App() {
  const [data, setData] = useState<Bootstrap | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lang, setLang] = useState<'EN' | 'AR'>('EN');
  const [tab, setTab] = useState('Overview');
  const [query, setQuery] = useState('');
  const [teamId, setTeamId] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [importMsg, setImportMsg] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const ar = lang === 'AR';
  const t = words[lang];

  useEffect(() => {
    let active = true;
    fetch('/api/bootstrap-static/')
      .then(r => {
        if (!r.ok) throw new Error('FPL data service is not responding');
        return r.json();
      })
      .then((result: Bootstrap) => {
        if (active) setData(result);
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'AR' ? 'ar' : 'en';
    document.documentElement.dir = ar ? 'rtl' : 'ltr';
  }, [lang, ar]);

  const current = data?.events.find(e => e.is_current)
    || data?.events.find(e => e.is_next);

  const players = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    return [...data.elements]
      .filter(p => !q || p.web_name.toLowerCase().includes(q))
      .sort((a, b) => b.total_points - a.total_points)
      .slice(0, 8);
  }, [data, query]);

  const teamName = (id: number) =>
    data?.teams.find(team => team.id === id)?.short_name || '—';

  const nav = [
    ['Overview', Gauge, t.overview],
    ['Squad Builder', Users, t.squad],
    ['Team Analysis', Crosshair, t.analysis],
    ['Captain AI', Trophy, t.captain],
    ['Player Lab', Search, t.players],
    ['Fixture Matrix', BarChart3, t.fixtures],
    ['Alerts', Bell, t.alerts]
  ] as const;

  const chooseTab = (name: string) => {
    setTab(name);
    setMenuOpen(false);
  };

  const handleImport = () => {
    setImportMsg(teamId.trim() ? t.notConnected : t.enterId);
  };

  return (
    <div className="app" dir={ar ? 'rtl' : 'ltr'}>
      {menuOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">F<span>.</span></div>
          <div>
            <b>FERAX<span> LAB</span></b>
            <small>FPL INTELLIGENCE</small>
          </div>
          <button className="sidebar-close" onClick={() => setMenuOpen(false)} aria-label="Close">
            <X size={19} />
          </button>
        </div>

        <div className="season">
          <span className="live-dot" />
          {t.season}
          <ChevronDown size={14} />
        </div>

        <div className="nav-label">{t.workspace}</div>
        <nav>
          {nav.map(([name, Icon, label]) => (
            <button
              key={name}
              className={`nav-item ${tab === name ? 'active' : ''}`}
              onClick={() => chooseTab(name)}
            >
              <Icon size={17} />
              <span>{label}</span>
              {name === 'Alerts' && <i className="nav-count">2</i>}
            </button>
          ))}
        </nav>

        <div className="side-bottom">
          <div className="side-card">
            <Sparkles size={17} />
            <b>FERAX AI</b>
            <p>{t.edgeText}</p>
            <span>ENGINE STATUS <strong>READY</strong></span>
          </div>
          <div className="profile">
            <div className="avatar">F</div>
            <div><b>{t.manager}</b><small>{t.free}</small></div>
            <ChevronDown size={15} />
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button
            className="mobile-menu"
            aria-label={t.menu}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(v => !v)}
          >
            <Menu />
          </button>

          <div className="crumb">
            FERAX LAB <span>/</span> {nav.find(n => n[0] === tab)?.[2].toUpperCase()}
          </div>

          <div className="top-actions">
            <span className="data-status">
              <i className="live-dot" />
              {data ? t.status : t.connecting}
            </span>
            <button className="icon-btn" aria-label={t.help}>
              <CircleHelp size={18} />
            </button>
            <button
              className="lang-btn"
              onClick={() => setLang(v => v === 'EN' ? 'AR' : 'EN')}
            >
              <Globe2 size={16} />
              {lang}
            </button>
          </div>
        </header>

        <section className="content">
          {tab === 'Squad Builder' && data ? (
            <SquadBuilder data={data} lang={lang} />
          ) : (
            <>
              <div className="hero">
                <div>
                  <div className="eyebrow"><span />{t.heroLabel}</div>
                  <h1>{t.hero1}<br /><em>{t.hero2}</em></h1>
                  <p className="hero-sub">{t.heroSub1}<br />{t.heroSub2}</p>
                  <div className="hero-buttons">
                    <button className="primary" onClick={() => chooseTab('Squad Builder')}>
                      {t.build}<ArrowUpRight size={16} />
                    </button>
                    <button className="secondary" onClick={() => {
                      setImportMsg('');
                      setShowImport(true);
                    }}>
                      {t.import} <span>↗</span>
                    </button>
                  </div>
                </div>
                <div className="hero-visual">
                  <div className="orbit orbit-a" />
                  <div className="orbit orbit-b" />
                  <div className="core">
                    <span>F</span>
                    <small>FERAX<br />ENGINE</small>
                  </div>
                  <div className="orbit-tag tag-one">xG / xA</div>
                  <div className="orbit-tag tag-two">LIVE API</div>
                  <div className="orbit-tag tag-three">AI CORE</div>
                </div>
                <div className="hero-index">01 <span>—</span> INTELLIGENCE SYSTEM</div>
              </div>

              <div className="section-head">
                <div>
                  <div className="eyebrow">{t.liveOverview}</div>
                  <h2>{t.gameweek}</h2>
                </div>
                <div className="gw-pill">
                  <span className="live-dot" />
                  {current?.name || 'SEASON DATA'}
                  <ChevronDown size={14} />
                </div>
              </div>

              {error && (
                <div className="notice">
                  <ShieldAlert size={18} />
                  <div><b>{t.pending}</b><p>{error}. {t.checkApi}</p></div>
                </div>
              )}

              <div className="stats-grid">
                <Stat icon={<Trophy />} label={t.currentGW}
                  value={current?.name || '—'}
                  hint={current ? `${t.deadline} ${new Date(current.deadline_time).toLocaleDateString(ar ? 'ar-JO' : 'en-GB')}` : '—'} />
                <Stat icon={<Users />} label={t.tracked}
                  value={data ? String(data.elements.length) : '—'} hint={t.database} />
                <Stat icon={<Activity />} label={t.engine}
                  value={data ? t.connected : t.standby} hint="FPL public endpoints" />
                <Stat icon={<Sparkles />} label={t.score}
                  value="—" hint={t.activate} />
              </div>

              <div className="lower-grid">
                <section className="panel players-panel">
                  <div className="panel-head">
                    <div><div className="eyebrow">{t.market}</div><h3>{t.top}</h3></div>
                    <div className="search-box">
                      <Search size={15} />
                      <input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search} />
                    </div>
                  </div>

                  <div className="table-wrap">
                    <table>
                      <thead><tr>
                        <th>{t.player}</th><th>{t.club}</th><th>{t.price}</th>
                        <th>{t.points}</th><th>{t.form}</th>
                      </tr></thead>
                      <tbody>
                        {loading ? (
                          <tr><td colSpan={5} className="empty">{t.syncing}</td></tr>
                        ) : players.length ? players.map(p => (
                          <tr key={p.id}>
                            <td><b>{p.web_name}</b><small>{['', 'GK', 'DEF', 'MID', 'FWD'][p.element_type]}</small></td>
                            <td><span className="club">{teamName(p.team)}</span></td>
                            <td>{money(p.now_cost)}</td>
                            <td className="points">{p.total_points}</td>
                            <td><span className="form">{p.form}</span></td>
                          </tr>
                        )) : (
                          <tr><td colSpan={5} className="empty">{t.noPlayers}</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <button className="text-link" onClick={() => chooseTab('Player Lab')}>
                    {t.openLab}<ArrowUpRight size={14} />
                  </button>
                </section>

                <section className="panel insight-panel">
                  <div className="eyebrow">{t.edge}</div>
                  <h3>{t.every}<br /><em>{t.withEdge}</em></h3>
                  <p>{t.edgeText}</p>
                  <div className="insight-list">
                    <Insight icon={<Crosshair size={16} />} title={t.captainIntel} description={t.captainDesc} />
                    <Insight icon={<BarChart3 size={16} />} title={t.diagnostics} description={t.diagnosticsDesc} />
                    <Insight icon={<ShieldAlert size={16} />} title={t.risk} description={t.riskDesc} />
                  </div>
                </section>
              </div>

              <footer>
                FERAX LAB <span>{t.footer1}</span><span>{t.footer2}</span>
              </footer>
            </>
          )}
        </section>
      </main>

      {showImport && (
        <div className="modal-backdrop" onClick={() => setShowImport(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="close" onClick={() => setShowImport(false)} aria-label="Close"><X /></button>
            <div className="eyebrow">{t.modalEyebrow}</div>
            <h2>{t.modalTitle}</h2>
            <p>{t.modalDesc}</p>
            <label>{t.teamId}</label>
            <input className="team-input" value={teamId}
              onChange={e => { setTeamId(e.target.value.replace(/\D/g, '')); setImportMsg(''); }}
              placeholder="e.g. 1234567" inputMode="numeric" />
            <button className="primary full" onClick={handleImport}>
              {t.continue}<ArrowUpRight size={16} />
            </button>
            {importMsg && <small className="modal-note">{importMsg}</small>}
            <small className="privacy">{t.privacy}</small>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ icon, label, value, hint }: {
  icon: ReactNode; label: string; value: string; hint: string;
}) {
  return <div className="stat-card">
    <div className="stat-top"><span>{label}</span><i>{icon}</i></div>
    <strong>{value}</strong><small>{hint}</small>
  </div>;
}

function Insight({ icon, title, description }: {
  icon: ReactNode; title: string; description: string;
}) {
  return <div>
    <span className="insight-icon">{icon}</span>
    <div><b>{title}</b><small>{description}</small></div>
  </div>;
}
   

                        



