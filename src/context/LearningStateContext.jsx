import { useCallback, useEffect, useMemo, useState } from 'react';
import { LearningStateContext } from './useLearningState';

const STORAGE_KEY = 'ua_learning_state_v1';

const DEFAULT_STATE = {
  gradeMode: 'all', // 'all' | '9' | '10'
  labMissions: {
    liToBe: false,
    hydrogen: false,
    isotope: false,
    naIon: false,
  },
  combineSolvedIds: [],
};

function readInitialState() {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      gradeMode: ['all', '9', '10'].includes(parsed.gradeMode) ? parsed.gradeMode : 'all',
      labMissions: { ...DEFAULT_STATE.labMissions, ...(parsed.labMissions || {}) },
      combineSolvedIds: Array.isArray(parsed.combineSolvedIds) ? parsed.combineSolvedIds : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function LearningStateProvider({ children }) {
  const [state, setState] = useState(readInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      //abaikan kalo storage penuh atau private mode
    }
  }, [state]);

  const setGradeMode = useCallback((gradeMode) => {
    setState((prev) => ({
      ...prev,
      gradeMode: ['all', '9', '10'].includes(gradeMode) ? gradeMode : 'all',
    }));
  }, []);

  const updateLabMissions = useCallback((missions) => {
    setState((prev) => ({
      ...prev,
      labMissions: {
        liToBe: prev.labMissions.liToBe || Boolean(missions?.liToBe),
        hydrogen: prev.labMissions.hydrogen || Boolean(missions?.hydrogen),
        isotope: prev.labMissions.isotope || Boolean(missions?.isotope),
        naIon: prev.labMissions.naIon || Boolean(missions?.naIon),
      },
    }));
  }, []);

  const markCombineSolved = useCallback((id) => {
    if (!id) return;
    setState((prev) => (
      prev.combineSolvedIds.includes(id)
        ? prev
        : { ...prev, combineSolvedIds: [...prev.combineSolvedIds, id] }
    ));
  }, []);

  const value = useMemo(() => ({
    ...state,
    setGradeMode,
    updateLabMissions,
    markCombineSolved,
  }), [state, setGradeMode, updateLabMissions, markCombineSolved]);

  return (
    <LearningStateContext.Provider value={value}>
      {children}
    </LearningStateContext.Provider>
  );
}
