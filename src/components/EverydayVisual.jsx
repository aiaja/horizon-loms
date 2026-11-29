import { FIGMA_ASSETS } from '../assets/figmaAssets';
import { Period1To3Sprite } from './elementArt/period1to3';
import { Period4To5Sprite } from './elementArt/period4to5';
import { LanthanidesAndHeavySprite } from './elementArt/lanthanidesAndHeavy';
import { ActinidesAndSuperheavySprite } from './elementArt/actinidesAndSuperheavy';

const COMPOUND_ASSETS = {
  salt: { src: FIGMA_ASSETS.saltShakerImg, alt: 'Garam Dapur', widthRatio: 1 },
  water: { src: FIGMA_ASSETS.waterDropImg, alt: 'Tetes Air', widthRatio: 0.78 },
  microchip: { src: FIGMA_ASSETS.microchipImg, alt: 'Microchip', widthRatio: 1 },
  iodine: { src: FIGMA_ASSETS.iodineBottleImg, alt: 'Antiseptik Iodin', widthRatio: 0.52 },
};

const COMPOUND_KEY_TO_Z = {
  balloon: 2,
  battery: 3,
  crystal: 4,
  air: 7,
  neon: 10,
  firework: 12,
  bone: 20,
  magnet: 26,
};

function CompoundSvg({ iconKey, size }) {
  if (iconKey === 'limestone') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <polygon points="14,56 26,28 52,22 66,46 54,66 24,66" fill="#CEAF81" />
        <polygon points="40,24 52,22 66,46 54,66 40,66" fill="#9C8056" />
        <polygon points="26,28 52,22 44,44 20,46" fill="#E4C18A" />
        <polygon points="46,12 62,20 60,36 44,32" fill="#89CB3E" opacity="0.22" />
        <circle cx="34" cy="36" r="3" fill="#785D35" opacity="0.55" />
        <circle cx="48" cy="52" r="3.5" fill="#785D35" opacity="0.45" />
      </svg>
    );
  }
  if (iconKey === 'soda') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M24 24 H56 L51 64 C50.5 67 48 69 45 69 H35 C32 69 29.5 67 29 64 Z" fill="#39D1F3" />
        <path d="M40 24 H56 L51 64 C50.5 67 48 69 45 69 H40 V24 Z" fill="#29B0FA" />
        <rect x="22" y="21" width="36" height="5" rx="2.5" fill="#78B3E0" />
        <circle cx="35" cy="40" r="4" fill="#E5F3FD" />
        <circle cx="47" cy="49" r="5" fill="#E5F3FD" opacity="0.9" />
        <circle cx="36" cy="56" r="3" fill="#FFFFFF" opacity="0.85" />
        <circle cx="46" cy="14" r="4" fill="#39D1F3" />
        <circle cx="34" cy="11" r="2.8" fill="#78B3E0" />
      </svg>
    );
  }
  return null;
}

export function EverydayVisual({ z = null, iconKey = 'salt', size = 76 }) {
  if (z !== null) {
    if (z >= 1 && z <= 30) return <Period1To3Sprite z={z} size={size} />;
    if (z >= 31 && z <= 60) return <Period4To5Sprite z={z} size={size} />;
    if (z >= 61 && z <= 90) return <LanthanidesAndHeavySprite z={z} size={size} />;
    if (z >= 91 && z <= 118) return <ActinidesAndSuperheavySprite z={z} size={size} />;
  }

  const asset = COMPOUND_ASSETS[iconKey];
  if (asset) {
    return (
      <img
        src={asset.src}
        alt={asset.alt}
        style={{ width: Math.round(size * asset.widthRatio), height: size, objectFit: 'contain' }}
      />
    );
  }

  if (iconKey === 'limestone' || iconKey === 'soda') {
    return <CompoundSvg iconKey={iconKey} size={size} />;
  }

  return <Period1To3Sprite z={COMPOUND_KEY_TO_Z[iconKey] || 26} size={size} />;
}
