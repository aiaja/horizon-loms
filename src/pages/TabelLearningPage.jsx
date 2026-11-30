import { useEffect, useRef, useState } from 'react';
import { CATEGORY_THEMES, LEGEND_ORDER } from '../data/categories';
import { ELEMENTS_BY_Z, PERIODIC_TILES } from '../data/elements';
import { BohrAtom } from '../components/BohrAtom';
import { ElementFlashcard } from '../components/ElementFlashcard';
import { TactileAmberButton } from '../components/TactileButton';
import { SFX } from '../utils/sfx';

export function TabelLearningPage({ onOpenInLab }) {
  const [selectedZ, setSelectedZ] = useState(14);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeCat, setActiveCat] = useState(null);
  const [hoveredCat, setHoveredCat] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  //tutup dropdown kategori di hp kalo user tap di luar area menu atau mencet esc
  useEffect(() => {
    if (!dropdownOpen) return undefined;
    const onPointerDown = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [dropdownOpen]);

  //kalo user lagi milih kategori terus ngeklik area luar tombol unsur yg aktif, balikin lagi ke semua kategori
  useEffect(() => {
    if (!activeCat || drawerOpen) return undefined;
    const onPointerDown = (e) => {
      const t = e.target;
      if (
        t.closest('.ua-ptile:not(:disabled)') ||
        t.closest('.ua-legend-pill') ||
        t.closest('.ua-cat-dropdown') ||
        t.closest('.ua-search-input-wrap') ||
        t.closest('.ua-topnav') ||
        t.closest('.ua-sfx-pill')
      ) {
        return;
      }
      setActiveCat(null);
      setHoveredCat(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [activeCat, drawerOpen]);

  const element = ELEMENTS_BY_Z[selectedZ] || ELEMENTS_BY_Z[14];
  const [dispCounts, setDispCounts] = useState({ p: element.z, n: element.neutrons, e: element.z });
  const dispRef = useRef({ p: element.z, n: element.neutrons });

  // biar angka proton sama neutronnya jalan halus tiap ganti unsur di tabel
  useEffect(() => {
    const startP = dispRef.current.p;
    const startN = dispRef.current.n;
    const targetP = element.z;
    const targetN = element.neutrons;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf;
    const t0 = performance.now();
    const tick = (now) => {
      const k = reduced ? 1 : Math.min(1, (now - t0) / 300);
      const ease = 1 - Math.pow(1 - k, 3);
      const next = {
        p: Math.round(startP + (targetP - startP) * ease),
        n: Math.round(startN + (targetN - startN) * ease),
        e: Math.round(startP + (targetP - startP) * ease),
      };
      dispRef.current = { p: next.p, n: next.n };
      setDispCounts(next);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [element.z, element.neutrons]);

  const theme = CATEGORY_THEMES[element.cat] || CATEGORY_THEMES.unknown;
  const q = searchQuery.trim().toLowerCase();
  const effectiveCat = hoveredCat || activeCat;

  const mainTiles = PERIODIC_TILES.filter((t) => t.row !== null);
  const lanthanides = PERIODIC_TILES.filter((t) => !t.isRange && t.fRow === 1);
  const actinides = PERIODIC_TILES.filter((t) => !t.isRange && t.fRow === 2);

  const matchesFilter = (tile) => {
    if (effectiveCat) return !tile.isRange && tile.cat === effectiveCat;
    if (!q) return true;
    if (tile.isRange) return false;
    return (
      tile.sym.toLowerCase().includes(q) ||
      tile.latinName.toLowerCase().includes(q) ||
      tile.nameId.toLowerCase().includes(q) ||
      tile.enName.toLowerCase().includes(q) ||
      String(tile.z) === q
    );
  };

  const handleTileClick = (tile) => {
    if (!matchesFilter(tile)) return;
    const targetZ = tile.isRange ? (tile.label === '57-71' ? 57 : 89) : tile.z;
    SFX.pop((targetZ % 12) + 1);
    setSelectedZ(targetZ);
    setDrawerOpen(true);
  };

  const renderElementTiles = (tiles, isFBlock = false) =>
    tiles.map((tile, idx) => {
      const isSelected = drawerOpen && !tile.isRange && tile.z === selectedZ;
      const isDimmed = !matchesFilter(tile);
      return (
        <button
          key={tile.isRange ? `range-${idx}` : tile.z}
          type="button"
          disabled={isDimmed}
          onClick={() => handleTileClick(tile)}
          className={`ua-ptile ${tile.isRange ? 'is-range' : ''} ${isSelected ? 'is-active' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
          style={{
            gridColumn: isFBlock ? tile.fCol : tile.col,
            gridRow: isFBlock ? tile.fRow : tile.row,
            background: tile.bg,
          }}
          aria-label={tile.isRange ? `Rentang ${tile.label}` : `${tile.latinName}, nomor atom ${tile.z}`}
          aria-pressed={isSelected}
        >
          {tile.isRange ? (
            <span style={{ fontSize: 10, fontWeight: 700 }}>{tile.label}</span>
          ) : (
            <>
              <span className="ua-ptile-num">{tile.z}</span>
              <span className="ua-ptile-sym">{tile.sym}</span>
              <span className="ua-ptile-name">{tile.latinName}</span>
            </>
          )}
        </button>
      );
    });

  return (
    <>
      <div className="ua-view-enter">
        <section className="ua-card" aria-label="Tabel Periodik Interaktif">
          <div className="ua-table-toolbar">
            <div className="ua-legend-wrap" role="group" aria-label="Filter kategori unsur">
              {LEGEND_ORDER.map((catId) => {
                const cat = CATEGORY_THEMES[catId];
                const isSelected = activeCat === catId;
                const isDimmed = effectiveCat && effectiveCat !== catId;
                return (
                  <button
                    key={catId}
                    type="button"
                    onMouseEnter={() => setHoveredCat(catId)}
                    onMouseLeave={() => setHoveredCat(null)}
                    onFocus={() => setHoveredCat(catId)}
                    onBlur={() => setHoveredCat(null)}
                    onClick={() => { SFX.click(); setActiveCat(isSelected ? null : catId); }}
                    className={`ua-legend-pill ${isSelected ? 'is-selected' : ''} ${hoveredCat === catId ? 'is-hovered' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
                    style={{ background: cat.pillBg }}
                    aria-pressed={isSelected}
                  >
                    <span className="ua-legend-dot" style={{ background: cat.dot }} />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="ua-cat-dropdown" ref={dropdownRef}>
              <button
                type="button"
                className="ua-cat-dropdown-btn"
                style={{ background: activeCat ? CATEGORY_THEMES[activeCat].pillBg : '#f3f2f2' }}
                onClick={() => { SFX.click(); setDropdownOpen((o) => !o); }}
                aria-haspopup="listbox"
                aria-expanded={dropdownOpen}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span
                    className="ua-legend-dot"
                    style={{ background: activeCat ? CATEGORY_THEMES[activeCat].dot : '#707070' }}
                  />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {activeCat ? CATEGORY_THEMES[activeCat].label : 'Semua Kategori Unsur'}
                  </span>
                </span>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    flexShrink: 0,
                    transform: dropdownOpen ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.16s ease',
                  }}
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {dropdownOpen && (
                <div className="ua-cat-dropdown-menu" role="listbox" aria-label="Pilih kategori unsur">
                  <button
                    type="button"
                    role="option"
                    aria-selected={!activeCat}
                    className={`ua-cat-dropdown-item ${!activeCat ? 'is-active' : ''}`}
                    onClick={() => {
                      SFX.click();
                      setActiveCat(null);
                      setDropdownOpen(false);
                    }}
                  >
                    <span className="ua-legend-dot" style={{ background: '#707070' }} />
                    <span style={{ flex: 1, textAlign: 'left' }}>Semua Kategori Unsur</span>
                    {!activeCat && <span aria-hidden="true">✓</span>}
                  </button>
                  {LEGEND_ORDER.map((catId) => {
                    const cat = CATEGORY_THEMES[catId];
                    const isSelected = activeCat === catId;
                    return (
                      <button
                        key={catId}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`ua-cat-dropdown-item ${isSelected ? 'is-active' : ''}`}
                        onClick={() => {
                          SFX.click();
                          setActiveCat(isSelected ? null : catId);
                          setDropdownOpen(false);
                        }}
                      >
                        <span className="ua-legend-dot" style={{ background: cat.dot }} />
                        <span style={{ flex: 1, textAlign: 'left' }}>{cat.label}</span>
                        {isSelected && <span aria-hidden="true">✓</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="ua-search-input-wrap">
              <svg
                className="ua-search-icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari unsur (Aurum, Fe, 14)..."
                className="ua-search-input"
                aria-label="Cari unsur di tabel periodik"
              />
            </div>
          </div>

          <div className="ua-ptable-scroll-hint" aria-hidden="true">
            <span>← Geser ke samping untuk ke-18 golongan · Klik unsur untuk lihat detail →</span>
          </div>

          <div className="ua-ptable-scroll-wrap">
            <div className="ua-ptable-scroll">
              <div className="ua-ptable-grid">{renderElementTiles(mainTiles, false)}</div>
              <div className="ua-fblock-grid">{renderElementTiles([...lanthanides, ...actinides], true)}</div>
            </div>
          </div>
        </section>
      </div>

      {drawerOpen && (
        <div
          className="ua-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Detail unsur ${element.nameId || element.latinName}`}
          onClick={(e) => { if (e.target === e.currentTarget) { SFX.click(); setDrawerOpen(false); } }}
        >
          <aside className="ua-table-drawer">
            <div className="ua-table-drawer-scroll">
              <div className="ua-drawer-header">
                <div
                  className="ua-element-square"
                  style={{ width: 96, height: 96, padding: '8px 10px', background: theme.bg }}
                >
                  <span style={{ fontSize: 10, fontWeight: 600 }}>{element.z}</span>
                  <span style={{ fontSize: 34, fontWeight: 800, lineHeight: '38px' }}>{element.sym}</span>
                  <span style={{ fontSize: 10, fontWeight: 600 }}>{element.latinName}</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <div className="ua-legend-pill ua-drawer-cat-badge" style={{ background: theme.pillBg }}>
                      <span className="ua-legend-dot" style={{ background: theme.dot }} />
                      <span>{theme.label}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => { SFX.click(); setDrawerOpen(false); }}
                      className="ua-modal-close-btn"
                      aria-label="Tutup detail unsur"
                    >
                      ✕
                    </button>
                  </div>

                  <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, lineHeight: '28px', color: '#000' }}>
                    {element.nameId || element.latinName} ({element.sym})
                  </h2>
                  <div style={{ fontSize: 12, color: '#1b1a18', lineHeight: '16px' }}>
                    Periode {element.period} · Golongan {element.group} · Massa Atom ≈ {element.mass}
                  </div>
                </div>
              </div>

              <ElementFlashcard key={element.z} element={element} />

              <div className="ua-counters-row ua-drawer-counters">
                <div className="ua-counter-box">
                  <span className="lbl">Proton</span>
                  <span className="val" style={{ color: '#fc6e48' }}>{dispCounts.p}</span>
                </div>
                <div className="ua-counter-box">
                  <span className="lbl">Neutron</span>
                  <span className="val" style={{ color: '#8bbfe7' }}>{dispCounts.n}</span>
                </div>
                <div className="ua-counter-box">
                  <span className="lbl">Elektron</span>
                  <span className="val" style={{ color: '#8885d2' }}>{dispCounts.e}</span>
                </div>
              </div>

              <div className="ua-info-panel">
                <div style={{ fontSize: 15.5, fontWeight: 700, color: '#000' }}>
                  Mengapa Sifatnya Seperti Ini?
                </div>
                <p style={{ margin: 0, fontSize: 14, lineHeight: '21px', color: '#1b1a18' }}>
                  {element.why}
                </p>
              </div>

              <div
                className="ua-everyday-panel"
                style={{
                  background: theme.lightCardBg,
                  borderColor: theme.bg,
                  borderBottomWidth: 5,
                }}
              >
                <div style={{ fontSize: 15.5, fontWeight: 700, color: '#000' }}>
                  Di kehidupan Sehari-hari
                </div>
                <p style={{ margin: 0, fontSize: 14, lineHeight: '21px', color: '#1b1a18' }}>
                  {element.everyday}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', padding: '4px 0' }}>
                <BohrAtom protons={element.z} neutrons={element.neutrons} electrons={element.z} size={220} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', paddingBottom: 8 }}>
                <TactileAmberButton onClick={() => { SFX.click(); setDrawerOpen(false); onOpenInLab(element); }}>
                  Menuju Atom Lab
                </TactileAmberButton>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
