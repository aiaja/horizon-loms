import labDb from './db/labMissions.json';
import { ELEMENTS_BY_Z } from './elements';

export const LAB_MISSIONS = labDb.missions;
export const POPULAR_LAB_ZS = labDb.popularLabZs;

export const TABLE_SPOTLIGHTS = labDb.tableSpotlights.map((sp) => {
  const el = ELEMENTS_BY_Z[sp.z];
  return {
    z: sp.z,
    label: `${el.sym} · ${sp.tag}`,
  };
});
