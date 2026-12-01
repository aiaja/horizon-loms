import ISOTOPE_DB from '../data/db/isotopes.json';

const AUFBAU_SUBSHELLS = [
  [1, 2],
  [2, 2],
  [2, 6],
  [3, 2],
  [3, 6],
  [4, 2],
  [3, 10],
  [4, 6],
  [5, 2],
  [4, 10],
  [5, 6],
  [6, 2],
  [4, 14],
  [5, 10],
  [6, 6],
  [7, 2],
  [5, 14],
  [6, 10],
  [7, 6],
  [8, 2],
  [5, 18],
  [6, 14],
  [7, 10],
  [8, 6],
  [9, 2],
];

//ini daftar pengecualian buat beberapa unsur kek Cr sm Cu yg susunan kulit aslinya agak beda sama urutan aufbau biasa biar lebih stabil
const GROUND_STATE_SHELL_EXCEPTIONS = {
  24: [2, 8, 13, 1],
  29: [2, 8, 18, 1],
  41: [2, 8, 18, 12, 1],
  42: [2, 8, 18, 13, 1],
  44: [2, 8, 18, 15, 1],
  45: [2, 8, 18, 16, 1],
  46: [2, 8, 18, 18],
  47: [2, 8, 18, 18, 1],
  57: [2, 8, 18, 18, 9, 2],
  58: [2, 8, 18, 19, 9, 2],
  64: [2, 8, 18, 25, 9, 2],
  78: [2, 8, 18, 32, 17, 1],
  79: [2, 8, 18, 32, 18, 1],
  89: [2, 8, 18, 32, 18, 9, 2],
  90: [2, 8, 18, 32, 18, 10, 2],
  91: [2, 8, 18, 32, 20, 9, 2],
  92: [2, 8, 18, 32, 21, 9, 2],
  93: [2, 8, 18, 32, 22, 9, 2],
  96: [2, 8, 18, 32, 25, 9, 2],
  103: [2, 8, 18, 32, 32, 8, 3],
};

const SUPERSCRIPTS = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
};

const SUBSCRIPTS = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

const ALL_RADIOACTIVE_ZS = new Set([43, 61]);

export function toSuperscript(value) {
  return String(value)
    .split('')
    .map((ch) => SUPERSCRIPTS[ch] || ch)
    .join('');
}

export function formatFormulaSubscript(formula) {
  return String(formula || '')
    .split('')
    .map((ch) => SUBSCRIPTS[ch] || ch)
    .join('');
}

export function formatIonBadge(sym, charge) {
  if (!sym) return '';
  if (!charge) return sym;
  const abs = Math.abs(charge);
  const mag = abs === 1 ? '' : toSuperscript(abs);
  const sign = charge > 0 ? '⁺' : '⁻';
  return `${sym}${mag}${sign}`;
}

export function getElectronShells(electrons, protons = null) {
  const count = Math.max(0, Math.floor(electrons || 0));
  if (count === 0) return [];

  const isNeutral = protons === null || protons === count;
  if (isNeutral && GROUND_STATE_SHELL_EXCEPTIONS[count]) {
    return [...GROUND_STATE_SHELL_EXCEPTIONS[count]];
  }

  const shells = [];
  let left = count;
  for (let i = 0; i < AUFBAU_SUBSHELLS.length && left > 0; i++) {
    const [shellNum, cap] = AUFBAU_SUBSHELLS[i];
    const take = Math.min(left, cap);
    const idx = shellNum - 1;
    while (shells.length <= idx) shells.push(0);
    shells[idx] += take;
    left -= take;
  }
  return shells.filter((val) => val > 0);
}

export function getElementBlock(element) {
  if (!element) return 's';
  if (element.cat === 'lanthanide' || element.cat === 'actinide') return 'f';
  if (element.cat === 'transition') return 'd';
  if (element.z === 2 || element.group === 1 || element.group === 2) return 's';
  if (element.group >= 3 && element.group <= 12) return 'd';
  return 'p';
}

export function getValenceInfo(protons, electrons, element = null) {
  const shells = getElectronShells(electrons, protons);
  const outerElectrons = shells[shells.length - 1] || 0;
  const charge = (protons || 0) - (electrons || 0);
  const block = getElementBlock(element);
  const isNeutral = charge === 0;
  const isTransition = element?.cat === 'transition';
  const isFBlock = element?.cat === 'lanthanide' || element?.cat === 'actinide';
  const isMainGroup = Boolean(element && !isTransition && !isFBlock);

  if (outerElectrons === 0) {
    return {
      shells,
      outerElectrons: 0,
      block,
      isMainGroup,
      isTransitionOrF: isTransition || isFBlock,
      ruleType: 'zero',
      pillText: 'Valensi: 0 e⁻',
      detailValue: '0 e⁻ terluar',
      note: 'Belum ada elektron pada orbit atom.',
    };
  }

  if (!isNeutral) {
    return {
      shells,
      outerElectrons,
      block,
      isMainGroup,
      isTransitionOrF: isTransition || isFBlock,
      ruleType: 'ion',
      pillText: `Kulit luar: ${outerElectrons} e⁻ (Ion)`,
      detailValue: `${outerElectrons} e⁻ kulit terluar (ion ${formatIonBadge(element?.sym || '', charge)})`,
      note: 'Saat menjadi ion, jumlah elektron kulit terluar berubah dari atom netralnya.',
    };
  }

  if (isTransition || isFBlock) {
    const subshellName = isFBlock ? '(n−2)f / (n−1)d' : '(n−1)d';
    return {
      shells,
      outerElectrons,
      block,
      isMainGroup: false,
      isTransitionOrF: true,
      ruleType: isFBlock ? 'f-block' : 'transition-d',
      pillText: `Kulit luar: ${outerElectrons} e⁻ (blok-${block})`,
      detailValue: `${outerElectrons} e⁻ terluar + subkulit ${subshellName}`,
      note: `Unsur blok-${block} dapat melibatkan elektron subkulit ${subshellName} saat berikatan; aturan valensi tunggal tidak berlaku universal di luar golongan utama.`,
    };
  }

  if (element?.z === 2) {
    return {
      shells,
      outerElectrons: 2,
      block: 's',
      isMainGroup: true,
      isTransitionOrF: false,
      ruleType: 'noble-duplet',
      pillText: 'Valensi: 2 e⁻ (duplet stabil)',
      detailValue: '2 e⁻ terluar (kulit K penuh / duplet)',
      note: 'Helium stabil dengan 2 elektron pada kulit pertama (aturan duplet), bukan oktet.',
    };
  }

  return {
    shells,
    outerElectrons,
    block,
    isMainGroup: true,
    isTransitionOrF: false,
    ruleType: 'main-group',
    pillText: `Valensi: ${outerElectrons} e⁻`,
    detailValue: `${outerElectrons} e⁻ terluar (golongan utama)`,
    note: 'Pada unsur golongan utama (blok s/p), elektron kulit terluar menunjukkan elektron valensi.',
  };
}

export function getReferenceIsotopeInfo(element) {
  if (!element) return null;
  const massNumber = element.z + element.neutrons;
  const displayName = element.nameId || element.latinName;
  return {
    massNumber,
    labelId: `${displayName}-${massNumber}`,
    shortCode: `${element.sym}-${massNumber}`,
    notation: `${toSuperscript(massNumber)}${element.sym}`,
  };
}

export function getKnownIsotopeList(z, referenceNeutrons = null) {
  const entry = ISOTOPE_DB[String(z)];
  if (entry) {
    return {
      hasCuratedList: true,
      stable: [...entry.stable],
      radio: [...entry.radio],
      allKnown: [...new Set([...entry.stable, ...entry.radio])].sort((a, b) => a - b),
    };
  }
  const refN = typeof referenceNeutrons === 'number' ? referenceNeutrons : null;
  if (refN === null) {
    return { hasCuratedList: false, stable: [], radio: [], allKnown: [] };
  }
  const isNaturallyRadioactive = z >= 83 || ALL_RADIOACTIVE_ZS.has(z);
  const stable = isNaturallyRadioactive ? [] : [refN];
  //untuk unsur berat yg ga masuk daftar detail atas, toleransi isotop dikenal hanya +-1..2 dr referensi (tetap terukur, bukan sembarang angka)
  const radio = isNaturallyRadioactive ? [refN, Math.max(0, refN - 1), refN + 1] : [Math.max(0, refN - 1), refN + 1];
  return {
    hasCuratedList: false,
    stable,
    radio: [...new Set(radio)],
    allKnown: [...new Set([...stable, ...radio])].sort((a, b) => a - b),
  };
}

export function assessIsotope(protons, neutrons, element = null) {
  if (!element) {
    return {
      status: 'unknown-element',
      isKnownIsotope: false,
      isUnstable: false,
      massNumber: protons + neutrons,
      badge: `${protons + neutrons}`,
      reason: 'Nomor atom berada di luar rentang unsur 1–118.',
    };
  }

  const massNumber = protons + neutrons;
  const known = getKnownIsotopeList(protons, element.neutrons);
  const isReference = neutrons === element.neutrons;
  const isStable = known.stable.includes(neutrons);
  const isRadio = known.radio.includes(neutrons);
  const refInfo = getReferenceIsotopeInfo(element);

  if (isReference) {
    const naturallyRadio = !isStable && isRadio;
    return {
      status: 'reference',
      isKnownIsotope: true,
      isUnstable: false,
      naturallyRadioactive: naturallyRadio,
      massNumber,
      shortCode: `${element.sym}-${massNumber}`,
      reason: naturallyRadio
        ? `Isotop referensi ${refInfo.labelId} (${neutrons} neutron, bersifat radioaktif alami/sintetis).`
        : `Isotop referensi utama ${refInfo.labelId} (${neutrons} neutron, stabil).`,
    };
  }

  if (isStable) {
    return {
      status: 'known-stable',
      isKnownIsotope: true,
      isUnstable: false,
      naturallyRadioactive: false,
      massNumber,
      shortCode: `${element.sym}-${massNumber}`,
      reason: `Isotop stabil dikenal (${element.sym}-${massNumber} dengan ${neutrons} neutron).`,
    };
  }

  if (isRadio) {
    return {
      status: 'known-unstable',
      isKnownIsotope: true,
      isUnstable: true,
      naturallyRadioactive: true,
      massNumber,
      shortCode: `${element.sym}-${massNumber}`,
      reason: `Isotop radioaktif dikenal (${element.sym}-${massNumber} dengan ${neutrons} neutron, inti kurang stabil).`,
    };
  }

  const sampleList = known.allKnown.slice(0, 4).join(', ');
  return {
    status: 'implausible',
    isKnownIsotope: false,
    isUnstable: true,
    naturallyRadioactive: false,
    massNumber,
    shortCode: `${element.sym}-${massNumber}`,
    reason: `Kombinasi ${protons} proton & ${neutrons} neutron bukan isotop ${element.nameId || element.latinName} yang stabil/dikenal di alam (coba neutron: ${sampleList}).`,
  };
}

export function getPeriodicPositionSummary(element) {
  if (!element) return '';
  const block = getElementBlock(element);
  const ref = getReferenceIsotopeInfo(element);
  const shells = getElectronShells(element.z, element.z);
  const outer = shells[shells.length - 1] || 0;

  if (element.cat === 'noble') {
    return `Periode ${element.period} (${shells.length} kulit) · Golongan 18 (Gas Mulia, blok-${block}): kulit terluar sudah penuh (${outer} e⁻), sehingga sangat stabil dan sukar bereaksi.`;
  }
  if (element.cat === 'alkali') {
    return `Periode ${element.period} (${shells.length} kulit) · Golongan 1 (Logam Alkali, blok-s): memiliki 1 elektron valensi sehingga sangat reaktif dan mudah melepas 1 e⁻ membentuk ion +1.`;
  }
  if (element.cat === 'alkaline-earth') {
    return `Periode ${element.period} (${shells.length} kulit) · Golongan 2 (Logam Alkali Tanah, blok-s): memiliki 2 elektron valensi dan cenderung melepas 2 e⁻ menjadi ion +2.`;
  }
  if (element.cat === 'halogen') {
    return `Periode ${element.period} (${shells.length} kulit) · Golongan ${element.group} (blok-p): memiliki ${outer} elektron terluar, cenderung menarik elektron agar mencapai oktet stabil.`;
  }
  if (element.cat === 'transition' || element.cat === 'lanthanide' || element.cat === 'actinide') {
    return `Periode ${element.period} (${shells.length} kulit) · Golongan ${element.group} (blok-${block}): elektron subkulit dalam juga berperan dalam ikatan, sehingga valensinya tidak tunggal seperti golongan utama.`;
  }
  return `Periode ${element.period} (${shells.length} kulit terisi) · Golongan ${element.group} (blok-${block}) · Isotop referensi ${ref?.labelId || ''}: memiliki ${outer} elektron di kulit terluar.`;
}
