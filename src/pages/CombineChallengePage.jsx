import { useEffect, useRef, useState } from 'react';
import { CATEGORY_THEMES } from '../data/categories';
import { ELEMENTS_BY_Z } from '../data/elements';
import { COMBINE_CHALLENGES } from '../data/combineChallenges';
import { FIGMA_ASSETS } from '../assets/figmaAssets';
import { AtomControlPanel } from '../components/AtomControlPanel';
import { AtomCanvasCard } from '../components/AtomCanvasCard';
import { AudioControls } from '../components/AudioControls';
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

const TUTORIAL_STEPS = [
  {
    tab: '1. Atom & Ikatan',
    title: 'Atom Bersatu Karena Tarikan Muatan!',
    summary:
      'Unsur (mis. C, H, O, N, P, S utama di makhluk hidup) dibedakan oleh jumlah protonnya (neutron tentukan isotop), sedangkan senyawa memadukan unsur dalam rasio tetap. Elektron (−) ikut tertarik ke inti (+) atom tetangga hingga kulit luar tumpang tindih menuju konfigurasi stabil (oktet).',
    tags: ['Proton = Unsur · Rasio Tetap = Senyawa', 'Kulit Tumpang Tindih (Oktet 8 e⁻)'],
  },
  {
    tab: '2. Jenis Ikatan',
    title: 'Beda Elektronegativitas, Beda Jenis Ikatan!',
    summary:
      'Tarikan elektron seimbang membentuk Kovalen Nonpolar (O₂, kuat), agak berat sebelah membentuk Kovalen Polar (H₂O, kuat). Bila beda tarikannya jauh, elektron ditarik ekstrem membentuk Ikatan Ionik (NaCl, sedang—antar ion ±); antar molekul polar ada Ikatan Hidrogen lemah (air & DNA).',
    tags: ['Kovalen: Merata (O₂) · Polar (H₂O)', 'Ionik (NaCl) · Hidrogen Lemah (DNA)'],
  },
  {
    tab: '3. Cara Rakit',
    title: 'Kocok Kartu, Rakit Partikel Target, Lalu Gabungkan!',
    summary:
      'Acak dek & pilih Mystery Card. Pada slot Atom 1 & 2, samakan Proton (+), Neutron (0), dan Elektron (−) sesuai target (kartu kanan menampilkan atom rakitanmu, cek Clue? jika perlu), lalu tekan Gabungkan untuk memicu reaksinya!',
    tags: ['Cocokkan Proton, Neutron & Elektron', 'Reaksi: Reaktan → Produk'],
  },
];

//biar kebayang ikatan muncul karena tarik-menarik muatan & tumpang tindih kulit elektron, bukan sekadar hitung tambah-tambahan
function TutorialDiorama({ step, phase }) {
  if (step === 0) {
    const approachT = easeInOutCubic(clamp01(phase < 0.72 ? phase / 0.42 : (1 - phase) / 0.25));
    const overlapped = phase >= 0.34 && phase <= 0.84;
    const ax = lerp(92, 152, approachT);
    const bx = lerp(288, 228, approachT);

    return (
      <svg viewBox="0 0 380 186" style={{ width: '100%', height: 'auto', display: 'block', fontFamily: 'inherit' }} role="img" aria-label="Animasi tarik-menarik elektron ke proton inti tetangga hingga kulit elektron tumpang tindih membentuk ikatan">
        <rect x="14" y="10" width="160" height="22" rx="11" fill="#fde8e8" />
        <text x="94" y="24" textAnchor="middle" fill="#b91c1c" fontSize="10" fontWeight="700">
          Inti: Proton (+) &amp; Neutron (0)
        </text>
        <rect x="206" y="10" width="160" height="22" rx="11" fill="#eef2ff" />
        <text x="286" y="24" textAnchor="middle" fill="#4338ca" fontSize="10" fontWeight="700">
          Kulit Luar: Elektron (−)
        </text>

        {/* garis putus nunjukin elektron tertarik ke inti positif atom seberangnya */}
        <path
          d={`M ${ax + 44} 78 Q 190 42 ${bx} 84`}
          fill="none"
          stroke="#feb300"
          strokeWidth="2"
          strokeDasharray="4 4"
          opacity={overlapped ? 0.95 : 0.45}
        />
        <path
          d={`M ${bx - 44} 90 Q 190 128 ${ax} 84`}
          fill="none"
          stroke="#8885d2"
          strokeWidth="2"
          strokeDasharray="4 4"
          opacity={overlapped ? 0.95 : 0.45}
        />

        <g transform={`translate(${ax}, 84)`}>
          <circle cx={0} cy={0} r={46} fill={overlapped ? 'rgba(137,203,62,0.08)' : 'none'} stroke={overlapped ? '#89cb3e' : '#de3838'} strokeWidth="2.4" />
          <circle cx={0} cy={0} r={18} fill="#de3838" />
          <text x={0} y={4.5} textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="800">p⁺ n⁰</text>
          <circle cx={-34} cy={-31} r={5} fill="#8885d2" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx={-34} cy={31} r={5} fill="#8885d2" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx={44} cy={-6} r={6.5} fill="#feb300" stroke="#ffffff" strokeWidth="2" />
        </g>

        <g transform={`translate(${bx}, 84)`}>
          <circle cx={0} cy={0} r={46} fill={overlapped ? 'rgba(137,203,62,0.08)' : 'none'} stroke={overlapped ? '#89cb3e' : '#4e75d0'} strokeWidth="2.4" />
          <circle cx={0} cy={0} r={18} fill="#4e75d0" />
          <text x={0} y={4.5} textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="800">p⁺ n⁰</text>
          <circle cx={34} cy={-31} r={5} fill="#8885d2" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx={34} cy={31} r={5} fill="#8885d2" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx={-44} cy={6} r={6.5} fill="#feb300" stroke="#ffffff" strokeWidth="2" />
        </g>

        {overlapped && (
          <text x="190" y="54" textAnchor="middle" fill="#3e6e14" fontSize="9.5" fontWeight="800">
            Overlap Kulit!
          </text>
        )}

        <rect
          x="26"
          y="148"
          width="328"
          height="28"
          rx="14"
          fill={overlapped ? '#e8f7d9' : '#f1f0ee'}
          stroke={overlapped ? '#89cb3e' : '#dcdbd7'}
          strokeWidth="1.6"
        />
        <text x="190" y="166" textAnchor="middle" fill={overlapped ? '#3e6e14' : '#474643'} fontSize="11" fontWeight="800">
          {overlapped ? 'Kulit Tumpang Tindih (Oktet Stabil) → Senyawa Terbentuk!' : 'Elektron (−) tertarik ke proton (+) inti atom tetangga...'}
        </text>
      </svg>
    );
  }

  if (step === 1) {
    const pulse = Math.sin(phase * Math.PI * 2);
    const sharedXShift = pulse * 2.5;
    const hOpacity = 0.45 + Math.abs(pulse) * 0.55;

    return (
      <svg viewBox="0 0 380 186" style={{ width: '100%', height: 'auto', display: 'block', fontFamily: 'inherit' }} role="img" aria-label="Perbandingan ikatan kovalen nonpolar dan polar, ikatan ionik, serta ikatan hidrogen lemah">
        {/*kovalen nonpolar O2 sm polar H2O*/}
        <rect x="6" y="8" width="120" height="170" rx="15" fill="#f3faec" stroke="#89cb3e" strokeWidth="1.7" />
        <text x="66" y="25" textAnchor="middle" fill="#2f5e0c" fontSize="10" fontWeight="800">
          Kovalen · Kuat
        </text>

        <line x1="42" y1="53" x2="90" y2="53" stroke="#74c236" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="42" cy="53" r="12" fill="#00936d" stroke="#ffffff" strokeWidth="1.5" />
        <text x="42" y="56.5" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">O</text>
        <circle cx="90" cy="53" r="12" fill="#00936d" stroke="#ffffff" strokeWidth="1.5" />
        <text x="90" y="56.5" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">O</text>
        <circle cx={66 + sharedXShift} cy="49" r="3.4" fill="#feb300" stroke="#ffffff" strokeWidth="1" />
        <circle cx={66 - sharedXShift} cy="57" r="3.4" fill="#feb300" stroke="#ffffff" strokeWidth="1" />
        <text x="66" y="75" textAnchor="middle" fill="#3b6b12" fontSize="8.5" fontWeight="700">
          Nonpolar: merata (O₂)
        </text>

        <line x1="18" y1="83" x2="114" y2="83" stroke="#d5efc0" strokeWidth="1.2" />

        <line x1="44" y1="106" x2="88" y2="106" stroke="#74c236" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="44" cy="106" r="10.5" fill="#18a883" stroke="#ffffff" strokeWidth="1.5" />
        <text x="44" y="109.5" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="800">H</text>
        <circle cx="88" cy="106" r="13.5" fill="#00805f" stroke="#ffffff" strokeWidth="1.5" />
        <text x="88" y="110" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="800">O</text>
        <circle cx={72 + sharedXShift * 0.6} cy="103" r="3.4" fill="#feb300" stroke="#ffffff" strokeWidth="1" />
        <circle cx={74 - sharedXShift * 0.6} cy="110" r="3.4" fill="#feb300" stroke="#ffffff" strokeWidth="1" />
        <text x="42" y="92" textAnchor="middle" fill="#2f5e0c" fontSize="8" fontWeight="800">δ⁺</text>
        <text x="88" y="91" textAnchor="middle" fill="#2f5e0c" fontSize="8" fontWeight="800">δ⁻</text>
        <text x="66" y="131" textAnchor="middle" fill="#3b6b12" fontSize="8.5" fontWeight="700">
          Polar: tak merata (H₂O)
        </text>

        <rect x="16" y="144" width="100" height="24" rx="12" fill="#ffffff" stroke="#89cb3e" strokeWidth="1.3" />
        <text x="66" y="159.5" textAnchor="middle" fill="#2f5e0c" fontSize="9.5" fontWeight="800">
          Berbagi e⁻ ✓
        </text>

        {/*ikatan ionik NaCl*/}
        <rect x="133" y="8" width="114" height="170" rx="15" fill="#fff9eb" stroke="#feb300" strokeWidth="1.7" />
        <text x="190" y="25" textAnchor="middle" fill="#825b00" fontSize="10" fontWeight="800">
          Ionik · Sedang
        </text>

        <path d="M 164 56 Q 188 38 205 58" fill="none" stroke="#e09400" strokeWidth="2" strokeDasharray="3.5 3" />
        <circle cx="162" cy="70" r="14" fill="#de3838" stroke="#ffffff" strokeWidth="1.8" />
        <text x="162" y="74" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">Na⁺</text>
        <circle cx="216" cy="70" r="16" fill="#4e75d0" stroke="#ffffff" strokeWidth="1.8" />
        <text x="216" y="74" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">Cl⁻</text>
        <circle cx={202 + sharedXShift * 0.5} cy="64" r="4.2" fill="#feb300" stroke="#ffffff" strokeWidth="1.2" />

        <text x="190" y="106" textAnchor="middle" fill="#6b4b00" fontSize="9" fontWeight="700">
          Elektron ditarik jauh
        </text>
        <text x="190" y="120" textAnchor="middle" fill="#6b4b00" fontSize="8.8" fontWeight="600">
          jadi tarik ion + &amp; −
        </text>
        <text x="190" y="133" textAnchor="middle" fill="#9a6e00" fontSize="8" fontWeight="600">
          (lebih lemah di air)
        </text>

        <rect x="143" y="144" width="94" height="24" rx="12" fill="#ffffff" stroke="#feb300" strokeWidth="1.3" />
        <text x="190" y="159.5" textAnchor="middle" fill="#825b00" fontSize="9.5" fontWeight="800">
          Tarik Ion ± (NaCl)
        </text>

        {/*ikatan hidrogen antar molekul*/}
        <rect x="254" y="8" width="120" height="170" rx="15" fill="#eef7fd" stroke="#8bbfe7" strokeWidth="1.7" />
        <text x="314" y="25" textAnchor="middle" fill="#245b86" fontSize="10" fontWeight="800">
          Hidrogen · Lemah
        </text>

        <line x1="278" y1="56" x2="306" y2="56" stroke="#4e75d0" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="278" cy="56" r="11" fill="#00936d" stroke="#ffffff" strokeWidth="1.5" />
        <text x="278" y="59.5" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="800">O</text>
        <circle cx="306" cy="56" r="9" fill="#18a883" stroke="#ffffff" strokeWidth="1.5" />
        <text x="306" y="59" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="800">H</text>

        <line x1="316" y1="62" x2="328" y2="86" stroke="#3b82f6" strokeWidth="2.4" strokeDasharray="3.5 3" opacity={hOpacity} />

        <line x1="332" y1="96" x2="354" y2="96" stroke="#4e75d0" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="332" cy="96" r="11" fill="#00936d" stroke="#ffffff" strokeWidth="1.5" />
        <text x="332" y="99.5" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="800">O</text>
        <circle cx="354" cy="96" r="9" fill="#18a883" stroke="#ffffff" strokeWidth="1.5" />
        <text x="354" y="99" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="800">H</text>

        <text x="314" y="121" textAnchor="middle" fill="#245b86" fontSize="8.8" fontWeight="700">
          Tarik H dengan atom
        </text>
        <text x="314" y="133" textAnchor="middle" fill="#245b86" fontSize="8.5" fontWeight="600">
          elektronegatif (Air &amp; DNA)
        </text>

        <rect x="264" y="144" width="100" height="24" rx="12" fill="#ffffff" stroke="#8bbfe7" strokeWidth="1.3" />
        <text x="314" y="159.5" textAnchor="middle" fill="#245b86" fontSize="9.5" fontWeight="800">
          Antar Molekul
        </text>
      </svg>
    );
  }

  const beat = phase < 0.34 ? 0 : phase < 0.7 ? 1 : 2;
  const tapDown = beat === 1 && phase > 0.44 && phase < 0.62;
  const resultPop = beat === 2;

  return (
    <svg viewBox="0 0 380 186" style={{ width: '100%', height: 'auto', display: 'block', fontFamily: 'inherit' }} role="img" aria-label="Tiga langkah bermain Combine Challenge: kocok kartu, atur proton, lalu gabungkan">
      <rect
        x="8"
        y="14"
        width="108"
        height="134"
        rx="16"
        fill="#ffffff"
        stroke={beat === 0 ? '#feb300' : '#e4e3df'}
        strokeWidth={beat === 0 ? '2.6' : '1.6'}
      />
      <rect x="38" y="34" width="48" height="62" rx="10" fill={beat === 0 ? '#e8f4fd' : '#f1f0ee'} stroke="#8bbfe7" strokeWidth="2" />
      <text x="62" y="72" textAnchor="middle" fill="#245b86" fontSize="24" fontWeight="800">
        {beat === 0 && phase > 0.18 ? 'H₂O' : '?'}
      </text>
      <text x="62" y="118" textAnchor="middle" fill="#1b1a18" fontSize="11" fontWeight="800">1. Kocok Kartu</text>
      <text x="62" y="133" textAnchor="middle" fill="#707070" fontSize="9.5" fontWeight="600">Pilih target rahasia</text>

      <text x="125" y="84" textAnchor="middle" fill="#9c9b97" fontSize="16" fontWeight="800">→</text>

      <rect
        x="136"
        y="14"
        width="108"
        height="134"
        rx="16"
        fill="#ffffff"
        stroke={beat === 1 ? '#feb300' : '#e4e3df'}
        strokeWidth={beat === 1 ? '2.6' : '1.6'}
      />
      <rect x="148" y="28" width="38" height="28" rx="7" fill="#00936d" />
      <text x="167" y="47" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">H #1</text>
      <rect x="194" y="28" width="38" height="28" rx="7" fill="#00936d" />
      <text x="213" y="47" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">O #8</text>
      <g transform={`translate(0, ${tapDown ? 2 : 0})`}>
        <rect x="148" y="65" width="26" height="22" rx="11" fill="#fc6e48" />
        <text x="161" y="79.5" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="800">+p⁺</text>
        <rect x="177" y="65" width="26" height="22" rx="11" fill="#8bbfe7" />
        <text x="190" y="79.5" textAnchor="middle" fill="#1b1a18" fontSize="9.5" fontWeight="800">+n⁰</text>
        <rect x="206" y="65" width="26" height="22" rx="11" fill="#8885d2" />
        <text x="219" y="79.5" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="800">+e⁻</text>
      </g>
      <text x="190" y="118" textAnchor="middle" fill="#1b1a18" fontSize="11" fontWeight="800">2. Rakit Partikel</text>
      <text x="190" y="133" textAnchor="middle" fill="#707070" fontSize="9.5" fontWeight="600">Cocokkan Atom 1 &amp; 2</text>

      <text x="253" y="84" textAnchor="middle" fill="#9c9b97" fontSize="16" fontWeight="800">→</text>

      <rect
        x="264"
        y="14"
        width="108"
        height="134"
        rx="16"
        fill={resultPop ? '#f3faec' : '#ffffff'}
        stroke={beat === 2 ? '#89cb3e' : '#e4e3df'}
        strokeWidth={beat === 2 ? '2.6' : '1.6'}
      />
      <rect x="284" y="30" width="68" height="36" rx="10" fill="#ffffff" stroke="#8bbfe7" strokeWidth="2.2" />
      <text x="318" y="53" textAnchor="middle" fill="#141414" fontSize="15" fontWeight="800">H₂O</text>
      <rect x="278" y="74" width="80" height="24" rx="12" fill="#feb300" stroke="#c88d00" strokeWidth="1.5" />
      <text x="318" y="90" textAnchor="middle" fill="#1b1a18" fontSize="10" fontWeight="800">Gabungkan!</text>
      <text x="318" y="118" textAnchor="middle" fill="#1b1a18" fontSize="11" fontWeight="800">3. Gabungkan!</text>
      <text x="318" y="133" textAnchor="middle" fill="#707070" fontSize="9.5" fontWeight="600">Lihat animasi ikatan</text>

      <rect x="10" y="156" width="360" height="22" rx="11" fill="#fff7e2" />
      <text x="190" y="170" textAnchor="middle" fill="#825b00" fontSize="9.4" fontWeight="700">
        Tips: Kartu di kanan selalu menampilkan unsur yang sedang kamu rakit!
      </text>
    </svg>
  );
}

function TutorialCombineModal({ onClose }) {
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState(0);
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

  //tiap pindah step animasinya diputer ulang pelan dari awal biar newbie enak ngikutinnya
  useEffect(() => {
    if (prefersReduced) return undefined;
    let raf;
    const t0 = performance.now();
    const cycleMs = 4200;
    const tick = (now) => {
      setPhase(((now - t0) % cycleMs) / cycleMs);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step, prefersReduced]);

  const effectivePhase = prefersReduced ? 0.72 : phase;
  const current = TUTORIAL_STEPS[step];

  return (
    <div
      className="ua-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Cara bermain Combine Challenge"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="ua-compound-modal ua-tutorial-modal">
        <div className="ua-tutorial-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <MascotHead size={48} mood="happy" />
              <div>
                <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, color: '#1b1a18' }}>
                  Cara Main Combine
                </h2>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#707070' }}>
                  Langkah {step + 1} dari {TUTORIAL_STEPS.length} · Panduan Singkat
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

          <div className="ua-tutorial-tabs" role="tablist" aria-label="Tahapan panduan Combine">
            {TUTORIAL_STEPS.map((item, idx) => (
              <button
                key={item.tab}
                type="button"
                role="tab"
                aria-selected={step === idx}
                onClick={() => { SFX.click(); setStep(idx); }}
                className={`ua-tutorial-tab ${step === idx ? 'is-active' : ''}`}
              >
                {item.tab}
              </button>
            ))}
          </div>

          <div className="ua-tut-stage">
            <TutorialDiorama step={step} phase={effectivePhase} />
            <div className="ua-tut-progress-track" aria-hidden="true">
              <div className="ua-tut-progress-bar" style={{ width: `${Math.round(effectivePhase * 100)}%` }} />
            </div>
          </div>

          <div className="ua-tut-copy">
            <h3>{current.title}</h3>
            <p>{current.summary}</p>
            <div className="ua-tut-tags">
              {current.tags.map((t) => (
                <span key={t} className="ua-tut-tag">{t}</span>
              ))}
            </div>
          </div>

          {step === 0 ? (
            <TactileAmberButton onClick={() => { SFX.click(); setStep(1); }} fullWidth>
              Lanjut
            </TactileAmberButton>
          ) : (
            <div className="ua-modal-footer-row">
              <button
                type="button"
                onClick={() => { SFX.click(); setStep((s) => Math.max(0, s - 1)); }}
                className="ua-modal-ghost-btn"
              >
                <span className="ua-modal-ghost-inner">Kembali</span>
              </button>
              <TactileAmberButton
                onClick={() => {
                  SFX.click();
                  if (step < TUTORIAL_STEPS.length - 1) setStep((s) => s + 1);
                  else onClose();
                }}
                fullWidth
              >
                {step < TUTORIAL_STEPS.length - 1 ? 'Lanjut' : 'Mulai Pilih Kartu'}
              </TactileAmberButton>
            </div>
          )}
        </div>
      </div>
    </div>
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
                      <circle cx={0} cy={0} r={20} fill={t0.bg} />
                      <text x={0} y={5} textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">
                        {phaseP > 0.36 ? `${el0.sym}⁺` : el0.sym}
                      </text>
                    </g>
                    <g transform={`translate(${rightX}, 95)`}>
                      <circle cx={0} cy={0} r={lerp(36, 40, flyT)} fill="none" stroke={t1.bg} strokeWidth="2.5" />
                      <circle cx={0} cy={0} r={22} fill={t1.bg} />
                      <text x={0} y={5} textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">
                        {phaseP > 0.38 ? `${el1.sym}⁻` : el1.sym}
                      </text>
                      {phaseP >= 0.38 && (
                        <circle cx={-38} cy={0} r={6.5} fill="#feb300" stroke="#fff" strokeWidth="1.5" />
                      )}
                    </g>
                    {phaseP < 0.38 && (
                      <circle cx={ex} cy={ey} r={7.5} fill="#feb300" stroke="#fff" strokeWidth="2" />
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
                    <circle cx={linLeftX} cy={92} r={21} fill={t1.bg} stroke="#fff" strokeWidth="2.5" />
                    <text x={linLeftX} y={97} textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">{el1.sym}</text>
                    <circle cx={linRightX} cy={92} r={21} fill={t1.bg} stroke="#fff" strokeWidth="2.5" />
                    <text x={linRightX} y={97} textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">{el1.sym}</text>
                    <circle cx={180} cy={92} r={27} fill={t0.bg} stroke="#fff" strokeWidth="2.5" />
                    <text x={180} y={97} textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800">{el0.sym}</text>
                  </>
                ) : (
                  <>
                    <line x1={180} y1={72} x2={hLeftX} y2={hY} stroke="#8bbfe7" strokeWidth="5" strokeLinecap="round" opacity={clamp01(phaseP * 2)} />
                    <line x1={180} y1={72} x2={hRightX} y2={hY} stroke="#8bbfe7" strokeWidth="5" strokeLinecap="round" opacity={clamp01(phaseP * 2)} />
                    <circle cx={180} cy={72} r={28} fill={t1.bg} stroke="#fff" strokeWidth="2.5" />
                    <text x={180} y={77} textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800">{el1.sym}</text>
                    <circle cx={hLeftX} cy={hY} r={18} fill={t0.bg} stroke="#fff" strokeWidth="2" />
                    <text x={hLeftX} y={hY + 5} textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">{el0.sym}</text>
                    <circle cx={hRightX} cy={hY} r={18} fill={t0.bg} stroke="#fff" strokeWidth="2" />
                    <text x={hRightX} y={hY + 5} textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">{el0.sym}</text>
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
          <TutorialCombineModal onClose={() => setShowTutorial(false)} />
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
