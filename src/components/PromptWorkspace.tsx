import {
  BatteryLow,
  Layers,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { HSK_LEVEL_INFO } from '../data/hskBank';
import { LANGUAGE_META } from '../types';
import type {
  GuideLanguage,
  HskLevel,
  LanguageCode,
  PromptCategory,
  PromptItem,
  ScriptVisibilitySettings,
} from '../types';
import { isTtsSupported, speakText, stopSpeaking } from '../utils/speech';

interface PromptWorkspaceProps {
  language: LanguageCode;
  guideLanguage: GuideLanguage;
  prompts: PromptItem[];
  selectedPrompt: PromptItem;
  onSelectPrompt: (prompt: PromptItem) => void;
  onAddCustomPrompt: (prompt: PromptItem) => void;
  onDeleteCustomPrompt: (id: string) => void;
  visibility: ScriptVisibilitySettings;
  lowEnergyMode: boolean;
  speechRate: number;
  onChangeSpeechRate: (rate: number) => void;
  categoryFilter: PromptCategory | 'all';
  onChangeCategoryFilter: (cat: PromptCategory | 'all') => void;
}

const CATEGORY_LABELS: Record<PromptCategory | 'all', { en: string; id: string }> = {
  all: { en: 'All', id: 'Semua' },
  'quick-starter': { en: '1-Phrase Starter', id: '1 Kalimat' },
  'micro-monologue': { en: 'Micro-Monologue', id: 'Monolog Singkat' },
  shadowing: { en: 'Shadowing', id: 'Ikuti Suara' },
  dialogue: { en: 'Mini-Dialogue', id: 'Dialog A-B' },
};

export function PromptWorkspace({
  language,
  guideLanguage,
  prompts,
  selectedPrompt,
  onSelectPrompt,
  onAddCustomPrompt,
  onDeleteCustomPrompt,
  visibility,
  lowEnergyMode,
  speechRate,
  onChangeSpeechRate,
  categoryFilter,
  onChangeCategoryFilter,
}: PromptWorkspaceProps) {
  const isId = guideLanguage === 'id';
  const [showFragments, setShowFragments] = useState(true);
  const [activeFragmentIdx, setActiveFragmentIdx] = useState<number | null>(0);
  const [isSpeakingAudio, setIsSpeakingAudio] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [hskFilter, setHskFilter] = useState<HskLevel | 'all'>('all');

  const displayPrompts = useMemo(() => {
    if (language !== 'zh' || hskFilter === 'all') return prompts;
    const filtered = prompts.filter((p) => p.hskLevel === hskFilter);
    return filtered.length > 0 ? filtered : prompts;
  }, [language, hskFilter, prompts]);

  const activePrompt = useMemo(() => {
    if (displayPrompts.some((p) => p.id === selectedPrompt.id)) {
      return selectedPrompt;
    }
    return displayPrompts[0] ?? selectedPrompt;
  }, [displayPrompts, selectedPrompt]);

  // Custom prompt form state
  const [customTitle, setCustomTitle] = useState('');
  const [customText, setCustomText] = useState('');
  const [customRomanization, setCustomRomanization] = useState('');
  const [customTranslation, setCustomTranslation] = useState('');
  const [fragContext, setFragContext] = useState('');
  const [fragCore, setFragCore] = useState('');
  const [fragDetail, setFragDetail] = useState('');

  const ttsAvailable = isTtsSupported();
  const meta = LANGUAGE_META[language];

  const handleListen = (textToSpeak: string) => {
    if (isSpeakingAudio) {
      stopSpeaking();
      setIsSpeakingAudio(false);
      return;
    }
    setAudioNotice(null);
    speakText({
      text: textToSpeak,
      language,
      rate: speechRate,
      onStart: () => setIsSpeakingAudio(true),
      onEnd: () => setIsSpeakingAudio(false),
      onError: (reason) => setAudioNotice(reason),
    });
  };

  const handleNextPrompt = () => {
    if (displayPrompts.length <= 1) return;
    const currentIndex = displayPrompts.findIndex((p) => p.id === activePrompt.id);
    const nextIndex = (currentIndex + 1) % displayPrompts.length;
    onSelectPrompt(displayPrompts[nextIndex]);
    setActiveFragmentIdx(0);
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customText.trim()) return;

    const fragments = [
      fragContext.trim()
        ? { stepLabel: 'Context', text: fragContext.trim() }
        : null,
      fragCore.trim()
        ? { stepLabel: 'Core Idea', text: fragCore.trim() }
        : null,
      fragDetail.trim()
        ? { stepLabel: 'Quick Detail', text: fragDetail.trim() }
        : null,
    ].filter((f): f is { stepLabel: string; text: string } => f !== null);

    const newPrompt: PromptItem = {
      id: `custom-${Date.now()}`,
      language,
      category: lowEnergyMode ? 'quick-starter' : 'micro-monologue',
      title: customTitle.trim() || 'Custom thought',
      promptText: customText.trim(),
      romanization: customRomanization.trim() || undefined,
      translation: customTranslation.trim() || undefined,
      fragments:
        fragments.length > 0
          ? fragments
          : [
              { stepLabel: 'Context', text: 'Start with where you are or when...' },
              { stepLabel: 'Core Idea', text: customText.trim() },
              { stepLabel: 'Quick Detail', text: 'Add one small reason or detail.' },
            ],
      isCustom: true,
    };

    onAddCustomPrompt(newPrompt);
    onSelectPrompt(newPrompt);
    setCustomTitle('');
    setCustomText('');
    setCustomRomanization('');
    setCustomTranslation('');
    setFragContext('');
    setFragCore('');
    setFragDetail('');
    setShowCustomForm(false);
  };

  const categoriesToShow: Array<PromptCategory | 'all'> = lowEnergyMode
    ? ['all', 'quick-starter', 'shadowing']
    : ['all', 'quick-starter', 'micro-monologue', 'dialogue', 'shadowing'];

  return (
    <section className="rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-white/85 dark:bg-stone-900/75 p-5 sm:p-6 shadow-2xs space-y-5">
      {lowEnergyMode && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2.5 flex items-start gap-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
          <BatteryLow className="w-4 h-4 mt-0.5 shrink-0" />
          <div>
            <span className="font-medium">
              {isId ? 'Mode Santai aktif:' : 'Cool-Down Mode active:'}
            </span>{' '}
            {isId
              ? 'Hanya menampilkan prompt 1 kalimat dan ikuti suara. Mengucap satu frasa saja sudah cukup.'
              : 'Showing gentle 1-sentence starters and shadowing prompts only. Speaking a single phrase counts.'}
          </div>
        </div>
      )}

      {/* Top controls: Category filter + New Custom Prompt */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          {categoriesToShow.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onChangeCategoryFilter(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-stone-800 text-stone-100 dark:bg-stone-200 dark:text-stone-900'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              {CATEGORY_LABELS[cat][guideLanguage]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleNextPrompt}
            disabled={displayPrompts.length <= 1}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {isId ? 'Prompt lain' : 'Next prompt'}
          </button>

          <button
            type="button"
            onClick={() => setShowCustomForm((prev) => !prev)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-teal-700/25 dark:border-teal-400/25 bg-teal-50/70 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 hover:bg-teal-100/70 dark:hover:bg-teal-900/40 transition-colors inline-flex items-center gap-1 cursor-pointer"
          >
            {showCustomForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {isId ? 'Kustom' : 'Custom'}
          </button>
        </div>
      </div>

      {/* Custom Prompt Form */}
      {showCustomForm && (
        <form
          onSubmit={handleSaveCustom}
          className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/80 dark:bg-stone-950/50 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
              Create a custom {meta.name} prompt
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Short title (optional)"
              className="px-3 py-2 rounded-lg text-sm bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            />
            {language !== 'en' && (
              <input
                type="text"
                value={customRomanization}
                onChange={(e) => setCustomRomanization(e.target.value)}
                placeholder={`${meta.romanizationLabel} (optional)`}
                className="px-3 py-2 rounded-lg text-sm bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
              />
            )}
          </div>
          <textarea
            required
            rows={2}
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder={`Write your ${meta.name} phrase or prompt...`}
            className="w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
          />
          {language !== 'en' && (
            <input
              type="text"
              value={customTranslation}
              onChange={(e) => setCustomTranslation(e.target.value)}
              placeholder="English meaning (optional)"
              className="w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            />
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={fragContext}
              onChange={(e) => setFragContext(e.target.value)}
              placeholder="Fragment 1: Context"
              className="px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            />
            <input
              type="text"
              value={fragCore}
              onChange={(e) => setFragCore(e.target.value)}
              placeholder="Fragment 2: Core Idea"
              className="px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            />
            <input
              type="text"
              value={fragDetail}
              onChange={(e) => setFragDetail(e.target.value)}
              placeholder="Fragment 3: Quick Detail"
              className="px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-stone-400 hover:bg-stone-200/60 dark:hover:bg-stone-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-teal-700 text-white hover:bg-teal-800 transition-colors cursor-pointer"
            >
              Save & Use Prompt
            </button>
          </div>
        </form>
      )}

      {/* HSK 1-6 Level Filter (Mandarin only) */}
      {language === 'zh' && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setHskFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                hskFilter === 'all'
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-stone-50 dark:bg-stone-900/50 border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400'
              }`}
            >
              {isId ? 'Semua HSK' : 'All HSK'}
            </button>
            {([1, 2, 3, 4, 5, 6] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setHskFilter(lvl)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                  hskFilter === lvl
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-stone-50 dark:bg-stone-900/50 border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:border-stone-300'
                }`}
              >
                HSK {lvl}
              </button>
            ))}
          </div>
          {hskFilter !== 'all' && (
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              <strong>HSK {hskFilter}:</strong>{' '}
              {isId ? HSK_LEVEL_INFO[hskFilter].idDesc : HSK_LEVEL_INFO[hskFilter].enDesc}
            </p>
          )}
        </div>
      )}

      {/* Prompt Picker Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {displayPrompts.map((item) => {
          const active = item.id === activePrompt.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectPrompt(item);
                setActiveFragmentIdx(0);
              }}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                active
                  ? 'bg-teal-700/10 dark:bg-teal-400/10 border-teal-700/30 dark:border-teal-400/30 text-teal-900 dark:text-teal-200'
                  : 'bg-stone-50 dark:bg-stone-800/50 border-stone-200/80 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:border-stone-300 dark:hover:border-stone-700'
              }`}
            >
              {item.isCustom ? `★ ${item.title}` : item.title}
            </button>
          );
        })}
      </div>

      {/* Main Prompt Card */}
      <div className="rounded-2xl bg-stone-50/90 dark:bg-stone-950/60 border border-stone-200/80 dark:border-stone-800 p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-block text-[11px] font-medium uppercase tracking-wider text-teal-700 dark:text-teal-400">
                {CATEGORY_LABELS[activePrompt.category][guideLanguage]}
              </span>
              {activePrompt.hskLevel && (
                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-teal-700/10 dark:bg-teal-400/10 text-teal-800 dark:text-teal-300">
                  HSK {activePrompt.hskLevel}
                </span>
              )}
            </div>
            <h2 className="text-sm font-medium text-stone-500 dark:text-stone-400">
              {isId ? (activePrompt.titleId ?? activePrompt.title) : activePrompt.title}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {activePrompt.isCustom && (
              <button
                type="button"
                onClick={() => onDeleteCustomPrompt(activePrompt.id)}
                title="Delete custom prompt"
                className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}

            {ttsAvailable && (
              <div className="flex items-center gap-1 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => handleListen(activePrompt.promptText)}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isSpeakingAudio ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                      {isId ? 'Berhenti' : 'Stop'}
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                      {isId ? 'Dengar' : 'Listen'}
                    </>
                  )}
                </button>
                <select
                  aria-label="Playback speed"
                  value={speechRate}
                  onChange={(e) => onChangeSpeechRate(Number(e.target.value))}
                  className="text-[11px] bg-transparent text-stone-500 dark:text-stone-400 pr-1 focus:outline-none cursor-pointer"
                >
                  <option value={0.75}>0.75x</option>
                  <option value={0.9}>0.9x</option>
                  <option value={1}>1.0x</option>
                </select>
              </div>
            )}
          </div>
        </div>

        <p className="text-xl sm:text-2xl font-medium leading-relaxed text-stone-900 dark:text-stone-100">
          {activePrompt.promptText}
        </p>

        {visibility.showRomanization && activePrompt.romanization && (
          <p className="text-sm sm:text-base text-teal-800 dark:text-teal-300/90 font-normal">
            {activePrompt.romanization}
          </p>
        )}

        {visibility.showTranslation && (activePrompt.translationId || activePrompt.translation) && (
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {isId
              ? (activePrompt.translationId ?? activePrompt.translation)
              : activePrompt.translation}
          </p>
        )}

        {activePrompt.dialogueLines && activePrompt.dialogueLines.length > 0 && (
          <div className="pt-2 space-y-2">
            {activePrompt.dialogueLines.map((line, i) => (
              <div
                key={`dlg-${i}`}
                className={`rounded-xl p-3 border text-sm ${
                  line.speaker === 'A'
                    ? 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800'
                    : 'bg-teal-50/60 dark:bg-teal-950/30 border-teal-600/25 dark:border-teal-400/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                    {line.speaker === 'A'
                      ? isId
                        ? 'A · Dengarkan Pertanyaan'
                        : 'A · Listen'
                      : isId
                        ? 'B · Giliranmu Menjawab'
                        : 'B · Your Reply'}
                  </span>
                  {ttsAvailable && (
                    <button
                      type="button"
                      onClick={() => handleListen(line.text)}
                      className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 hover:bg-stone-200 dark:hover:bg-stone-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3 h-3" />
                      {isId ? 'Dengar' : 'Listen'}
                    </button>
                  )}
                </div>
                <p className="font-medium text-stone-900 dark:text-stone-100">{line.text}</p>
                {visibility.showRomanization && line.romanization && (
                  <p className="text-xs text-teal-800 dark:text-teal-300/90 mt-0.5">
                    {line.romanization}
                  </p>
                )}
                {visibility.showTranslation && (line.translationId || line.translation) && (
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    {isId ? (line.translationId ?? line.translation) : line.translation}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {visibility.showScriptTip && (activePrompt.scriptNoteId || activePrompt.scriptNote) && (
          <div className="pt-2 border-t border-stone-200/70 dark:border-stone-800/80 flex items-start gap-2 text-xs text-stone-500 dark:text-stone-400">
            <Sparkles className="w-3.5 h-3.5 mt-0.5 shrink-0 text-teal-600 dark:text-teal-400" />
            <span>
              {isId
                ? (activePrompt.scriptNoteId ?? activePrompt.scriptNote)
                : activePrompt.scriptNote}
            </span>
          </div>
        )}

        {audioNotice && (
          <div className="rounded-lg bg-amber-500/10 border border-amber-500/25 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
            {audioNotice}
          </div>
        )}
      </div>

      {/* Fragment-First Helper */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowFragments((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
            {isId
              ? 'Bantu Per Potong (satu bagian kecil dulu)'
              : 'Fragment-First Helper (one small piece at a time)'}
            <span className="text-[11px] text-stone-400 dark:text-stone-500">
              {showFragments
                ? isId
                  ? '— Sembunyikan'
                  : '— Hide'
                : isId
                  ? '— Tampilkan'
                  : '— Show'}
            </span>
          </button>
        </div>

        {showFragments && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {activePrompt.fragments.map((frag, index) => {
              const isFocused = activeFragmentIdx === index;
              return (
                <div
                  key={`${activePrompt.id}-frag-${index}`}
                  onClick={() => setActiveFragmentIdx(isFocused ? null : index)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveFragmentIdx(isFocused ? null : index);
                    }
                  }}
                  className={`rounded-xl p-3 border text-left transition-all cursor-pointer ${
                    isFocused
                      ? 'bg-teal-50/70 dark:bg-teal-950/30 border-teal-600/35 dark:border-teal-400/35'
                      : 'bg-stone-50/60 dark:bg-stone-900/50 border-stone-200/80 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                      {index + 1}. {isId ? (frag.stepLabelId ?? frag.stepLabel) : frag.stepLabel}
                    </span>
                    {ttsAvailable && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setAudioNotice(null);
                          speakText({
                            text: frag.text,
                            language,
                            rate: speechRate,
                            onError: (reason) => setAudioNotice(reason),
                          });
                        }}
                        title="Listen to this fragment"
                        aria-label={`Listen to ${frag.stepLabel}`}
                        className="p-1 rounded-md text-stone-400 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-white/80 dark:hover:bg-stone-800 cursor-pointer"
                      >
                        <Volume2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm font-medium text-stone-800 dark:text-stone-200">
                    {frag.text}
                  </p>
                  {visibility.showRomanization && frag.romanization && (
                    <p className="text-xs text-teal-800/80 dark:text-teal-300/80 mt-1">
                      {frag.romanization}
                    </p>
                  )}
                  {visibility.showTranslation && (frag.translationId || frag.translation) && (
                    <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                      {isId ? (frag.translationId ?? frag.translation) : frag.translation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
