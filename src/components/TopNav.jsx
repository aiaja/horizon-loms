import { FIGMA_ASSETS } from '../assets/figmaAssets';
import { SFX } from '../utils/sfx';
import { AudioControls } from './AudioControls';

const TABS = [
  { id: 'table', label: 'Tabel Learning' },
  { id: 'lab', label: 'Atom Lab' },
  { id: 'combine', label: 'Combine Challenge' },
  { id: 'battle', label: 'Atom Battle' },
];

export function TopNav({ page, onNavigate }) {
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
                {t.label}
              </button>
            );
          })}
        </div>
      </nav>

      <AudioControls />
    </div>
  );
}
