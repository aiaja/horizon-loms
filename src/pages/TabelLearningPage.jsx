import { useEffect, useRef, useState } from 'react';
import { CATEGORY_THEMES, LEGEND_ORDER } from '../data/categories';
import { ELEMENTS_BY_Z, PERIODIC_TILES } from '../data/elements';
import {
  getElectronShells,
  getPeriodicPositionSummary,
  getReferenceIsotopeInfo,
  getValenceInfo,
} from '../utils/chemistry';
import { BohrAtom } from '../components/BohrAtom';
import { ElementFlashcard } from '../components/ElementFlashcard';
import { TactileAmberButton } from '../components/TactileButton';
import { SFX } from '../utils/sfx';

const COMPARE_PRESETS = [
  { label: 'Na vs K (Segolongan)', zs: [11, 19] },
  { label: 'Na vs Cl (Seperiode)', zs: [11, 17] },
  { label: 'C vs Si (Golongan 14)', zs: [6, 14] },
];

export function TabelLearningPage({
  onOpenInLab,
  gradeMode = 'all',
  onExploreElement = null,
}) {
  const [selectedZ, setSelectedZ] = useState(14);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeCat, setActiveCat] = useState(null);
  const [hoveredCat, setHoveredCat] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileLegendOpen, setMobileLegendOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [compareZs, setCompareZs] = useState([11, 19]);
  const [compareOpen, setCompareOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!drawerOpen && !compareOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setCompareOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen, compareOpen]);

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
    if (!activeCat || drawerOpen || compareOpen) return undefined;
    const onPointerDown = (e) => {
      const t = e.target;
      if (
        t.closest('.ua-ptile:not(:disabled)') ||
        t.closest('.ua-legend-pill') ||
        t.closest('.ua-cat-dropdown') ||
        t.closest('.ua-search-input-wrap') ||
        t.closest('.ua-compare-open-btn') ||
        t.closest('.ua-mobile-legend-panel') ||
        t.closest('.ua-mobile-legend-toggle') ||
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
  }, [activeCat, drawerOpen, compareOpen]);

  const element = ELEMENTS_BY_Z[selectedZ] || ELEMENTS_BY_Z[14];
  const refIso = getReferenceIsotopeInfo(element);
  const valenceInfo = getValenceInfo(element.z, element.z, element);
  const positionSummary = getPeriodicPositionSummary(element);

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
    if (onExploreElement) onExploreElement(targetZ);
  };

  const handleToggleCompareZ = (z) => {
    SFX.click();
    setCompareZs((prev) => {
      if (prev.includes(z)) {
        return prev.length > 1 ? prev.filter((item) => item !== z) : prev;
      }
      if (prev.length < 2) return [...prev, z];
      return [prev[1], z];
    });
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

  const cmpA = ELEMENTS_BY_Z[compareZs[0]] || ELEMENTS_BY_Z[11];
  const cmpB = ELEMENTS_BY_Z[compareZs[1]] || ELEMENTS_BY_Z[19];
  const shellsA = getElectronShells(cmpA.z, cmpA.z);
  const shellsB = getElectronShells(cmpB.z, cmpB.z);
  const valA = getValenceInfo(cmpA.z, cmpA.z, cmpA);
  const valB = getValenceInfo(cmpB.z, cmpB.z, cmpB);
  const refA = getReferenceIsotopeInfo(cmpA);
  const refB = getReferenceIsotopeInfo(cmpB);

  const compareConclusion = cmpA.z === cmpB.z
    ? 'Pilih dua unsur berbeda untuk melihat perbandingan pola periodiknya.'
    : cmpA.group === cmpB.group && cmpA.group !== null
    ? `${cmpA.sym} dan ${cmpB.sym} berada pada Golongan ${cmpA.group} yang sama: elektron valensinya sepola sehingga sifat kimianya mirip, sementara jumlah kulit bertambah dari ${shellsA.length} menjadi ${shellsB.length}.`
    : cmpA.period === cmpB.period
    ? `${cmpA.sym} dan ${cmpB.sym} berada pada Periode ${cmpA.period} yang sama (${shellsA.length} kulit), namun proton dan elektron terluarnya bertambah sehingga sifatnya bergeser dari kiri ke kanan.`
    : `${cmpA.sym} (Periode ${cmpA.period}, Gol. ${cmpA.group}) dan ${cmpB.sym} (Periode ${cmpB.period}, Gol. ${cmpB.group}) berbeda kulit maupun golongan sehingga kecenderungan ikatannya berbeda.`;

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

            <div className="ua-table-tools-right">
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

              <button
                type="button"
                onClick={() => { SFX.click(); setCompareOpen(true); }}
                className="ua-sfx-pill ua-compare-open-btn"
              >
                Bandingkan ({cmpA.sym} vs {cmpB.sym})
              </button>

              <button
                type="button"
                onClick={() => { SFX.click(); setMobileLegendOpen((o) => !o); }}
                className="ua-sfx-pill ua-mobile-legend-toggle"
                aria-expanded={mobileLegendOpen}
              >
                Legenda
              </button>
            </div>
          </div>

          {mobileLegendOpen && (
            <div className="ua-mobile-legend-panel" role="group" aria-label="Legenda warna kategori unsur">
              {LEGEND_ORDER.map((catId) => {
                const cat = CATEGORY_THEMES[catId];
                const isSelected = activeCat === catId;
                return (
                  <button
                    key={catId}
                    type="button"
                    onClick={() => { SFX.click(); setActiveCat(isSelected ? null : catId); }}
                    className={`ua-legend-pill ${isSelected ? 'is-selected' : ''}`}
                    style={{ background: cat.pillBg }}
                  >
                    <span className="ua-legend-dot" style={{ background: cat.dot }} />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          )}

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
                    Periode {element.period} · Golongan {element.group} · Isotop Ref. <strong>{refIso.labelId}</strong> (A = {refIso.massNumber})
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
                  <span className="lbl">Neutron (Ref.)</span>
                  <span className="val" style={{ color: '#8bbfe7' }}>{dispCounts.n}</span>
                </div>
                <div className="ua-counter-box">
                  <span className="lbl">Elektron</span>
                  <span className="val" style={{ color: '#8885d2' }}>{dispCounts.e}</span>
                </div>
              </div>

              <div className="ua-isotope-ref-note">
                <strong>Catatan Isotop Referensi ({refIso.notation}):</strong>{' '}
                Angka {element.neutrons} neutron merujuk pada isotop referensi <strong>{refIso.labelId}</strong>{' '}
                (Nomor Massa A = {element.z} Proton + {element.neutrons} Neutron = {refIso.massNumber}).
                Atom unsur yang sama dapat memiliki jumlah neutron berbeda (<em>isotop</em>).
              </div>

              <div className="ua-periodic-link-card">
                <div style={{ fontSize: 14.5, fontWeight: 700, color: '#000' }}>
                  Hubungan Posisi &amp; Pola Periodik {gradeMode === '10' ? '(Fokus Kelas X)' : ''}
                </div>
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: '20px', color: '#1b1a18' }}>
                  {positionSummary}
                </p>
                {gradeMode !== '9' && (
                  <div style={{ fontSize: 12.5, lineHeight: '18px', color: '#474643' }}>
                    <strong>Valensi / Kulit:</strong> {valenceInfo.detailValue}
                  </div>
                )}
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

              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10, paddingBottom: 8 }}>
                <button
                  type="button"
                  onClick={() => handleToggleCompareZ(element.z)}
                  className="ua-sfx-pill"
                  style={{ minHeight: 44 }}
                >
                  {compareZs.includes(element.z) ? `Dipilih Bandingkan (${element.sym}) ✓` : `+ Bandingkan ${element.sym}`}
                </button>
                <TactileAmberButton onClick={() => { SFX.click(); setDrawerOpen(false); onOpenInLab(element); }}>
                  Menuju Atom Lab
                </TactileAmberButton>
              </div>
            </div>
          </aside>
        </div>
      )}

      {compareOpen && (
        <div
          className="ua-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Perbandingan Pola Periodik Unsur"
          onClick={(e) => { if (e.target === e.currentTarget) { SFX.click(); setCompareOpen(false); } }}
        >
          <div className="ua-element-modal ua-compare-modal">
            <div className="ua-element-modal-header">
              <div>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#1b1a18' }}>
                  Bandingkan Pola Periodik
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: 13, color: '#474643' }}>
                  Lihat kemiripan golongan (kulit terluar) vs perbedaan periode (jumlah kulit).
                </p>
              </div>
              <button
                type="button"
                className="ua-modal-close-btn"
                onClick={() => { SFX.click(); setCompareOpen(false); }}
                aria-label="Tutup perbandingan unsur"
              >
                ✕
              </button>
            </div>

            <div className="ua-compare-body">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {COMPARE_PRESETS.map((preset) => {
                  const active = compareZs[0] === preset.zs[0] && compareZs[1] === preset.zs[1];
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      className={`ua-sfx-pill ${active ? 'is-on' : ''}`}
                      onClick={() => { SFX.click(); setCompareZs(preset.zs); }}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="ua-compare-grid">
                {[
                  { el: cmpA, shells: shellsA, val: valA, ref: refA },
                  { el: cmpB, shells: shellsB, val: valB, ref: refB },
                ].map(({ el, shells, val, ref }) => {
                  const th = CATEGORY_THEMES[el.cat] || CATEGORY_THEMES.unknown;
                  return (
                    <div key={el.z} className="ua-compare-col">
                      <div className="ua-compare-col-head">
                        <div className="ua-element-square" style={{ width: 64, height: 64, background: th.bg, padding: 6 }}>
                          <span style={{ fontSize: 8 }}>{el.z}</span>
                          <span style={{ fontSize: 22, fontWeight: 800 }}>{el.sym}</span>
                          <span style={{ fontSize: 7.5 }}>{el.latinName}</span>
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 16, fontWeight: 800, color: '#1b1a18' }}>
                            {el.nameId || el.latinName}
                          </div>
                          <div style={{ fontSize: 12, color: '#474643' }}>{th.label}</div>
                        </div>
                      </div>
                      <ul className="ua-compare-facts">
                        <li><strong>Posisi:</strong> Periode {el.period}, Gol. {el.group} (blok-{val.block})</li>
                        <li><strong>Kulit ({shells.length}):</strong> ({shells.join(', ')})</li>
                        <li><strong>Valensi:</strong> {val.detailValue}</li>
                        <li><strong>Isotop Ref.:</strong> {ref.labelId} ({el.z}p, {el.neutrons}n, {el.z}e⁻)</li>
                      </ul>
                    </div>
                  );
                })}
              </div>

              <div className="ua-isotope-ref-note" style={{ margin: 0 }}>
                <strong>Pola Periodik:</strong> {compareConclusion}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
