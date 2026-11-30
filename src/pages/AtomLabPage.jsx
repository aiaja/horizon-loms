import { useState } from 'react';
import { ELEMENTS_BY_Z, PERIODIC_TILES } from '../data/elements';
import { LAB_MISSIONS, POPULAR_LAB_ZS } from '../data/labMissions';
import { FIGMA_ASSETS } from '../assets/figmaAssets';
import { getElectronShells } from '../utils/chemistry';
import { AtomControlPanel } from '../components/AtomControlPanel';
import { AtomCanvasCard } from '../components/AtomCanvasCard';
import { DiceIcon } from '../components/DiceIcon';
import { ElementFlashcard } from '../components/ElementFlashcard';
import { MascotHead } from '../components/MascotHead';
import { ParticleBurst } from '../components/ParticleBurst';
import { TactileAmberButton } from '../components/TactileButton';
import { SFX } from '../utils/sfx';

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

export function AtomLabPage({ initialAtom, onGoChallenge }) {
  const start = initialAtom || { protons: 12, neutrons: 12, electrons: 12 };
  const [atom, setAtom] = useState(start);
  const [visitedLi, setVisitedLi] = useState(start.protons === 3);
  const [missions, setMissions] = useState({
    liToBe: false,
    hydrogen: start.protons === 1 && start.electrons === 1,
    isotope: false,
    naIon: start.protons === 11 && start.electrons < 11,
  });
  const [burstKey, setBurstKey] = useState(0);
  const [diceRollKey, setDiceRollKey] = useState(0);

  const curElement = ELEMENTS_BY_Z[atom.protons] || null;
  const shells = getElectronShells(atom.electrons, atom.protons);
  const valence = shells[shells.length - 1] || 0;
  const SHELL_LETTERS = ['K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R'];
  const mainMiniTiles = PERIODIC_TILES.filter((t) => t.row !== null && !t.isRange);

  const checkMissions = (next) => {
    const el = ELEMENTS_BY_Z[next.protons];
    const nextVisitedLi = visitedLi || next.protons === 3;
    if (nextVisitedLi && !visitedLi) setVisitedLi(true);

    setMissions((prev) => {
      const updated = {
        liToBe: prev.liToBe || (nextVisitedLi && next.protons === 4),
        hydrogen: prev.hydrogen || (next.protons === 1 && next.electrons === 1),
        isotope: prev.isotope || Boolean(el && next.neutrons !== el.neutrons),
        naIon: prev.naIon || (next.protons === 11 && next.electrons > 0 && next.electrons < 11),
      };
      const prevCount = Object.values(prev).filter(Boolean).length;
      const nextCount = Object.values(updated).filter(Boolean).length;
      if (nextCount > prevCount) {
        SFX.success();
        setBurstKey((b) => b + 1);
      }
      return updated;
    });
  };

  const handleAdjust = (key, delta) => {
    setAtom((prev) => {
      const next = {
        ...prev,
        [key]: key === 'protons'
          ? clamp(prev[key] + delta, 1, 118)
          : clamp(prev[key] + delta, 0, 180),
      };
      checkMissions(next);
      return next;
    });
  };

  const handlePluckElectron = () => {
    SFX.remove();
    handleAdjust('electrons', -1);
  };

  const handleSelectMiniTile = (tile) => {
    SFX.pop((tile.z % 16) + 1);
    const next = { protons: tile.z, neutrons: tile.neutrons, electrons: tile.z };
    setAtom(next);
    checkMissions(next);
  };

  const handleRandomElement = () => {
    const candidates = POPULAR_LAB_ZS.filter((z) => z !== atom.protons);
    const pool = candidates.length > 0 ? candidates : POPULAR_LAB_ZS;
    const pickZ = pool[Math.floor(Math.random() * pool.length)];
    const targetEl = ELEMENTS_BY_Z[pickZ];
    SFX.pop(pickZ % 16);
    setDiceRollKey((k) => k + 1);
    const next = { protons: targetEl.z, neutrons: targetEl.neutrons, electrons: targetEl.z };
    setAtom(next);
    checkMissions(next);
  };

  const handleReset = () => {
    setAtom(initialAtom || { protons: 12, neutrons: 12, electrons: 12 });
  };

  const completedCount = Object.values(missions).filter(Boolean).length;

  return (
    <div className="ua-view-enter">
      <div className="ua-lab-grid is-atomlab">
        <AtomControlPanel
          title="Atom Lab"
          protons={atom.protons}
          neutrons={atom.neutrons}
          electrons={atom.electrons}
          onAdjust={handleAdjust}
        />

        <AtomCanvasCard
          element={curElement}
          protons={atom.protons}
          neutrons={atom.neutrons}
          electrons={atom.electrons}
          onReset={handleReset}
          onPluckElectron={handlePluckElectron}
        />

        <div className="ua-lab-right-col">
          <div className="ua-lab-flash-col">
            <ElementFlashcard
              key={curElement ? curElement.z : 'none'}
              element={curElement}
              shells={shells}
              flippable
            />

            {/* di hp info kulit ditaruh bawah flashcard supaya sejajar tingginya sama panel Atom Lab */}
            <div className="ua-atomlab-shell-card" aria-label="Informasi konfigurasi kulit elektron">
              <div className="ua-atomlab-shell-hdr">
                <span className="ua-atomlab-shell-title">Info Kulit</span>
                <span className="ua-atomlab-shell-badge">{shells.length} Kulit</span>
              </div>
              {shells.length > 0 ? (
                <div className="ua-atomlab-shell-grid">
                  {shells.map((count, idx) => (
                    <div key={SHELL_LETTERS[idx] || idx} className="ua-atomlab-shell-item">
                      <span className="ua-atomlab-shell-name">{SHELL_LETTERS[idx] || idx + 1}</span>
                      <span className="ua-atomlab-shell-cnt">{count} e⁻</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="ua-atomlab-shell-empty">Belum ada elektron</div>
              )}
              <div className="ua-atomlab-shell-foot">
                Valensi: <strong>{valence} e⁻</strong>
              </div>
            </div>
          </div>

          <div className="ua-mini-ptable-card">
            <div className="ua-mini-ptable-header">
              <span className="ua-mini-ptable-title">Klik Unsur / Acak</span>
              <button
                type="button"
                onClick={handleRandomElement}
                className="ua-dice-btn"
              >
                <span key={diceRollKey} className={diceRollKey > 0 ? 'ua-dice-spin' : ''} style={{ display: 'inline-flex' }}>
                  <DiceIcon size={15} />
                </span>
                <span>Acak Unsur</span>
              </button>
            </div>
            <div className="ua-mini-ptable-scroll">
              <div
                className="ua-mini-ptable-grid"
                aria-label="Peta mini tabel periodik"
              >
                {mainMiniTiles.map((tile) => {
                  const isMatch = tile.z === atom.protons;
                  return (
                    <button
                      key={tile.z}
                      type="button"
                      onClick={() => handleSelectMiniTile(tile)}
                      title={`${tile.latinName} (${tile.sym})`}
                      className={`ua-mini-ptile ${isMatch ? 'is-match' : ''}`}
                      style={{
                        gridColumn: tile.col,
                        gridRow: tile.row,
                        background: tile.bg,
                      }}
                    >
                      {tile.sym}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="ua-lab-bottom">
        <div className="ua-card" style={{ position: 'relative', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 24 }}>
          <ParticleBurst burstKey={burstKey} />
          <MascotHead size={126} mood={completedCount === 4 ? 'happy' : 'idle'} />
          <div style={{ flex: 1, minWidth: 260, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#000' }}>
              Challenge! ({completedCount}/4)
            </h3>
            {LAB_MISSIONS.map((m) => {
              const done = missions[m.key];
              return (
                <div key={m.key} className={`ua-mission-row ${done ? 'is-done' : ''}`}>
                  {done ? (
                    <img src={FIGMA_ASSETS.checkGreenIcon} alt="Selesai" width={24} height={24} />
                  ) : (
                    <span className="ua-mission-dot" aria-hidden="true" />
                  )}
                  <span>{m.text}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="ua-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#000' }}>
              {completedCount === 4 ? 'Selamat!' : 'Eksplorasi Aktif'}
            </h3>
            <div style={{ background: '#f3faec', borderRadius: 12, padding: 14, fontSize: 15, lineHeight: '23px', color: '#1b1a18' }}>
              {completedCount === 4
                ? 'Luar biasa! Kamu sudah menguasai peran dasar Proton (identitas), Neutron (massa/isotop), dan Elektron (muatan & ikatan).'
                : `Selesaikan misi di kiri atau eksperimen bebas. Kamu sudah menyelesaikan ${completedCount} dari 4 misi!`}
            </div>
          </div>
          <TactileAmberButton onClick={() => { SFX.click(); onGoChallenge(); }} fullWidth>
            Lanjut ke Challenge
          </TactileAmberButton>
        </div>
      </div>
    </div>
  );
}
