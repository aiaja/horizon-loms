import { useEffect, useState } from 'react';
import { isBgmEnabled, isSfxMuted, SFX, toggleBgm, toggleSfxMute } from '../utils/sfx';

export function AudioControls({ className = '' }) {
  const [muted, setMuted] = useState(() => isSfxMuted());
  const [bgmOn, setBgmOn] = useState(() => isBgmEnabled());

  useEffect(() => {
    const sync = () => {
      setMuted(isSfxMuted());
      setBgmOn(isBgmEnabled());
    };
    window.addEventListener('ua-audio-sync', sync);
    return () => window.removeEventListener('ua-audio-sync', sync);
  }, []);

  const handleToggleAudio = () => {
    const nextMuted = toggleSfxMute();
    setMuted(nextMuted);
    window.dispatchEvent(new CustomEvent('ua-audio-sync'));
    if (!nextMuted) SFX.pop(4);
  };

  const handleToggleBgm = () => {
    const nextBgm = toggleBgm();
    setBgmOn(nextBgm);
    window.dispatchEvent(new CustomEvent('ua-audio-sync'));
    SFX.click();
  };

  return (
    <div className={`ua-topnav-audio ${className}`.trim()}>
      <button
        type="button"
        onClick={handleToggleBgm}
        className="ua-sfx-pill is-icon-only"
        aria-pressed={bgmOn}
        aria-label={bgmOn ? 'Matikan musik latar' : 'Nyalakan musik latar'}
        title={bgmOn ? 'Musik: Nyala' : 'Musik: Bisu'}
        style={{
          background: bgmOn ? '#ffe7b0' : '#ffffff',
          borderColor: bgmOn ? '#feb300' : '#e9e8e7',
        }}
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" fill="currentColor" />
          <circle cx="18" cy="16" r="3" fill="currentColor" />
          {!bgmOn && <line x1="2" y1="2" x2="22" y2="22" stroke="#de3838" strokeWidth="2.4" />}
        </svg>
      </button>

      <button
        type="button"
        onClick={handleToggleAudio}
        className="ua-sfx-pill is-icon-only"
        aria-pressed={!muted}
        aria-label={muted ? 'Aktifkan efek suara' : 'Bisukan efek suara'}
        title={muted ? 'SFX: Hening' : 'SFX: Nyala'}
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
          {muted ? (
            <path d="M22 9l-6 6M16 9l6 6" />
          ) : (
            <>
              <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              <path d="M19 5a9 9 0 0 1 0 14" />
            </>
          )}
        </svg>
      </button>
    </div>
  );
}
