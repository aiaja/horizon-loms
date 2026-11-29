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
