import elementsDb from './db/elements.json';

export const PERIODIC_TILES = elementsDb;

export const ELEMENTS = elementsDb.filter((t) => !t.isRange);

export const ELEMENTS_BY_Z = Object.fromEntries(
  ELEMENTS.map((t) => [t.z, t])
);

export function getElementByZ(z) {
  return ELEMENTS_BY_Z[z] || null;
}
