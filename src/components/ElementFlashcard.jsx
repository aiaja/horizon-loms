import { useState } from 'react';
import { CATEGORY_THEMES } from '../data/categories';
import { EverydayVisual } from './EverydayVisual';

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

const SHELL_NAMES = ['K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R'];

export function ElementFlashcard({ element, shells = null }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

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

  const handleMouseMove = (e) => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: Math.round(-py * 12), ry: Math.round(px * 14) });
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
          transform: `rotate(4.12deg) rotateX(${tilt.rx * 0.5}deg) rotateY(${tilt.ry * 0.5}deg)`,
        }}
      />
      <div
        className="ua-flashcard-front"
        style={{
          background: theme.bg,
          textAlign: 'left',
          transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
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
          <EverydayVisual z={element.z} iconKey={element.iconKey} size={shells ? 54 : 70} />
          <div style={{ fontSize: 12.5, fontWeight: 600, color: '#1b1a18', textAlign: 'center' }}>
            {element.everydayItem}
          </div>
          {Array.isArray(shells) && (
            <div className="ua-flashcard-shells" aria-label="Susunan kulit elektron">
              <span className="ua-flashcard-shells-lbl">Kulit</span>
              <span className="ua-flashcard-shells-vals">
                {shells.length > 0
                  ? shells.map((count, idx) => `${SHELL_NAMES[idx] || idx + 1}:${count}`).join(' · ')
                  : '0 e⁻'}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
