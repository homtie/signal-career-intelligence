import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Play,
  Pause,
  RotateCcw,
  Star,
  Eye,
  EyeOff,
  Trash2,
  X,
  Clock,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PracticeStatus, QuestionDifficulty, QuestionType } from '../types';

export const InterviewLabPage: React.FC = () => {
  const { state, addQuestion, updateQuestion, deleteQuestion, logPracticeSession, showToast } =
    useApp();

  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [activeQuestionId, setActiveQuestionId] = useState<string>(state.questions[0]?.id || '');
  const [revealedGuides, setRevealedGuides] = useState<Record<string, boolean>>({});
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Stopwatch state
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Self-evaluation session note
  const [sessionNote, setSessionNote] = useState('');

  // Custom question modal state
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newCategory, setNewCategory] = useState('Deep Learning Theory');
  const [newType, setNewType] = useState<QuestionType>('technical');
  const [newDifficulty, setNewDifficulty] = useState<QuestionDifficulty>('Intermediate');
  const [newSituation, setNewSituation] = useState('');
  const [newTask, setNewTask] = useState('');
  const [newAction, setNewAction] = useState('');
  const [newResult, setNewResult] = useState('');
  const [newTradeoffs, setNewTradeoffs] = useState('');
  const [newPitfalls, setNewPitfalls] = useState('');
  const [newGuidance, setNewGuidance] = useState('');

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isTimerRunning) {
      interval = setInterval(() => setSecondsElapsed((sec) => sec + 1), 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning]);

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const filteredQuestions = state.questions.filter((q) => {
    const s = search.toLowerCase();
    const matchesSearch =
      q.question.toLowerCase().includes(s) ||
      q.roleCategory.toLowerCase().includes(s) ||
      q.relatedSkills.some((sk) => sk.toLowerCase().includes(s));
    const matchesType = selectedType === 'All' || q.type === selectedType;
    const matchesDiff = selectedDifficulty === 'All' || q.difficulty === selectedDifficulty;
    const matchesStatus = selectedStatus === 'All' || q.status === selectedStatus;
    return matchesSearch && matchesType && matchesDiff && matchesStatus;
  });

  const activeQuestion =
    state.questions.find((q) => q.id === activeQuestionId) || state.questions[0];

  const handleUpdateRubric = (
    questionId: string,
    field: 'clarity' | 'technicalDepth' | 'tradeoffs',
    value: number
  ) => {
    const current = activeQuestion?.rubric || { clarity: 3, technicalDepth: 3, tradeoffs: 3 };
    const nextRubric = { ...current, [field]: value };
    const avgScore = Math.round(
      (nextRubric.clarity + nextRubric.technicalDepth + nextRubric.tradeoffs) / 3
    );
    updateQuestion(questionId, { rubric: nextRubric, rating: avgScore });
  };

  const handleLogSession = () => {
    if (!activeQuestion) return;
    const rubric = activeQuestion.rubric || { clarity: 3, technicalDepth: 3, tradeoffs: 3 };
    const selfScore =
      activeQuestion.rating ||
      Math.round((rubric.clarity + rubric.technicalDepth + rubric.tradeoffs) / 3);

    logPracticeSession(activeQuestion.id, {
      date: new Date().toISOString().split('T')[0],
      durationSeconds: Math.max(15, secondsElapsed),
      selfScore,
      note: sessionNote.trim() || undefined,
    });
    setIsTimerRunning(false);
    setSecondsElapsed(0);
    setSessionNote('');
  };

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;

    addQuestion({
      question: newQuestionText.trim(),
      roleCategory: newCategory.trim() || 'AI Engineering',
      type: newType,
      difficulty: newDifficulty,
      relatedSkills: ['Deep Learning & Optimization Foundations'],
      starFramework: {
        situation: newSituation.trim() || 'Engineering context and constraints.',
        task: newTask.trim() || 'Core technical or collaboration objective.',
        action: newAction.trim() || 'Key architectural or implementation decisions.',
        result: newResult.trim() || 'Observed verification or outcome.',
        engineeringTradeoffs: newTradeoffs.trim() || undefined,
        pitfallsToAvoid: newPitfalls.trim() || undefined,
      },
      answerGuidance: newGuidance.trim() || 'Structure your reasoning clearly before diving into specifics.',
      status: 'saved',
    });

    setIsModalOpen(false);
    setNewQuestionText('');
    setNewSituation('');
    setNewTask('');
    setNewAction('');
    setNewResult('');
    setNewTradeoffs('');
    setNewPitfalls('');
    setNewGuidance('');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-hairline">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-rose-400 mb-1.5">
            Timed Self-Practice & Review
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink-primary">Interview Lab</h1>
          <p className="text-sm text-ink-secondary mt-1 max-w-2xl">
            Rehearse technical, system design, and behavioral prompts with a timer, draft structured notes, score yourself against a clear rubric, and log practice history.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-rose-500 hover:bg-rose-400 text-plum-950 font-semibold text-xs self-start sm:self-end transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Question</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Question Bank (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="surface-base rounded-xl p-3.5 space-y-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search prompts or topics..."
                className="w-full pl-8 pr-3 py-1.5 rounded-md bg-plum-900 border border-hairline text-xs text-ink-primary focus:outline-none focus:border-rose-400"
              />
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-2 py-1.5 rounded-md bg-plum-900 border border-hairline text-ink-secondary"
              >
                <option value="All">All Types</option>
                <option value="technical">Technical</option>
                <option value="system_design">System Design</option>
                <option value="behavioural">Behavioral</option>
                <option value="scenario">Scenario</option>
              </select>

              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="px-2 py-1.5 rounded-md bg-plum-900 border border-hairline text-ink-secondary"
              >
                <option value="All">All Levels</option>
                <option value="Foundational">Foundational</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-2 py-1.5 rounded-md bg-plum-900 border border-hairline text-ink-secondary"
              >
                <option value="All">All Status</option>
                <option value="saved">Saved</option>
                <option value="practicing">Practicing</option>
                <option value="mastered">Mastered</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 max-h-[680px] overflow-y-auto pr-1">
            {filteredQuestions.length === 0 ? (
              <div className="surface-base rounded-xl p-8 text-center text-xs text-ink-muted">
                No questions match the current filters.
              </div>
            ) : (
              filteredQuestions.map((q) => {
                const isActive = activeQuestion?.id === q.id;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setActiveQuestionId(q.id);
                      setIsTimerRunning(false);
                      setSecondsElapsed(0);
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors space-y-1.5 ${
                      isActive
                        ? 'surface-elevated border-rose-400/45'
                        : 'surface-base hover:border-hairline-strong'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-ink-muted">
                      <span className="truncate">{q.roleCategory}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded border capitalize shrink-0 ${
                          q.status === 'mastered'
                            ? 'text-sage-400 border-sage-400/30 bg-plum-900'
                            : q.status === 'practicing'
                            ? 'text-ochre-400 border-ochre-400/30 bg-plum-900'
                            : 'text-ink-muted border-hairline bg-plum-900'
                        }`}
                      >
                        {q.status}
                      </span>
                    </div>

                    <div className="text-xs font-medium text-ink-primary leading-snug line-clamp-3">
                      {q.question}
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono text-ink-muted pt-0.5">
                      <span>{q.difficulty}</span>
                      <span>{q.practiceHistory?.length || 0} sessions</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Practice Workspace (8 cols) */}
        <div className="lg:col-span-8">
          {activeQuestion ? (
            <div className="surface-base rounded-xl p-6 space-y-6">
              {/* Prompt Header & Stopwatch */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-hairline">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                  <span className="px-2 py-0.5 rounded bg-plum-850 text-rose-300 border border-hairline-strong uppercase">
                    {activeQuestion.type.replace('_', ' ')}
                  </span>
                  <span className="text-ink-muted">
                    {activeQuestion.difficulty} · {activeQuestion.roleCategory}
                  </span>
                </div>

                {/* Stopwatch */}
                <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-plum-900 border border-hairline self-start sm:self-center">
                  <Clock className="w-3.5 h-3.5 text-ink-muted" />
                  <span className="font-mono text-sm font-semibold text-ink-primary min-w-[48px]">
                    {formatTimer(secondsElapsed)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsTimerRunning(!isTimerRunning)}
                    className="p-1 rounded hover:bg-plum-800 text-ink-secondary hover:text-ink-primary"
                    title={isTimerRunning ? 'Pause timer' : 'Start timer'}
                  >
                    {isTimerRunning ? (
                      <Pause className="w-3.5 h-3.5 text-rose-400" />
                    ) : (
                      <Play className="w-3.5 h-3.5 text-sage-400" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsTimerRunning(false);
                      setSecondsElapsed(0);
                    }}
                    className="p-1 rounded hover:bg-plum-800 text-ink-muted hover:text-ink-primary"
                    title="Reset timer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Question Prompt */}
              <div className="space-y-2.5">
                <h2 className="font-editorial text-2xl sm:text-[26px] text-ink-primary leading-snug">
                  {activeQuestion.question}
                </h2>
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeQuestion.relatedSkills.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-plum-900 text-lavender-300 border border-hairline"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Answer Workspace */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-mono uppercase text-ink-muted">
                    Answer Workspace & Outline
                  </label>
                  <span className="text-[11px] text-ink-muted">Saved locally as you type</span>
                </div>
                <textarea
                  rows={6}
                  value={activeQuestion.userNotes || ''}
                  onChange={(e) =>
                    updateQuestion(activeQuestion.id, { userNotes: e.target.value })
                  }
                  placeholder="Draft your explanation, outline key equations/tradeoffs, or structure Situation → Task → Action → Result..."
                  className="w-full p-3.5 rounded-lg bg-plum-900 border border-hairline text-xs text-ink-primary focus:outline-none focus:border-rose-400 leading-relaxed"
                />
              </div>

              {/* Collapsible Reference Study Guide */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() =>
                    setRevealedGuides((prev) => ({
                      ...prev,
                      [activeQuestion.id]: !prev[activeQuestion.id],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-300 hover:text-rose-200"
                >
                  {revealedGuides[activeQuestion.id] ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide Reference Study Guide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Reveal Reference Study Guide (STAR / Key Points)</span>
                    </>
                  )}
                </button>

                {revealedGuides[activeQuestion.id] && (
                  <div className="p-4 rounded-lg bg-plum-900/90 border border-hairline space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="font-mono text-[10px] uppercase text-rose-400 block">
                          Situation / Context
                        </span>
                        <p className="text-ink-secondary mt-0.5 leading-relaxed">
                          {activeQuestion.starFramework.situation}
                        </p>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] uppercase text-lavender-300 block">
                          Task / Objective
                        </span>
                        <p className="text-ink-secondary mt-0.5 leading-relaxed">
                          {activeQuestion.starFramework.task}
                        </p>
                      </div>
                    </div>

                    <div>
                      <span className="font-mono text-[10px] uppercase text-sage-400 block">
                        Key Technical / Action Points
                      </span>
                      <p className="text-ink-secondary mt-0.5 leading-relaxed">
                        {activeQuestion.starFramework.action}
                      </p>
                    </div>

                    <div>
                      <span className="font-mono text-[10px] uppercase text-ochre-400 block">
                        Expected Outcome
                      </span>
                      <p className="text-ink-secondary mt-0.5 leading-relaxed">
                        {activeQuestion.starFramework.result}
                      </p>
                    </div>

                    {(activeQuestion.starFramework.engineeringTradeoffs ||
                      activeQuestion.starFramework.pitfallsToAvoid) && (
                      <div className="pt-2.5 border-t border-hairline grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeQuestion.starFramework.engineeringTradeoffs && (
                          <div>
                            <span className="font-mono text-[10px] uppercase text-lavender-300 block">
                              Tradeoffs to Discuss
                            </span>
                            <p className="text-ink-secondary mt-0.5">
                              {activeQuestion.starFramework.engineeringTradeoffs}
                            </p>
                          </div>
                        )}
                        {activeQuestion.starFramework.pitfallsToAvoid && (
                          <div>
                            <span className="font-mono text-[10px] uppercase text-rose-400 block">
                              Common Pitfalls
                            </span>
                            <p className="text-ink-secondary mt-0.5">
                              {activeQuestion.starFramework.pitfallsToAvoid}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Structured Self-Evaluation Rubric & Session Logging */}
              <div className="p-4 rounded-lg bg-plum-900/70 border border-hairline space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-semibold text-ink-primary">
                      Structured Self-Evaluation
                    </h3>
                    <p className="text-[11px] text-ink-muted">
                      Honest self-review after practicing (stored locally).
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    {(['saved', 'practicing', 'mastered'] as PracticeStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateQuestion(activeQuestion.id, { status: st })}
                        className={`px-2.5 py-1 rounded text-[11px] font-mono capitalize border transition-colors ${
                          activeQuestion.status === st
                            ? 'bg-rose-500 text-plum-950 border-rose-400 font-semibold'
                            : 'bg-plum-850 text-ink-muted border-hairline hover:text-ink-primary'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  {(
                    [
                      { key: 'clarity', label: 'Clarity & Structure' },
                      { key: 'technicalDepth', label: 'Technical Depth' },
                      { key: 'tradeoffs', label: 'Tradeoffs & Edge Cases' },
                    ] as const
                  ).map((crit) => {
                    const val = activeQuestion.rubric?.[crit.key] || 3;
                    return (
                      <div key={crit.key} className="space-y-1">
                        <div className="flex justify-between text-[11px] text-ink-secondary">
                          <span>{crit.label}</span>
                          <span className="font-mono text-rose-300">{val}/5</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((score) => (
                            <button
                              key={score}
                              type="button"
                              onClick={() =>
                                handleUpdateRubric(activeQuestion.id, crit.key, score)
                              }
                              className="p-0.5"
                            >
                              <Star
                                className={`w-3.5 h-3.5 ${
                                  score <= val
                                    ? 'text-ochre-400 fill-ochre-400'
                                    : 'text-plum-700'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-hairline">
                  <input
                    type="text"
                    value={sessionNote}
                    onChange={(e) => setSessionNote(e.target.value)}
                    placeholder="Short reflection on this run (what went well / what to tighten)..."
                    className="flex-1 px-3 py-1.5 rounded-md bg-plum-950/60 border border-hairline text-xs text-ink-primary focus:outline-none focus:border-rose-400"
                  />
                  <button
                    type="button"
                    onClick={handleLogSession}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-md bg-plum-800 hover:bg-plum-750 border border-hairline-strong text-xs font-medium text-ink-primary shrink-0"
                  >
                    <Check className="w-3.5 h-3.5 text-sage-400" />
                    <span>Log Practice Session ({formatTimer(secondsElapsed)})</span>
                  </button>
                </div>
              </div>

              {/* Practice History */}
              <div className="pt-2 border-t border-hairline flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="text-[11px] font-mono uppercase text-ink-muted">
                    Practice History ({activeQuestion.practiceHistory?.length || 0})
                  </div>
                  {!activeQuestion.practiceHistory ||
                  activeQuestion.practiceHistory.length === 0 ? (
                    <p className="text-xs text-ink-muted">
                      No practice runs logged yet for this prompt.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {activeQuestion.practiceHistory.slice(0, 4).map((sess) => (
                        <div
                          key={sess.id}
                          className="flex flex-wrap items-center justify-between gap-2 text-xs px-3 py-2 rounded-md bg-plum-900/50 border border-hairline"
                        >
                          <div className="text-ink-secondary">
                            <span className="font-mono text-[11px] text-ink-muted mr-2">
                              {sess.date}
                            </span>
                            {sess.note || 'Completed timed self-practice'}
                          </div>
                          <div className="font-mono text-[11px] text-rose-300 shrink-0">
                            {formatTimer(sess.durationSeconds)} · {sess.selfScore}/5
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {state.questions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      deleteQuestion(activeQuestion.id);
                      setActiveQuestionId(
                        state.questions.find((q) => q.id !== activeQuestion.id)?.id || ''
                      );
                    }}
                    className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-rose-400 self-end sm:self-start"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Prompt</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="surface-base rounded-xl p-12 text-center text-xs text-ink-muted">
              Select a question from the list or add a custom prompt.
            </div>
          )}
        </div>
      </div>

      {/* Add Question Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-plum-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-lg surface-elevated rounded-xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-ink-muted hover:text-ink-primary"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-2xl text-ink-primary mb-1">Add Practice Question</h3>
            <p className="text-xs text-ink-muted mb-4">
              Save a technical, architecture, or behavioral prompt for timed rehearsal.
            </p>

            <form onSubmit={handleCreateQuestion} className="space-y-3 text-xs">
              <div>
                <label className="block font-mono text-ink-secondary mb-1">Question Prompt</label>
                <textarea
                  rows={2}
                  required
                  value={newQuestionText}
                  onChange={(e) => setNewQuestionText(e.target.value)}
                  placeholder="e.g. Explain how patch embeddings work in Vision Transformers..."
                  className="w-full p-2.5 rounded-md bg-plum-900 border border-hairline text-ink-primary focus:outline-none focus:border-rose-400"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as QuestionType)}
                    className="w-full px-2 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                  >
                    <option value="technical">Technical</option>
                    <option value="system_design">System Design</option>
                    <option value="behavioural">Behavioral</option>
                    <option value="scenario">Scenario</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">Difficulty</label>
                  <select
                    value={newDifficulty}
                    onChange={(e) => setNewDifficulty(e.target.value as QuestionDifficulty)}
                    className="w-full px-2 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                  >
                    <option value="Foundational">Foundational</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-ink-secondary mb-1">Topic</label>
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-2 py-2 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-hairline">
                <span className="font-mono text-[11px] uppercase text-ink-muted block">
                  Reference Guide (Optional)
                </span>
                <input
                  type="text"
                  value={newSituation}
                  onChange={(e) => setNewSituation(e.target.value)}
                  placeholder="Context / Situation"
                  className="w-full px-3 py-1.5 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                />
                <input
                  type="text"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="Objective / Task"
                  className="w-full px-3 py-1.5 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                />
                <input
                  type="text"
                  value={newAction}
                  onChange={(e) => setNewAction(e.target.value)}
                  placeholder="Core technical points / Action"
                  className="w-full px-3 py-1.5 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                />
                <input
                  type="text"
                  value={newResult}
                  onChange={(e) => setNewResult(e.target.value)}
                  placeholder="Expected Result / Summary"
                  className="w-full px-3 py-1.5 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                />
                <input
                  type="text"
                  value={newTradeoffs}
                  onChange={(e) => setNewTradeoffs(e.target.value)}
                  placeholder="Tradeoffs to discuss (optional)"
                  className="w-full px-3 py-1.5 rounded-md bg-plum-900 border border-hairline text-ink-primary"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-2 rounded-md text-ink-muted hover:text-ink-primary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-rose-500 hover:bg-rose-400 text-plum-950 font-semibold"
                >
                  Save Prompt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
