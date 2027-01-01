
import { useMemo, useState } from 'react';
import { Search, Plus, X, Shield, Trophy } from 'lucide-react';

type Player = {
  id: number;
  web_name: string;
  team: number;
  element_type: number;
  now_cost: number;
  total_points: number;
  form: string;
  status: string;
};

type Props = {
  data: {
    elements: Player[];
    teams: { id: number; name: string; short_name: string }[];
  };
};

const formations = [
  '3-4-3', '3-5-2', '4-4-2',
  '4-3-3', '4-5-1', '5-3-2',
  '5-4-1', '5-2-3'
];

const limits: Record<number, number> = {
  1: 2, 2: 5, 3: 5, 4: 3
};

const positions: Record<number, string> = {
  1: 'Goalkeepers',
  2: 'Defenders',
  3: 'Midfielders',
  4: 'Forwards'
};

const price = (n: number) => `£${(n / 10).toFixed(1)}m`;

export default function SquadBuilder({ data }: Props) {
  const [selected, setSelected] = useState<number[]>([]);
  const [formation, setFormation] = useState('4-4-2');
  const [position, setPosition] = useState(1);
  const [query, setQuery] = useState('');
  const [captain, setCaptain] = useState<number | null>(null);
  const [vice, setVice] = useState<number | null>(null);

  const squad = useMemo(
    () => data.elements.filter(p => selected.includes(p.id)),
    [data, selected]
  );

  const spent = squad.reduce((sum, p) => sum + p.now_cost, 0);
  const remaining = 1000 - spent;

  const teamCounts = (teamId: number) =>
    squad.filter(p => p.team === teamId).length;

  const positionCounts = (type: number) =>
    squad.filter(p => p.element_type === type).length;

  const available = useMemo(() => {
    return data.elements
      .filter(p => p.element_type === position)
      .filter(p => !selected.includes(p.id))
      .filter(p =>
        !query ||
        p.web_name.toLowerCase().includes(query.toLowerCase())
      )
      .sort((a, b) => b.total_points - a.total_points);
  }, [data, position, query, selected]);

  const formationParts = formation.split('-').map(Number);

  const starters = [
    ...squad.filter(p => p.element_type === 1).slice(0, 1),
    ...squad.filter(p => p.element_type === 2).slice(0, formationParts[0]),
    ...squad.filter(p => p.element_type === 3).slice(0, formationParts[1]),
    ...squad.filter(p => p.element_type === 4).slice(0, formationParts[2])
  ];

  const bench = squad.filter(
    p => !starters.some(s => s.id === p.id)
  );

  const addPlayer = (player: Player) => {
    if (selected.length >= 15) return;
    if (positionCounts(player.element_type) >= limits[player.element_type]) return;
    if (teamCounts(player.team) >= 3) return;
    if (player.now_cost > remaining) return;

    setSelected(prev => [...prev, player.id]);
  };

  const removePlayer = (id: number) => {
    setSelected(prev => prev.filter(x => x !== id));
    if (captain === id) setCaptain(null);
    if (vice === id) setVice(null);
  };

  const complete =
    selected.length === 15 &&
    positionCounts(1) === 2 &&
    positionCounts(2) === 5 &&
    positionCounts(3) === 5 &&
    positionCounts(4) === 3 &&
    starters.length === 11;

  const teamName = (id: number) =>
    data.teams.find(t => t.id === id)?.short_name || '—';

  return (
    <div className="sb">
      <style>{`
        .sb{color:#eef5ef;padding:24px 0;font-family:inherit}
        .sb-head{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:22px}
        .sb h2{font-size:28px;margin:5px 0}
        .sb-muted{color:#89958d;font-size:12px}
        .sb-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:18px}
        .sb-card{background:#101713;border:1px solid #29372d;border-radius:15px;padding:17px;margin-bottom:15px}
        .sb-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:15px}
        .sb-stat{background:#101713;border:1px solid #29372d;border-radius:12px;padding:12px}
        .sb-stat strong{display:block;color:#c4ff45;font-size:19px;margin-top:5px}
        .sb-pitch{background:linear-gradient(150deg,#153b2a,#0b241a);border:1px solid #355640;border-radius:15px;padding:17px;text-align:center}
        .sb-line{display:flex;justify-content:center;gap:7px;flex-wrap:wrap;margin:17px 0}
        .sb-slot{background:#0d1711;border:1px solid #52713f;border-radius:9px;padding:9px 7px;min-width:68px;max-width:105px;flex:1}
        .sb-slot b{display:block;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .sb-slot small{display:block;color:#c4ff45;font-size:10px;margin-top:5px}
        .sb-empty{border:1px dashed #627b61;color:#9caa9e;border-radius:9px;padding:12px 6px;min-width:65px;flex:1;font-size:11px}
        .sb-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}
        .sb button,.sb select,.sb input{font:inherit}
        .sb-btn{border:1px solid #35443a;background:#151e18;color:#eaf1eb;border-radius:8px;padding:9px 12px;cursor:pointer}
        .sb-btn.active{background:#c4ff45;color:#10170e;border-color:#c4ff45;font-weight:700}
        .sb-search{display:flex;align-items:center;gap:8px;background:#0b110d;border:1px solid #344438;padding:10px;border-radius:9px;margin:12px 0}
        .sb-search input{background:transparent;border:0;outline:0;color:white;width:100%;min-width:0}
        .sb-player{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:11px 0;border-bottom:1px solid #28332b}
        .sb-player:last-child{border:0}
        .sb-player b{font-size:13px}
        .sb-player small{display:block;color:#91a094;font-size:11px;margin-top:3px}
        .sb-add{border:1px solid #c4ff45;background:#c4ff45;color:#111;border-radius:8px;padding:8px 10px;font-weight:700}
        .sb-add:disabled{opacity:.35}
        .sb-select{background:#101713;color:white;border:1px solid #344438;border-radius:8px;padding:9px;width:100%;margin-top:7px}
        .sb-warning{color:#ffb36a;font-size:12px;margin-top:12px}
        .sb-good{color:#c4ff45;font-size:12px;margin-top:12px}
        .sb-bench{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
        .sb-bench span{background:#19231c;border:1px solid #344438;padding:9px;border-radius:8px;font-size:12px}
        @media(max-width:760px){.sb-grid{grid-template-columns:1fr}.sb h2{font-size:23px}.sb-card{padding:13px}.sb-slot{min-width:60px}}
      `}</style>

      <div className="sb-head">
        <div>
          <div className="sb-muted">FERAX LAB / TEAM MANAGEMENT</div>
          <h2>Squad Builder</h2>
          <div className="sb-muted">Build your ultimate FPL squad.</div>
        </div>
        <button className="sb-btn" onClick={() => {
          setSelected([]);
          setCaptain(null);
          setVice(null);
        }}>
          <X size={14} /> Clear squad
        </button>
      </div>

      <div className="sb-stats">
        <div className="sb-stat">
          <span className="sb-muted">SQUAD</span>
          <strong>{selected.length}/15</strong>
        </div>
        <div className="sb-stat">
          <span className="sb-muted">REMAINING</span>
          <strong>{price(Math.max(0, remaining))}</strong>
        </div>
        <div className="sb-stat">
          <span className="sb-muted">SPENT</span>
          <strong>{price(spent)}</strong>
        </div>
      </div>

      <div className="sb-grid">
        <div>
          <div className="sb-card">
            <div className="sb-muted">STARTING XI · FORMATION</div>
            <select
              className="sb-select"
              value={formation}
              onChange={e => setFormation(e.target.value)}
            >
              {formations.map(f => <option key={f}>{f}</option>)}
            </select>

            <div className="sb-pitch">
              <div className="sb-muted">FERAX ARENA</div>

              {[4, 3, 2, 1].map(type => {
                const count = type === 1
                  ? 1
                  : formationParts[type - 2];

                const players = type === 1
                  ? starters.filter(p => p.element_type === 1)
                  : starters.filter(p => p.element_type === type);

                return (
                  <div className="sb-line" key={type}>
                    {Array.from({ length: count }, (_, i) => {
                      const p = players[i];
                      return (
                        <div className={p ? 'sb-slot' : 'sb-empty'} key={i}>
                          {p ? (
                            <>
                              <b>{p.web_name}</b>
                              <small>{price(p.now_cost)}</small>
                            </>
                          ) : (
                            positions[type].replace(/s$/, '') 
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            <div className="sb-muted" style={{marginTop:14}}>
              BENCH · {bench.length} PLAYERS
            </div>
            <div className="sb-bench">
              {bench.map(p => (
                <span key={p.id}>{p.web_name}</span>
              ))}
              {bench.length === 0 && <span>Bench is empty</span>}
            </div>
          </div>

          <div className="sb-card">
            <b><Trophy size={15} /> Captain selection</b>
            <label className="sb-muted">Captain</label>
            <select className="sb-select" value={captain ?? ''}
              onChange={e => setCaptain(e.target.value ? Number(e.target.value) : null)}>
              <option value="">Choose captain</option>
              {starters.map(p => <option key={p.id} value={p.id}>{p.web_name}</option>)}
            </select>

            <label className="sb-muted">Vice captain</label>
            <select className="sb-select" value={vice ?? ''}
              onChange={e => setVice(e.target.value ? Number(e.target.value) : null)}>
              <option value="">Choose vice captain</option>
              {starters.filter(p => p.id !== captain).map(p => (
                <option key={p.id} value={p.id}>{p.web_name}</option>
              ))}
            </select>

            {complete && captain && vice && captain !== vice
              ? <p className="sb-good">Squad complete. Captain and vice selected.</p>
              : <p className="sb-warning">Complete all 15 positions and select captain and vice.</p>}
          </div>
        </div>

        <div className="sb-card">
          <div className="sb-muted">PLAYER MARKET</div>
          <h3>Select your players</h3>

          <div className="sb-tabs">
            {[1, 2, 3, 4].map(type => (
              <button key={type}
                className={`sb-btn ${position === type ? 'active' : ''}`}
                onClick={() => {setPosition(type);setQuery('');}}>
                {['','GK','DEF','MID','FWD'][type]}
                {' '}{positionCounts(type)}/{limits[type]}
              </button>
            ))}
          </div>

          <div className="sb-search">
            <Search size={16}/>
            <input value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Search players..."/>
          </div>

          <div className="sb-muted">
            Sorted by total FPL points · Official player data
          </div>

          {available.slice(0, 50).map(p => {
            const blocked =
              selected.length >= 15 ||
              positionCounts(p.element_type) >= limits[p.element_type] ||
              teamCounts(p.team) >= 3 ||
              p.now_cost > remaining ||
              p.status !== 'a';

            return (
              <div className="sb-player" key={p.id}>
                <div>
                  <b>{p.web_name}</b>
                  <small>{teamName(p.team)} · {price(p.now_cost)} · {p.total_points} pts</small>
                  <small>Form {p.form}</small>
                </div>
                <button className="sb-add" disabled={blocked}
                  onClick={() => addPlayer(p)}>
                  <Plus size={14}/>
                </button>
              </div>
            );
          })}

          {available.length === 0 && (
            <p className="sb-muted">No available players found.</p>
          )}

          <div className="sb-muted" style={{marginTop:15}}>
            Selected players: {selected.length} / 15
          </div>
        </div>
      </div>

      <div className="sb-card" style={{marginTop:15}}>
        <h3><Shield size={16}/> Your full squad</h3>
        {[1, 2, 3, 4].map(type => (
          <div key={type} style={{marginTop:15}}>
            <b>{positions[type]} ({positionCounts(type)}/{limits[type]})</b>
            {squad.filter(p => p.element_type === type).map(p => (
              <div className="sb-player" key={p.id}>
                <div>
                  <b>{p.web_name}</b>
                  <small>{teamName(p.team)} · {price(p.now_cost)}</small>
                </div>
                <button className="sb-btn" onClick={() => removePlayer(p.id)}>
                  <X size={14}/>
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
