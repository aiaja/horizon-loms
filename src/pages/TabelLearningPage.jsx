import { useEffect, useRef, useState } from 'react';
import { CATEGORY_THEMES, LEGEND_ORDER } from '../data/categories';
import { ELEMENTS_BY_Z, PERIODIC_TILES } from '../data/elements';
import { TABLE_SPOTLIGHTS } from '../data/labMissions';
import { getElectronShells } from '../utils/chemistry';
import { BohrAtom } from '../components/BohrAtom';
import { ElementFlashcard } from '../components/ElementFlashcard';
import { TactileAmberButton } from '../components/TactileButton';
import { EverydayVisual } from '../components/EverydayVisual';
import { SFX } from '../utils/sfx';

export function TabelLearningPage({ onOpenInLab }) {
  const [selectedZ, setSelectedZ] = useState(14);
  const [activeCat, setActiveCat] = useState(null);
  const [hoveredCat, setHoveredCat] = useState(null);
  const [hoveredSpotZ, setHoveredSpotZ] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [tripletTab, setTripletTab] = useState('macro');
  const [macroActive, setMacroActive] = useState(false);
  const [mobileModalOpen, setMobileModalOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = (e) => {
      setIsMobile(e.matches);
      if (!e.matches) setMobileModalOpen(false);
    };
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!mobileModalOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileModalOpen]);

  // biar angka proton sama neutronnya jalan halus tiap ganti unsur di tabel
  const element = ELEMENTS_BY_Z[selectedZ] || ELEMENTS_BY_Z[14];
  const [dispCounts, setDispCounts] = useState({ p: element.z, n: element.neutrons, e: element.z });
  const dispRef = useRef({ p: element.z, n: element.neutrons });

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
  const shells = getElectronShells(element.z, element.z);
  const q = searchQuery.trim().toLowerCase();
  const effectiveCat = hoveredCat || activeCat;

  const mainTiles = PERIODIC_TILES.filter((t) => t.row !== null);
  const lanthanides = PERIODIC_TILES.filter((t) => !t.isRange && t.fRow === 1);
  const actinides = PERIODIC_TILES.filter((t) => !t.isRange && t.fRow === 2);

  const matchesFilter = (tile) => {
    if (hoveredSpotZ !== null) return !tile.isRange && tile.z === hoveredSpotZ;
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

  const selectElement = (targetZ) => {
    SFX.pop((targetZ % 12) + 1);
    setSelectedZ(targetZ);
    setMacroActive(false);
    if (isMobile) setMobileModalOpen(true);
  };

  const handleTileClick = (tile) => {
    const targetZ = tile.isRange ? (tile.label === '57-71' ? 57 : 89) : tile.z;
    selectElement(targetZ);
  };

  const renderElementTiles = (tiles, isFBlock = false) =>
    tiles.map((tile, idx) => {
      const isSelected = !tile.isRange && tile.z === selectedZ;
      const isSpotHover = !tile.isRange && tile.z === hoveredSpotZ;
      const isDimmed = !matchesFilter(tile);
      return (
        <button
          key={tile.isRange ? `range-${idx}` : tile.z}
          type="button"
          onClick={() => handleTileClick(tile)}
          className={`ua-ptile ${tile.isRange ? 'is-range' : ''} ${isSelected ? 'is-active' : ''} ${isSpotHover ? 'is-spot-hover' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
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

  const renderTripletBody = (inModal = false) => (
    <>
      <div className="ua-triplet-tabs" role="tablist" aria-label="Tingkat Pemahaman Johnstone">
        {[
          ['macro', inModal ? '1. Wujud' : '1. Nampak Mata (Makro)'],
          ['micro', inModal ? '2. Atom' : '2. Atom & Kulit (Partikel)'],
          ['symbol', inModal ? '3. Simbol' : '3. Makna Simbol'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            onClick={() => { SFX.click(); setTripletTab(id); }}
            className={`ua-triplet-tab ${tripletTab === id ? 'is-active' : ''}`}
            aria-selected={tripletTab === id}
          >
            {label}
          </button>
        ))}
      </div>

      {tripletTab === 'macro' && (
        <>
          <div
            className="ua-everyday-panel"
            style={{
              background: theme.lightCardBg,
              borderColor: theme.bg,
              boxShadow: `0 4px 0 ${theme.bg}`,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ fontSize: 15.5, fontWeight: 700, color: '#000' }}>
                Wujud Nyata: {element.everydayItem}
              </div>
              <button
                type="button"
                onClick={() => { SFX.pop(5); setMacroActive((a) => !a); }}
                style={{
                  minHeight: 40,
                  padding: '6px 14px',
                  borderRadius: 20,
                  border: `2px solid ${theme.bg}`,
                  background: macroActive ? theme.bg : '#ffffff',
                  color: macroActive ? '#ffffff' : '#1b1a18',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {macroActive ? 'Kembalikan Wujud' : `Simulasikan Sifat ${element.sym}`}
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 6 }}>
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 14,
                  background: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease',
                  transform: macroActive ? 'scale(1.12) rotate(-6deg)' : 'none',
                  boxShadow: macroActive ? `0 0 0 6px ${theme.pillBg}` : 'none',
                }}
              >
                <EverydayVisual z={element.z} iconKey={element.iconKey} size={48} />
              </div>
              <p style={{ margin: 0, fontSize: 14.5, lineHeight: '22px', color: '#1b1a18' }}>
                {element.everyday}
              </p>
            </div>
          </div>

          <div className="ua-info-panel">
            <div style={{ fontSize: 15.5, fontWeight: 700, color: '#000' }}>
              Mengapa Sifatnya Seperti Ini?
            </div>
            <p style={{ margin: 0, fontSize: 14.5, lineHeight: '22px', color: '#1b1a18' }}>
              {element.why}
            </p>
          </div>
        </>
      )}

      {tripletTab === 'micro' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="ua-counters-row">
            <div className="ua-counter-box">
              <span className="lbl">Proton (+)</span>
              <span className="val" style={{ color: '#fc6e48' }}>{dispCounts.p}</span>
            </div>
            <div className="ua-counter-box">
              <span className="lbl">Neutron (0)</span>
              <span className="val" style={{ color: '#8bbfe7' }}>{dispCounts.n}</span>
            </div>
            <div className="ua-counter-box">
              <span className="lbl">Elektron (-)</span>
              <span className="val" style={{ color: '#8885d2' }}>{dispCounts.e}</span>
            </div>
          </div>
          {inModal && (
            <div style={{ background: '#f8fafc', borderRadius: 16, padding: 10, display: 'flex', justifyContent: 'center' }}>
              <BohrAtom protons={element.z} neutrons={element.neutrons} electrons={element.z} size={175} />
            </div>
          )}
          <div className="ua-info-panel">
            <div style={{ fontSize: 15.5, fontWeight: 700, color: '#000' }}>
              Susunan Kulit Elektron ({shells.join(' · ')})
            </div>
            <p style={{ margin: 0, fontSize: 14.5, lineHeight: '22px', color: '#1b1a18' }}>
              Terdapat <strong>{shells.length}</strong> lapisan kulit elektron mengitari inti. Kulit terluarnya berisi{' '}
              <strong>{shells[shells.length - 1]} elektron valensi</strong> yang menentukan cara {element.latinName} bereaksi!
            </p>
          </div>
        </div>
      )}

      {tripletTab === 'symbol' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="ua-info-panel" style={{ background: '#f8f7f5' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  background: '#ffffff',
                  border: `3px solid ${theme.bg}`,
                  borderRadius: 14,
                  padding: '10px 16px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, color: '#707070' }}>Massa {element.mass}</div>
                <div style={{ fontSize: 30, fontWeight: 800, color: theme.bg, lineHeight: 1.1 }}>{element.sym}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#1b1a18' }}>Proton {element.z}</div>
              </div>
              <div style={{ flex: '1 1 180px', minWidth: 0, fontSize: 14, lineHeight: '21px', color: '#1b1a18' }}>
                <div>
                  <strong>Huruf {element.sym}</strong> diambil dari nama Latin <em>{element.latinName}</em>
                  {element.nameId !== element.latinName ? ` (bahasa Indonesia: ${element.nameId})` : ''}.
                </div>
                <div><strong>Angka {element.z}</strong> adalah tanda tangan unik jumlah Proton di inti.</div>
                <div><strong>Angka ≈ {element.mass}</strong> adalah jumlah Proton + Neutron (inti atom).</div>
              </div>
            </div>
          </div>
          {inModal && <ElementFlashcard key={element.z} element={element} />}
        </div>
      )}
    </>
  );

  return (
    <>
      <div className="ua-view-enter">
        <section className="ua-card" aria-label="Tabel Periodik Interaktif">
          <div className="ua-search-row">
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

            <div className="ua-spotlight-row" role="group" aria-label="Contoh unsur populer">
              {TABLE_SPOTLIGHTS.map((sp) => (
                <button
                  key={sp.z}
                  type="button"
                  onMouseEnter={() => setHoveredSpotZ(sp.z)}
                  onMouseLeave={() => setHoveredSpotZ(null)}
                  onFocus={() => setHoveredSpotZ(sp.z)}
                  onBlur={() => setHoveredSpotZ(null)}
                  onClick={() => selectElement(sp.z)}
                  className={`ua-spot-pill ${selectedZ === sp.z ? 'is-active' : ''}`}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>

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

          <div className="ua-ptable-scroll-hint" aria-hidden="true">
            <span>← Geser ke samping untuk ke-18 golongan · Tap unsur untuk detail →</span>
          </div>

          <div className="ua-ptable-scroll-wrap">
            <div className="ua-ptable-scroll">
              <div className="ua-ptable-grid">{renderElementTiles(mainTiles, false)}</div>
              <div className="ua-fblock-grid">{renderElementTiles([...lanthanides, ...actinides], true)}</div>
            </div>
          </div>
        </section>

        <section className="ua-detail-layout" aria-label={`Detail unsur ${element.latinName}`}>
          <div className="ua-detail-main">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
                <div className="ua-element-square" style={{ background: theme.bg }}>
                  <span style={{ fontSize: 10, fontWeight: 600 }}>{element.z}</span>
                  <span style={{ fontSize: 36, fontWeight: 800, lineHeight: '42px' }}>{element.sym}</span>
                  <span style={{ fontSize: 10, fontWeight: 600 }}>{element.latinName}</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
                  <div className="ua-legend-pill" style={{ background: theme.pillBg, cursor: 'default' }}>
                    <span className="ua-legend-dot" style={{ background: theme.dot }} />
                    <span>{theme.label}</span>
                  </div>
                  <h2 style={{ margin: 0, fontSize: 28, fontWeight: 700, lineHeight: '36px', color: '#000' }}>
                    {element.latinName} ({element.sym}) (#{element.z})
                  </h2>
                  <div style={{ fontSize: 12, color: '#1b1a18' }}>
                    {element.nameId !== element.latinName ? `Indonesia: ${element.nameId} · ` : ''}Periode {element.period} · Golongan {element.group} · Massa Atom ≈ {element.mass}
                  </div>
                </div>
              </div>
            </div>

            {renderTripletBody(false)}

            <div>
              <TactileAmberButton onClick={() => { SFX.click(); onOpenInLab(element); }}>
                Uji Langsung di Atom Lab
              </TactileAmberButton>
            </div>
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
            <ElementFlashcard key={element.z} element={element} />
            <div style={{ background: '#fff', borderRadius: 24, padding: 16, width: '100%', display: 'flex', justifyContent: 'center' }}>
              <BohrAtom protons={element.z} neutrons={element.neutrons} electrons={element.z} size={230} />
            </div>
          </aside>
        </section>
      </div>

      {isMobile && mobileModalOpen && (
        <div
          className="ua-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Detail unsur ${element.latinName}`}
          onClick={(e) => { if (e.target === e.currentTarget) setMobileModalOpen(false); }}
        >
          <div className="ua-element-modal ua-compound-modal">
            <div className="ua-element-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: 1 }}>
                <div className="ua-element-square ua-modal-el-sq" style={{ background: theme.bg }}>
                  <span style={{ fontSize: 9, fontWeight: 700 }}>{element.z}</span>
                  <span style={{ fontSize: 24, fontWeight: 800, lineHeight: 1 }}>{element.sym}</span>
                  <span style={{ fontSize: 8.5, fontWeight: 600 }}>{element.latinName}</span>
                </div>
                <div style={{ minWidth: 0 }}>
                  <span className="ua-modal-cat-tag" style={{ background: theme.pillBg }}>
                    <span className="ua-legend-dot" style={{ background: theme.dot, width: 10, height: 10 }} />
                    <span>{theme.label}</span>
                  </span>
                  <h2 style={{ margin: '4px 0 2px', fontSize: 19, fontWeight: 800, lineHeight: 1.2, color: '#000' }}>
                    {element.latinName} ({element.sym})
                  </h2>
                  <div style={{ fontSize: 11.5, color: '#474643', fontWeight: 600 }}>
                    {element.nameId !== element.latinName ? `${element.nameId} · ` : ''}Per. {element.period} · Gol. {element.group} · Massa ≈ {element.mass}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => { SFX.click(); setMobileModalOpen(false); }}
                className="ua-modal-close-btn"
                aria-label="Tutup detail unsur"
              >
                ✕
              </button>
            </div>

            <div className="ua-element-modal-body">
              {renderTripletBody(true)}
            </div>

            <div className="ua-element-modal-footer">
              <TactileAmberButton
                onClick={() => { SFX.click(); setMobileModalOpen(false); onOpenInLab(element); }}
                fullWidth
              >
                Uji Langsung di Atom Lab
              </TactileAmberButton>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
