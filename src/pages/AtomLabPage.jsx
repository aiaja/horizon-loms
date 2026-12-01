import { useMemo, useState } from 'react';
import { ELEMENTS_BY_Z, PERIODIC_TILES } from '../data/elements';
import { LAB_MISSIONS, POPULAR_LAB_ZS } from '../data/labMissions';
import { FIGMA_ASSETS } from '../assets/figmaAssets';
import { assessIsotope, formatIonBadge, getReferenceIsotopeInfo, getValenceInfo } from '../utils/chemistry';
import { AtomControlPanel } from '../components/AtomControlPanel';
import { AtomCanvasCard } from '../components/AtomCanvasCard';
import { DiceIcon } from '../components/DiceIcon';
import { ElementFlashcard } from '../components/ElementFlashcard';
import { MascotHead } from '../components/MascotHead';
import { ParticleBurst } from '../components/ParticleBurst';
import { TactileAmberButton } from '../components/TactileButton';
import { SFX } from '../utils/sfx';

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

const MINI_GROUP_HEADERS = [
  { group: 1, col: 1, row: 1 },
  { group: 2, col: 2, row: 2 },
  ...Array.from({ length: 10 }, (_, i) => ({ group: i + 3, col: i + 3, row: 4 })),
  ...Array.from({ length: 5 }, (_, i) => ({ group: i + 13, col: i + 13, row: 2 })),
  { group: 18, col: 18, row: 1 },
];

function isValidIsotopeForMission(protons, neutrons) {
  const el = ELEMENTS_BY_Z[protons];
  if (!el) return false;
  return assessIsotope(protons, neutrons, el).isKnownIsotope;
}

export function AtomLabPage({
  initialAtom,
  onGoChallenge,
  gradeMode = 'all',
  savedMissions = null,
  onMissionsUpdate = null,
}) {
  const start = useMemo(
    () => initialAtom || { protons: 12, neutrons: 12, electrons: 12 },
    [initialAtom]
  );
  const startElement = ELEMENTS_BY_Z[start.protons];
  const baselineMeta = {
    ...start,
    label: startElement ? `${startElement.nameId || startElement.latinName} (${startElement.sym})` : 'Awal',
  };

  const [atom, setAtom] = useState(start);
  const [visitedLi, setVisitedLi] = useState(start.protons === 3);
  const [seenIsotopesByZ, setSeenIsotopesByZ] = useState(() => {
    if (isValidIsotopeForMission(start.protons, start.neutrons)) {
      return { [start.protons]: [start.neutrons] };
    }
    return {};
  });
  const [missions, setMissions] = useState(() => ({
    liToBe: Boolean(savedMissions?.liToBe),
    hydrogen: Boolean(savedMissions?.hydrogen) || (start.protons === 1 && start.electrons === 1 && isValidIsotopeForMission(1, start.neutrons)),
    isotope: Boolean(savedMissions?.isotope),
    naIon: Boolean(savedMissions?.naIon) || (start.protons === 11 && start.electrons === 10 && isValidIsotopeForMission(11, start.neutrons)),
  }));
  const [hintLevelByKey, setHintLevelByKey] = useState({});
  const [missionFeedback, setMissionFeedback] = useState(null); // { tone: 'good'|'warn'|'info', text: string }
  const [burstKey, setBurstKey] = useState(0);
  const [diceRollKey, setDiceRollKey] = useState(0);

  const curElement = ELEMENTS_BY_Z[atom.protons] || null;
  const valenceInfo = getValenceInfo(atom.protons, atom.electrons, curElement);
  const shells = valenceInfo.shells;
  const refIso = curElement ? getReferenceIsotopeInfo(curElement) : null;
  const mainMiniTiles = PERIODIC_TILES.filter((t) => t.row !== null && !t.isRange);

  const evaluateAtomMissions = (next, prevAtom, actionSource = 'adjust') => {
    const el = ELEMENTS_BY_Z[next.protons];
    const isoAssess = assessIsotope(next.protons, next.neutrons, el);
    const nextVisitedLi = visitedLi || next.protons === 3;
    if (nextVisitedLi && !visitedLi) setVisitedLi(true);

    let nextIsotopeMap = seenIsotopesByZ;
    let twoValidIsotopes = false;
    if (isoAssess.isKnownIsotope && el) {
      const existing = seenIsotopesByZ[el.z] || [];
      if (!existing.includes(next.neutrons)) {
        nextIsotopeMap = { ...seenIsotopesByZ, [el.z]: [...existing, next.neutrons] };
        setSeenIsotopesByZ(nextIsotopeMap);
      }
      twoValidIsotopes = (nextIsotopeMap[el.z] || []).length >= 2;
    }

    const liToBeNow = nextVisitedLi && next.protons === 4 && isoAssess.isKnownIsotope;
    const hydrogenNow = next.protons === 1 && next.electrons === 1 && isoAssess.isKnownIsotope;
    const isotopeNow = twoValidIsotopes;
    const naIonNow = next.protons === 11 && next.electrons === 10 && isoAssess.isKnownIsotope;

    setMissions((prev) => {
      const updated = {
        liToBe: prev.liToBe || liToBeNow,
        hydrogen: prev.hydrogen || hydrogenNow,
        isotope: prev.isotope || isotopeNow,
        naIon: prev.naIon || naIonNow,
      };
      const prevCount = Object.values(prev).filter(Boolean).length;
      const nextCount = Object.values(updated).filter(Boolean).length;
      if (nextCount > prevCount) {
        SFX.success();
        setBurstKey((b) => b + 1);
      }
      if (onMissionsUpdate && nextCount !== prevCount) {
        onMissionsUpdate(updated);
      }

      if (updated.naIon && !prev.naIon) {
        setMissionFeedback({
          tone: 'good',
          text: 'Tepat! 11 Proton & 10 Elektron membentuk ion Na⁺ (+1) pada konfigurasi oktet (2, 8).',
        });
      } else if (updated.isotope && !prev.isotope && el) {
        const listCodes = (nextIsotopeMap[el.z] || []).map((n) => `${el.sym}-${el.z + n}`).join(' dan ');
        setMissionFeedback({
          tone: 'good',
          text: `Berhasil! Kamu membandingkan dua isotop valid ${el.nameId || el.latinName}: ${listCodes} (Proton tetap ${el.z}, Neutron berbeda).`,
        });
      } else if (updated.hydrogen && !prev.hydrogen) {
        setMissionFeedback({
          tone: 'good',
          text: `Tepat! Atom Hidrogen netral (${next.neutrons}n) dengan 1 Proton dan 1 Elektron berhasil dibangun.`,
        });
      } else if (updated.liToBe && !prev.liToBe) {
        setMissionFeedback({
          tone: 'good',
          text: 'Tepat! Mengubah Proton dari 3 → 4 mengubah identitas unsur dari Litium (Li) menjadi Berilium (Be).',
        });
      } else if (next.protons === 11 && next.electrons !== 10 && next.electrons !== 11 && !prev.naIon) {
        const curCharge = 11 - next.electrons;
        const badge = formatIonBadge('Na', curCharge);
        setMissionFeedback({
          tone: 'warn',
          text: next.electrons < 10
            ? `Ini adalah ion ${badge} (melepas ${curCharge} elektron). Untuk misi Na⁺, atur elektron menjadi tepat 10!`
            : `Kelebihan elektron membentuk anion ${badge}. Kurangi menjadi 10 elektron untuk membentuk Na⁺!`,
        });
      } else if (next.protons === 1 && next.electrons === 1 && !isoAssess.isKnownIsotope && !prev.hydrogen) {
        setMissionFeedback({
          tone: 'warn',
          text: '1 Proton & 1 Elektron sudah netral, tetapi jumlah neutron perlu 0 (¹H), 1 (²H), atau 2 (³H) agar menjadi isotop Hidrogen dikenal.',
        });
      } else if (actionSource === 'neutron' && !isoAssess.isKnownIsotope && el) {
        setMissionFeedback({
          tone: 'warn',
          text: `${isoAssess.reason} Kombinasi tidak dikenal ini tidak menyelesaikan misi isotop.`,
        });
      } else if (prevAtom && prevAtom.protons === 3 && next.protons === 4 && !isoAssess.isKnownIsotope) {
        setMissionFeedback({
          tone: 'warn',
          text: 'Proton sudah menjadi Berilium (4), sesuaikan neutron ke angka isotop Berilium yang dikenal (mis. 5 neutron untuk Be-9).',
        });
      }

      return updated;
    });
  };

  const handleAdjust = (key, delta) => {
    const next = {
      ...atom,
      [key]: key === 'protons'
        ? clamp(atom[key] + delta, 1, 118)
        : clamp(atom[key] + delta, 0, 180),
    };
    setAtom(next);
    evaluateAtomMissions(next, atom, key === 'neutrons' ? 'neutron' : 'adjust');
  };

  const handlePluckElectron = () => {
    SFX.remove();
    handleAdjust('electrons', -1);
  };

  const handleSelectMiniTile = (tile) => {
    SFX.pop((tile.z % 16) + 1);
    const next = { protons: tile.z, neutrons: tile.neutrons, electrons: tile.z };
    setAtom(next);
    setMissionFeedback(null);
    evaluateAtomMissions(next, atom, 'tile');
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
    setMissionFeedback(null);
    evaluateAtomMissions(next, atom, 'random');
  };

  const handleReset = () => {
    setAtom(start);
    setMissionFeedback({
      tone: 'info',
      text: `Atom dikembalikan ke kondisi awal (${baselineMeta.label}: ${start.protons}p, ${start.neutrons}n, ${start.electrons}e⁻).`,
    });
  };

  const handleAdvanceHint = (key, maxHints) => {
    SFX.click();
    setHintLevelByKey((prev) => {
      const cur = prev[key] || 0;
      const nextLvl = cur >= maxHints ? 0 : cur + 1;
      return { ...prev, [key]: nextLvl };
    });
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
          baselineAtom={baselineMeta}
        />

        <div className="ua-lab-right-col">
          <div className="ua-lab-flash-col">
            <ElementFlashcard
              key={curElement ? curElement.z : 'none'}
              element={curElement}
              shells={shells}
              flippable
            />

            {/* di hp info detail kulit (pengganti flip card) ditaruh bawah flashcard supaya sejajar tingginya sama panel Atom Lab */}
            <div className="ua-atomlab-shell-card" aria-label="Informasi konfigurasi kulit elektron">
              <div className="ua-atomlab-shell-hdr">
                <span className="ua-atomlab-shell-title">Info Kulit</span>
                <span className="ua-atomlab-shell-badge">{shells.length} Kulit</span>
              </div>
              <div className="ua-atomlab-shell-detail">
                <div>
                  <strong>Konfigurasi Kulit:</strong> {shells.length > 0 ? `(${shells.join(', ')})` : '0 e⁻'}
                </div>
                <div>
                  <strong>Elektron Valensi:</strong> {valenceInfo.detailValue}
                </div>
                {refIso && (
                  <div>
                    <strong>Massa Atom:</strong> ≈ {refIso.massNumber} u ({refIso.labelId})
                  </div>
                )}
                {curElement && (
                  <div>
                    <strong>Posisi:</strong> Periode {curElement.period}, Gol. {curElement.group} (blok-{valenceInfo.block})
                  </div>
                )}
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
                {MINI_GROUP_HEADERS.map(({ group, col, row }) => (
                  <div
                    key={`mg-${group}`}
                    className="ua-mini-ptable-axis is-group"
                    style={{ gridColumn: col + 1, gridRow: row }}
                    aria-hidden="true"
                  >
                    {group}
                  </div>
                ))}
                {[1, 2, 3, 4, 5, 6, 7].map((period) => (
                  <div
                    key={`mp-${period}`}
                    className="ua-mini-ptable-axis is-period"
                    style={{ gridColumn: 1, gridRow: period + 1 }}
                    aria-hidden="true"
                  >
                    {period}
                  </div>
                ))}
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
                        gridColumn: tile.col + 1,
                        gridRow: tile.row + 1,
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
              const hints = m.hints || [];
              const hintLvl = hintLevelByKey[m.key] || 0;
              const isGradeFocus = gradeMode === 'all' || m.grade === gradeMode;

              return (
                <div key={m.key} className={`ua-mission-row ${done ? 'is-done' : ''}`} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: 1 }}>
                      {done ? (
                        <img src={FIGMA_ASSETS.checkGreenIcon} alt="Selesai" width={24} height={24} />
                      ) : (
                        <span className="ua-mission-dot" aria-hidden="true" />
                      )}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                          <span>{m.text}</span>
                          {gradeMode !== 'all' && (
                            <span className={`ua-mission-grade-tag ${isGradeFocus ? 'is-focus' : ''}`}>
                              {isGradeFocus ? `Fokus Kelas ${m.grade}` : `Kelas ${m.grade}`}
                            </span>
                          )}
                        </div>
                        {!done && m.instruction && (
                          <span style={{ fontSize: 12, color: '#474643', lineHeight: '17px' }}>
                            {m.instruction}
                          </span>
                        )}
                      </div>
                    </div>

                    {!done && hints.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceHint(m.key, hints.length)}
                        className="ua-mission-hint-btn"
                      >
                        {hintLvl === 0
                          ? 'Petunjuk'
                          : hintLvl < hints.length
                          ? `Petunjuk ${hintLvl}/${hints.length} →`
                          : 'Tutup'}
                      </button>
                    )}
                  </div>

                  {!done && hintLvl > 0 && (
                    <div className="ua-mission-hint-box">
                      {hints.slice(0, hintLvl).map((h, i) => (
                        <div key={i}>
                          <strong>Petunjuk {i + 1}:</strong> {h}
                        </div>
                      ))}
                    </div>
                  )}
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
                ? 'Luar biasa! Kamu sudah menguasai peran dasar Proton (identitas), Neutron (isotop valid), dan Elektron (muatan ion Na⁺).'
                : `Selesaikan misi di kiri atau eksperimen bebas. Kamu sudah menyelesaikan ${completedCount} dari 4 misi!`}
            </div>
            {missionFeedback && (
              <div
                role="status"
                className={`ua-mission-feedback ${missionFeedback.tone}`}
              >
                {missionFeedback.text}
              </div>
            )}
          </div>
          <TactileAmberButton onClick={() => { SFX.click(); onGoChallenge(); }} fullWidth>
            Lanjut ke Challenge
          </TactileAmberButton>
        </div>
      </div>
    </div>
  );
}
