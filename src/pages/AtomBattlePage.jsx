import { useEffect, useRef, useState } from 'react';
import { BATTLE_PROGRESS_TRACKS, QUIZ_QUESTIONS } from '../data/quizQuestions';
import { FIGMA_ASSETS } from '../assets/figmaAssets';
import { MascotHead } from '../components/MascotHead';
import { ParticleBurst } from '../components/ParticleBurst';
import { TactileAmberButton } from '../components/TactileButton';
import { SFX } from '../utils/sfx';

const ROUND_SIZE = 6;
const SEEN_STORAGE_KEY = 'ua_battle_seen_ids_v1';

const DIFF_LABELS = {
  all: 'Semua Level',
  dasar: 'Dasar',
  menengah: 'Menengah',
  lanjut: 'Lanjut',
};

function randomInt(maxExclusive) {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    return buf[0] % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

function shuffleItems(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function loadSeenIds() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SEEN_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSeenIds(ids) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    //abaikan aja kalo storage penuh atau private mode
  }
}

function shuffleQuestionOptions(q) {
  const tagged = q.options.map((text, origIdx) => ({
    text,
    feedback: Array.isArray(q.optionFeedback) ? q.optionFeedback[origIdx] || null : null,
    isRight: origIdx === q.correctIndex,
  }));
  const mixed = shuffleItems(tagged);
  return {
    ...q,
    options: mixed.map((item) => item.text),
    optionFeedback: mixed.map((item) => item.feedback),
    correctIndex: mixed.findIndex((item) => item.isRight),
  };
}

//ambil 6 soal acak sesuai jenjang & level tanpa ngulang soal baru sebelum bank habis
function pickBattleRound(prevIds = [], gradeFilter = 'all', diffFilter = 'all', focusTrackIds = null) {
  const seenSet = new Set(loadSeenIds());
  const prevSet = new Set(prevIds);

  let pool = QUIZ_QUESTIONS.filter((q) => {
    const okGrade = gradeFilter === 'all' || q.grade === gradeFilter;
    const okDiff = diffFilter === 'all' || q.difficulty === diffFilter;
    return okGrade && okDiff;
  });

  if (pool.length < ROUND_SIZE && diffFilter !== 'all') {
    pool = QUIZ_QUESTIONS.filter((q) => gradeFilter === 'all' || q.grade === gradeFilter);
  }
  if (pool.length === 0) {
    pool = QUIZ_QUESTIONS;
  }

  const chosen = [];
  const chosenIdSet = new Set();

  if (Array.isArray(focusTrackIds) && focusTrackIds.length > 0) {
    const focusPool = pool.filter((q) => focusTrackIds.includes(q.trackId));
    const orderedFocus = [
      ...shuffleItems(focusPool.filter((q) => !prevSet.has(q.id))),
      ...shuffleItems(focusPool.filter((q) => prevSet.has(q.id))),
    ];
    for (let i = 0; i < orderedFocus.length && chosen.length < ROUND_SIZE; i += 1) {
      chosen.push(orderedFocus[i]);
      chosenIdSet.add(orderedFocus[i].id);
    }
  } else {
    const trackQuotas = shuffleItems([2, 2, 1, 1]);
    BATTLE_PROGRESS_TRACKS.forEach((tr, idx) => {
      const quota = trackQuotas[idx] ?? 2;
      const inTrack = pool.filter((q) => q.trackId === tr.id);
      const unseen = shuffleItems(inTrack.filter((q) => !seenSet.has(q.id) && !prevSet.has(q.id)));
      const fallbackNotPrev = shuffleItems(inTrack.filter((q) => seenSet.has(q.id) && !prevSet.has(q.id)));
      const fallbackAny = shuffleItems(inTrack.filter((q) => prevSet.has(q.id)));

      const ranked = [...unseen, ...fallbackNotPrev, ...fallbackAny];
      for (let i = 0; i < ranked.length && chosen.filter((c) => c.trackId === tr.id).length < quota; i += 1) {
        chosen.push(ranked[i]);
        chosenIdSet.add(ranked[i].id);
      }
    });
  }

  if (chosen.length < ROUND_SIZE) {
    const unseenLeft = shuffleItems(pool.filter((q) => !chosenIdSet.has(q.id) && !seenSet.has(q.id)));
    const otherLeft = shuffleItems(pool.filter((q) => !chosenIdSet.has(q.id) && seenSet.has(q.id)));
    const leftovers = [...unseenLeft, ...otherLeft];
    while (chosen.length < ROUND_SIZE && leftovers.length > 0) {
      const picked = leftovers.shift();
      chosen.push(picked);
      chosenIdSet.add(picked.id);
    }
  }

  const finalRound = shuffleItems(chosen).map(shuffleQuestionOptions);
  const newIds = finalRound.map((q) => q.id);

  let nextSeen = [...new Set([...seenSet, ...newIds])];
  if (nextSeen.length >= QUIZ_QUESTIONS.length) {
    nextSeen = newIds;
  }
  saveSeenIds(nextSeen);

  return finalRound;
}

export function AtomBattlePage({
  onGoHome,
  gradeMode = 'all',
}) {
  const [diffFilter, setDiffFilter] = useState('all');
  const [roundQuestions, setRoundQuestions] = useState(() => pickBattleRound([], gradeMode, 'all'));
  const prevGradeModeRef = useRef(gradeMode);
  const [qIdx, setQIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [points, setPoints] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [answersLog, setAnswersLog] = useState([]);
  const [finished, setFinished] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [floatingPts, setFloatingPts] = useState(null);

  const q = roundQuestions[qIdx] || roundQuestions[0];
  const hasAnswered = selectedOpt !== null;
  const isCorrect = selectedOpt === q.correctIndex;
  const chosenFeedback = hasAnswered && !isCorrect ? q.optionFeedback?.[selectedOpt] : null;

  const trackStats = BATTLE_PROGRESS_TRACKS.reduce((acc, tr) => {
    const hits = answersLog.filter((item) => item.trackId === tr.id);
    acc[tr.id] = {
      correct: hits.filter((h) => h.isRight).length,
      wrong: hits.filter((h) => !h.isRight).length,
      total: hits.length,
    };
    return acc;
  }, {});

  const masteredCompetencies = [...new Set(
    answersLog
      .filter((a) => a.isRight && a.competency)
      .map((a) => a.competency)
  )].filter((comp) => !answersLog.some((a) => !a.isRight && a.competency === comp));

  const missedEntries = answersLog.filter((a) => !a.isRight);
  const missedTrackIds = [...new Set(missedEntries.map((m) => m.trackId))];

  const startFreshRound = (nextDiff = diffFilter, focusTracks = null, targetGrade = gradeMode) => {
    SFX.click();
    const resolvedDiff = targetGrade === '9' && nextDiff === 'lanjut' ? 'all' : nextDiff;
    const prevIds = roundQuestions.map((item) => item.id);
    setDiffFilter(resolvedDiff);
    setRoundQuestions(pickBattleRound(prevIds, targetGrade, resolvedDiff, focusTracks));
    setQIdx(0);
    setHearts(3);
    setSelectedOpt(null);
    setCorrectCount(0);
    setPoints(0);
    setCombo(0);
    setBestCombo(0);
    setAnswersLog([]);
    setFinished(false);
    setFloatingPts(null);
  };

  //sinkronkan kalo user ubah jenjang dari TopNav saat lagi di Atom Battle
  useEffect(() => {
    if (prevGradeModeRef.current === gradeMode) return;
    prevGradeModeRef.current = gradeMode;
    const resolvedDiff = gradeMode === '9' && diffFilter === 'lanjut' ? 'all' : diffFilter;
    setDiffFilter(resolvedDiff);
    setRoundQuestions(pickBattleRound([], gradeMode, resolvedDiff, null));
    setQIdx(0);
    setHearts(3);
    setSelectedOpt(null);
    setCorrectCount(0);
    setPoints(0);
    setCombo(0);
    setBestCombo(0);
    setAnswersLog([]);
    setFinished(false);
    setFloatingPts(null);
  }, [gradeMode, diffFilter]);

  const mascotMood = finished
    ? hearts > 0
      ? 'happy'
      : 'shocked'
    : !hasAnswered
    ? 'idle'
    : isCorrect
    ? 'happy'
    : 'shocked';

  const handleSelectOption = (idx) => {
    if (hasAnswered || finished) return;
    setSelectedOpt(idx);
    const right = idx === q.correctIndex;
    setAnswersLog((prev) => [
      ...prev,
      {
        id: q.id,
        trackId: q.trackId,
        competency: q.competency || q.track?.label || q.trackId,
        prompt: q.prompt,
        chosenText: q.options[idx],
        correctText: q.options[q.correctIndex],
        explanation: q.explanation,
        isRight: right,
      },
    ]);

    if (right) {
      const nextCombo = combo + 1;
      const earned = 100 * nextCombo;
      SFX.success();
      setCorrectCount((c) => c + 1);
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setPoints((p) => p + earned);
      setBurstKey((k) => {
        const nextK = k + 1;
        setFloatingPts({ id: nextK, val: `+${earned}` });
        return nextK;
      });
    } else {
      SFX.wrong();
      setCombo(0);
      setFloatingPts(null);
      setHearts((h) => Math.max(0, h - 1));
    }
  };

  const handleNextQuestion = () => {
    SFX.click();
    if (hearts === 0 || qIdx >= roundQuestions.length - 1) {
      setFinished(true);
      setFloatingPts(null);
      if (hearts > 0) {
        SFX.success();
        setBurstKey((k) => k + 1);
      }
      return;
    }
    setQIdx((i) => i + 1);
    setSelectedOpt(null);
    setFloatingPts(null);
  };

  const accuracyPct = Math.round((correctCount / roundQuestions.length) * 100);
  const progressBarPct = finished ? 100 : Math.round(((qIdx + (hasAnswered ? 1 : 0)) / roundQuestions.length) * 100);
  const circ = 2 * Math.PI * 44;

  return (
    <div className="ua-battle-grid ua-view-enter">
      <div className="ua-card" style={{ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 20 }}>
        <ParticleBurst burstKey={burstKey} />
        {floatingPts && (
          <div key={floatingPts.id} className="ua-float-score">
            {floatingPts.val} pts
          </div>
        )}

        {!finished ? (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="ua-battle-header" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div className="ua-battle-title-group" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                  <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#000' }}>
                    Challenge!
                  </h2>
                  {combo >= 2 && (
                    <span className="ua-combo-pill">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="#e7a300" aria-hidden="true">
                        <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
                      </svg>
                      <span>Combo x{combo}</span>
                    </span>
                  )}
                </div>

                <div className="ua-battle-status-group" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }} aria-label={`Nyawa tersisa: ${hearts} dari 3`}>
                    {[0, 1, 2].map((i) => (
                      <img
                        key={i}
                        src={i < hearts ? FIGMA_ASSETS.heartRedIcon : FIGMA_ASSETS.heartGrayIcon}
                        alt=""
                        width={24}
                        height={24}
                        style={{
                          transition: 'transform 0.25s ease, opacity 0.25s ease',
                          transform: i < hearts ? 'scale(1)' : 'scale(0.85)',
                        }}
                      />
                    ))}
                  </div>
                  <div style={{ background: '#e9e8e7', borderRadius: 44, padding: '5px 12px', fontSize: 14, fontWeight: 700, color: '#1b1a18' }}>
                    {qIdx + 1}/{roundQuestions.length}
                  </div>
                </div>
              </div>

              <div className="ua-battle-filter-row" role="group" aria-label="Filter tingkat kesulitan soal">
                <div className="ua-battle-filter-group" role="group" aria-label="Tingkat kesulitan">
                  {['all', 'dasar', 'menengah', 'lanjut'].map((d) => {
                    const unavailable = d !== 'all' && !QUIZ_QUESTIONS.some(
                      (item) => (gradeMode === 'all' || item.grade === gradeMode) && item.difficulty === d
                    );
                    return (
                      <button
                        key={d}
                        type="button"
                        disabled={unavailable}
                        title={unavailable ? 'Level Lanjut hanya tersedia pada Kelas X atau Semua Jenjang' : undefined}
                        onClick={() => startFreshRound(d)}
                        className={`ua-battle-filter-chip is-diff ${diffFilter === d ? 'is-active' : ''}`}
                        aria-pressed={diffFilter === d}
                      >
                        {DIFF_LABELS[d]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ width: '100%', height: 8, background: '#f3f2f2', borderRadius: 10, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${progressBarPct}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #fec233, #89cb3e)',
                    borderRadius: 10,
                    transition: 'width 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              </div>

              <div className="ua-battle-q-meta">
                <span className="ua-grade-pill">Kelas {q.grade === '9' ? 'IX' : 'X'}</span>
                <span className="ua-grade-pill is-bond">{DIFF_LABELS[q.difficulty] || 'Menengah'}</span>
                {q.competency && <span className="ua-grade-pill is-comp">{q.competency}</span>}
              </div>

              <p key={q.id} className="ua-view-enter" style={{ margin: 0, fontSize: 18, fontWeight: 600, lineHeight: '27px', color: '#000' }}>
                {q.prompt}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                {q.options.map((optText, idx) => {
                  let stateCls = '';
                  if (hasAnswered) {
                    if (idx === q.correctIndex) stateCls = 'is-correct';
                    else if (idx === selectedOpt) stateCls = 'is-wrong';
                  }
                  return (
                    <button
                      key={`${q.id}-${idx}`}
                      type="button"
                      onClick={() => handleSelectOption(idx)}
                      disabled={hasAnswered}
                      className={`ua-option-btn ${stateCls}`}
                    >
                      {optText}
                    </button>
                  );
                })}
              </div>

              {hasAnswered && (
                <div
                  className="ua-view-enter"
                  style={{
                    background: isCorrect ? '#f3faec' : '#fde8e8',
                    borderRadius: 12,
                    padding: '12px 14px',
                    fontSize: 13.5,
                    lineHeight: '20px',
                    color: '#1b1a18',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  {isCorrect ? (
                    <div>
                      <strong>Tepat sekali!</strong> {q.explanation}
                    </div>
                  ) : (
                    <>
                      <div>
                        <strong>Mengapa opsi "{q.options[selectedOpt]}" kurang tepat?</strong>{' '}
                        {chosenFeedback || 'Pilihan ini belum sesuai dengan konsep struktur atom/ikatan yang ditanyakan.'}
                      </div>
                      <div style={{ paddingTop: 6, borderTop: '1px solid rgba(158,40,40,0.18)' }}>
                        <strong>Konsep Benar ({q.options[q.correctIndex]}):</strong> {q.explanation}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <TactileAmberButton onClick={handleNextQuestion} disabled={!hasAnswered} fullWidth>
              {hearts === 0
                ? 'Lihat Hasil'
                : qIdx >= roundQuestions.length - 1
                ? 'Selesai & Lihat Skor'
                : 'Soal Selanjutnya'}
            </TactileAmberButton>
          </>
        ) : (
          <div className="ua-view-enter" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 20, flex: 1 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#000' }}>
                {hearts > 0 ? 'Pertempuran Selesai!' : 'Kesempatan Habis'}
              </h2>

              <div
                style={{
                  background: hearts > 0 ? '#f3faec' : '#fff7e6',
                  borderRadius: 20,
                  padding: 18,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 18,
                }}
              >
                <svg width="100" height="100" viewBox="0 0 108 108" aria-label={`Akurasi ${accuracyPct} persen`}>
                  <circle cx="54" cy="54" r="44" fill="none" stroke="#ffffff" strokeWidth="10" />
                  <circle
                    cx="54"
                    cy="54"
                    r="44"
                    fill="none"
                    stroke={hearts > 0 ? '#89cb3e' : '#fec233'}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={circ * (1 - accuracyPct / 100)}
                    transform="rotate(-90 54 54)"
                    style={{ transition: 'stroke-dashoffset 0.7s ease-out' }}
                  />
                  <text x="54" y="59" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1b1a18">
                    {accuracyPct}%
                  </text>
                </svg>

                <div style={{ flex: 1, minWidth: 180 }}>
                  <div style={{ fontSize: 26, fontWeight: 800, color: '#1b1a18' }}>
                    {points} Poin
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: '#474643', marginTop: 4 }}>
                    {correctCount} dari {roundQuestions.length} Benar · Combo Tertinggi x{Math.max(1, bestCombo)}
                  </div>
                </div>
              </div>

              <div className="ua-battle-summary-box">
                <div className="ua-battle-summary-sec">
                  <div className="ua-battle-summary-title">Kompetensi Dikuasai</div>
                  {masteredCompetencies.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {masteredCompetencies.map((comp) => (
                        <span key={comp} className="ua-comp-chip is-good">✓ {comp}</span>
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontSize: 13, color: '#474643' }}>Belum ada kompetensi tuntas di ronde ini.</div>
                  )}
                </div>

                <div className="ua-battle-summary-sec">
                  <div className="ua-battle-summary-title">Perlu Diulang ({missedEntries.length})</div>
                  {missedEntries.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {missedEntries.map((m) => (
                        <div key={m.id} className="ua-missed-review-item">
                          <div style={{ fontWeight: 700, color: '#9e2828', fontSize: 12.5 }}>
                            {m.competency} — Jawabanmu: {m.chosenText} (Benar: {m.correctText})
                          </div>
                          <div style={{ fontSize: 12.5, color: '#1b1a18', lineHeight: '18px' }}>
                            {m.explanation}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontSize: 13, color: '#3b6d11', fontWeight: 600 }}>
                      Sempurna! Semua kompetensi pada ronde ini terjawab tepat.
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="ua-battle-summary-actions">
              <TactileAmberButton onClick={() => startFreshRound(diffFilter, null)}>
                Main Lagi
              </TactileAmberButton>
              {missedTrackIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => startFreshRound(diffFilter, missedTrackIds)}
                  className="ua-modal-ghost-btn is-auto"
                >
                  <span className="ua-modal-ghost-inner">Latih Topik Salah</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => { SFX.click(); onGoHome(); }}
                className="ua-modal-ghost-btn is-auto"
              >
                <span className="ua-modal-ghost-inner">Kembali ke Beranda</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <aside className="ua-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#000' }}>Progress</h3>
            <span style={{ fontSize: 14, fontWeight: 800, color: '#6b4b00', background: '#ffe7b0', padding: '4px 10px', borderRadius: 20 }}>
              {points} pts
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {BATTLE_PROGRESS_TRACKS.map((tr) => {
              const st = trackStats[tr.id] || { correct: 0, wrong: 0, total: 0 };
              const done = st.correct > 0 && st.wrong === 0;
              const needsReview = st.wrong > 0;
              return (
                <div
                  key={tr.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '10px 14px',
                    borderRadius: 16,
                    background: done ? '#f3faec' : needsReview ? '#fff7e6' : '#ffffff',
                    fontSize: 14.5,
                    color: '#1b1a18',
                    transition: 'background-color 0.25s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <img
                      src={done ? FIGMA_ASSETS.checkGreenIcon : FIGMA_ASSETS.checkGrayIcon}
                      alt={done ? 'Tercapai' : needsReview ? 'Perlu diulang' : 'Belum'}
                      width={22}
                      height={22}
                    />
                    <span style={{ lineHeight: '19px' }}>{tr.label}</span>
                  </div>
                  {st.total > 0 && (
                    <span style={{ fontSize: 11.5, fontWeight: 800, color: done ? '#3b6d11' : needsReview ? '#9e2828' : '#474643', flexShrink: 0 }}>
                      {st.correct}/{st.total}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 12, borderTop: '2px solid #f3f2f2' }}>
          <MascotHead size={64} mood={mascotMood} />
          <div style={{ fontSize: 12.5, lineHeight: '18px', color: '#474643', fontWeight: 600 }}>
            {mascotMood === 'happy'
              ? 'Mantap! Pahami konsep di balik setiap jawaban benar!'
              : mascotMood === 'shocked'
              ? 'Tenang, cek alasan mengapa pilihan tadi kurang tepat di kiri!'
              : 'Baca soal dan fokus pada konsep dasarnya sebelum memilih.'}
          </div>
        </div>
      </aside>
    </div>
  );
}
