import { useState } from 'react';
import { FIGMA_ASSETS } from '../assets/figmaAssets';
import {
  assessIsotope,
  formatIonBadge,
  getReferenceIsotopeInfo,
  getValenceInfo,
} from '../utils/chemistry';
import { TactileAmberButton } from './TactileButton';
import { BohrAtom } from './BohrAtom';
import { SFX } from '../utils/sfx';

function getAtomPhysicsStatus(element, protons, neutrons, electrons) {
  if (!element) {
    return {
      isUnstable: false,
      ionBadge: `${protons}p`,
      valenceInfo: getValenceInfo(protons, electrons, null),
      isotopeInfo: assessIsotope(protons, neutrons, null),
      observation: `Pengamatan: Konfigurasi ${protons} Proton, ${neutrons} Neutron, dan ${electrons} Elektron.`,
    };
  }

  const charge = protons - electrons;
  const chargeTxt =
    charge === 0
      ? 'netral'
      : charge > 0
      ? `bermuatan ion positif (+${charge})`
      : `bermuatan ion negatif (${charge})`;

  const isotopeInfo = assessIsotope(protons, neutrons, element);
  const valenceInfo = getValenceInfo(protons, electrons, element);
  const refIso = getReferenceIsotopeInfo(element);

  let isotopeTxt = `dengan ${isotopeInfo.reason.charAt(0).toLowerCase()}${isotopeInfo.reason.slice(1)}`;
  if (isotopeInfo.status === 'reference' && refIso) {
    isotopeTxt = isotopeInfo.naturallyRadioactive
      ? `pada isotop referensi ${refIso.labelId} (radioaktif alami/sintetis)`
      : `pada isotop referensi ${refIso.labelId} (${isotopeInfo.shortCode}, stabil)`;
  }

  const label = element.nameId !== element.latinName ? `${element.latinName} (${element.nameId})` : element.latinName;
  return {
    isUnstable: isotopeInfo.isUnstable,
    ionBadge: formatIonBadge(element.sym, charge),
    valenceInfo,
    isotopeInfo,
    observation: `Pengamatan: Atom ${label} ${chargeTxt} — ${isotopeTxt}.`,
  };
}

export function AtomCanvasCard({
  element,
  protons,
  neutrons,
  electrons,
  onReset,
  onPluckElectron,
  baselineAtom = null,
}) {
  const [orbitPlaying, setOrbitPlaying] = useState(true);
  const atomKey = `${protons}-${neutrons}-${electrons}`;
  const [confirmForKey, setConfirmForKey] = useState(null);
  const confirmResetOpen = confirmForKey === atomKey;

  const physics = getAtomPhysicsStatus(element, protons, neutrons, electrons);
  const isDirty = baselineAtom
    ? protons !== baselineAtom.protons || neutrons !== baselineAtom.neutrons || electrons !== baselineAtom.electrons
    : false;

  const handleResetClick = () => {
    SFX.click();
    if (!baselineAtom || !isDirty) {
      setConfirmForKey(null);
      onReset();
      return;
    }
    setConfirmForKey((cur) => (cur === atomKey ? null : atomKey));
  };

  const confirmAndReset = () => {
    SFX.click();
    setConfirmForKey(null);
    onReset();
  };

  return (
    <div className="ua-canvas-card">
      <div className="ua-canvas-topbar" style={{ width: '100%', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div className="ua-canvas-pills" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              background: '#f3f2f2',
              borderRadius: 20,
              padding: '5px 12px',
              fontSize: 13,
              fontWeight: 800,
              color: '#1b1a18',
            }}
          >
            Simbol: {physics.ionBadge}
          </span>
          <span
            title={physics.valenceInfo.note}
            style={{
              background: physics.valenceInfo.isTransitionOrF ? '#eefaf6' : '#fff7e6',
              border: `1.5px solid ${physics.valenceInfo.isTransitionOrF ? '#00936d' : '#fec233'}`,
              borderRadius: 20,
              padding: '4px 11px',
              fontSize: 12,
              fontWeight: 700,
              color: physics.valenceInfo.isTransitionOrF ? '#065f46' : '#6b4b00',
            }}
          >
            {physics.valenceInfo.pillText}
          </span>
        </div>

        <div className="ua-canvas-actions" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            onClick={() => { SFX.click(); setOrbitPlaying((p) => !p); }}
            className="ua-nav-tab ua-orbit-toggle-btn"
            style={{ minHeight: 40, padding: '6px 14px', fontSize: 13 }}
          >
            {orbitPlaying ? 'Jeda Orbit' : 'Putar Orbit'}
          </button>
          <TactileAmberButton
            onClick={handleResetClick}
            withArrow={false}
            leftIcon={FIGMA_ASSETS.resetIcon}
          >
            Reset
          </TactileAmberButton>
        </div>
      </div>

      {confirmResetOpen && baselineAtom && (
        <div className="ua-reset-confirm" role="region" aria-label="Konfirmasi reset atom">
          <div style={{ fontSize: 12.5, lineHeight: '18px', color: '#1b1a18', fontWeight: 600 }}>
            Kembalikan atom ke kondisi awal eksperimen ({baselineAtom.label || 'awal'}:{' '}
            <strong>{baselineAtom.protons}p, {baselineAtom.neutrons}n, {baselineAtom.electrons}e⁻</strong>)?
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <button
              type="button"
              onClick={confirmAndReset}
              className="ua-reset-yes-btn"
            >
              Ya, Reset
            </button>
            <button
              type="button"
              onClick={() => { SFX.click(); setConfirmForKey(null); }}
              className="ua-reset-cancel-btn"
            >
              Batal
            </button>
          </div>
        </div>
      )}

      <div className="ua-canvas-bohr-stage" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 280 }}>
        <BohrAtom
          protons={protons}
          neutrons={neutrons}
          electrons={electrons}
          size={285}
          animateOrbit={orbitPlaying}
          isUnstable={physics.isUnstable}
          onElectronClick={onPluckElectron}
        />
        {onPluckElectron && electrons > 0 && (
          <div className="ua-canvas-tip" style={{ fontSize: 11.5, color: '#707070', fontWeight: 600, marginTop: 4 }}>
            Tips: Klik langsung elektron di orbit terluar untuk melepaskannya!
          </div>
        )}
      </div>

      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div
          className="ua-obs-banner"
          style={{
            background: physics.isotopeInfo.status === 'implausible'
              ? '#fde8e8'
              : physics.isUnstable
              ? '#f5c1c1'
              : '#ffe7b0',
          }}
        >
          {physics.observation}
        </div>
        {physics.valenceInfo.isTransitionOrF && (
          <div className="ua-valence-note-banner">
            <strong>Catatan Valensi Blok-{physics.valenceInfo.block.toUpperCase()}:</strong> {physics.valenceInfo.note}
          </div>
        )}
      </div>
    </div>
  );
}
