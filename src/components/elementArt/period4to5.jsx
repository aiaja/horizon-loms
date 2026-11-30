import { FIGMA_ASSETS } from '../../assets/figmaAssets';

export function Period4To5Sprite({ z, size }) {
  if (z === 53) {
    return (
      <img
        src={FIGMA_ASSETS.iodineBottleImg}
        alt="Iodum"
        style={{ width: Math.round(size * 0.52), height: size, objectFit: 'contain' }}
      />
    );
  }

  let art;
  switch (z) {
    case 31:
      art = (
        <>
          <ellipse cx="44" cy="56" rx="22" ry="10" fill="#CBD5E1" />
          <ellipse cx="46" cy="55" rx="14" ry="6" fill="#E2E8F0" />
          <g transform="rotate(-35 34 33)">
            <rect x="30" y="14" width="7" height="32" rx="3.5" fill="#94A3B8" />
            <ellipse cx="33.5" cy="48" rx="9" ry="7" fill="#CBD5E1" />
          </g>
          <circle cx="48" cy="48" r="5" fill="#94A3B8" />
          <circle cx="38" cy="57" r="3" fill="#FEFEFE" />
        </>
      );
      break;
    case 32:
      art = (
        <>
          <circle cx="40" cy="40" r="24" fill="#373059" />
          <circle cx="40" cy="40" r="18" fill="#8885D2" />
          <circle cx="40" cy="40" r="12" fill="#D80C44" />
          <path d="M40 28 A12 12 0 0 1 52 40 H40 V28 Z" fill="#FD6E5B" opacity="0.8" />
          <ellipse cx="34" cy="34" rx="4" ry="2.2" fill="#FEFEFE" transform="rotate(-35 34 34)" />
        </>
      );
      break;
    case 33:
      art = (
        <>
          <rect x="16" y="18" width="48" height="44" rx="10" fill="#4F467F" />
          <rect x="26" y="28" width="28" height="24" rx="5" fill="#FEB810" />
          <rect x="40" y="28" width="14" height="24" rx="4" fill="#E09300" />
          <rect x="24" y="12" width="6" height="8" rx="2" fill="#CBD5E1" />
          <rect x="37" y="12" width="6" height="8" rx="2" fill="#CBD5E1" />
          <rect x="50" y="12" width="6" height="8" rx="2" fill="#CBD5E1" />
          <rect x="24" y="60" width="6" height="8" rx="2" fill="#94A3B8" />
          <rect x="37" y="60" width="6" height="8" rx="2" fill="#94A3B8" />
          <rect x="50" y="60" width="6" height="8" rx="2" fill="#94A3B8" />
        </>
      );
      break;
    case 34:
      art = (
        <>
          <polygon points="18,28 64,28 56,62 10,62" fill="#37559C" />
          <polygon points="41,28 64,28 56,62 33,62" fill="#2A427B" />
          <line x1="29" y1="28" x2="21" y2="62" stroke="#78B3E0" strokeWidth="2" />
          <line x1="41" y1="28" x2="33" y2="62" stroke="#78B3E0" strokeWidth="2" />
          <line x1="53" y1="28" x2="45" y2="62" stroke="#78B3E0" strokeWidth="2" />
          <line x1="15" y1="45" x2="59" y2="45" stroke="#78B3E0" strokeWidth="2" />
          <circle cx="58" cy="18" r="9" fill="#FFD400" />
        </>
      );
      break;
    case 35:
      art = (
        <>
          <rect x="33" y="11" width="14" height="8" rx="3" fill="#CBD5E1" />
          <path d="M29 19 H51 V28 L61 48 V60 A8 8 0 0 1 53 68 H27 A8 8 0 0 1 19 60 V48 L29 28 Z" fill="#FED2C6" />
          <path d="M21 49 H59 V60 A6 6 0 0 1 53 66 H27 A6 6 0 0 1 21 60 Z" fill="#9E2828" />
          <path d="M40 49 H59 V60 A6 6 0 0 1 53 66 H40 V49 Z" fill="#781C1C" />
          <ellipse cx="29" cy="40" rx="3" ry="7" fill="#FEFEFE" opacity="0.55" transform="rotate(15 29 40)" />
        </>
      );
      break;
    case 36:
      art = (
        <>
          <rect x="16" y="34" width="48" height="32" rx="9" fill="#475569" />
          <rect x="40" y="34" width="24" height="32" rx="9" fill="#334155" />
          <rect x="27" y="18" width="26" height="16" rx="5" fill="#FEFEFE" />
          <circle cx="40" cy="50" r="10" fill="#39D1F3" />
          <circle cx="40" cy="50" r="5" fill="#E5F3FD" />
          <path d="M18 14 L25 22 M62 14 L55 22 M40 8 V15" stroke="#FFD400" strokeWidth="3.5" strokeLinecap="round" />
        </>
      );
      break;
    case 37:
      art = (
        <>
          <circle cx="40" cy="42" r="22" fill="#8885D2" />
          <circle cx="40" cy="42" r="17" fill="#FEFEFE" />
          <line x1="40" y1="42" x2="40" y2="29" stroke="#4F467F" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="40" y1="42" x2="50" y2="46" stroke="#D80C44" strokeWidth="3" strokeLinecap="round" />
          <circle cx="20" cy="18" r="4" fill="#8885D2" />
          <circle cx="60" cy="18" r="4" fill="#FD6E5B" />
          <path d="M36 14 H44 V19 H36 Z" fill="#FEB810" />
        </>
      );
      break;
    case 38:
      art = (
        <>
          <rect x="33" y="42" width="14" height="26" rx="4" fill="#DE3838" />
          <rect x="40" y="42" width="7" height="26" rx="3" fill="#9E2828" />
          <circle cx="40" cy="28" r="11" fill="#FD6E5B" />
          <circle cx="40" cy="28" r="5.5" fill="#FFE7B0" />
          <path d="M40 10 V16 M22 22 L28 26 M58 22 L52 26 M24 38 L30 34 M56 38 L50 34" stroke="#FC6133" strokeWidth="3.5" strokeLinecap="round" />
        </>
      );
      break;
    case 39:
      art = (
        <>
          <g transform="rotate(-30 34 45)">
            <rect x="14" y="39" width="38" height="12" rx="6" fill="#64748B" />
            <rect x="42" y="39" width="10" height="12" rx="2" fill="#CBD5E1" />
          </g>
          <line x1="48" y1="36" x2="70" y2="23" stroke="#ADEF1B" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="67" cy="25" r="5" fill="#D9F0B8" />
        </>
      );
      break;
    case 40:
      art = (
        <>
          <circle cx="40" cy="48" r="17" fill="none" stroke="#CBD5E1" strokeWidth="6" />
          <polygon points="31,14 49,14 55,22 40,34 25,22" fill="#39D1F3" />
          <polygon points="40,14 49,14 55,22 40,34" fill="#29B0FA" />
          <polygon points="31,14 49,14 44,22 36,22" fill="#E5F3FD" />
        </>
      );
      break;
    case 41:
      art = (
        <>
          <circle cx="40" cy="40" r="24" fill="#4E75D0" />
          <path d="M40 16 A24 24 0 0 1 40 64 Z" fill="#37559C" />
          <circle cx="40" cy="40" r="12" fill="#E5F3FD" />
          <rect x="26" y="45" width="28" height="7" rx="3" fill="#FEFEFE" />
          <circle cx="57" cy="21" r="4" fill="#39D1F3" />
        </>
      );
      break;
    case 42:
      art = (
        <>
          <polygon points="18,22 62,22 52,58 28,58" fill="#64748B" />
          <polygon points="40,22 62,22 52,58 40,58" fill="#475569" />
          <ellipse cx="40" cy="22" rx="22" ry="6" fill="#CBD5E1" />
          <path d="M32 58 H48 L40 72 Z" fill="#FC6E48" />
          <path d="M36 58 H44 L40 67 Z" fill="#FFD400" />
        </>
      );
      break;
    case 43:
      art = (
        <>
          <rect x="12" y="16" width="56" height="40" rx="9" fill="#334155" />
          <rect x="17" y="21" width="46" height="30" rx="5" fill="#00694E" />
          <polyline points="20,37 29,37 33,27 39,46 44,32 48,37 60,37" fill="none" stroke="#ADEF1B" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="33" y="56" width="14" height="6" fill="#94A3B8" />
          <rect x="24" y="61" width="32" height="6" rx="3" fill="#CBD5E1" />
        </>
      );
      break;
    case 44:
      art = (
        <>
          <polygon points="40,11 56,37 49,54 31,54 24,37" fill="#FEB810" />
          <polygon points="40,11 56,37 49,54 40,54" fill="#E09300" />
          <line x1="40" y1="11" x2="40" y2="33" stroke="#1E293B" strokeWidth="2.4" />
          <circle cx="40" cy="34" r="3.5" fill="#1E293B" />
          <rect x="29" y="54" width="22" height="12" rx="3" fill="#373059" />
        </>
      );
      break;
    case 45:
      art = (
        <>
          <polygon points="12,35 24,25 56,25 68,35 56,45 24,45" fill="#CBD5E1" />
          <polygon points="24,45 56,45 68,35 56,54 24,54 12,44" fill="#94A3B8" />
          <circle cx="29" cy="35" r="3" fill="#475569" />
          <circle cx="40" cy="35" r="3" fill="#475569" />
          <circle cx="51" cy="35" r="3" fill="#475569" />
          <path d="M62 20 L65 15 M66 25 L71 23" stroke="#5CC5A7" strokeWidth="3" strokeLinecap="round" />
        </>
      );
      break;
    case 46:
      art = (
        <>
          <rect x="16" y="20" width="48" height="40" rx="10" fill="#CBD5E1" />
          <rect x="22" y="26" width="36" height="28" rx="6" fill="#E5F3FD" />
          <circle cx="31" cy="35" r="4" fill="#39D1F3" />
          <circle cx="41" cy="35" r="4" fill="#29B0FA" />
          <circle cx="36" cy="45" r="4" fill="#39D1F3" />
          <circle cx="49" cy="42" r="4" fill="#5CC5A7" />
        </>
      );
      break;
    case 47:
      art = (
        <>
          <circle cx="40" cy="40" r="24" fill="#94A3B8" />
          <circle cx="40" cy="40" r="20" fill="#E2E8F0" />
          <path d="M40 20 A20 20 0 0 1 40 60 Z" fill="#CBD5E1" />
          <line x1="27" y1="34" x2="40" y2="22" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="33" y1="42" x2="49" y2="27" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M56 15 L58 20 L63 22 L58 24 L56 29 L54 24 L49 22 L54 20 Z" fill="#FFFFFF" />
        </>
      );
      break;
    case 48:
      art = (
        <>
          <g transform="rotate(-28 40 42)">
            <rect x="27" y="18" width="26" height="42" rx="4" fill="#FFD400" />
            <rect x="40" y="18" width="13" height="42" rx="2" fill="#FEB810" />
            <rect x="33" y="60" width="14" height="7" rx="2" fill="#FEFEFE" />
            <rect x="26" y="15" width="28" height="6" rx="2" fill="#E2E8F0" />
          </g>
          <circle cx="56" cy="56" r="7" fill="#FFD400" />
        </>
      );
      break;
    case 49:
      art = (
        <>
          <rect x="22" y="10" width="36" height="60" rx="8" fill="#334155" />
          <rect x="26" y="16" width="28" height="46" rx="4" fill="#39D1F3" />
          <path d="M40 16 H54 V62 H40 V16 Z" fill="#29B0FA" />
          <circle cx="40" cy="38" r="10" fill="none" stroke="#E5F3FD" strokeWidth="2.5" />
          <circle cx="40" cy="38" r="4.5" fill="#FEFEFE" />
          <rect x="36" y="64" width="8" height="3" rx="1.5" fill="#94A3B8" />
        </>
      );
      break;
    case 50:
      art = (
        <>
          <rect x="22" y="18" width="36" height="6" rx="3" fill="#64748B" />
          <rect x="25" y="24" width="30" height="32" fill="#CBD5E1" />
          <rect x="40" y="24" width="15" height="32" fill="#94A3B8" />
          <line x1="25" y1="31" x2="55" y2="31" stroke="#E2E8F0" strokeWidth="3" />
          <line x1="25" y1="39" x2="55" y2="39" stroke="#E2E8F0" strokeWidth="3" />
          <line x1="25" y1="47" x2="55" y2="47" stroke="#E2E8F0" strokeWidth="3" />
          <rect x="22" y="56" width="36" height="6" rx="3" fill="#64748B" />
          <path d="M55 48 C65 48 66 38 62 32" fill="none" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
        </>
      );
      break;
    case 51:
      art = (
        <>
          <rect x="14" y="22" width="52" height="42" rx="8" fill="#475569" />
          <rect x="22" y="15" width="12" height="7" rx="2" fill="#FD6E5B" />
          <rect x="46" y="15" width="12" height="7" rx="2" fill="#39D1F3" />
          <line x1="24" y1="39" x2="32" y2="39" stroke="#FEFEFE" strokeWidth="3" strokeLinecap="round" />
          <line x1="28" y1="35" x2="28" y2="43" stroke="#FEFEFE" strokeWidth="3" strokeLinecap="round" />
          <line x1="48" y1="39" x2="56" y2="39" stroke="#FEFEFE" strokeWidth="3" strokeLinecap="round" />
        </>
      );
      break;
    case 52:
      art = (
        <>
          <circle cx="40" cy="40" r="24" fill="#C8C7EA" />
          <path d="M40 16 L60 28 A24 24 0 0 1 60 52 L40 40 Z" fill="#39D1F3" opacity="0.7" />
          <path d="M40 40 L20 52 A24 24 0 0 1 20 28 Z" fill="#FD6E5B" opacity="0.6" />
          <circle cx="40" cy="40" r="8" fill="#FEFEFE" />
          <circle cx="40" cy="40" r="4" fill="#94A3B8" />
        </>
      );
      break;
    case 54:
      art = (
        <>
          <path d="M12 29 C12 22 18 18 26 18 H38 C46 18 48 25 48 40 C48 55 46 62 38 62 H26 C18 62 12 58 12 51 Z" fill="#475569" />
          <ellipse cx="38" cy="40" rx="11" ry="18" fill="#CBD5E1" />
          <ellipse cx="38" cy="40" rx="7" ry="12" fill="#39D1F3" />
          <ellipse cx="38" cy="40" rx="4" ry="7" fill="#FEFEFE" />
          <polygon points="46,32 70,20 70,60 46,48" fill="#E5F3FD" opacity="0.88" />
          <polygon points="48,37 70,32 70,48 48,43" fill="#39D1F3" opacity="0.45" />
        </>
      );
      break;
    case 55:
      art = (
        <>
          <circle cx="40" cy="40" r="24" fill="#DE3838" />
          <circle cx="40" cy="40" r="19" fill="#FEFEFE" />
          <line x1="40" y1="40" x2="40" y2="25" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="40" y1="40" x2="52" y2="40" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          <line x1="40" y1="40" x2="29" y2="49" stroke="#DE3838" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="40" cy="40" r="3.5" fill="#FEB810" />
        </>
      );
      break;
    case 56:
      art = (
        <>
          <line x1="40" y1="42" x2="40" y2="68" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="40" y1="12" x2="40" y2="52" stroke="#5DC29B" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="20" y1="32" x2="60" y2="32" stroke="#5CC5A7" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="25" y1="17" x2="55" y2="47" stroke="#ADEF1B" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="55" y1="17" x2="25" y2="47" stroke="#00936D" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="40" cy="32" r="7" fill="#ADEF1B" />
        </>
      );
      break;
    case 57:
      art = (
        <>
          <rect x="14" y="24" width="52" height="36" rx="8" fill="#334155" />
          <rect x="26" y="17" width="18" height="8" rx="3" fill="#475569" />
          <circle cx="40" cy="42" r="14" fill="#CBD5E1" />
          <circle cx="40" cy="42" r="10" fill="#4E75D0" />
          <circle cx="36" cy="38" r="3" fill="#E5F3FD" />
        </>
      );
      break;
    case 58:
      art = (
        <>
          <rect x="23" y="34" width="34" height="34" rx="7" fill="#FD6E5B" />
          <rect x="40" y="34" width="17" height="34" rx="6" fill="#D80C44" />
          <rect x="27" y="25" width="26" height="9" rx="2" fill="#CBD5E1" />
          <circle cx="49" cy="29" r="5" fill="#64748B" />
          <path d="M36 10 C42 15 43 21 38 25 C33 26 30 22 32 16 C33 14 35 12 36 10 Z" fill="#FEB810" />
        </>
      );
      break;
    case 59:
      art = (
        <>
          <rect x="12" y="28" width="26" height="22" rx="8" fill="#334155" />
          <rect x="42" y="28" width="26" height="22" rx="8" fill="#334155" />
          <rect x="16" y="32" width="18" height="14" rx="5" fill="#5CC5A7" />
          <rect x="46" y="32" width="18" height="14" rx="5" fill="#00936D" />
          <rect x="36" y="36" width="8" height="6" rx="2" fill="#64748B" />
          <line x1="18" y1="35" x2="25" y2="35" stroke="#FEFEFE" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
      break;
    case 60:
      art = (
        <>
          <path d="M18 44 V36 A22 22 0 0 1 62 36 V44" fill="none" stroke="#4F467F" strokeWidth="6" strokeLinecap="round" />
          <rect x="12" y="38" width="12" height="24" rx="6" fill="#FD6E5B" />
          <rect x="56" y="38" width="12" height="24" rx="6" fill="#D80C44" />
          <rect x="21" y="42" width="5" height="16" rx="2.5" fill="#CBD5E1" />
          <rect x="54" y="42" width="5" height="16" rx="2.5" fill="#94A3B8" />
        </>
      );
      break;
    default:
      return null;
  }

  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
      {art}
    </svg>
  );
}
