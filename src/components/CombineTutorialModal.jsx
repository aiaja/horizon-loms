import { useEffect, useId, useRef, useState } from 'react';
import { ShadedOrb } from './BohrAtom';
import { MascotHead } from './MascotHead';
import { TactileAmberButton } from './TactileButton';
import { SFX } from '../utils/sfx';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;

const R0 = 3;
const bondEnergy = (r) => {
  const a = R0 / r;
  return Math.pow(a, 8) - 2 * Math.pow(a, 4);
};
const energyX = (r) => 28 + ((10 - r) / 8.2) * 324;
const energyY = (r) => 76 - Math.min(bondEnergy(r), 2.5) * 23;

const ENERGY_CURVE_PATH = (() => {
  let d = '';
  for (let r = 10.0; r >= 1.79; r -= 0.08) {
    const rr = Math.max(1.8, r);
    const x = energyX(rr).toFixed(1);
    const y = energyY(rr).toFixed(1);
    d += `${d ? 'L' : 'M'}${x} ${y} `;
  }
  return d.trim();
})();

const ENERGY_AREA_PATH = `${ENERGY_CURVE_PATH} L${energyX(1.8).toFixed(1)} 110 L${energyX(10).toFixed(1)} 110 Z`;

const TUTORIAL_META = [
  { short: 'Muatan', label: '1. Muatan' },
  { short: 'Atom', label: '2. Atom' },
  { short: 'Stabil', label: '3. Stabil' },
  { short: 'Ikatan', label: '4. Ikatan' },
  { short: 'Ringkas', label: '5. Ringkas' },
];

function useAmbientPhase(enabled, cycleMs = 3600) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    let raf;
    const t0 = performance.now();
    const tick = (now) => {
      setPhase(((now - t0) % cycleMs) / cycleMs);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [enabled, cycleMs]);

  return enabled ? phase : 0.25;
}

//langkah 1: tebak tarik/tolak muatan + coba balik muatan kanan pake spring physics
function Step1Charges({ prefersReduced }) {
  const uid = useId();
  const [guess, setGuess] = useState(null); // null | 'attract' | 'repel'
  const [rightNeg, setRightNeg] = useState(true);
  const phase = useAmbientPhase(!prefersReduced, 3000);

  const targetSep = guess === null ? 0.56 : rightNeg ? 0.16 : 0.96;
  const [animSep, setAnimSep] = useState(0.56);
  const springRef = useRef({ sep: 0.56, vel: 0, target: 0.56 });
  const sep = prefersReduced ? targetSep : animSep;

  useEffect(() => {
    springRef.current.target = targetSep;
    if (prefersReduced) return undefined;
    let raf;
    const tick = () => {
      const s = springRef.current;
      const force = (s.target - s.sep) * 0.16;
      s.vel = (s.vel + force) * 0.72;
      s.sep += s.vel;
      setAnimSep(s.sep);
      if (Math.abs(s.target - s.sep) > 0.001 || Math.abs(s.vel) > 0.001) {
        raf = requestAnimationFrame(tick);
      } else {
        s.sep = s.target;
        s.vel = 0;
        setAnimSep(s.target);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [targetSep, prefersReduced]);

  const isIdle = guess === null;
  const attracting = !isIdle && rightNeg;
  const repelling = !isIdle && !rightNeg;

  const bob = Math.sin(phase * Math.PI * 2) * 2.2;
  const ax = lerp(156, 74, sep);
  const bx = lerp(224, 306, sep);
  const dashShift = phase * 36;
  const pulse = 0.5 + 0.5 * Math.sin(phase * Math.PI * 2);

  const pickGuess = (choice) => {
    SFX.click();
    setGuess(choice);
    setRightNeg(true);
  };

  let feedbackText = 'Pilih tebakanmu terlebih dulu, lalu lihat bagaimana kedua muatan bergerak.';
  let feedbackTone = 'is-neutral';
  if (guess === 'attract') {
    feedbackText = 'Benar! Muatan berlawanan (+) dan (−) saling tarik, jadi keduanya mendekat.';
    feedbackTone = 'is-good';
  } else if (guess === 'repel') {
    feedbackText = 'Belum tepat. Muatan berlawanan saling tarik, jadi keduanya justru mendekat.';
    feedbackTone = 'is-warn';
  }
  if (!isIdle && !rightNeg) {
    feedbackText = 'Muatan sejenis (+ dan +) saling tolak, sehingga keduanya terdorong menjauh!';
    feedbackTone = 'is-repel';
  }

  return (
    <>
      <div className="ua-tut-stage">
        <svg
          viewBox="0 0 380 108"
          className="ua-tut-svg"
          role="img"
          aria-label="Simulasi muatan kiri positif dan muatan kanan yang bisa diubah antara negatif dan positif"
        >
          <defs>
            <radialGradient id={`${uid}-bgGlow`} cx="50%" cy="50%" r="54%">
              <stop
                offset="0%"
                stopColor={repelling ? '#fee2e2' : attracting ? '#dff6d8' : '#e8f1ff'}
                stopOpacity="0.9"
              />
              <stop offset="100%" stopColor="#f8fafc" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width="380" height="108" fill={`url(#${uid}-bgGlow)`} />

          {/* garis gaya tarik atau gelombang tolak di antara dua muatan */}
          {isIdle && (
            <g opacity="0.65">
              <path
                d={`M ${ax + 28} ${54 + bob} Q 190 ${38 + bob} ${bx - 28} ${54 - bob}`}
                fill="none"
                stroke="#64748b"
                strokeWidth="2"
                strokeDasharray="5 5"
                strokeDashoffset={-dashShift}
              />
              <circle cx="190" cy="42" r="11" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.6" />
              <text x="190" y="46" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="800">
                ?
              </text>
            </g>
          )}

          {attracting && (
            <g>
              <path
                d={`M ${ax + 24} ${40 + bob} Q 190 16 ${bx - 24} ${40 - bob}`}
                fill="none"
                stroke="#4e75d0"
                strokeWidth="2.2"
                strokeDasharray="6 5"
                strokeDashoffset={-dashShift}
                opacity="0.82"
              />
              <path
                d={`M ${ax + 24} ${68 + bob} Q 190 92 ${bx - 24} ${68 - bob}`}
                fill="none"
                stroke="#de3838"
                strokeWidth="2.2"
                strokeDasharray="6 5"
                strokeDashoffset={dashShift}
                opacity="0.82"
              />
              <circle
                cx="190"
                cy="54"
                r={14 + pulse * 10}
                fill="none"
                stroke="#89cb3e"
                strokeWidth="2"
                opacity={0.7 - pulse * 0.55}
              />
              <path
                d={`M ${173 + pulse * 4} 47 L ${180 + pulse * 4} 54 L ${173 + pulse * 4} 61`}
                fill="none"
                stroke="#2f5e0c"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={`M ${207 - pulse * 4} 47 L ${200 - pulse * 4} 54 L ${207 - pulse * 4} 61`}
                fill="none"
                stroke="#2f5e0c"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}

          {repelling && (
            <g>
              <line
                x1="190"
                y1="20"
                x2="190"
                y2="88"
                stroke="#ef4444"
                strokeWidth="2"
                strokeDasharray="4 4"
                opacity="0.55"
              />
              <path
                d={`M ${176 - pulse * 8} 42 L ${166 - pulse * 8} 54 L ${176 - pulse * 8} 66`}
                fill="none"
                stroke="#dc2626"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={`M ${204 + pulse * 8} 42 L ${214 + pulse * 8} 54 L ${204 + pulse * 8} 66`}
                fill="none"
                stroke="#dc2626"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* muatan kiri (+) tetap */}
          <g transform={`translate(${ax}, ${54 + bob})`}>
            <ShadedOrb
              r={24}
              fill="#de3838"
              shadow="#b82525"
              haloFill="#FFE7B0"
              stroke="#ffffff"
              strokeWidth={2.5}
              label="+"
              labelSize={22}
            />
          </g>

          {/* muatan kanan (- atau +) */}
          <g transform={`translate(${bx}, ${54 - bob})`}>
            <ShadedOrb
              r={24}
              fill={rightNeg ? '#4e75d0' : '#de3838'}
              shadow={rightNeg ? '#375bb0' : '#b82525'}
              haloFill={rightNeg ? '#DCE9FF' : '#FFE7B0'}
              stroke="#ffffff"
              strokeWidth={2.5}
              label={rightNeg ? '−' : '+'}
              labelSize={22}
            />
          </g>
        </svg>
        <div className="ua-tut-stage-pill-row">
          <span className={`ua-tut-stage-pill ${repelling ? 'is-red' : attracting ? 'is-green' : ''}`}>
            {isIdle ? 'Menunggu tebakan...' : attracting ? 'Saling tarik (+ ↔ −)' : 'Saling tolak (+ ↔ +)'}
          </span>
        </div>
      </div>

      <div className="ua-tut-copy">
        <h3>Kenapa dua benda bisa saling menempel?</h3>
        <p>Muatan kiri positif (+), muatan kanan negatif (−).</p>
      </div>

      {isIdle ? (
        <div className="ua-tut-action-block">
          <div className="ua-tut-question">Apa yang terjadi kalau keduanya dilepas?</div>
          <div className="ua-tut-choice-row">
            <button type="button" className="ua-tut-choice-btn" onClick={() => pickGuess('attract')}>
              Saling tarik
            </button>
            <button type="button" className="ua-tut-choice-btn" onClick={() => pickGuess('repel')}>
              Saling tolak
            </button>
          </div>
        </div>
      ) : (
        <div className="ua-tut-action-block">
          <div className="ua-tut-question">Sekarang coba ubah muatan di kanan:</div>
          <div className="ua-tut-choice-row" role="group" aria-label="Pilih jenis muatan kanan">
            <button
              type="button"
              aria-pressed={rightNeg}
              className={`ua-tut-choice-btn ${rightNeg ? 'is-selected' : ''}`}
              onClick={() => { SFX.click(); setRightNeg(true); }}
            >
              Muatan kanan: −
            </button>
            <button
              type="button"
              aria-pressed={!rightNeg}
              className={`ua-tut-choice-btn ${!rightNeg ? 'is-selected is-repel' : ''}`}
              onClick={() => { SFX.click(); setRightNeg(false); }}
            >
              Muatan kanan: +
            </button>
          </div>
        </div>
      )}

      <div className={`ua-tut-msg ${feedbackTone}`} role="status">
        {feedbackText}
      </div>
    </>
  );
}

//langkah 2: dari muatan ke atom — awan elektron 3D & vektor tarikan inti (+) ke elektron (-)
function Step2Atom({ prefersReduced }) {
  const uid = useId();
  const phase = useAmbientPhase(!prefersReduced, 4200);
  const angle = phase * Math.PI * 2;

  const orbitPoint = (theta, tiltDeg, rx = 68, ry = 32) => {
    const rad = (tiltDeg * Math.PI) / 180;
    const ox = Math.cos(theta) * rx;
    const oy = Math.sin(theta) * ry;
    return {
      x: 190 + ox * Math.cos(rad) - oy * Math.sin(rad),
      y: 62 + ox * Math.sin(rad) + oy * Math.cos(rad),
    };
  };

  const eMain = orbitPoint(angle, -18, 70, 32);
  const eSub = orbitPoint(angle + Math.PI * 0.85, 22, 56, 26);
  const trail1 = orbitPoint(angle - 0.22, -18, 70, 32);
  const trail2 = orbitPoint(angle - 0.44, -18, 70, 32);
  const dashShift = phase * 30;
  const breath = Math.sin(angle * 2) * 2.5;

  return (
    <>
      <div className="ua-tut-stage">
        <div className="ua-tut-corner-row">
          <span className="ua-tut-corner-badge is-red">Inti Atom (+)</span>
          <span className="ua-tut-corner-badge is-blue">Elektron (−)</span>
        </div>
        <svg
          viewBox="0 0 380 124"
          className="ua-tut-svg"
          role="img"
          aria-label="Satu atom dengan inti bermuatan positif menarik elektron bermuatan negatif agar tetap mengorbit"
        >
          <defs>
            <radialGradient id={`${uid}-cloud`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8885d2" stopOpacity="0.28" />
              <stop offset="68%" stopColor="#68a7ff" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#68a7ff" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* awan peluang elektron lembut */}
          <circle cx="190" cy="62" r={56 + breath} fill={`url(#${uid}-cloud)`} />
          <circle
            cx="190"
            cy="62"
            r={50}
            fill="none"
            stroke="#b5b3e8"
            strokeWidth="1.3"
            strokeDasharray="3 5"
          />

          {/* dua cincin orbit elips bersilang */}
          <g transform="translate(190, 62) rotate(-18)">
            <ellipse cx="0" cy="0" rx="70" ry="32" fill="none" stroke="#8885d2" strokeWidth="1.9" opacity="0.55" />
          </g>
          <g transform="translate(190, 62) rotate(22)">
            <ellipse cx="0" cy="0" rx="56" ry="26" fill="none" stroke="#99b9ea" strokeWidth="1.4" opacity="0.45" />
          </g>

          {/* garis gaya tarik elektrostatik dari elektron ke inti */}
          <line
            x1={eMain.x}
            y1={eMain.y}
            x2="190"
            y2="62"
            stroke="#feb300"
            strokeWidth="2.4"
            strokeDasharray="4 4"
            strokeDashoffset={dashShift}
            opacity="0.92"
          />

          {/* jejak gerak elektron utama */}
          <circle cx={trail2.x} cy={trail2.y} r="3" fill="#8885d2" opacity="0.24" />
          <circle cx={trail1.x} cy={trail1.y} r="4.5" fill="#8885d2" opacity="0.48" />

          {/* kluster inti bermuatan positif */}
          <circle cx="190" cy="62" r="21" fill="#FFE7B0" opacity="0.88" />
          <ShadedOrb cx={184} cy={58} r={8.5} fill="#de3838" shadow="#b82525" label="+" labelSize={10} />
          <ShadedOrb cx={196} cy={58} r={8} fill="#8bbfe7" shadow="#68a1cf" />
          <ShadedOrb cx={191} cy={67} r={8.5} fill="#fc6e48" shadow="#d94e2a" label="+" labelSize={10} />
          <ShadedOrb cx={183} cy={67} r={7} fill="#8bbfe7" shadow="#68a1cf" />

          {/* elektron kedua di lintasan miring */}
          <ShadedOrb cx={eSub.x} cy={eSub.y} r={5.5} fill="#8885d2" shadow="#6f6cb8" stroke="#ffffff" strokeWidth={1.5} />

          {/* elektron utama */}
          <ShadedOrb
            cx={eMain.x}
            cy={eMain.y}
            r={8.5}
            fill="#4e75d0"
            shadow="#375bb0"
            stroke="#ffffff"
            strokeWidth={2}
            label="−"
            labelSize={11}
          />
        </svg>
        <div className="ua-tut-stage-pill-row">
          <span className="ua-tut-stage-pill">Inti (+) menahan elektron (−) agar tetap mengorbit</span>
        </div>
      </div>

      <div className="ua-tut-copy">
        <h3>Dari muatan ke atom</h3>
        <p>
          Atom punya inti bermuatan + dan elektron bermuatan −. Karena berlawanan, inti menahan elektron di dekatnya. Dua aturan tadi—tarik dan tolak—adalah dasar semua ikatan kimia.
        </p>
      </div>

      <div className="ua-tut-tags">
        <span className="ua-tut-tag">Tarik (+ ↔ −) menahan elektron</span>
        <span className="ua-tut-tag">Dasar Ikatan Atom</span>
      </div>
    </>
  );
}

//langkah 3: dua atom hidrogen mendekat + kurva energi berbentuk lembah interaktif
function Step3EnergyValley({ prefersReduced }) {
  const uid = useId();
  const [slider, setSlider] = useState(0);
  const phase = useAmbientPhase(!prefersReduced, 2800);

  const r = 10 - (slider / 100) * 8.2;
  const s = clamp01((4.4 - r) / 1.4); // 0 saat jauh, 1 saat tumpang tindih di lembah
  const repulsion = r < 2.7 ? clamp01((2.7 - r) / 0.9) : 0;

  const h = r * 7.8;
  const jitter = repulsion * Math.sin(phase * Math.PI * 16) * 2.2;
  const xa = 190 - h - jitter;
  const xb = 190 + h + jitter;

  //transisi elektron: mengorbit atom masing-masing -> angka 8 di antara kedua inti saat kovalen
  const tOrbit = phase * Math.PI * 2;
  const figSpread = Math.max(h + 24, 34);
  const sharedAx = 190 + Math.cos(tOrbit) * figSpread;
  const sharedAy = 39 + Math.sin(tOrbit * 2) * 14;
  const sharedBx = 190 + Math.cos(tOrbit + Math.PI) * figSpread;
  const sharedBy = 39 + Math.sin((tOrbit + Math.PI) * 2) * 14;

  const eAx = lerp(xa + Math.cos(tOrbit) * 23, sharedAx, s);
  const eAy = lerp(39 + Math.sin(tOrbit) * 19, sharedAy, s);
  const eBx = lerp(xb + Math.cos(tOrbit + Math.PI) * 23, sharedBx, s);
  const eBy = lerp(39 + Math.sin(tOrbit + Math.PI) * 19, sharedBy, s);

  let stateDesc = 'Masih jauh: awan elektron belum bersentuhan, jadi hampir tidak ada tarikan.';
  let stateTone = 'is-neutral';
  let ballFill = '#707885';
  let ballShadow = '#525964';
  if (r <= 4.4 && r > 3.4) {
    stateDesc = 'Mulai bersentuhan: inti tiap atom menarik elektron atom lainnya, dan energi turun.';
    stateTone = 'is-approach';
    ballFill = '#2b9c78';
    ballShadow = '#1a7558';
  } else if (r >= 2.7 && r <= 3.4) {
    stateDesc =
      'Dasar lembah: tarikan dan tolakan seimbang. Elektron kini ditarik dua inti sekaligus, jadi berada di antara keduanya. Inilah elektron yang dipakai bersama (ikatan kovalen).';
    stateTone = 'is-good';
    ballFill = '#89cb3e';
    ballShadow = '#619922';
  } else if (r < 2.7) {
    stateDesc =
      'Terlalu dekat: inti saling tolak dan energi melonjak, jadi atom terdorong menjauh. Kurva ini disederhanakan untuk ilustrasi.';
    stateTone = 'is-repel';
    ballFill = '#de3838';
    ballShadow = '#b82525';
  }

  const ballX = energyX(r);
  const ballY = energyY(r);
  const valleyX = energyX(R0);
  const valleyY = energyY(R0);

  return (
    <>
      <div className="ua-tut-stage ua-tut-stage-tight">
        {/* bagian atas: dua atom hidrogen mendekat */}
        <svg viewBox="0 0 380 76" className="ua-tut-svg" role="img" aria-label="Dua atom hidrogen bergerak mendekat">
          <defs>
            <radialGradient id={`${uid}-atomCloud`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={repulsion > 0.15 ? '#fc6e48' : s > 0.5 ? '#89cb3e' : '#4e75d0'} stopOpacity="0.28" />
              <stop offset="100%" stopColor="#4e75d0" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx={xa} cy="38" r="35" fill={`url(#${uid}-atomCloud)`} />
          <circle cx={xb} cy="38" r="35" fill={`url(#${uid}-atomCloud)`} />
          <circle
            cx={xa}
            cy="38"
            r="31"
            fill="none"
            stroke={repulsion > 0.15 ? '#de3838' : s > 0.55 ? '#89cb3e' : '#88a7e0'}
            strokeWidth="1.6"
            strokeDasharray="4 4"
          />
          <circle
            cx={xb}
            cy="38"
            r="31"
            fill="none"
            stroke={repulsion > 0.15 ? '#de3838' : s > 0.55 ? '#89cb3e' : '#88a7e0'}
            strokeWidth="1.6"
            strokeDasharray="4 4"
          />

          {/* pita cahaya ikatan kovalen di tengah saat overlap */}
          {s > 0.35 && repulsion < 0.2 && (
            <ellipse
              cx="190"
              cy="38"
              rx={15}
              ry={22}
              fill="#89cb3e"
              opacity={0.18 + s * 0.2}
            />
          )}

          {/* peringatan tolakan antarinti saat terlalu dekat */}
          {repulsion > 0.05 && (
            <g opacity={0.55 + repulsion * 0.45}>
              <path
                d="M 186 20 L 194 29 L 185 38 L 195 47 L 187 56"
                fill="none"
                stroke="#dc2626"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* inti hidrogen kiri & kanan */}
          <ShadedOrb cx={xa} cy={38} r={9.5} fill="#de3838" shadow="#b82525" haloFill="#FFE7B0" label="+" labelSize={10.5} />
          <ShadedOrb cx={xb} cy={38} r={9.5} fill="#de3838" shadow="#b82525" haloFill="#FFE7B0" label="+" labelSize={10.5} />

          {/* dua elektron berbagi */}
          <ShadedOrb
            cx={eAx}
            cy={eAy}
            r={5.5}
            fill={s > 0.55 && repulsion < 0.2 ? '#feb300' : '#4e75d0'}
            shadow={s > 0.55 && repulsion < 0.2 ? '#d99600' : '#375bb0'}
            stroke="#ffffff"
            strokeWidth={1.6}
          />
          <ShadedOrb
            cx={eBx}
            cy={eBy}
            r={5.5}
            fill={s > 0.55 && repulsion < 0.2 ? '#feb300' : '#4e75d0'}
            shadow={s > 0.55 && repulsion < 0.2 ? '#d99600' : '#375bb0'}
            stroke="#ffffff"
            strokeWidth={1.6}
          />
        </svg>

        <div className="ua-tut-stage-pill-row is-compact">
          <span className={`ua-tut-stage-pill ${repulsion > 0.1 ? 'is-red' : s > 0.5 ? 'is-green' : ''}`}>
            {r >= 2.7 && r <= 3.4
              ? 'Elektron ditarik dua inti sekaligus!'
              : repulsion > 0.1
                ? 'Inti (+) terlalu rapat → tolak-menolak!'
                : 'Dua atom Hidrogen (H)'}
          </span>
        </div>

        {/* bagian bawah: kurva energi potensial berbentuk lembah */}
        <svg viewBox="0 0 380 128" className="ua-tut-svg" role="img" aria-label="Kurva energi berbentuk lembah dengan titik dasar lembah paling stabil">
          <defs>
            <linearGradient id={`${uid}-valleyFill`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.12" />
              <stop offset="72%" stopColor="#89cb3e" stopOpacity="0.28" />
              <stop offset="90%" stopColor="#89cb3e" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#de3838" stopOpacity="0.28" />
            </linearGradient>
            <linearGradient id={`${uid}-curveStroke`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="70%" stopColor="#2b9c78" />
              <stop offset="86%" stopColor="#619922" />
              <stop offset="100%" stopColor="#de3838" />
            </linearGradient>
          </defs>

          <line x1="22" y1="76" x2="356" y2="76" stroke="#d5ddd8" strokeWidth="1.2" strokeDasharray="4 4" />
          <path d={ENERGY_AREA_PATH} fill={`url(#${uid}-valleyFill)`} />
          <path d={ENERGY_CURVE_PATH} fill="none" stroke={`url(#${uid}-curveStroke)`} strokeWidth="3" strokeLinecap="round" />

          {/* garis pandu titik dasar lembah */}
          <line x1={valleyX} y1={valleyY} x2={valleyX} y2="112" stroke="#619922" strokeWidth="1.3" strokeDasharray="3 3" />
          <circle cx={valleyX} cy={valleyY} r="4.5" fill="#ffffff" stroke="#619922" strokeWidth="2" />
          <text x={valleyX} y="122" textAnchor="middle" fill="#2f5e0c" fontSize="9.5" fontWeight="800">
            dasar lembah
          </text>

          {/* bola energi di atas kurva */}
          <circle
            cx={ballX}
            cy={ballY - 7}
            r={12 + (r >= 2.7 && r <= 3.4 ? Math.sin(phase * Math.PI * 2) * 2.5 : 0)}
            fill={ballFill}
            opacity="0.2"
          />
          <ShadedOrb
            cx={ballX}
            cy={ballY - 7}
            r={7.5}
            fill={ballFill}
            shadow={ballShadow}
            stroke="#ffffff"
            strokeWidth={1.8}
          />

          <text x="20" y="13" fill="#64748b" fontSize="9.5" fontWeight="700">
            Energi (makin tinggi, makin tak stabil)
          </text>
          <text x="20" y="122" fill="#64748b" fontSize="9" fontWeight="700">
            Jarak: makin dekat →
          </text>
        </svg>
      </div>

      <div className="ua-tut-slider-row">
        <button
          type="button"
          className="ua-tut-slider-chip"
          onClick={() => { SFX.click(); setSlider(10); }}
        >
          Jauh
        </button>
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={slider}
          onChange={(e) => setSlider(Number(e.target.value))}
          className="ua-tut-range"
          aria-label="Dekatkan dua atom hidrogen"
        />
        <button
          type="button"
          className="ua-tut-slider-chip is-valley"
          onClick={() => { SFX.click(); setSlider(85); }}
        >
          Lembah
        </button>
        <button
          type="button"
          className="ua-tut-slider-chip"
          onClick={() => { SFX.click(); setSlider(100); }}
        >
          Dekat
        </button>
      </div>

      <div className="ua-tut-copy">
        <h3>Di jarak berapa dua atom paling stabil?</h3>
        <p className="ua-tut-subnote">
          Dekatkan dua atom hidrogen pelan-pelan. Titik elektron hanya ilustrasi: elektron sebenarnya berupa awan peluang.
        </p>
      </div>

      <div className={`ua-tut-msg ${stateTone}`} role="status">
        {stateDesc}
      </div>
    </>
  );
}

//langkah 4: spektrum keelektronegatifan — pergeseran awan elektron kovalen nonpolar -> polar -> ionik
function Step4Spectrum({ prefersReduced }) {
  const uid = useId();
  const [slider, setSlider] = useState(0);
  const phase = useAmbientPhase(!prefersReduced, 2600);

  const d = slider / 10;
  const bias = clamp01(d / 2.5);
  const isIon = d > 1.7;
  const isPolar = d >= 0.4 && !isIon;

  const ax = 112;
  const bx = 268;
  const cloudAR = lerp(44, 21, bias);
  const cloudBR = lerp(44, 51, bias);
  const electronFocusX = lerp(190, bx - 6, bias);
  const orbitSpan = lerp(74, 28, bias);

  const tOrbit = phase * Math.PI * 2;
  const e1x = electronFocusX + Math.cos(tOrbit) * orbitSpan;
  const e1y = 72 + Math.sin(tOrbit * (isIon ? 1 : 2)) * lerp(16, 24, bias);
  const e2x = electronFocusX + Math.cos(tOrbit + Math.PI) * orbitSpan;
  const e2y = 72 + Math.sin((tOrbit + Math.PI) * (isIon ? 1 : 2)) * lerp(16, 24, bias);

  const markerPct =
    d < 0.4
      ? (d / 0.4) * 33.3
      : d <= 1.7
        ? 33.3 + ((d - 0.4) / 1.3) * 33.3
        : 66.6 + ((d - 1.7) / 1.6) * 33.4;

  const badgeA = isIon ? '+' : isPolar ? 'δ⁺' : '';
  const badgeB = isIon ? '−' : isPolar ? 'δ⁻' : '';

  let desc =
    'Kedua atom sama kuat menarik, jadi elektron dibagi sama rata (kovalen nonpolar). Contoh: Cl₂.';
  let tone = 'is-good';
  if (isPolar) {
    desc =
      'Inti atom B menarik lebih kuat, jadi elektron lebih sering di dekatnya (kovalen polar). δ− sedikit negatif, δ+ sedikit positif. Contoh: H–O di air.';
    tone = 'is-polar';
  } else if (isIon) {
    desc =
      'Atom B menarik begitu kuat hingga elektron nyaris seluruhnya di sisinya: B jadi ion negatif, A positif (ionik). Contoh: Na–Cl di garam dapur.';
    tone = 'is-ionic';
  }

  return (
    <>
      <div className="ua-tut-stage">
        <svg viewBox="0 0 380 140" className="ua-tut-svg" role="img" aria-label="Elektron dan awan peluang bergeser ke atom B seiring beda keelektronegatifan">
          <defs>
            <radialGradient id={`${uid}-cloudA`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={isIon ? '#fc6e48' : '#4e75d0'} stopOpacity={lerp(0.28, 0.08, bias)} />
              <stop offset="100%" stopColor="#4e75d0" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`${uid}-cloudB`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#4e75d0" stopOpacity={lerp(0.28, 0.46, bias)} />
              <stop offset="100%" stopColor="#4e75d0" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* awan elektron A mengecil, awan elektron B membengkak */}
          <circle cx={ax} cy="72" r={cloudAR} fill={`url(#${uid}-cloudA)`} />
          <circle cx={bx} cy="72" r={cloudBR} fill={`url(#${uid}-cloudB)`} />
          <circle cx={ax} cy="72" r={cloudAR * 0.88} fill="none" stroke={isIon ? '#f59e0b' : '#88a7e0'} strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx={bx} cy="72" r={cloudBR * 0.88} fill="none" stroke="#4e75d0" strokeWidth={lerp(1.5, 2.5, bias)} />

          {/* jembatan tarik atau panah tarikan ke B */}
          {d >= 0.4 && (
            <path
              d="M 150 72 L 218 72"
              stroke={isIon ? '#feb300' : '#4e75d0'}
              strokeWidth="2.2"
              strokeDasharray="5 4"
              strokeDashoffset={-phase * 28}
              opacity="0.85"
            />
          )}

          {/* label muatan parsial / ion */}
          {badgeA && (
            <g>
              <rect x={ax - 18} y="4" width="36" height="20" rx="10" fill="#fde8e8" stroke="#f8c6c6" strokeWidth="1.2" />
              <text x={ax} y="17.5" textAnchor="middle" fill="#b91c1c" fontSize="11" fontWeight="800">
                {badgeA}
              </text>
            </g>
          )}
          {badgeB && (
            <g>
              <rect x={bx - 18} y="4" width="36" height="20" rx="10" fill="#e8f0fe" stroke="#bfd3fb" strokeWidth="1.2" />
              <text x={bx} y="17.5" textAnchor="middle" fill="#1d4ed8" fontSize="11" fontWeight="800">
                {badgeB}
              </text>
            </g>
          )}

          {/* inti atom A & B */}
          <ShadedOrb
            cx={ax}
            cy={72}
            r={13}
            fill={isIon ? '#de3838' : '#334155'}
            shadow={isIon ? '#b82525' : '#1e293b'}
            haloFill="#FFE7B0"
            label="A"
            labelSize={10.5}
          />
          <ShadedOrb
            cx={bx}
            cy={72}
            r={13}
            fill={isIon ? '#4e75d0' : '#334155'}
            shadow={isIon ? '#375bb0' : '#1e293b'}
            haloFill={isIon ? '#DCE9FF' : '#FFE7B0'}
            label="B"
            labelSize={10.5}
          />

          {/* dua elektron ikatan */}
          <ShadedOrb cx={e1x} cy={e1y} r={5.5} fill="#feb300" shadow="#d99600" stroke="#ffffff" strokeWidth={1.6} />
          <ShadedOrb cx={e2x} cy={e2y} r={5.5} fill="#feb300" shadow="#d99600" stroke="#ffffff" strokeWidth={1.6} />

          <text x={ax} y="133" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="700">
            Atom A
          </text>
          <text x={bx} y="133" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="700">
            Atom B
          </text>
        </svg>

        {/* spektrum kontinu sama rata -> polar -> ionik */}
        <div className="ua-tut-spectrum-wrap">
          <div className="ua-tut-spectrum-bar" aria-hidden="true">
            <span className="ua-tut-spec-zone is-z1" />
            <span className="ua-tut-spec-zone is-z2" />
            <span className="ua-tut-spec-zone is-z3" />
            <span className="ua-tut-spec-marker" style={{ left: `calc(${markerPct.toFixed(1)}% - 7px)` }} />
          </div>
          <div className="ua-tut-spec-labels">
            <button type="button" className={!isPolar && !isIon ? 'is-active' : ''} onClick={() => { SFX.click(); setSlider(0); }}>
              Sama rata
            </button>
            <button type="button" className={isPolar ? 'is-active' : ''} onClick={() => { SFX.click(); setSlider(10); }}>
              Polar
            </button>
            <button type="button" className={isIon ? 'is-active' : ''} onClick={() => { SFX.click(); setSlider(25); }}>
              Ionik
            </button>
          </div>
        </div>
      </div>

      <div className="ua-tut-slider-row">
        <span className="ua-tut-slider-label">Sama kuat</span>
        <input
          type="range"
          min="0"
          max="33"
          step="1"
          value={slider}
          onChange={(e) => setSlider(Number(e.target.value))}
          className="ua-tut-range"
          aria-label="Selisih keelektronegatifan antara atom A dan atom B"
        />
        <span className="ua-tut-slider-label">Jauh lebih kuat</span>
      </div>

      <div className="ua-tut-copy">
        <h3>Bagaimana kalau satu atom lebih kuat menarik?</h3>
        <p className="ua-tut-subnote">
          Kemampuan menarik elektron ikatan disebut keelektronegatifan. Batas zona hanyalah patokan dari satu spektrum.
        </p>
      </div>

      <div className={`ua-tut-msg ${tone}`} role="status">
        {desc}
      </div>
    </>
  );
}

//langkah 5: ringkasan 3 prinsip inti + jembatan singkat ke Combine Challenge
function Step5Summary({ prefersReduced, onRedo }) {
  const phase = useAmbientPhase(!prefersReduced, 3200);
  const s = Math.sin(phase * Math.PI * 2);

  return (
    <>
      <div className="ua-tut-stage ua-tut-stage-tight">
        <div className="ua-tut-mini-grid">
          <div className="ua-tut-mini-card is-red">
            <svg viewBox="0 0 110 46" className="ua-tut-svg" aria-hidden="true">
              <ShadedOrb cx={35 + s * 4} cy={23} r={11.5} fill="#de3838" shadow="#b82525" label="+" labelSize={11.5} />
              <ShadedOrb cx={75 - s * 4} cy={23} r={11.5} fill="#4e75d0" shadow="#375bb0" label="−" labelSize={11.5} />
            </svg>
            <div className="ua-tut-mini-label">Tarik &amp; Tolak</div>
          </div>

          <div className="ua-tut-mini-card is-green">
            <svg viewBox="0 0 110 46" className="ua-tut-svg" aria-hidden="true">
              <path d="M 16 10 Q 55 54 94 10" fill="none" stroke="#619922" strokeWidth="2.8" strokeLinecap="round" />
              <ShadedOrb cx={55 + s * 6} cy={29 - Math.abs(s) * 2} r={6} fill="#89cb3e" shadow="#619922" stroke="#ffffff" strokeWidth={1.6} />
            </svg>
            <div className="ua-tut-mini-label">Energi Terendah</div>
          </div>

          <div className="ua-tut-mini-card is-blue">
            <svg viewBox="0 0 110 46" className="ua-tut-svg" aria-hidden="true">
              <ShadedOrb cx={31} cy={23} r={10} fill="#334155" shadow="#1e293b" label="A" labelSize={9} />
              <ShadedOrb cx={79} cy={23} r={10} fill="#4e75d0" shadow="#375bb0" label="B" labelSize={9} />
              <ShadedOrb cx={55 + s * 10} cy={23} r={4.5} fill="#feb300" shadow="#d99600" stroke="#ffffff" strokeWidth={1.2} />
            </svg>
            <div className="ua-tut-mini-label">Satu Spektrum</div>
          </div>
        </div>
      </div>

      <div className="ua-tut-copy">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <h3>Ringkasan Ikatan Atom</h3>
          <button type="button" className="ua-tut-redo-chip" onClick={() => { SFX.click(); onRedo(); }}>
            ↺ Ulangi
          </button>
        </div>
        <ul className="ua-tut-sum-list">
          <li>Muatan berlawanan saling tarik, muatan sejenis saling tolak.</li>
          <li>Atom berikatan di jarak tempat energinya paling rendah, saat elektron ditarik dua inti sekaligus.</li>
          <li>Kovalen dan ionik adalah ujung-ujung satu spektrum: seberapa tidak sama rata elektron dibagi.</li>
        </ul>
      </div>

      <div className="ua-tut-msg is-good">
        Di <strong>Combine Challenge</strong>: pilih Mystery Card, cocokkan Proton (+), Neutron (0), &amp; Elektron (−) kedua atom, lalu klik <strong>Gabungkan!</strong>
      </div>
    </>
  );
}

export function CombineTutorialModal({ onClose }) {
  const [step, setStep] = useState(0);
  const bodyRef = useRef(null);
  const prefersReduced =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const goStep = (nextIdx) => {
    SFX.click();
    setStep(nextIdx);
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  };

  return (
    <div
      className="ua-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Penjelasan interaktif ikatan atom dan Combine Challenge"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="ua-compound-modal ua-tutorial-modal">
        <div className="ua-tutorial-card">
          {/* header + progress track */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <MascotHead size={44} mood="happy" />
              <div>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1b1a18' }}>
                  Konsep Ikatan Atom
                </h2>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#707070' }}>
                  Langkah {step + 1} dari {TUTORIAL_META.length} · Panduan Interaktif
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => { SFX.click(); onClose(); }}
              className="ua-modal-close-btn"
              aria-label="Tutup panduan"
            >
              ✕
            </button>
          </div>

          <div className="ua-tutorial-tabs ua-tutorial-tabs-5" role="tablist" aria-label="Tahapan materi ikatan atom">
            {TUTORIAL_META.map((item, idx) => (
              <button
                key={item.label}
                type="button"
                role="tab"
                aria-selected={step === idx}
                onClick={() => goStep(idx)}
                className={`ua-tutorial-tab ${step === idx ? 'is-active' : ''}`}
              >
                <span className="ua-tut-tab-num">{idx + 1}</span>
                <span className="ua-tut-tab-text">{item.short}</span>
              </button>
            ))}
          </div>

          {/* konten tiap langkah (scroll internal bila layar sangat pendek) */}
          <div ref={bodyRef} className="ua-tut-scroll-body">
            {step === 0 && <Step1Charges prefersReduced={prefersReduced} />}
            {step === 1 && <Step2Atom prefersReduced={prefersReduced} />}
            {step === 2 && <Step3EnergyValley prefersReduced={prefersReduced} />}
            {step === 3 && <Step4Spectrum prefersReduced={prefersReduced} />}
            {step === 4 && <Step5Summary prefersReduced={prefersReduced} onRedo={() => goStep(0)} />}
          </div>

          {step === 0 ? (
            <TactileAmberButton onClick={() => goStep(1)} fullWidth>
              Lanjut
            </TactileAmberButton>
          ) : (
            <div className="ua-modal-footer-row">
              <button
                type="button"
                onClick={() => goStep(Math.max(0, step - 1))}
                className="ua-modal-ghost-btn"
              >
                <span className="ua-modal-ghost-inner">Kembali</span>
              </button>
              <TactileAmberButton
                onClick={() => {
                  if (step < TUTORIAL_META.length - 1) goStep(step + 1);
                  else {
                    SFX.click();
                    onClose();
                  }
                }}
                fullWidth
              >
                {step < TUTORIAL_META.length - 1 ? 'Lanjut' : 'Mulai Pilih Kartu'}
              </TactileAmberButton>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
