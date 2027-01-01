import { useEffect, useMemo, useState } from 'react';
import SquadBuilder from './SquadBuilder';
import type { ReactNode } from 'react';

import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Bell,
  ChevronDown,
  CircleHelp,
  Crosshair,
  Gauge,
  Globe2,
  Menu,
  Search,
  ShieldAlert,
  Sparkles,
  Trophy,
  Users,
  X
} from 'lucide-react';

type Player = {
  id: number;
  web_name: string;
  team: number;
  element_type: number;
  now_cost: number;
  total_points: number;
  form: string;
  selected_by_percent: string;
  status: string;
  news?: string;
  minutes: number;
  goals_scored: number;
  assists: number;
  points_per_game: string;
};

type Bootstrap = {
  elements: Player[];
  teams: {
    id: number;
    name: string;
    short_name: string;
  }[];
  events: {
    id: number;
    name: string;
    is_current: boolean;
    is_next: boolean;
    finished: boolean;
    deadline_time: string;
  }[];
};

const money = (value: number) =>
  `£${(value / 10).toFixed(1)}m`;

const translations: Record<string, string> = {
  Overview: 'الرئيسية',
  'Squad Builder': 'بناء الفريق',
  'Team Analysis': 'تحليل الفريق',
  'Captain AI': 'اختيار الكابتن',
  'Player Lab': 'مختبر اللاعبين',
  'Fixture Matrix': 'جدول المباريات',
  Alerts: 'التنبيهات'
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

  const ar = lang === 'AR';

  // Load official FPL data
  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch('/api/bootstrap-static/');

        if (!response.ok) {
          throw new Error('FPL data service is not responding');
        }

        const result: Bootstrap = await response.json();

        if (active) {
          setData(result);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load FPL data'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, []);

  const current =
    data?.events.find(event => event.is_current) ||
    data?.events.find(event => event.is_next);

  // Search and sort players
  const players = useMemo(() => {
    if (!data) return [];

    const search = query.trim().toLowerCase();

    return [...data.elements]
      .filter(player =>
        !search ||
        player.web_name.toLowerCase().includes(search)
      )
      .sort(
        (a, b) => b.total_points - a.total_points
      )
      .slice(0, 8);
  }, [data, query]);

  const teamName = (id: number) =>
    data?.teams.find(team => team.id === id)?.short_name || '—';

  const nav = [
    ['Overview', Gauge],
    ['Squad Builder', Users],
    ['Team Analysis', Crosshair],
    ['Captain AI', Trophy],
    ['Player Lab', Search],
    ['Fixture Matrix', BarChart3],
    ['Alerts', Bell]
  ] as const;

  const handleImport = () => {
    if (!teamId.trim()) {
      setImportMsg('Enter your Team ID first.');
      return;
    }

    setImportMsg(
      'Team import module is not connected yet.'
    );
  };

  return (
    <div className="app" dir={ar ? 'rtl' : 'ltr'}>

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-mark">
            F<span>.</span>
          </div>

          <div>
            <b>
              FERAX<span> LAB</span>
            </b>
            <small>FPL INTELLIGENCE</small>
          </div>
        </div>

        <div className="season">
          <span className="live-dot" />
          2026 / 27
          <ChevronDown size={14} />
        </div>

        <div className="nav-label">
          WORKSPACE
        </div>

        <nav>
          {nav.map(([name, Icon]) => (
            <button
              key={name}
              className={`nav-item ${
                tab === name ? 'active' : ''
              }`}
              onClick={() => setTab(name)}
            >
              <Icon size={17} />

              <span>
                {ar ? translations[name] : name}
              </span>

              {name === 'Alerts' && (
                <i className="nav-count">2</i>
              )}
            </button>
          ))}
        </nav>

        <div className="side-bottom">

          <div className="side-card">
            <Sparkles size={17} />

            <b>FERAX AI</b>

            <p>
              Decision intelligence for every gameweek.
            </p>

            <span>
              ENGINE STATUS <strong>READY</strong>
            </span>
          </div>

          <div className="profile">
            <div className="avatar">F</div>

            <div>
              <b>Manager workspace</b>
              <small>Free access</small>
            </div>

            <ChevronDown size={15} />
          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main">

        <header className="topbar">

          <button
            className="mobile-menu"
            aria-label="Menu"
            onClick={() => setTab('Overview')}
          >
            <Menu />
          </button>

          <div className="crumb">
            FERAX LAB <span>/</span> {tab.toUpperCase()}
          </div>

          <div className="top-actions">

            <span className="data-status">
              <i className="live-dot" />
              {data ? 'LIVE DATA' : 'CONNECTING'}
            </span>

            <button
              className="icon-btn"
              aria-label="Help"
            >
              <CircleHelp size={18} />
            </button>

            <button
              className="lang-btn"
              onClick={() =>
                setLang(lang === 'EN' ? 'AR' : 'EN')
              }
            >
              <Globe2 size={16} />
              {lang}
            </button>

          </div>
        </header>

        <section className="content">
  {tab === 'Squad Builder' && data ? (
    <SquadBuilder data={data} />
  ) : (
<>
          {/* HERO */}

          <div className="hero">

            <div>

              <div className="eyebrow">
                <span />
                THE NEXT EDGE IN FANTASY
              </div>

              <h1>
                Think sharper.
                <br />
                <em>Play FERAX.</em>
              </h1>

              <p className="hero-sub">
                Your Fantasy Premier League command centre.
                <br />
                Data-led decisions. No guesswork.
              </p>

              <div className="hero-buttons">

                <button
                  className="primary"
                  onClick={() => setTab('Squad Builder')}
                >
                  BUILD YOUR SQUAD
                  <ArrowUpRight size={16} />
                </button>

                <button
                  className="secondary"
                  onClick={() => {
                    setImportMsg('');
                    setShowImport(true);
                  }}
                >
                  IMPORT TEAM
                  <span>↗</span>
                </button>

              </div>

            </div>

            <div className="hero-visual">

              <div className="orbit orbit-a" />
              <div className="orbit orbit-b" />

              <div className="core">
                <span>F</span>

                <small>
                  FERAX
                  <br />
                  ENGINE
                </small>
              </div>

              <div className="orbit-tag tag-one">
                xG / xA
              </div>

              <div className="orbit-tag tag-two">
                LIVE API
              </div>

              <div className="orbit-tag tag-three">
                AI CORE
              </div>

            </div>

            <div className="hero-index">
              01 <span>—</span> INTELLIGENCE SYSTEM
            </div>

          </div>

          {/* GAMEWEEK */}

          <div className="section-head">

            <div>
              <div className="eyebrow">
                LIVE OVERVIEW
              </div>

              <h2>Gameweek intelligence</h2>
            </div>

            <div className="gw-pill">
              <span className="live-dot" />

              {current?.name || 'SEASON DATA'}

              <ChevronDown size={14} />
            </div>

          </div>

          {/* ERROR */}

          {error && (
            <div className="notice">

              <ShieldAlert size={18} />

              <div>
                <b>Live data connection pending</b>

                <p>
                  {error}. Check the Cloudflare Pages API function.
                </p>
              </div>

            </div>
          )}

          {/* STATISTICS */}

          <div className="stats-grid">

            <Stat
              icon={<Trophy />}
              label="CURRENT GAMEWEEK"
              value={current?.name || '—'}
              hint={
                current
                  ? `Deadline ${new Date(
                      current.deadline_time
                    ).toLocaleDateString()}`
                  : 'Awaiting FPL feed'
              }
            />

            <Stat
              icon={<Users />}
              label="PLAYERS TRACKED"
              value={
                data
                  ? data.elements.length.toString()
                  : '—'
              }
              hint="Official player database"
            />

            <Stat
              icon={<Activity />}
              label="DATA ENGINE"
              value={
                data ? 'CONNECTED' : 'STANDBY'
              }
              hint="FPL public endpoints"
            />

            <Stat
              icon={<Sparkles />}
              label="FERAX AI SCORE"
              value="—"
              hint="Activate after squad setup"
            />

          </div>

          {/* LOWER GRID */}

          <div className="lower-grid">

            {/* PLAYER TABLE */}

            <section className="panel players-panel">

              <div className="panel-head">

                <div>
                  <div className="eyebrow">
                    MARKET RADAR
                  </div>

                  <h3>Top performers</h3>
                </div>

                <div className="search-box">
                  <Search size={15} />

                  <input
                    value={query}
                    onChange={event =>
                      setQuery(event.target.value)
                    }
                    placeholder="Search player..."
                  />
                </div>

              </div>

              <div className="table-wrap">

                <table>

                  <thead>
                    <tr>
                      <th>PLAYER</th>
                      <th>CLUB</th>
                      <th>PRICE</th>
                      <th>POINTS</th>
                      <th>FORM</th>
                    </tr>
                  </thead>

                  <tbody>

                    {loading ? (

                      <tr>
                        <td
                          colSpan={5}
                          className="empty"
                        >
                          Synchronising player database…
                        </td>
                      </tr>

                    ) : players.length > 0 ? (

                      players.map(player => (

                        <tr key={player.id}>

                          <td>
                            <b>{player.web_name}</b>

                            <small>
                              {
                                [
                                  '',
                                  'GK',
                                  'DEF',
                                  'MID',
                                  'FWD'
                                ][player.element_type] || '—'
                              }
                            </small>
                          </td>

                          <td>
                            <span className="club">
                              {teamName(player.team)}
                            </span>
                          </td>

                          <td>
                            {money(player.now_cost)}
                          </td>

                          <td className="points">
                            {player.total_points}
                          </td>

                          <td>
                            <span className="form">
                              {player.form}
                            </span>
                          </td>

                        </tr>

                      ))

                    ) : (

                      <tr>
                        <td
                          colSpan={5}
                          className="empty"
                        >
                          No player data available yet.
                        </td>
                      </tr>

                    )}

                  </tbody>

                </table>

              </div>

              <button
                className="text-link"
                onClick={() => setTab('Player Lab')}
              >
                OPEN PLAYER LAB
                <ArrowUpRight size={14} />
              </button>

            </section>

            {/* INSIGHTS */}

            <section className="panel insight-panel">

              <div className="eyebrow">
                THE FERAX EDGE
              </div>

              <h3>
                Every decision,
                <br />
                <em>with an edge.</em>
              </h3>

              <p>
                Turn player data, fixture difficulty and form
                into a smarter weekly strategy.
              </p>

              <div className="insight-list">

                <Insight
                  icon={<Crosshair size={16} />}
                  title="Captain intelligence"
                  description="Compare upside, form and fixtures."
                />

                <Insight
                  icon={<BarChart3 size={16} />}
                  title="Squad diagnostics"
                  description="Find weak spots before deadline."
                />

                <Insight
                  icon={<ShieldAlert size={16} />}
                  title="Risk signals"
                  description="Track minutes, injuries and rotation."
                />

              </div>

            </section>

          </div>

          {/* FOOTER */}

          <footer>
            FERAX LAB

            <span>
              BUILT FOR THE NEXT GAMEWEEK.
            </span>

            <span>
              DATA FROM FPL PUBLIC API
            </span>
          </footer>
</>
)}
        </section>

      </main>

      {/* IMPORT TEAM MODAL */}

      {showImport && (

        <div
          className="modal-backdrop"
          onClick={() => setShowImport(false)}
        >

          <div
            className="modal"
            onClick={event => event.stopPropagation()}
          >

            <button
              className="close"
              onClick={() => setShowImport(false)}
              aria-label="Close"
            >
              <X />
            </button>

            <div className="eyebrow">
              CONNECT YOUR FPL PROFILE
            </div>

            <h2>Import your team.</h2>

            <p>
              Enter your public Fantasy Premier League Team ID.
              No password or account login required.
            </p>

            <label>FPL TEAM ID</label>

            <input
              className="team-input"
              value={teamId}
              onChange={event => {
                setTeamId(
                  event.target.value.replace(/\D/g, '')
                );
                setImportMsg('');
              }}
              placeholder="e.g. 1234567"
              inputMode="numeric"
            />

            <button
              className="primary full"
              onClick={handleImport}
            >
              CONTINUE
              <ArrowUpRight size={16} />
            </button>

            {importMsg && (
              <small className="modal-note">
                {importMsg}
              </small>
            )}

            <small className="privacy">
              Your Team ID is public profile information.
              We never ask for your FPL password.
            </small>

          </div>

        </div>

      )}

    </div>
  );
}

// STATISTICS COMPONENT

function Stat({
  icon,
  label,
  value,
  hint
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="stat-card">

      <div className="stat-top">
        <span>{label}</span>
        <i>{icon}</i>
      </div>

      <strong>{value}</strong>

      <small>{hint}</small>

    </div>
  );
}

// INSIGHT COMPONENT

function Insight({
  icon,
  title,
  description
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div>

      <span className="insight-icon">
        {icon}
      </span>

      <div>
        <b>{title}</b>
        <small>{description}</small>
      </div>

    </div>
  );
}


