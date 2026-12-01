import { createContext, useContext } from 'react';

export const LearningStateContext = createContext(null);

export function useLearningState() {
  return useContext(LearningStateContext);
}
