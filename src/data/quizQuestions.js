import tracksDb from './db/battleTracks.json';
import questionsDb from './db/quizQuestions.json';
import { ELEMENTS_BY_Z } from './elements';

export const BATTLE_PROGRESS_TRACKS = tracksDb;

export const TRACKS_BY_ID = Object.fromEntries(
  tracksDb.map((t) => [t.id, t])
);

export const QUIZ_QUESTIONS = questionsDb.map((q) => ({
  ...q,
  track: TRACKS_BY_ID[q.trackId] || null,
  element: q.elementZ ? ELEMENTS_BY_Z[q.elementZ] || null : null,
}));
