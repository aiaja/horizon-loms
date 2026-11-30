import combineDb from './db/combineChallenges.json';
import { ELEMENTS_BY_Z } from './elements';

// ambil nama latin sama simbolnya langsung dr elements json aja biar ga nulis dua kali di file challenge
export const COMBINE_CHALLENGES = combineDb.map((ch) => ({
  ...ch,
  slots: ch.slots.map((slot) => {
    const el = ELEMENTS_BY_Z[slot.targetZ];
    return {
      ...slot,
      sym: el.sym,
      latinName: el.latinName,
      nameId: el.nameId,
      enName: el.enName,
    };
  }),
}));
