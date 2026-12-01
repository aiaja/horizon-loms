import { FIGMA_ASSETS } from '../assets/figmaAssets';
import { useLearningState } from '../context/useLearningState';
import { SFX } from '../utils/sfx';
import { AudioControls } from './AudioControls';
import { MiniTableIcon } from './MascotHead';

const TABS = [
  { id: 'table', label: 'Table Learning' },
  { id: 'lab', label: 'Atom Lab' },
  { id: 'combine', label: 'Combine Challenge' },
  { id: 'battle', label: 'Atom Battle' },
];

const GRADE_PILLS = [
  { id: 'all', label: 'Semua' },
  { id: '9', label: 'IX' },
  { id: '10', label: 'X' },
];

function renderTabIcon(id) {
  if (id === 'table') {
    return (
      <span className="ua-nav-tab-icon is-table" aria-hidden="true">
        <MiniTableIcon />
      </span>
    );
  }
  if (id === 'lab') {
    return (
      <span className="ua-nav-tab-icon is-lab" aria-hidden="true">
        <img src={FIGMA_ASSETS.atomLabIcon} alt="" width={24} height={26} />
      </span>
    );
  }
  if (id === 'combine') {
    return (
      <span className="ua-nav-tab-icon is-combine" aria-hidden="true">
        <img src={FIGMA_ASSETS.combineIcon} alt="" width={34} height={20} />
      </span>
    );
  }
  return (
    <span className="ua-nav-tab-icon is-battle" aria-hidden="true">
      <img src={FIGMA_ASSETS.battleLayer1} alt="" width={18} height={19} className="ua-nav-battle-back" />
      <img src={FIGMA_ASSETS.battleLayer2} alt="" width={18} height={21} className="ua-nav-battle-front" />
    </span>
  );
}

export function TopNav({ page, onNavigate }) {
  const ls = useLearningState();

  if (page === 'home') return null;

  const handleNav = (id) => {
    SFX.click();
    onNavigate(id);
  };

  return (
    <div className="ua-topnav-wrap">
      <nav className="ua-topnav" aria-label="Navigasi Utama UtakAtik">
        <button
          type="button"
          onClick={() => handleNav('home')}
          aria-label="Beranda UtakAtik"
          className="ua-btn-amber-outer no-white-ring ua-nav-home-btn"
          aria-current={page === 'home' ? 'page' : undefined}
        >
          <span className="ua-btn-amber-inner" style={{ padding: '8px 16px 12px' }}>
            <img src={FIGMA_ASSETS.homeIcon} alt="" width={24} height={24} />
          </span>
        </button>

        <div className="ua-topnav-tabs-scroll">
          {TABS.map((t) => {
            const isActive = page === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleNav(t.id)}
                className={`ua-nav-tab ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                {renderTabIcon(t.id)}
                <span className="ua-nav-tab-label">{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {ls && (
        <div className="ua-topnav-study">
          <div className="ua-grade-seg" role="group" aria-label="Pilih fokus jenjang belajar">
            {GRADE_PILLS.map((g) => {
              const active = ls.gradeMode === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => { SFX.click(); ls.setGradeMode(g.id); }}
                  className={`ua-grade-seg-btn ${active ? 'is-active' : ''}`}
                  aria-pressed={active}
                >
                  {g.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <AudioControls />
    </div>
  );
}
