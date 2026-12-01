import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORY_THEMES } from '../data/categories';
import { ELEMENTS_BY_Z } from '../data/elements';
import { COMBINE_CHALLENGES } from '../data/combineChallenges';
import { FIGMA_ASSETS } from '../assets/figmaAssets';
import { AtomControlPanel } from '../components/AtomControlPanel';
import { AtomCanvasCard } from '../components/AtomCanvasCard';
import { AudioControls } from '../components/AudioControls';
import { ShadedOrb } from '../components/BohrAtom';
import { CombineTutorialModal } from '../components/CombineTutorialModal';
import { DiceIcon } from '../components/DiceIcon';
import { ElementFlashcard } from '../components/ElementFlashcard';
import { EverydayVisual } from '../components/EverydayVisual';
import { MascotHead } from '../components/MascotHead';
import { ParticleBurst } from '../components/ParticleBurst';
import { TactileAmberButton } from '../components/TactileButton';
import { formatIonBadge } from '../utils/chemistry';
import { SFX } from '../utils/sfx';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function dealMysteryDeck(solvedMap = {}, previousDeck = null, gradeMode = 'all') {
  const unsolvedPreferred = [];
  const unsolvedOther = [];
  const solved = [];

  COMBINE_CHALLENGES.forEach((ch, idx) => {
    if (solvedMap[ch.id]) {
      solved.push(idx);
    } else if (gradeMode !== 'all' && ch.grade === gradeMode) {
      unsolvedPreferred.push(idx);
    } else {
      unsolvedOther.push(idx);
    }
  });

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const picked = [
      ...shuffleArray(unsolvedPreferred),
      ...shuffleArray(unsolvedOther),
      ...shuffleArray(solved),
    ].slice(0, 4);
    const sameOrder = previousDeck && picked.every((val, i) => val === previousDeck[i]);
    if (!sameOrder || COMBINE_CHALLENGES.length <= 1) {
      return picked;
    }
  }
  return [
    ...shuffleArray(unsolvedPreferred),
    ...shuffleArray(unsolvedOther),
    ...shuffleArray(solved),
  ].slice(0, 4);
}

function makeInitialSlots(challengeIdx) {
  const ch = COMBINE_CHALLENGES[challengeIdx];
  return ch.slots.map((s, idx) => {
    const delta = idx === 0 ? 1 : 2;
    const protons = s.targetZ <= delta ? s.targetZ + delta : s.targetZ - delta;
    const el = ELEMENTS_BY_Z[protons] || ELEMENTS_BY_Z[1];
    return {
      protons,
      neutrons: el.neutrons,
      electrons: protons,
      count: 1,
    };
  });
}

function MysteryQuestionBadge() {
  return (
    <svg className="ua-mystery-q" viewBox="0 0 64 84" fill="none" aria-hidden="true">
      <text
        x="32"
        y="66"
        textAnchor="middle"
        fontSize="66"
        fontWeight="900"
        fontFamily="Fredoka, Poppins, sans-serif"
        fill="#FF95A0"
        stroke="#FFFFFF"
        strokeWidth="12"
        strokeLinejoin="round"
        style={{ paintOrder: 'stroke fill' }}
      >
        ?
      </text>
    </svg>
  );
}

function MysteryCard({ index, isShuffling, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={isShuffling}
      className={`ua-mystery-card ua-mystery-slot-${index} ${isShuffling ? 'is-shuffling' : ''}`}
      aria-label={`Buka Mystery Card ${index + 1}`}
    >
      <span className="ua-mystery-card-back" aria-hidden="true" />
      <span className="ua-mystery-card-front">
        <span className="ua-mystery-card-inner">
          <span className="ua-mystery-emblem">
            <MascotHead size={88} mood="idle" trackCursor />
            <MysteryQuestionBadge />
          </span>
        </span>
      </span>
    </button>
  );
}

function ElementSpeciesRow({ challenge, arrowAfter = false }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
      {challenge.slots.map((slot, idx) => {
        const el = ELEMENTS_BY_Z[slot.targetZ];
        const th = CATEGORY_THEMES[el.cat];
        return (
          <div key={`${slot.sym}-${idx}`} style={{ display: 'contents' }}>
            <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              {slot.count > 1 && (
                <span className="ua-stoich-chip" aria-label={`${slot.count} atom ${el.latinName}`}>
                  {slot.count}×
                </span>
              )}
              <div className="ua-element-square" style={{ width: 80, height: 80, background: th.bg, padding: '8px 10px' }}>
                <span style={{ fontSize: 9 }}>{el.z}</span>
                <span style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.05 }}>{el.sym}</span>
                <span style={{ fontSize: 8.5 }}>{el.latinName}</span>
              </div>
            </div>
            {idx === 0 && <img src={FIGMA_ASSETS.plusBigIcon} alt="+" width={28} height={28} />}
          </div>
        );
      })}
      {arrowAfter && <span style={{ fontSize: 28, fontWeight: 800 }}>=</span>}
    </div>
  );
}

function MysteryRevealModal({ challenge, onStart, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const isIonic = challenge.reactionType === 'ionic';

  return (
    <div
      className="ua-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Kartu soal didapat: ${challenge.compoundName}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="ua-compound-modal" style={{ position: 'relative' }}>
        <div
          style={{
            background: '#ffffff',
            borderRadius: 32,
            padding: '24px',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
            <span className="ua-grade-pill">
              {challenge.grade === '9' ? 'Rekomendasi Kelas IX' : 'Rekomendasi Kelas X'}
            </span>
            <span className="ua-grade-pill is-bond">
              {isIonic ? 'Ikatan Ionik · Transfer e⁻' : 'Ikatan Kovalen · Berbagi e⁻'}
            </span>
          </div>

          <ElementSpeciesRow challenge={challenge} arrowAfter />

          <div style={{ transform: 'rotate(2.2deg)', width: '100%', maxWidth: 315 }}>
            <div
              style={{
                background: '#ffffff',
                border: '2px solid #8bbfe7',
                borderBottomWidth: 8,
                borderRadius: 18,
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    background: '#f3f2f2',
                    borderRadius: 10,
                    minWidth: 76,
                    minHeight: 74,
                    padding: '10px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 22,
                    fontWeight: 800,
                    color: '#141414',
                    flexShrink: 0,
                  }}
                >
                  {challenge.displayFormula}
                </div>
                <div style={{ fontSize: 20, fontWeight: 700, lineHeight: '25px', color: '#141414' }}>
                  {challenge.compoundName}
                </div>
              </div>
              <div
                style={{
                  background: '#f3f2f2',
                  borderRadius: 10,
                  padding: '22px 16px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <EverydayVisual iconKey={challenge.iconKey} size={68} />
                <span style={{ fontSize: 13, fontWeight: 500, color: '#1b1a18' }}>
                  {challenge.everydayName}
                </span>
              </div>
            </div>
          </div>
        </div>

        <TactileAmberButton onClick={() => { SFX.click(); onStart(); }}>
          Next
        </TactileAmberButton>
      </div>
    </div>
  );
}

function ReactionCinemaModal({ challenge, onNext, onClose }) {
  const [phaseP, setPhaseP] = useState(0);
  const [replayNonce, setReplayNonce] = useState(0);
  const [burstKey, setBurstKey] = useState(0);

  const slot0 = challenge.slots[0];
  const slot1 = challenge.slots[1];
  const el0 = ELEMENTS_BY_Z[slot0.targetZ];
  const el1 = ELEMENTS_BY_Z[slot1.targetZ];
  const t0 = CATEGORY_THEMES[el0.cat];
  const t1 = CATEGORY_THEMES[el1.cat];
  const isCovalent = challenge.reactionType === 'covalent';
  const isLinearCovalent = isCovalent && challenge.covalentKind === 'linear';
  const transferCount = challenge.electronTransfer || Math.abs(slot0.chargeRequired || 1) || 1;
  const ion0Label = formatIonBadge(el0.sym, slot0.chargeRequired || 1);
  const ion1Label = formatIonBadge(el1.sym, slot1.chargeRequired || -1);

  useEffect(() => {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf;
    let zapped = false;
    let celebrated = false;
    const start = performance.now();
    const duration = 2200;

    const tick = (now) => {
      const p = reduced ? 1 : clamp01((now - start) / duration);
      setPhaseP(p);
      if (!zapped && p >= 0.38) {
        zapped = true;
        SFX.zap();
      }
      if (!celebrated && p >= 0.72) {
        celebrated = true;
        SFX.success();
        setBurstKey((b) => b + 1);
      }
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [replayNonce]);

  const showResultCard = phaseP >= 0.72;
  const resultOpacity = clamp01((phaseP - 0.72) / 0.25);

  const flyT = easeInOutCubic(clamp01(phaseP / 0.38));
  const [ex, ey] = [
    lerp(118, 242, flyT),
    lerp(95, 95, flyT) - Math.sin(flyT * Math.PI) * 52,
  ];
  const [ex2, ey2] = [
    lerp(118, 242, clamp01(flyT * 1.05 - 0.05)),
    lerp(103, 103, clamp01(flyT * 1.05 - 0.05)) + Math.sin(clamp01(flyT * 1.05 - 0.05) * Math.PI) * 40,
  ];
  const snapT = easeOutCubic(clamp01((phaseP - 0.40) / 0.30));
  const leftX = lerp(82, 148, snapT);
  const rightX = lerp(278, 212, snapT);

  const covApproach = easeOutCubic(clamp01(phaseP / 0.65));
  const hLeftX = lerp(62, 134, covApproach);
  const hRightX = lerp(298, 226, covApproach);
  const hY = lerp(62, 118, covApproach);

  const linLeftX = lerp(56, 108, covApproach);
  const linRightX = lerp(304, 252, covApproach);

  const statusText = !isCovalent
    ? phaseP < 0.40
      ? `${transferCount} elektron valensi ${el0.sym} berpindah ke ${el1.sym}...`
      : `Ion ${ion0Label} & ${ion1Label} saling tarik elektrostatik!`
    : challenge.id === 'sio2'
      ? `Rasio unit kristal 1 ${el0.sym} : 2 ${el1.sym} membentuk jaringan SiO₂...`
      : isLinearCovalent
        ? `1 atom ${el0.sym} & 2 atom ${el1.sym} berbagi elektron linier 180°...`
        : `2 atom ${el0.sym} & 1 atom ${el1.sym} berbagi elektron bersudut 104,5°...`;

  return (
    <div className="ua-modal-backdrop" role="dialog" aria-modal="true" aria-label={`Senyawa ${challenge.compoundName} berhasil dibuat`}>
      <div className="ua-compound-modal" style={{ position: 'relative' }}>
        <ParticleBurst burstKey={burstKey} />

        <div
          style={{
            background: '#ffffff',
            borderRadius: 32,
            padding: '24px',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <ElementSpeciesRow challenge={challenge} arrowAfter />

          {!showResultCard ? (
            <div
              style={{
                width: '100%',
                borderRadius: 18,
                background: '#f8fafc',
                border: '2px solid #e9e8e7',
                padding: 12,
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0f766e', marginBottom: 4 }}>
                {statusText}
              </div>

              <svg viewBox="0 0 360 185" style={{ width: '100%', height: 180 }}>
                {!isCovalent ? (
                  <>
                    <path
                      d="M 118 95 Q 180 43 242 95"
                      fill="none"
                      stroke="#fec233"
                      strokeWidth="2.5"
                      strokeDasharray="6 4"
                      opacity={phaseP < 0.42 ? 0.95 : 0}
                    />
                    {transferCount >= 2 && (
                      <path
                        d="M 118 103 Q 180 143 242 103"
                        fill="none"
                        stroke="#fec233"
                        strokeWidth="2.5"
                        strokeDasharray="6 4"
                        opacity={phaseP < 0.42 ? 0.95 : 0}
                      />
                    )}
                    <g transform={`translate(${leftX}, 95)`}>
                      <circle cx={0} cy={0} r={lerp(36, 28, flyT)} fill="none" stroke={t0.bg} strokeWidth="2" opacity={lerp(1, 0.35, flyT)} />
                      <ShadedOrb r={20} fill={t0.bg} label={phaseP > 0.36 ? ion0Label : el0.sym} labelSize={12.5} />
                    </g>
                    <g transform={`translate(${rightX}, 95)`}>
                      <circle cx={0} cy={0} r={lerp(36, 40, flyT)} fill="none" stroke={t1.bg} strokeWidth="2.5" />
                      <ShadedOrb r={22} fill={t1.bg} label={phaseP > 0.38 ? ion1Label : el1.sym} labelSize={12.5} />
                      {phaseP >= 0.38 && (
                        <>
                          <ShadedOrb cx={-38} cy={-4} r={6} fill="#feb300" shadow="#d99600" stroke="#fff" strokeWidth={1.5} />
                          {transferCount >= 2 && (
                            <ShadedOrb cx={-36} cy={10} r={6} fill="#feb300" shadow="#d99600" stroke="#fff" strokeWidth={1.5} />
                          )}
                        </>
                      )}
                    </g>
                    {phaseP < 0.38 && (
                      <>
                        <ShadedOrb cx={ex} cy={ey} r={7.5} fill="#feb300" shadow="#d99600" stroke="#fff" strokeWidth={2} />
                        {transferCount >= 2 && (
                          <ShadedOrb cx={ex2} cy={ey2} r={7.5} fill="#feb300" shadow="#d99600" stroke="#fff" strokeWidth={2} />
                        )}
                      </>
                    )}
                    {phaseP > 0.48 && (
                      <circle
                        cx={180}
                        cy={95}
                        r={lerp(12, 64, snapT)}
                        fill="none"
                        stroke="#feb300"
                        strokeWidth="3"
                        opacity={(1 - snapT).toFixed(2)}
                      />
                    )}
                  </>
                ) : isLinearCovalent ? (
                  <>
                    <line x1={180} y1={87} x2={linLeftX} y2={87} stroke="#8bbfe7" strokeWidth="4" strokeLinecap="round" opacity={clamp01(phaseP * 2)} />
                    <line x1={180} y1={97} x2={linLeftX} y2={97} stroke="#8bbfe7" strokeWidth="4" strokeLinecap="round" opacity={clamp01(phaseP * 2)} />
                    <line x1={180} y1={87} x2={linRightX} y2={87} stroke="#8bbfe7" strokeWidth="4" strokeLinecap="round" opacity={clamp01(phaseP * 2)} />
                    <line x1={180} y1={97} x2={linRightX} y2={97} stroke="#8bbfe7" strokeWidth="4" strokeLinecap="round" opacity={clamp01(phaseP * 2)} />
                    <ShadedOrb cx={linLeftX} cy={92} r={21} fill={t1.bg} stroke="#fff" strokeWidth={2.5} label={el1.sym} labelSize={13} />
                    <ShadedOrb cx={linRightX} cy={92} r={21} fill={t1.bg} stroke="#fff" strokeWidth={2.5} label={el1.sym} labelSize={13} />
                    <ShadedOrb cx={180} cy={92} r={27} fill={t0.bg} stroke="#fff" strokeWidth={2.5} label={el0.sym} labelSize={15} />
                  </>
                ) : (
                  <>
                    <line x1={180} y1={72} x2={hLeftX} y2={hY} stroke="#8bbfe7" strokeWidth="5" strokeLinecap="round" opacity={clamp01(phaseP * 2)} />
                    <line x1={180} y1={72} x2={hRightX} y2={hY} stroke="#8bbfe7" strokeWidth="5" strokeLinecap="round" opacity={clamp01(phaseP * 2)} />
                    <ShadedOrb cx={180} cy={72} r={28} fill={t1.bg} stroke="#fff" strokeWidth={2.5} label={el1.sym} labelSize={15} />
                    <ShadedOrb cx={hLeftX} cy={hY} r={18} fill={t0.bg} stroke="#fff" strokeWidth={2} label={el0.sym} labelSize={13} />
                    <ShadedOrb cx={hRightX} cy={hY} r={18} fill={t0.bg} stroke="#fff" strokeWidth={2} label={el0.sym} labelSize={13} />
                  </>
                )}
              </svg>
            </div>
          ) : (
            <div style={{ transform: 'rotate(2.2deg)', width: '100%', maxWidth: 315, opacity: resultOpacity, transition: 'opacity 0.25s ease' }}>
              <div
                style={{
                  background: '#ffffff',
                  border: '2px solid #8bbfe7',
                  borderBottomWidth: 8,
                  borderRadius: 18,
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      background: '#f3f2f2',
                      borderRadius: 10,
                      minWidth: 76,
                      minHeight: 74,
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 22,
                      fontWeight: 800,
                      color: '#141414',
                      flexShrink: 0,
                    }}
                  >
                    {challenge.displayFormula}
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 700, lineHeight: '25px', color: '#141414' }}>
                    {challenge.compoundName}
                  </div>
                </div>
                <div
                  style={{
                    background: '#f3f2f2',
                    borderRadius: 10,
                    padding: '22px 16px 16px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <EverydayVisual iconKey={challenge.iconKey} size={68} />
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#1b1a18' }}>
                    {challenge.everydayName}
                  </span>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => { SFX.click(); setReplayNonce((r) => r + 1); }}
            className="ua-replay-pill-btn"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <polyline points="3 3 3 8 8 8" />
            </svg>
            <span>Putar ulang</span>
          </button>

          <div style={{ width: '100%', fontSize: 13.5, lineHeight: '21px', color: '#1b1a18', textAlign: 'left' }}>
            {challenge.whyMixed}
          </div>
        </div>

        <div className="ua-modal-footer-row">
          <button
            type="button"
            onClick={() => { SFX.click(); onClose(); }}
            className="ua-modal-ghost-btn"
          >
            <span className="ua-modal-ghost-inner">Tutup</span>
          </button>
          <TactileAmberButton onClick={() => { SFX.click(); onNext(); }} fullWidth>
            Next
          </TactileAmberButton>
        </div>
      </div>
    </div>
  );
}

export function CombineChallengePage({
  gradeMode = 'all',
  solvedIds = null,
  onMarkSolved = null,
}) {
  const [showTutorial, setShowTutorial] = useState(true);
  const [localSolvedMap, setLocalSolvedMap] = useState({});
  const solvedMap = useMemo(() => {
    if (!Array.isArray(solvedIds)) return localSolvedMap;
    const base = Object.fromEntries(solvedIds.map((id) => [id, true]));
    return { ...base, ...localSolvedMap };
  }, [solvedIds, localSolvedMap]);

  const [deckIndices, setDeckIndices] = useState(() => dealMysteryDeck(solvedMap, null, gradeMode));
  const [revealChallengeIdx, setRevealChallengeIdx] = useState(null);
  const [challengeIdx, setChallengeIdx] = useState(null);
  const [activeSlot, setActiveSlot] = useState(0);
  const [slots, setSlots] = useState(() => makeInitialSlots(0));
  const [ionicPhase, setIonicPhase] = useState('neutral'); // 'neutral' | 'ion'
  const [clueOpen, setClueOpen] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [phaseBanner, setPhaseBanner] = useState('');
  const [showSolvedModal, setShowSolvedModal] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);
  const [diceRollKey, setDiceRollKey] = useState(0);
  const shuffleSwapRef = useRef(null);
  const shuffleDoneRef = useRef(null);

  useEffect(() => {
    return () => {
      if (shuffleSwapRef.current) clearTimeout(shuffleSwapRef.current);
      if (shuffleDoneRef.current) clearTimeout(shuffleDoneRef.current);
    };
  }, []);

  const enterChallengeWorkspace = (idx) => {
    SFX.pop((idx % 6) + 5);
    setRevealChallengeIdx(null);
    setChallengeIdx(idx);
    setActiveSlot(0);
    setSlots(makeInitialSlots(idx));
    setIonicPhase('neutral');
    setClueOpen(false);
    setFeedbackMsg('');
    setPhaseBanner('');
    setShowSolvedModal(false);
  };

  const handlePickMysteryCard = (idx) => {
    SFX.pop((idx % 6) + 5);
    setRevealChallengeIdx(idx);
  };

  const handleShuffleDeck = () => {
    SFX.click();
    setDiceRollKey((k) => k + 1);
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (shuffleSwapRef.current) clearTimeout(shuffleSwapRef.current);
    if (shuffleDoneRef.current) clearTimeout(shuffleDoneRef.current);
    if (reduced) {
      setDeckIndices((prev) => dealMysteryDeck(solvedMap, prev, gradeMode));
      return;
    }
    setIsShuffling(true);
    shuffleSwapRef.current = setTimeout(() => {
      setDeckIndices((prev) => dealMysteryDeck(solvedMap, prev, gradeMode));
      SFX.pop(8);
    }, 420);
    shuffleDoneRef.current = setTimeout(() => {
      setIsShuffling(false);
      SFX.pop(11);
    }, 960);
  };

  const solvedCount = Object.values(solvedMap).filter(Boolean).length;

  if (challengeIdx === null) {
    return (
      <>
        <div className="ua-view-enter ua-mystery-stage">
          <div className="ua-mystery-header ua-card">
            <div style={{ flex: '1 1 280px', minWidth: 0 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#1b1a18' }}>
                  Pilih Mystery Card Kombinasi
                </h2>
                <span className="ua-grade-pill">
                  {solvedCount}/{COMBINE_CHALLENGES.length} Senyawa
                </span>
              </div>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: '20px', color: '#474643' }}>
                Kocok dek untuk mengacak kombinasi unsur, atur jumlah atom sesuai rumus, dan selesaikan ikatan kovalen maupun pembentukan ion!
              </p>
            </div>

            <div className="ua-mystery-actions">
              <button
                type="button"
                onClick={() => { SFX.click(); setShowTutorial(true); }}
                className="ua-sfx-pill"
              >
                Cara Main?
              </button>
              <button
                type="button"
                onClick={handleShuffleDeck}
                disabled={isShuffling}
                className="ua-dice-btn ua-dice-btn-lg"
              >
                <span key={diceRollKey} className={diceRollKey > 0 ? 'ua-dice-spin' : ''} style={{ display: 'inline-flex' }}>
                  <DiceIcon size={17} />
                </span>
                <span>{isShuffling ? 'Mengocok...' : 'Kocok Kartu'}</span>
              </button>
            </div>
          </div>

          <div className="ua-mystery-grid" role="group" aria-label="Pilihan Mystery Card kombinasi unsur">
            {deckIndices.map((targetIdx, cardSlot) => (
              <MysteryCard
                key={cardSlot}
                index={cardSlot}
                isShuffling={isShuffling}
                onSelect={() => handlePickMysteryCard(targetIdx)}
              />
            ))}
          </div>
        </div>

        {showTutorial && (
          <CombineTutorialModal onClose={() => setShowTutorial(false)} />
        )}

        {revealChallengeIdx !== null && (
          <MysteryRevealModal
            challenge={COMBINE_CHALLENGES[revealChallengeIdx]}
            onStart={() => enterChallengeWorkspace(revealChallengeIdx)}
            onClose={() => setRevealChallengeIdx(null)}
          />
        )}
      </>
    );
  }

  const challenge = COMBINE_CHALLENGES[challengeIdx];
  const isIonic = challenge.reactionType === 'ionic';
  const curAtom = slots[activeSlot];
  const curElement = ELEMENTS_BY_Z[curAtom.protons] || null;

  const getSlotStatus = (slotIdx) => {
    const built = slots[slotIdx];
    const target = challenge.slots[slotIdx];
    const targetEl = ELEMENTS_BY_Z[target.targetZ];
    const validNeutrons = Array.isArray(target.allowNeutrons) && target.allowNeutrons.length > 0
      ? target.allowNeutrons
      : [targetEl.neutrons];
    const expectedCharge = isIonic && ionicPhase === 'neutral' ? 0 : (target.chargeRequired || 0);
    const expectedElectrons = target.targetZ - expectedCharge;
    const targetCount = target.count || 1;
    const builtCount = built.count || 1;

    const protonOk = built.protons === target.targetZ;
    const neutronOk = validNeutrons.includes(built.neutrons);
    const electronOk = built.electrons === expectedElectrons;
    const countOk = builtCount === targetCount;

    return {
      solved: protonOk && neutronOk && electronOk && countOk,
      protonOk,
      neutronOk,
      electronOk,
      countOk,
      built,
      builtCount,
      targetCount,
      target,
      validNeutrons,
      expectedCharge,
      expectedElectrons,
    };
  };

  const isSlotSolved = (slotIdx) => getSlotStatus(slotIdx).solved;
  const bothSolved = isSlotSolved(0) && isSlotSolved(1);

  const handleAdjust = (key, delta) => {
    setFeedbackMsg('');
    setSlots((prev) =>
      prev.map((item, idx) =>
        idx === activeSlot
          ? {
              ...item,
              [key]:
                key === 'protons'
                  ? clamp(item[key] + delta, 1, 118)
                  : clamp(item[key] + delta, 0, 180),
            }
          : item
      )
    );
  };

  const handleAdjustCount = (slotIdx, delta) => {
    SFX.pop(slotIdx === 0 ? 6 : 8);
    setFeedbackMsg('');
    setActiveSlot(slotIdx);
    setSlots((prev) =>
      prev.map((item, idx) =>
        idx === slotIdx
          ? { ...item, count: clamp((item.count || 1) + delta, 1, 4) }
          : item
      )
    );
  };

  const handleResetSlot = () => {
    const fresh = makeInitialSlots(challengeIdx);
    setFeedbackMsg('');
    setSlots((prev) =>
      prev.map((it, idx) =>
        idx === activeSlot
          ? {
              ...fresh[idx],
              ...(isIonic && ionicPhase === 'ion'
                ? {
                    protons: challenge.slots[idx].targetZ,
                    neutrons: ELEMENTS_BY_Z[challenge.slots[idx].targetZ].neutrons,
                    electrons: challenge.slots[idx].targetZ,
                    count: challenge.slots[idx].count || 1,
                  }
                : {}),
            }
          : it
      )
    );
  };

  const handleCheckOrNext = () => {
    if (bothSolved) {
      if (isIonic && ionicPhase === 'neutral') {
        SFX.success();
        setIonicPhase('ion');
        setActiveSlot(0);
        setFeedbackMsg('');
        const t0 = challenge.slots[0];
        const t1 = challenge.slots[1];
        setPhaseBanner(
          `Tahap 2/2: Atom netral siap! Sekarang atur elektron untuk membentuk ${formatIonBadge(t0.sym, t0.chargeRequired)} dan ${formatIonBadge(t1.sym, t1.chargeRequired)}.`
        );
        return;
      }

      setLocalSolvedMap((m) => ({ ...m, [challenge.id]: true }));
      if (onMarkSolved) onMarkSolved(challenge.id);
      setShowSolvedModal(true);
      setFeedbackMsg('');
      return;
    }

    SFX.wrong();
    const s0 = getSlotStatus(0);
    const s1 = getSlotStatus(1);
    const formatMissing = (st) => {
      if (st.solved) return null;
      const parts = [];
      if (!st.countOk) {
        parts.push(`Jumlah atom (sesuai rumus perlu ${st.targetCount} × ${st.target.sym})`);
      }
      if (!st.protonOk) parts.push(`Proton (${st.built.protons < st.target.targetZ ? 'kurang' : 'berlebih'})`);
      if (!st.neutronOk) {
        const minN = Math.min(...st.validNeutrons);
        const maxN = Math.max(...st.validNeutrons);
        parts.push(`Neutron (${st.built.neutrons < minN ? 'kurang' : st.built.neutrons > maxN ? 'berlebih' : 'belum pas'})`);
      }
      if (!st.electronOk) {
        if (isIonic && ionicPhase === 'neutral' && st.built.electrons === st.target.targetZ - (st.target.chargeRequired || 0)) {
          parts.push(`Elektron (untuk Tahap 1 netral perlu ${st.expectedElectrons} e⁻ dulu sebelum menjadi ion)`);
        } else {
          const targetLabel = isIonic && ionicPhase === 'ion'
            ? ` untuk ion ${formatIonBadge(st.target.sym, st.target.chargeRequired)}`
            : '';
          parts.push(
            `Elektron (${st.built.electrons < st.expectedElectrons ? 'kurang' : 'berlebih'}${targetLabel})`
          );
        }
      }
      return `${st.target.latinName} (${st.target.sym}): ${parts.join(', ')}`;
    };
    const missing = [formatMissing(s0), formatMissing(s1)].filter(Boolean).join(' · ');
    setFeedbackMsg(`Belum cocok. Sesuaikan ${missing}.`);
    if (!s0.solved) setActiveSlot(0);
    else if (!s1.solved) setActiveSlot(1);
  };

  const handleModalNext = () => {
    const nextSolved = { ...solvedMap, [challenge.id]: true };
    setShowSolvedModal(false);
    setLocalSolvedMap((m) => ({ ...m, [challenge.id]: true }));
    if (onMarkSolved) onMarkSolved(challenge.id);
    setDeckIndices((prev) => dealMysteryDeck(nextSolved, prev, gradeMode));
    setChallengeIdx(null);
  };

  const slot0Target = challenge.slots[0];
  const slot1Target = challenge.slots[1];
  const ctaLabel = bothSolved
    ? isIonic && ionicPhase === 'neutral'
      ? 'Lanjut ke Transfer Ion →'
      : 'Gabungkan!'
    : isIonic && ionicPhase === 'neutral'
      ? 'Cek Tahap Netral'
      : 'Cek & Lanjut';

  return (
    <>
      <div className="ua-view-enter">
        <div className="ua-combine-mystery-bar">
          <button
            type="button"
            onClick={() => { SFX.click(); setChallengeIdx(null); }}
            className="ua-sfx-pill"
          >
            ← Pilih Mystery Card
          </button>

          <AudioControls className="ua-combine-mob-audio" />
        </div>

        <div className={`ua-phase-strip ${isIonic ? (ionicPhase === 'ion' ? 'is-stage2' : 'is-stage1') : 'is-covalent'}`}>
          {isIonic ? (
            <>
              <span className={`ua-phase-step ${ionicPhase === 'neutral' ? 'is-current' : 'is-done'}`}>
                1. Atom Netral ({slot0Target.sym} &amp; {slot1Target.sym})
              </span>
              <span aria-hidden="true">→</span>
              <span className={`ua-phase-step ${ionicPhase === 'ion' ? 'is-current' : ''}`}>
                2. Bentuk Ion ({formatIonBadge(slot0Target.sym, slot0Target.chargeRequired)} + {formatIonBadge(slot1Target.sym, slot1Target.chargeRequired)})
              </span>
            </>
          ) : (
            <span className="ua-phase-step is-current">
              Ikatan Kovalen · Sesuaikan jumlah atom ({slot0Target.count}× {slot0Target.sym} + {slot1Target.count}× {slot1Target.sym}) untuk membentuk {challenge.displayFormula}
            </span>
          )}
        </div>

        <div className="ua-combine-eq">
          {[0, 1].map((idx) => {
            const slotTarget = challenge.slots[idx];
            const targetEl = ELEMENTS_BY_Z[slotTarget.targetZ];
            const targetTheme = CATEGORY_THEMES[targetEl.cat] || CATEGORY_THEMES.unknown;
            const st = getSlotStatus(idx);
            const solved = st.solved;
            const isEditing = activeSlot === idx;
            const qty = st.builtCount;

            return (
              <div key={`${slotTarget.sym}-${idx}`} style={{ display: 'contents' }}>
                <div className={`ua-slot-card ${isEditing ? 'is-active' : ''} ${solved ? 'is-solved' : ''}`}>
                  <button
                    type="button"
                    onClick={() => { SFX.click(); setActiveSlot(idx); }}
                    className="ua-slot-main-btn"
                    aria-label={`Edit Atom ${idx + 1}: target ${slotTarget.latinName}`}
                    aria-pressed={isEditing}
                  >
                    <div
                      className="ua-element-square ua-slot-sq"
                      style={{
                        width: 84,
                        height: 84,
                        padding: '7px 9px',
                        background: targetTheme.bg,
                      }}
                    >
                      <span className="ua-slot-sq-num" style={{ fontSize: 9, fontWeight: 600 }}>{slotTarget.targetZ}</span>
                      <span className="ua-slot-sq-sym" style={{ fontSize: 30, fontWeight: 800, lineHeight: '34px' }}>
                        {slotTarget.sym}
                      </span>
                      <span className="ua-slot-sq-name" style={{ fontSize: 9, fontWeight: 600 }}>{slotTarget.latinName}</span>
                    </div>

                    <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div className="ua-slot-title" style={{ fontSize: 19, fontWeight: 700, color: '#000', lineHeight: '24px' }}>
                        {slotTarget.latinName} ({slotTarget.sym})
                      </div>
                      <div className="ua-slot-meta-tag">
                        {isIonic ? (
                          ionicPhase === 'neutral'
                            ? 'Tahap 1: Netral'
                            : `Target Ion: ${formatIonBadge(slotTarget.sym, slotTarget.chargeRequired)}`
                        ) : (
                          `Jumlah: ${qty} atom`
                        )}
                        {solved ? ' ✓' : ''}
                      </div>
                    </div>
                  </button>

                  <div className="ua-slot-qty" aria-label={`Jumlah atom ${slotTarget.latinName}`}>
                    <button
                      type="button"
                      className="ua-slot-qty-btn"
                      onClick={() => handleAdjustCount(idx, -1)}
                      disabled={qty <= 1}
                      aria-label={`Kurangi jumlah atom ${slotTarget.latinName}`}
                    >
                      −
                    </button>
                    <span className="ua-slot-qty-val">{qty}×</span>
                    <button
                      type="button"
                      className="ua-slot-qty-btn"
                      onClick={() => handleAdjustCount(idx, 1)}
                      disabled={qty >= 4}
                      aria-label={`Tambah jumlah atom ${slotTarget.latinName}`}
                    >
                      +
                    </button>
                  </div>
                </div>

                {idx === 0 && (
                  <div className="ua-eq-plus" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img src={FIGMA_ASSETS.plusBigIcon} alt="+" width={36} height={36} />
                  </div>
                )}
              </div>
            );
          })}

          <div className="ua-eq-equals" style={{ display: 'flex', alignItems: 'center', fontSize: 34, fontWeight: 800, padding: '0 4px' }}>
            =
          </div>

          <div key={challenge.id} className="ua-target-pill-card ua-reveal-pop">
            <div
              className="ua-target-icon-box"
              style={{
                background: '#f3f2f2',
                borderRadius: 14,
                padding: '10px 18px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <EverydayVisual iconKey={challenge.iconKey} size={40} />
              <span className="ua-target-formula" style={{ fontSize: 20, fontWeight: 800, color: '#141414' }}>
                {challenge.displayFormula}
              </span>
            </div>
            <div className="ua-target-title" style={{ fontSize: 22, fontWeight: 800, lineHeight: '28px', color: '#1b1a18' }}>
              {challenge.compoundName}
            </div>
          </div>
        </div>

        <div className="ua-lab-grid is-combine">
          <AtomControlPanel
            title={`Combine: Atom ${activeSlot + 1} (${slots[activeSlot].count}×)`}
            protons={curAtom.protons}
            neutrons={curAtom.neutrons}
            electrons={curAtom.electrons}
            onAdjust={handleAdjust}
          />

          <AtomCanvasCard
            element={curElement}
            protons={curAtom.protons}
            neutrons={curAtom.neutrons}
            electrons={curAtom.electrons}
            onReset={handleResetSlot}
          />

          <div className="ua-combine-right-col" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <ElementFlashcard key={curElement ? curElement.z : 'none'} element={curElement} />

              <div className="ua-clue-box">
                <button
                  type="button"
                  className="ua-clue-btn"
                  onClick={() => { SFX.click(); setClueOpen((o) => !o); }}
                  aria-expanded={clueOpen}
                >
                  <span>Clue?</span>
                  <img
                    src={FIGMA_ASSETS.chevronIcon}
                    alt=""
                    width={24}
                    height={24}
                    style={{ transform: clueOpen ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s ease' }}
                  />
                </button>
                {clueOpen && (
                  <div className="ua-clue-body">
                    <p style={{ margin: 0 }}>{challenge.hint}</p>
                  </div>
                )}
              </div>

              {phaseBanner && !feedbackMsg && (
                <div style={{ background: '#eefaf6', border: '2px solid #00936d', borderRadius: 12, padding: '10px 14px', fontSize: 13, fontWeight: 600, color: '#065f46' }}>
                  {phaseBanner}
                </div>
              )}

              {feedbackMsg && (
                <div style={{ background: '#fde8e8', border: '2px solid #de3838', borderRadius: 12, padding: '10px 14px', fontSize: 13, fontWeight: 600, color: '#9e2828' }}>
                  {feedbackMsg}
                </div>
              )}
            </div>

            <TactileAmberButton
              onClick={handleCheckOrNext}
              fullWidth
              leftIcon={FIGMA_ASSETS.saveSolidIcon}
            >
              {ctaLabel}
            </TactileAmberButton>
          </div>
        </div>
      </div>

      {showSolvedModal && (
        <ReactionCinemaModal
          challenge={challenge}
          onNext={handleModalNext}
          onClose={() => setShowSolvedModal(false)}
        />
      )}
    </>
  );
}
