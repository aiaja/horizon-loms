import { useEffect, useState } from 'react';
import { CATEGORY_THEMES } from '../data/categories';
import { getReferenceIsotopeInfo, getValenceInfo } from '../utils/chemistry';
import { EverydayVisual } from './EverydayVisual';
import { SFX } from '../utils/sfx';

//ini ngecek warna latar kartu gelap apa terang soalnya kalo ungu gelap neon dll pake tulisan item jadi ga kebaca
function isDarkSurface(hex) {
  const clean = (hex || '').replace('#', '');
  if (clean.length !== 6) return false;
  const toLin = (v) => {
    const c = parseInt(v, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const lum = 0.2126 * toLin(clean.slice(0, 2)) + 0.7152 * toLin(clean.slice(2, 4)) + 0.0722 * toLin(clean.slice(4, 6));
  return lum < 0.36;
}

export function ElementFlashcard({ element, shells = null, flippable = false }) {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [isMobile, setIsMobile] = useState(() => (
    typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(max-width: 767px)').matches : false
  ));

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e) => {
      setIsMobile(e.matches);
      if (e.matches) setFlipped(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const canFlip = flippable && !isMobile;
  const isShowingBack = canFlip && flipped;

  if (!element) {
    return (
      <div className="ua-flashcard-wrap">
        <div className="ua-flashcard-back" style={{ background: '#9e9d99' }} />
        <div className="ua-flashcard-front" style={{ background: '#cbc9c4', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#1b1a18', textAlign: 'center' }}>
            Unsur Belum Ditemukan
          </div>
          <div style={{ fontSize: 13, color: '#474643', textAlign: 'center' }}>
            Atur Proton antara 1 hingga 118
          </div>
        </div>
      </div>
    );
  }

  const theme = CATEGORY_THEMES[element.cat] || CATEGORY_THEMES.unknown;
  const headerInk = isDarkSurface(theme.bg) || element.cat === 'metalloid' ? '#ffffff' : '#1b1a18';
  const activeElectrons = Array.isArray(shells)
    ? shells.reduce((acc, n) => acc + n, 0)
    : element.z;
  const valenceInfo = getValenceInfo(element.z, activeElectrons, element);
  const activeShells = Array.isArray(shells) ? shells : valenceInfo.shells;
  const refIso = getReferenceIsotopeInfo(element);

  const handleMouseMove = (e) => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: Math.round(-py * 12), ry: Math.round(px * 14) });
  };

  const handleFlip = () => {
    if (!canFlip) return;
    SFX.click();
    setFlipped((f) => !f);
  };

  const cardInner = !isShowingBack ? (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%' }}>
        <div className="ua-flashcard-badge" style={{ background: theme.softBox, color: theme.boxText }}>
          <span style={{ fontSize: 11, fontWeight: 700, alignSelf: 'flex-start', lineHeight: 1.1 }}>
            {element.z}
          </span>
          <span style={{ fontSize: 24, fontWeight: 800, lineHeight: 1 }}>
            {element.sym}
          </span>
        </div>
        <div style={{ minWidth: 0, overflow: 'hidden', color: headerInk }}>
          <div className="ua-flashcard-title" style={{ fontSize: 20, fontWeight: 700, lineHeight: '24px', color: headerInk, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {element.latinName}
          </div>
          {element.nameId !== element.latinName && (
            <div className="ua-flashcard-subtitle" style={{ fontSize: 12, fontWeight: 600, color: headerInk, opacity: 0.88 }}>
              {element.nameId}
            </div>
          )}
        </div>
      </div>

      <div className="ua-flashcard-art" style={{ background: theme.softBox }}>
        <EverydayVisual z={element.z} iconKey={element.iconKey} size={canFlip ? 64 : 70} />
        <div className="ua-flashcard-everyday" style={{ fontSize: 12.5, fontWeight: 600, color: '#1b1a18', textAlign: 'center' }}>
          {element.everydayItem}
        </div>
      </div>
      {canFlip && (
        <div className="ua-flashcard-flip-cue" style={{ color: headerInk }}>
          Info kulit →
        </div>
      )}
    </>
  ) : (
    <div className="ua-flashcard-flip-back">
      <div className="ua-flashcard-back-hdr">
        <span className="ua-flashcard-back-sym" style={{ color: headerInk }}>
          {element.sym}
        </span>
        <span className="ua-flashcard-back-cat" style={{ background: theme.softBox, color: theme.boxText }}>
          {theme.label}
        </span>
      </div>

      <div className="ua-flashcard-back-box" style={{ background: theme.softBox }}>
        <div>
          <strong>Konfigurasi Kulit:</strong> {activeShells.length > 0 ? `(${activeShells.join(', ')})` : '0 e⁻'}
        </div>
        <div>
          <strong>Elektron Valensi:</strong> {valenceInfo.detailValue}
        </div>
        <div>
          <strong>Massa Atom:</strong> ≈ {refIso.massNumber} u ({refIso.labelId})
        </div>
        <div>
          <strong>Posisi:</strong> Periode {element.period}, Gol. {element.group} (blok-{valenceInfo.block})
        </div>
      </div>

      <div className="ua-flashcard-back-hint" style={{ color: headerInk }}>
        ← Kembali ke visual
      </div>
    </div>
  );

  const frontStyle = {
    background: theme.bg,
    border: 'none',
    textAlign: 'left',
    transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
    transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
    cursor: canFlip ? 'pointer' : undefined,
  };

  return (
    <div
      className="ua-flashcard-wrap"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{ perspective: 900 }}
    >
      <div
        className="ua-flashcard-back"
        style={{
          background: theme.back,
          transition: 'transform 0.25s ease',
          transform: `rotate(3.4deg) rotateX(${tilt.rx * 0.5}deg) rotateY(${tilt.ry * 0.5}deg)`,
        }}
      />
      {canFlip ? (
        <button
          type="button"
          onClick={handleFlip}
          aria-pressed={isShowingBack}
          aria-label={`Kartu unsur ${element.latinName}, klik untuk ${isShowingBack ? 'kembali ke visual' : 'melihat detail'}`}
          className={`ua-flashcard-front ${!isShowingBack ? 'is-flippable' : 'is-flipped'}`}
          style={frontStyle}
        >
          {cardInner}
        </button>
      ) : (
        <div className="ua-flashcard-front" style={frontStyle}>
          {cardInner}
        </div>
      )}
    </div>
  );
}
