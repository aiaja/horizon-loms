import { FIGMA_ASSETS } from '../../assets/figmaAssets';

export function Period1To3Sprite({ z, size }) {
  // yg Na sama Si langsung pake svg bawaan dr figma aja
  if (z === 11) {
    return <img src={FIGMA_ASSETS.saltShakerImg} alt="Natrium" style={{ width: size, height: size, objectFit: 'contain' }} />;
  }
  if (z === 14) {
    return <img src={FIGMA_ASSETS.microchipImg} alt="Silicium" style={{ width: size, height: size, objectFit: 'contain' }} />;
  }

  let art;
  switch (z) {
    case 1:
      art = (
        <>
          <path d="M40 10 C49 20 53 33 50 48 H30 C27 33 31 20 40 10 Z" fill="#FEFEFE" />
          <path d="M40 10 C49 20 53 33 50 48 H40 V10 Z" fill="#E7E6E6" />
          <path d="M40 10 C44 15 47 20 48 25 H32 C33 20 36 15 40 10 Z" fill="#FD6E5B" />
          <path d="M40 10 C44 15 47 20 48 25 H40 V10 Z" fill="#D80C44" />
          <circle cx="40" cy="34" r="6" fill="#39D1F3" />
          <circle cx="38" cy="32" r="2.5" fill="#E5F3FD" />
          <path d="M30 40 L21 50 H30 Z" fill="#FD6E5B" />
          <path d="M50 40 L59 50 H50 Z" fill="#D80C44" />
          <path d="M34 49 H46 L42 66 C41 70 39 70 38 66 Z" fill="#FEB810" />
          <path d="M37 49 H43 L40 61 Z" fill="#FFF2B0" />
          <circle cx="24" cy="60" r="3" fill="#29B0FA" opacity="0.8" />
          <circle cx="56" cy="58" r="2.5" fill="#39D1F3" opacity="0.8" />
        </>
      );
      break;
    case 2:
      art = (
        <>
          <path d="M36 53 C35 61 42 66 37 73" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="32" cy="34" rx="14" ry="18" fill="#39D1F3" />
          <ellipse cx="48" cy="30" rx="15" ry="19" fill="#8885D2" />
          <path d="M48 11 A15 19 0 0 1 48 49 Z" fill="#6D69B8" />
          <ellipse cx="42" cy="22" rx="3.5" ry="6" fill="#C8C7EA" opacity="0.7" transform="rotate(-15 42 22)" />
          <ellipse cx="27" cy="27" rx="2.8" ry="5" fill="#E5F3FD" opacity="0.7" transform="rotate(-15 27 27)" />
          <polygon points="44,49 52,49 48,46" fill="#4F467F" />
          <polygon points="29,52 35,52 32,49" fill="#29B0FA" />
        </>
      );
      break;
    case 3:
      art = (
        <>
          <rect x="29" y="10" width="22" height="7" rx="3" fill="#CBD5E1" />
          <rect x="29" y="10" width="11" height="7" rx="3" fill="#E2E8F0" />
          <rect x="20" y="16" width="40" height="54" rx="10" fill="#FD6E5B" />
          <path d="M40 16 H50 A10 10 0 0 1 60 26 V60 A10 10 0 0 1 50 70 H40 V16 Z" fill="#D80C44" />
          <rect x="25" y="22" width="6" height="42" rx="3" fill="#FF9BA5" opacity="0.55" />
          <path d="M44 27 L32 45 H41 L37 59 L50 40 H41 Z" fill="#FFD400" />
        </>
      );
      break;
    case 4:
      art = (
        <>
          <polygon points="27,13 53,13 64,25 64,55 53,67 27,67 16,55 16,25" fill="#00936D" />
          <polygon points="27,13 53,13 64,25 53,33 27,33 16,25" fill="#5CC5A7" />
          <polygon points="40,13 53,13 64,25 64,55 53,67 40,67" fill="#00694E" opacity="0.38" />
          <rect x="27" y="25" width="26" height="30" rx="3" fill="#2EC492" />
          <polygon points="27,25 53,25 27,55" fill="#8CDFC0" opacity="0.45" />
        </>
      );
      break;
    case 5:
      art = (
        <>
          <path d="M22 18 H58 L54 24 V60 A8 8 0 0 1 46 68 H30 A8 8 0 0 1 22 60 Z" fill="#E5F3FD" />
          <path d="M40 18 H58 L54 24 V60 A8 8 0 0 1 46 68 H40 V18 Z" fill="#CAE2F4" />
          <path d="M24 44 H52 V59 A6 6 0 0 1 46 65 H30 A6 6 0 0 1 24 59 Z" fill="#39D1F3" />
          <path d="M40 44 H52 V59 A6 6 0 0 1 46 65 H40 V44 Z" fill="#29B0FA" />
          <rect x="20" y="14" width="38" height="6" rx="3" fill="#FFFFFF" />
          <rect x="30" y="30" width="10" height="3" rx="1.5" fill="#78B3E0" />
          <rect x="30" y="38" width="14" height="3" rx="1.5" fill="#78B3E0" />
          <rect x="30" y="46" width="10" height="3" rx="1.5" fill="#E5F3FD" />
        </>
      );
      break;
    case 6:
      art = (
        <>
          <g transform="rotate(-32 34 42)">
            <rect x="24" y="20" width="12" height="38" rx="2" fill="#FEB810" />
            <rect x="30" y="20" width="6" height="38" rx="1" fill="#E09300" />
            <rect x="24" y="13" width="12" height="8" rx="3" fill="#FD6E5B" />
            <rect x="24" y="19" width="12" height="4" fill="#CBD5E1" />
            <polygon points="24,58 36,58 30,68" fill="#F0E3CF" />
            <polygon points="28,64 32,64 30,68" fill="#334155" />
          </g>
          <polygon points="44,44 64,44 70,53 54,68 38,53" fill="#39D1F3" />
          <polygon points="54,44 64,44 70,53 54,68" fill="#29B0FA" />
          <polygon points="44,44 64,44 59,53 49,53" fill="#E5F3FD" />
        </>
      );
      break;
    case 7:
      art = (
        <>
          <path d="M18 46 H56 A12 12 0 0 0 54 24 A16 16 0 0 0 24 22 A12 12 0 0 0 18 46 Z" fill="#FEFEFE" />
          <path d="M40 16 A16 16 0 0 1 54 24 A12 12 0 0 1 56 46 H40 V16 Z" fill="#CAE2F4" />
          <path d="M36 52 C36 42 46 38 56 42 C54 53 46 59 36 52 Z" fill="#89CB3E" />
          <path d="M36 52 C43 49 48 45 53 42" stroke="#D9F0B8" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M18 57 H46" stroke="#78B3E0" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M24 65 H56" stroke="#39D1F3" strokeWidth="3.5" strokeLinecap="round" />
        </>
      );
      break;
    case 8:
      art = (
        <>
          <path d="M40 11 C40 11 61 36 61 49 A21 21 0 1 1 19 49 C19 36 40 11 40 11 Z" fill="#39D1F3" />
          <path d="M40 11 C40 11 61 36 61 49 A21 21 0 0 1 40 70 V11 Z" fill="#29B0FA" />
          <ellipse cx="32" cy="47" rx="4.5" ry="9" fill="#E5F3FD" opacity="0.8" transform="rotate(-18 32 47)" />
          <circle cx="56" cy="24" r="5" fill="#CAE2F4" />
          <circle cx="24" cy="22" r="3.5" fill="#E5F3FD" />
        </>
      );
      break;
    case 9:
      art = (
        <>
          <path d="M28 18 C22 18 17 24 18 33 L22 57 C23 64 29 66 32 59 L35 50 C36 47 39 47 40 50 L43 59 C46 66 52 64 53 57 L57 33 C58 24 53 18 47 18 C43 18 40 21 37.5 21 C35 21 32 18 28 18 Z" fill="#FEFEFE" />
          <path d="M37.5 21 C40 21 43 18 47 18 C53 18 58 24 57 33 L53 57 C52 64 46 66 43 59 L40 50 C39 48 38.5 47 37.5 47 V21 Z" fill="#E7E6E6" />
          <path d="M22 33 C28 38 42 36 53 31" stroke="#39D1F3" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M58 14 L60 20 L66 22 L60 24 L58 30 L56 24 L50 22 L56 20 Z" fill="#FEB810" />
        </>
      );
      break;
    case 10:
      art = (
        <>
          <rect x="11" y="20" width="58" height="34" rx="14" fill="#373059" />
          <rect x="17" y="26" width="46" height="22" rx="10" fill="none" stroke="#FD6E5B" strokeWidth="4.5" />
          <rect x="18" y="27" width="44" height="20" rx="9" fill="none" stroke="#FFE7B0" strokeWidth="1.8" />
          <circle cx="31" cy="37" r="4.5" fill="#FEFEFE" />
          <path d="M42 33 H52 M42 41 H49" stroke="#39D1F3" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="28" y="54" width="24" height="8" rx="3" fill="#94A3B8" />
          <rect x="33" y="62" width="4" height="6" rx="1.5" fill="#64748B" />
          <rect x="43" y="62" width="4" height="6" rx="1.5" fill="#64748B" />
        </>
      );
      break;
    case 12:
      art = (
        <>
          <rect x="38" y="42" width="4" height="28" rx="2" fill="#94A3B8" />
          <line x1="40" y1="12" x2="40" y2="54" stroke="#FEB810" strokeWidth="4" strokeLinecap="round" />
          <line x1="19" y1="33" x2="61" y2="33" stroke="#FFD400" strokeWidth="4" strokeLinecap="round" />
          <line x1="25" y1="18" x2="55" y2="48" stroke="#FD6E5B" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="55" y1="18" x2="25" y2="48" stroke="#39D1F3" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="40" cy="33" r="9" fill="#FEFEFE" />
          <circle cx="40" cy="33" r="5" fill="#FFD400" />
          <circle cx="22" cy="18" r="3" fill="#FD6E5B" />
          <circle cx="59" cy="19" r="3" fill="#39D1F3" />
          <circle cx="58" cy="49" r="2.8" fill="#FEB810" />
        </>
      );
      break;
    case 13:
      art = (
        <>
          <g transform="rotate(-24 40 40)">
            <ellipse cx="40" cy="40" rx="25" ry="7.5" fill="#E2E8F0" />
            <path d="M40 40 H65 A25 7.5 0 0 1 40 47.5 Z" fill="#94A3B8" />
            <polygon points="33,35 45,14 51,14 44,35" fill="#39D1F3" />
            <polygon points="33,45 45,66 51,66 44,45" fill="#29B0FA" />
            <polygon points="15,35 23,24 27,24 23,36" fill="#FD6E5B" />
            <ellipse cx="55" cy="38" rx="4" ry="2.2" fill="#373059" />
          </g>
        </>
      );
      break;
    case 15:
      art = (
        <>
          <g transform="rotate(28 42 42)">
            <rect x="37" y="28" width="9" height="40" rx="3" fill="#E4C18A" />
            <rect x="41.5" y="28" width="4.5" height="40" rx="2" fill="#CEAF81" />
            <ellipse cx="41.5" cy="24" rx="7" ry="9" fill="#D80C44" />
            <ellipse cx="39.5" cy="22" rx="2.5" ry="4" fill="#FD6E5B" />
          </g>
          <path d="M29 12 C37 18 39 24 35 30 C29 34 21 30 22 22 C22 18 26 15 29 12 Z" fill="#FEB810" />
          <path d="M29 19 C33 22 33 26 30 28 C27 29 25 27 25 24 Z" fill="#FFF2B0" />
        </>
      );
      break;
    case 16:
      art = (
        <>
          <polygon points="10,64 28,28 52,28 70,64" fill="#785D35" />
          <polygon points="40,28 52,28 70,64 40,64" fill="#5C4422" />
          <polygon points="28,28 34,36 40,31 46,37 52,28" fill="#FFD400" />
          <polygon points="20,56 32,46 37,59" fill="#FEB810" />
          <polygon points="44,58 52,44 60,58" fill="#FFD400" />
          <circle cx="36" cy="18" r="6" fill="#E2E8F0" />
          <circle cx="44" cy="15" r="7" fill="#CBD5E1" />
        </>
      );
      break;
    case 17:
      art = (
        <>
          <rect x="12" y="20" width="56" height="44" rx="12" fill="#39D1F3" />
          <rect x="12" y="42" width="56" height="22" rx="10" fill="#29B0FA" />
          <path d="M16 32 Q24 26 32 32 T48 32 T64 32" fill="none" stroke="#E5F3FD" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M16 46 Q24 40 32 46 T48 46 T64 46" fill="none" stroke="#CAE2F4" strokeWidth="3" strokeLinecap="round" />
          <path d="M56 12 L58 17 L63 19 L58 21 L56 26 L54 21 L49 19 L54 17 Z" fill="#FEFEFE" />
          <circle cx="24" cy="16" r="4" fill="#E5F3FD" />
        </>
      );
      break;
    case 18:
      art = (
        <>
          <circle cx="40" cy="31" r="19" fill="#C8C7EA" />
          <path d="M40 12 A19 19 0 0 1 40 50 V12 Z" fill="#8885D2" />
          <path d="M31 46 H49 L46 56 H34 Z" fill="#C8C7EA" />
          <rect x="32" y="55" width="16" height="9" rx="3" fill="#94A3B8" />
          <rect x="35" y="64" width="10" height="4" rx="2" fill="#64748B" />
          <path d="M34 36 C34 26 46 26 46 36" fill="none" stroke="#FEFEFE" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="31" cy="24" rx="3" ry="6" fill="#FEFEFE" opacity="0.65" transform="rotate(-24 31 24)" />
        </>
      );
      break;
    case 19:
      art = (
        <>
          <path d="M16 46 C22 61 52 59 61 28 C63 22 60 18 56 17 C54 31 41 47 19 43 C16 42 15 44 16 46 Z" fill="#FFD400" />
          <path d="M22 50 C34 59 54 50 61 28 C62 24 61 21 59 19 C56 36 42 50 22 50 Z" fill="#FEB810" />
          <path d="M23 39 C29 51 50 48 56 24" fill="none" stroke="#FFF9EB" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M56 17 L61 12" stroke="#785D35" strokeWidth="4.5" strokeLinecap="round" />
        </>
      );
      break;
    case 20:
      art = (
        <>
          <polygon points="16,24 44,24 40,66 20,66" fill="#E5F3FD" />
          <polygon points="18,32 42,32 39,64 21,64" fill="#FEFEFE" />
          <polygon points="30,32 42,32 39,64 30,64" fill="#CAE2F4" opacity="0.55" />
          <path d="M51 21 A5.5 5.5 0 1 1 56 30 V48 A5.5 5.5 0 1 1 46 48 V30 A5.5 5.5 0 1 1 51 21 Z" fill="#FEFEFE" />
          <circle cx="57" cy="25" r="5" fill="#E7E6E6" />
          <circle cx="57" cy="53" r="5" fill="#E7E6E6" />
          <rect x="47" y="27" width="8" height="24" rx="2" fill="#F1F5F9" />
        </>
      );
      break;
    case 21:
      art = (
        <>
          <circle cx="22" cy="50" r="11" fill="none" stroke="#4E75D0" strokeWidth="4" />
          <circle cx="58" cy="50" r="11" fill="none" stroke="#4E75D0" strokeWidth="4" />
          <polygon points="22,50 38,31 50,31 37,50" fill="none" stroke="#FD6E5B" strokeWidth="3.8" strokeLinejoin="round" />
          <line x1="50" y1="31" x2="58" y2="50" stroke="#D80C44" strokeWidth="3.8" strokeLinecap="round" />
          <line x1="35" y1="26" x2="42" y2="26" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <path d="M47 26 H54 L56 30" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
        </>
      );
      break;
    case 22:
      art = (
        <>
          <polygon points="28,14 52,14 55,23 25,23" fill="#CBD5E1" />
          <polygon points="40,14 52,14 55,23 40,23" fill="#94A3B8" />
          <rect x="33" y="23" width="14" height="40" rx="4" fill="#94A3B8" />
          <rect x="33" y="23" width="7" height="40" rx="2" fill="#CBD5E1" />
          <polygon points="33,62 47,62 40,70" fill="#64748B" />
          <path d="M30 30 L50 34 M30 39 L50 43 M30 48 L50 52 M30 57 L48 60" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
        </>
      );
      break;
    case 23:
      art = (
        <>
          <g transform="rotate(-40 40 40)">
            <rect x="34" y="22" width="12" height="42" rx="5" fill="#94A3B8" />
            <rect x="34" y="22" width="6" height="42" rx="3" fill="#CBD5E1" />
            <path d="M27 12 C23 18 27 28 40 28 C53 28 57 18 53 12 L46 21 H34 Z" fill="#CBD5E1" />
            <circle cx="40" cy="60" r="9" fill="#94A3B8" />
            <circle cx="40" cy="60" r="4" fill="#F1F5F9" />
          </g>
        </>
      );
      break;
    case 24:
      art = (
        <>
          <circle cx="40" cy="40" r="24" fill="#94A3B8" />
          <circle cx="40" cy="40" r="20" fill="#E2E8F0" />
          <path d="M40 20 A20 20 0 0 1 40 60 Z" fill="#CBD5E1" />
          <circle cx="40" cy="40" r="8" fill="#64748B" />
          <circle cx="40" cy="40" r="4" fill="#FEFEFE" />
          <path d="M25 26 L36 19 M46 60 L57 52" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </>
      );
      break;
    case 25:
      art = (
        <>
          <rect x="18" y="18" width="44" height="48" rx="9" fill="#475569" />
          <rect x="18" y="18" width="22" height="48" rx="9" fill="#64748B" />
          <rect x="29" y="12" width="22" height="7" rx="3" fill="#FEB810" />
          <rect x="18" y="34" width="44" height="16" fill="#FEB810" />
          <path d="M42 29 L33 43 H41 L37 55 L49 41 H41 Z" fill="#1E293B" />
        </>
      );
      break;
    case 26:
      art = (
        <>
          <path d="M21 19 V43 C21 55 29 63 40 63 C51 63 59 55 59 43 V19" fill="none" stroke="#CBD5E1" strokeWidth="13" />
          <path d="M40 63 C51 63 59 55 59 43 V19" fill="none" stroke="#94A3B8" strokeWidth="13" />
          <rect x="14.5" y="14" width="13" height="14" rx="3" fill="#FD6E5B" />
          <rect x="52.5" y="14" width="13" height="14" rx="3" fill="#D80C44" />
          <path d="M40 31 C40 31 46 39 46 43 A6 6 0 1 1 34 43 C34 39 40 31 40 31 Z" fill="#D80C44" />
        </>
      );
      break;
    case 27:
      art = (
        <>
          <ellipse cx="40" cy="46" rx="19" ry="20" fill="#4E75D0" />
          <path d="M40 26 A19 20 0 0 1 40 66 Z" fill="#37559C" />
          <path d="M31 28 L29 18 H51 L49 28 Z" fill="#4E75D0" />
          <rect x="27" y="14" width="26" height="5" rx="2.5" fill="#78B3E0" />
          <ellipse cx="32" cy="42" rx="4" ry="8" fill="#CAE2F4" opacity="0.5" transform="rotate(-15 32 42)" />
        </>
      );
      break;
    case 28:
      art = (
        <>
          <ellipse cx="35" cy="48" rx="18" ry="18" fill="#94A3B8" />
          <ellipse cx="35" cy="44" rx="18" ry="18" fill="#CBD5E1" />
          <ellipse cx="46" cy="34" rx="18" ry="18" fill="#64748B" />
          <ellipse cx="46" cy="30" rx="18" ry="18" fill="#E2E8F0" />
          <circle cx="46" cy="30" r="12" fill="#F8FAFC" />
          <polygon points="46,21 49,27 55,27 50,31 52,37 46,33 40,37 42,31 37,27 43,27" fill="#94A3B8" />
        </>
      );
      break;
    case 29:
      art = (
        <>
          <rect x="14" y="25" width="52" height="30" rx="8" fill="#E07A4B" />
          <rect x="40" y="25" width="26" height="30" rx="8" fill="#C44524" />
          <rect x="20" y="23" width="6" height="34" rx="3" fill="#FC6E48" />
          <rect x="30" y="23" width="6" height="34" rx="3" fill="#FD8D6E" />
          <rect x="40" y="23" width="6" height="34" rx="3" fill="#FC6E48" />
          <rect x="50" y="23" width="6" height="34" rx="3" fill="#E07A4B" />
          <path d="M14 40 H8 V26" fill="none" stroke="#E07A4B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M66 40 H72 V54" fill="none" stroke="#C44524" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
      break;
    case 30:
      art = (
        <>
          <path d="M12 24 L23 18 L34 24 L45 18 L56 24 L68 18 V54 L56 60 L45 54 L34 60 L23 54 L12 60 Z" fill="#94A3B8" />
          <polygon points="23,18 34,24 34,60 23,54" fill="#CBD5E1" />
          <polygon points="45,18 56,24 56,60 45,54" fill="#CBD5E1" />
          <g transform="rotate(-25 53 54)">
            <rect x="40" y="47" width="26" height="14" rx="7" fill="#FEB810" />
            <path d="M53 47 H59 A7 7 0 0 1 59 61 H53 V47 Z" fill="#FEFEFE" />
          </g>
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
