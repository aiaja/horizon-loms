import { useState } from 'react';
import { FIGMA_ASSETS } from '../assets/figmaAssets';
import { useLearningState } from '../context/useLearningState';
import { AudioControls } from '../components/AudioControls';
import { TactileAmberButton } from '../components/TactileButton';
import { MascotHead, MiniTableIcon } from '../components/MascotHead';
import { SFX } from '../utils/sfx';

const QUIPS = [
  'Semua benda di dunia terbuat dari 118 jenis atom!',
  'Garam dapur berasal dari logam reaktif + gas beracun!',
  'Klik kartu mana saja untuk langsung bereksperimen.',
  'Coba rakit air (H₂O) dan garam (NaCl) di Combine Challenge!',
];

const HOME_GRADES = [
  { id: 'all', label: 'Semua' },
  { id: '9', label: 'Kelas IX' },
  { id: '10', label: 'Kelas X' },
];

export function HomeHubPage({ onNavigate }) {
  const [hoverSide, setHoverSide] = useState('idle');
  const [quipIdx, setQuipIdx] = useState(0);
  const ls = useLearningState();

  const handleGo = (page) => {
    SFX.click();
    onNavigate(page);
  };

  const handlePetMascot = () => {
    SFX.pop(6);
    setHoverSide('happy');
    setQuipIdx((i) => (i + 1) % QUIPS.length);
  };

  return (
    <div className="ua-home-stage">
      <section
        className="ua-mode-column ua-stagger-1"
        aria-label="Learning Mode"
        onMouseEnter={() => setHoverSide('left')}
        onMouseLeave={() => setHoverSide('idle')}
      >
        <div className="ua-mode-header is-learning">Learning Mode</div>
        <div className="ua-mode-body">
          <article className="ua-hub-card ua-stagger-1">
            <div className="ua-hub-icon-box">
              <MiniTableIcon />
            </div>
            <div className="ua-hub-content">
              <div className="ua-hub-meta">
                <h2 className="ua-stroke-title ua-stroke-blue">Table Learning</h2>
                <p className="ua-hub-desc">
                  <span className="ua-desk-copy">
                    Klik unsur untuk melihat wujud nyata, susunan atomnya, dan cerita di balik tabel periodik.
                  </span>
                  <span className="ua-mob-copy">
                    Eksplorasi unsur &amp; wujud
                  </span>
                </p>
              </div>
              <TactileAmberButton className="ua-hub-cta" onClick={() => handleGo('table')}>
                Mulai
              </TactileAmberButton>
            </div>
          </article>

          <article className="ua-hub-card ua-stagger-2">
            <div className="ua-hub-icon-box">
              <img
                src={FIGMA_ASSETS.atomLabIcon}
                alt="Ikon Atom Lab"
                width={68}
                height={77}
                style={{ objectFit: 'contain' }}
              />
            </div>
            <div className="ua-hub-content">
              <div className="ua-hub-meta">
                <h2 className="ua-stroke-title ua-stroke-amber">Atom Lab</h2>
                <p className="ua-hub-desc">
                  <span className="ua-desk-copy">
                    Rakit atommu secara langsung! Amati orbit elektron bergerak dan uji kestabilan inti atom.
                  </span>
                  <span className="ua-mob-copy">
                    Rakit atom &amp; uji inti
                  </span>
                </p>
              </div>
              <TactileAmberButton className="ua-hub-cta" onClick={() => handleGo('lab')}>
                Mulai
              </TactileAmberButton>
            </div>
          </article>
        </div>
      </section>

      <div className="ua-mascot-center ua-stagger-2">
        <button
          type="button"
          onClick={handlePetMascot}
          className="ua-mascot-hero-btn"
          aria-label="Sapa maskot UtakAtik"
        >
          <img
            src={FIGMA_ASSETS.utakAtikWordmark}
            alt="UtakAtik"
            width={286}
            height={107}
            className="ua-mascot-wordmark"
          />
          <MascotHead size={208} mood={hoverSide} trackCursor />
        </button>

        <div className="ua-mascot-quip">
          {hoverSide === 'left'
            ? 'Mulai dari mengenal unsur di Learning Mode!'
            : hoverSide === 'right'
            ? 'Uji ketangkasanmu di Challenge Mode!'
            : QUIPS[quipIdx]}
        </div>

        <AudioControls className="ua-home-audio" />

        {ls && (
          <div className="ua-home-study-row">
            <div className="ua-grade-seg" role="group" aria-label="Pilih jenjang SMP Kelas IX atau SMA Kelas X">
              {HOME_GRADES.map((g) => {
                const active = ls.gradeMode === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => { SFX.click(); ls.setGradeMode(g.id); }}
                    className={`ua-grade-seg-btn ${active ? 'is-active' : ''}`}
                    aria-pressed={active}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <section
        className="ua-mode-column ua-stagger-3"
        aria-label="Challenge Mode"
        onMouseEnter={() => setHoverSide('right')}
        onMouseLeave={() => setHoverSide('idle')}
      >
        <div className="ua-mode-header is-challenge">Challenge Mode</div>
        <div className="ua-mode-body">
          <article className="ua-hub-card ua-stagger-3">
            <div className="ua-hub-icon-box">
              <img
                src={FIGMA_ASSETS.combineIcon}
                alt="Ikon Combine Challenge"
                width={88}
                height={50}
                style={{ objectFit: 'contain' }}
              />
            </div>
            <div className="ua-hub-content">
              <div className="ua-hub-meta">
                <h2 className="ua-stroke-title ua-stroke-pink">
                  Combine Challenge
                </h2>
                <p className="ua-hub-desc">
                  <span className="ua-desk-copy">
                    Bangun dua atom dan lihat animasi reaksi saat keduanya bergabung menjadi Garam atau Air!
                  </span>
                  <span className="ua-mob-copy">
                    Gabung 2 atom senyawa
                  </span>
                </p>
              </div>
              <TactileAmberButton className="ua-hub-cta" onClick={() => handleGo('combine')}>
                Mulai
              </TactileAmberButton>
            </div>
          </article>

          <article className="ua-hub-card ua-stagger-4">
            <div className="ua-hub-icon-box" style={{ position: 'relative' }}>
              <img
                src={FIGMA_ASSETS.battleLayer1}
                alt=""
                width={60}
                height={64}
                style={{ position: 'absolute', bottom: 4, right: 6 }}
              />
              <img
                src={FIGMA_ASSETS.battleLayer2}
                alt="Ikon Atom Battle"
                width={60}
                height={71}
                style={{ position: 'absolute', top: 2, left: 6 }}
              />
            </div>
            <div className="ua-hub-content">
              <div className="ua-hub-meta">
                <h2 className="ua-stroke-title ua-stroke-coral">Atom Battle</h2>
                <p className="ua-hub-desc">
                  <span className="ua-desk-copy">
                    Tantangan kuis berhadiah skor combo &amp; pencapaian topik seputar proton, isotop, dan ikatan.
                  </span>
                  <span className="ua-mob-copy">
                    Kuis cepat &amp; combo
                  </span>
                </p>
              </div>
              <TactileAmberButton className="ua-hub-cta" onClick={() => handleGo('battle')}>
                Mulai
              </TactileAmberButton>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
