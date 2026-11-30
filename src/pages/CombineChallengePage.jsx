import { useEffect, useRef, useState } from 'react';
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

function dealMysteryDeck(solvedMap = {}, previousDeck = null) {
  const unsolved = [];
  const solved = [];
  COMBINE_CHALLENGES.forEach((ch, idx) => {
    if (solvedMap[ch.id]) solved.push(idx);
    else unsolved.push(idx);
  });

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const picked = [...shuffleArray(unsolved), ...shuffleArray(solved)].slice(0, 4);
    const sameOrder = previousDeck && picked.every((val, i) => val === previousDeck[i]);
    if (!sameOrder || COMBINE_CHALLENGES.length <= 1) {
      return picked;
    }
  }
  return [...shuffleArray(unsolved), ...shuffleArray(solved)].slice(0, 4);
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
    };
  });
}

function MysteryQuestionBadge() {
  return (
    <svg
      className="ua-mystery-q"
      viewBox="0 0 64 84"
      fill="none"
      aria-hidden="true"
    >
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

function MysteryRevealModal({ challenge, onStart, onClose }) {
  const el0 = ELEMENTS_BY_Z[challenge.slots[0].targetZ];
  const el1 = ELEMENTS_BY_Z[challenge.slots[1].targetZ];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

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
            gap: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            {[el0, el1].map((el, idx) => {
              const th = CATEGORY_THEMES[el.cat];
              return (
                <div key={el.sym} style={{ display: 'contents' }}>
                  <div className="ua-element-square" style={{ width: 84, height: 84, background: th.bg, padding: '8px 10px' }}>
                    <span style={{ fontSize: 9 }}>{el.z}</span>
                    <span style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.05 }}>{el.sym}</span>
                    <span style={{ fontSize: 8.5 }}>{el.latinName}</span>
                  </div>
                  {idx === 0 && <img src={FIGMA_ASSETS.plusBigIcon} alt="+" width={30} height={30} />}
                </div>
              );
            })}
            <span style={{ fontSize: 30, fontWeight: 800 }}>=</span>
          </div>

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
                  {challenge.formula}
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

  const el0 = ELEMENTS_BY_Z[challenge.slots[0].targetZ];
  const el1 = ELEMENTS_BY_Z[challenge.slots[1].targetZ];
  const t0 = CATEGORY_THEMES[el0.cat];
  const t1 = CATEGORY_THEMES[el1.cat];
  const isCovalent = challenge.reactionType === 'covalent';
  const isLinearCovalent = isCovalent && challenge.covalentKind === 'linear';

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

  // gerak parabola elektron pas lompat dari atom kiri ke kanan pas reaksi ionik
  const flyT = easeInOutCubic(clamp01(phaseP / 0.38));
  const [ex, ey] = [
    lerp(118, 242, flyT),
    lerp(95, 95, flyT) - Math.sin(flyT * Math.PI) * 52,
  ];
  const snapT = easeOutCubic(clamp01((phaseP - 0.40) / 0.30));
  const leftX = lerp(82, 148, snapT);
  const rightX = lerp(278, 212, snapT);

  //animasi ikatan H2O dibuat bengkok sekitar 104 derajat bukan lurus soalnya emang bentuknya V, kalo CO2 baru lurus
  const covApproach = easeOutCubic(clamp01(phaseP / 0.65));
  const hLeftX = lerp(62, 134, covApproach);
  const hRightX = lerp(298, 226, covApproach);
  const hY = lerp(62, 118, covApproach);

  const linLeftX = lerp(56, 108, covApproach);
  const linRightX = lerp(304, 252, covApproach);

  const statusText = !isCovalent
    ? phaseP < 0.40
      ? `Elektron valensi ${el0.sym} melompat ke ${el1.sym}...`
      : `Ion ${el0.sym}⁺ & ${el1.sym}⁻ saling tarik elektrostatik!`
    : isLinearCovalent
      ? `Ikatan kovalen linier 180° antara ${el0.sym} & ${el1.sym}...`
      : `Berbagi elektron kovalen membentuk sudut 104.5°...`;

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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            {[el0, el1].map((el, idx) => {
              const th = CATEGORY_THEMES[el.cat];
              return (
                <div key={el.sym} style={{ display: 'contents' }}>
                  <div className="ua-element-square" style={{ width: 84, height: 84, background: th.bg, padding: '8px 10px' }}>
                    <span style={{ fontSize: 9 }}>{el.z}</span>
                    <span style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.05 }}>{el.sym}</span>
                    <span style={{ fontSize: 8.5 }}>{el.latinName}</span>
                  </div>
                  {idx === 0 && <img src={FIGMA_ASSETS.plusBigIcon} alt="+" width={30} height={30} />}
                </div>
              );
            })}
            <span style={{ fontSize: 30, fontWeight: 800 }}>=</span>
          </div>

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
                    <g transform={`translate(${leftX}, 95)`}>
                      <circle cx={0} cy={0} r={lerp(36, 28, flyT)} fill="none" stroke={t0.bg} strokeWidth="2" opacity={lerp(1, 0.35, flyT)} />
                      <ShadedOrb r={20} fill={t0.bg} label={phaseP > 0.36 ? `${el0.sym}⁺` : el0.sym} labelSize={13} />
                    </g>
                    <g transform={`translate(${rightX}, 95)`}>
                      <circle cx={0} cy={0} r={lerp(36, 40, flyT)} fill="none" stroke={t1.bg} strokeWidth="2.5" />
                      <ShadedOrb r={22} fill={t1.bg} label={phaseP > 0.38 ? `${el1.sym}⁻` : el1.sym} labelSize={13} />
                      {phaseP >= 0.38 && (
                        <ShadedOrb cx={-38} cy={0} r={6.5} fill="#feb300" shadow="#d99600" stroke="#fff" strokeWidth={1.5} />
                      )}
                    </g>
                    {phaseP < 0.38 && (
                      <ShadedOrb cx={ex} cy={ey} r={7.5} fill="#feb300" shadow="#d99600" stroke="#fff" strokeWidth={2} />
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
                    {challenge.formula}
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

export function CombineChallengePage() {
  const [showTutorial, setShowTutorial] = useState(true);
  const [deckIndices, setDeckIndices] = useState(() => dealMysteryDeck({}));
  const [revealChallengeIdx, setRevealChallengeIdx] = useState(null);
  const [challengeIdx, setChallengeIdx] = useState(null);
  const [activeSlot, setActiveSlot] = useState(0);
  const [slots, setSlots] = useState(() => makeInitialSlots(0));
  const [clueOpen, setClueOpen] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [showSolvedModal, setShowSolvedModal] = useState(false);
  const [solvedMap, setSolvedMap] = useState({});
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
    setClueOpen(false);
    setFeedbackMsg('');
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
      setDeckIndices((prev) => dealMysteryDeck(solvedMap, prev));
      return;
    }
    setIsShuffling(true);
    //ganti isi kartunya ditunggu pas lagi numpuk di tengah aja sekitar 420ms biar pas nyebar lagi usernya langsung dapet kombinasi baru
    shuffleSwapRef.current = setTimeout(() => {
      setDeckIndices((prev) => dealMysteryDeck(solvedMap, prev));
      SFX.pop(8);
    }, 420);
    shuffleDoneRef.current = setTimeout(() => {
      setIsShuffling(false);
      SFX.pop(11);
    }, 960);
  };

  if (challengeIdx === null) {
    return (
      <>
        <div className="ua-view-enter ua-mystery-stage">
          <div className="ua-mystery-header ua-card">
            <div style={{ flex: '1 1 280px', minWidth: 0 }}>
              <h2 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 800, color: '#1b1a18' }}>
                Pilih Mystery Card Kombinasi
              </h2>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: '20px', color: '#474643' }}>
                Kocok dek untuk mengacak kombinasi dua unsur, lalu pilih salah satu Mystery Card untuk membuka tantangan senyawanya!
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
  const curAtom = slots[activeSlot];
  const curElement = ELEMENTS_BY_Z[curAtom.protons] || null;

  const getSlotStatus = (slotIdx) => {
    const built = slots[slotIdx];
    const target = challenge.slots[slotIdx];
    const targetEl = ELEMENTS_BY_Z[target.targetZ];
    const validNeutrons = Array.isArray(target.allowNeutrons) && target.allowNeutrons.length > 0
      ? target.allowNeutrons
      : [targetEl.neutrons];
    const expectedElectrons = target.targetZ - (target.chargeRequired || 0);

    const protonOk = built.protons === target.targetZ;
    const neutronOk = validNeutrons.includes(built.neutrons);
    const electronOk = built.electrons === expectedElectrons;
    return {
      solved: protonOk && neutronOk && electronOk,
      protonOk,
      neutronOk,
      electronOk,
      built,
      target,
      validNeutrons,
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

  const handleResetSlot = () => {
    const fresh = makeInitialSlots(challengeIdx);
    setFeedbackMsg('');
    setSlots((prev) => prev.map((it, idx) => (idx === activeSlot ? fresh[idx] : it)));
  };

  const handleCheckOrNext = () => {
    if (bothSolved) {
      setSolvedMap((m) => ({ ...m, [challenge.id]: true }));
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
      if (!st.protonOk) parts.push(`Proton (${st.built.protons < st.target.targetZ ? 'kurang' : 'berlebih'})`);
      if (!st.neutronOk) {
        const minN = Math.min(...st.validNeutrons);
        const maxN = Math.max(...st.validNeutrons);
        parts.push(`Neutron (${st.built.neutrons < minN ? 'kurang' : st.built.neutrons > maxN ? 'berlebih' : 'belum pas'})`);
      }
      if (!st.electronOk) parts.push(`Elektron (${st.built.electrons < st.expectedElectrons ? 'kurang' : 'berlebih'})`);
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
    setSolvedMap(nextSolved);
    setDeckIndices((prev) => dealMysteryDeck(nextSolved, prev));
    setChallengeIdx(null);
  };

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

        <div className="ua-combine-eq">
          {[0, 1].map((idx) => {
            const slotTarget = challenge.slots[idx];
            const targetEl = ELEMENTS_BY_Z[slotTarget.targetZ];
            const targetTheme = CATEGORY_THEMES[targetEl.cat] || CATEGORY_THEMES.unknown;
            const solved = isSlotSolved(idx);
            const isEditing = activeSlot === idx;

            return (
              <div key={slotTarget.sym} style={{ display: 'contents' }}>
                <button
                  type="button"
                  onClick={() => { SFX.click(); setActiveSlot(idx); }}
                  className={`ua-slot-card ${isEditing ? 'is-active' : ''} ${solved ? 'is-solved' : ''}`}
                  aria-label={`Edit Atom ${idx + 1}: target ${slotTarget.latinName}`}
                >
                  <div
                    className="ua-element-square ua-slot-sq"
                    style={{
                      width: 92,
                      height: 92,
                      padding: '8px 10px',
                      background: targetTheme.bg,
                    }}
                  >
                    <span className="ua-slot-sq-num" style={{ fontSize: 9, fontWeight: 600 }}>{slotTarget.targetZ}</span>
                    <span className="ua-slot-sq-sym" style={{ fontSize: 32, fontWeight: 800, lineHeight: '36px' }}>
                      {slotTarget.sym}
                    </span>
                    <span className="ua-slot-sq-name" style={{ fontSize: 9, fontWeight: 600 }}>{slotTarget.latinName}</span>
                  </div>

                  <div className="ua-slot-title" style={{ fontSize: 20, fontWeight: 700, color: '#000', lineHeight: '26px' }}>
                    {slotTarget.latinName} ({slotTarget.sym})
                  </div>
                </button>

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
              <span className="ua-target-formula" style={{ fontSize: 20, fontWeight: 800, color: '#141414' }}>{challenge.formula}</span>
            </div>
            <div className="ua-target-title" style={{ fontSize: 22, fontWeight: 800, lineHeight: '28px', color: '#1b1a18' }}>
              {challenge.compoundName}
            </div>
          </div>
        </div>

        <div className="ua-lab-grid is-combine">
          <AtomControlPanel
            title={`Combine: Atom ${activeSlot + 1}`}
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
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
              {bothSolved ? 'Gabungkan!' : 'Cek & Lanjut'}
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
