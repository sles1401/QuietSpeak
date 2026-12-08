import {
  BookOpen,
  Check,
  Mic,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { HSK_LEVEL_INFO } from '../data/hskBank';
import { LANGUAGE_META } from '../types';
import type {
  GuideLanguage,
  HskLevel,
  LanguageCode,
  ScriptVisibilitySettings,
  ScriptWordItem,
  ScriptWordKind,
  WordTopic,
} from '../types';
import { isTtsSupported, speakText } from '../utils/speech';
import { ScriptAssemblerCard } from './ScriptAssemblerCard';

interface ScriptAndWordLabProps {
  language: LanguageCode;
  guideLanguage: GuideLanguage;
  items: ScriptWordItem[];
  familiarIds: string[];
  onToggleFamiliar: (id: string) => void;
  onAddCustomWord: (item: ScriptWordItem) => void;
  onDeleteCustomWord: (id: string) => void;
  onPracticeItem: (item: ScriptWordItem) => void;
  visibility: ScriptVisibilitySettings;
  speechRate: number;
}

type LabFilter = 'all' | 'character' | 'word' | 'familiar';

const TOPIC_LABELS: Record<WordTopic | 'all', { en: string; id: string }> = {
  all: { en: 'All Topics', id: 'Semua Topik' },
  basics: { en: 'Basics', id: 'Dasar' },
  intro: { en: 'Intro', id: 'Perkenalan' },
  numbers: { en: 'Numbers & Days', id: 'Angka & Hari' },
  family: { en: 'Family', id: 'Keluarga' },
  'work-places': { en: 'Work & Places', id: 'Kerja & Tempat' },
  'routine-time': { en: 'Routine & Time', id: 'Waktu & Rutinitas' },
  daily: { en: 'Daily & Feelings', id: 'Sehari-hari' },
};

export function ScriptAndWordLab({
  language,
  guideLanguage,
  items,
  familiarIds,
  onToggleFamiliar,
  onAddCustomWord,
  onDeleteCustomWord,
  onPracticeItem,
  visibility,
  speechRate,
}: ScriptAndWordLabProps) {
  const isId = guideLanguage === 'id';
  const [filter, setFilter] = useState<LabFilter>('all');
  const [topicFilter, setTopicFilter] = useState<WordTopic | 'all'>('all');
  const [hskFilter, setHskFilter] = useState<HskLevel | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Add form state
  const [newKind, setNewKind] = useState<ScriptWordKind>(
    language === 'en' ? 'word' : 'character'
  );
  const [newText, setNewText] = useState('');
  const [newRomanization, setNewRomanization] = useState('');
  const [newMeaning, setNewMeaning] = useState('');
  const [newExample, setNewExample] = useState('');
  const [newNote, setNewNote] = useState('');

  const ttsAvailable = isTtsSupported();
  const meta = LANGUAGE_META[language];
  const familiarSet = useMemo(() => new Set(familiarIds), [familiarIds]);

  const languageItems = useMemo(
    () => items.filter((item) => item.language === language),
    [items, language]
  );

  const availableTopics = useMemo(() => {
    const present = new Set<WordTopic>();
    languageItems.forEach((item) => {
      if (item.topic) present.add(item.topic);
    });
    const ordered: WordTopic[] = [
      'basics',
      'intro',
      'numbers',
      'family',
      'work-places',
      'routine-time',
      'daily',
    ];
    return ['all' as const, ...ordered.filter((t) => present.has(t))];
  }, [languageItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return languageItems.filter((item) => {
      if (filter === 'character' && item.kind !== 'character') return false;
      if (filter === 'word' && item.kind !== 'word') return false;
      if (filter === 'familiar' && !familiarSet.has(item.id)) return false;
      if (topicFilter !== 'all' && item.topic !== topicFilter) return false;
      if (language === 'zh' && hskFilter !== 'all' && item.hskLevel !== hskFilter) return false;
      if (!q) return true;
      return (
        item.text.toLowerCase().includes(q) ||
        (item.romanization?.toLowerCase().includes(q) ?? false) ||
        item.meaning.toLowerCase().includes(q) ||
        (item.meaningId?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [languageItems, filter, topicFilter, hskFilter, language, searchQuery, familiarSet]);

  const familiarCount = useMemo(
    () => languageItems.filter((item) => familiarSet.has(item.id)).length,
    [languageItems, familiarSet]
  );

  const charCount = useMemo(
    () => languageItems.filter((item) => item.kind === 'character').length,
    [languageItems]
  );

  const wordCount = useMemo(
    () => languageItems.filter((item) => item.kind === 'word').length,
    [languageItems]
  );

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim() || !newMeaning.trim()) return;

    const created: ScriptWordItem = {
      id: `custom-word-${Date.now()}`,
      language,
      kind: language === 'en' ? 'word' : newKind,
      text: newText.trim(),
      romanization: newRomanization.trim() || undefined,
      meaning: newMeaning.trim(),
      example: newExample.trim() || undefined,
      note: newNote.trim() || undefined,
      isCustom: true,
    };

    onAddCustomWord(created);
    setNewText('');
    setNewRomanization('');
    setNewMeaning('');
    setNewExample('');
    setNewNote('');
    setShowAddForm(false);
  };

  const filterTabs: Array<{ id: LabFilter; label: string }> =
    language === 'en'
      ? [
          { id: 'all', label: isId ? `Semua Kata (${languageItems.length})` : `All Words (${languageItems.length})` },
          { id: 'familiar', label: isId ? `Akrab (${familiarCount})` : `Familiar (${familiarCount})` },
        ]
      : [
          { id: 'all', label: isId ? `Semua (${languageItems.length})` : `All (${languageItems.length})` },
          {
            id: 'character',
            label:
              language === 'zh'
                ? isId
                  ? `Karakter 汉字 (${charCount})`
                  : `Characters 汉字 (${charCount})`
                : `Hangul 자모 (${charCount})`,
          },
          { id: 'word', label: isId ? `Kata (${wordCount})` : `Words (${wordCount})` },
          { id: 'familiar', label: isId ? `Akrab (${familiarCount})` : `Familiar (${familiarCount})` },
        ];

  return (
    <section className="rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-white/85 dark:bg-stone-900/75 p-5 sm:p-6 shadow-2xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            {isId
              ? language === 'en'
                ? 'Kata & Frasa Sehari-hari (Inggris)'
                : language === 'zh'
                  ? 'Karakter & Kata Mandarin'
                  : 'Huruf Hangul & Kata Korea'
              : language === 'en'
                ? 'English Words & Natural Chunks'
                : language === 'zh'
                  ? 'Mandarin Characters & Words'
                  : 'Korean Hangul & Words'}
          </h2>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            {isId
              ? 'Dengarkan, pahami pelan-pelan, atau tekan "Ucapkan ini" untuk langsung latihan bicara.'
              : 'Listen, get familiar at your own pace, or tap "Say this" to bring any item into Speaking Practice.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setNewKind(language === 'en' ? 'word' : 'character');
            setShowAddForm((prev) => !prev);
          }}
          className="self-start sm:self-auto px-3 py-1.5 rounded-xl text-xs font-medium border border-teal-700/25 dark:border-teal-400/25 bg-teal-50/70 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 hover:bg-teal-100/70 dark:hover:bg-teal-900/40 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
        >
          {showAddForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          {isId
            ? language === 'en'
              ? 'Tambah Kata'
              : 'Tambah Huruf / Kata'
            : language === 'en'
              ? 'Add Word'
              : 'Add Character / Word'}
        </button>
      </div>

      {/* Add Custom Character / Word Form */}
      {showAddForm && (
        <form
          onSubmit={handleSaveCustom}
          className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/80 dark:bg-stone-950/50 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
              Add to your {meta.name} bank
            </h3>
            {language !== 'en' && (
              <div className="flex items-center gap-1 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => setNewKind('character')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    newKind === 'character'
                      ? 'bg-teal-700 text-white'
                      : 'text-stone-600 dark:text-stone-400'
                  }`}
                >
                  Character
                </button>
                <button
                  type="button"
                  onClick={() => setNewKind('word')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    newKind === 'word'
                      ? 'bg-teal-700 text-white'
                      : 'text-stone-600 dark:text-stone-400'
                  }`}
                >
                  Word
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              required
              type="text"
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder={
                language === 'zh'
                  ? 'Hanzi (e.g., 安静)'
                  : language === 'ko'
                    ? 'Hangul (e.g., 고요하다)'
                    : 'Word or chunk (e.g., settle down)'
              }
              className="px-3 py-2 rounded-lg text-sm bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            />
            <input
              type="text"
              value={newRomanization}
              onChange={(e) => setNewRomanization(e.target.value)}
              placeholder={`${meta.romanizationLabel} (optional)`}
              className="px-3 py-2 rounded-lg text-sm bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            />
            <input
              required
              type="text"
              value={newMeaning}
              onChange={(e) => setNewMeaning(e.target.value)}
              placeholder="Meaning"
              className="px-3 py-2 rounded-lg text-sm bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={newExample}
              onChange={(e) => setNewExample(e.target.value)}
              placeholder="Short example phrase (optional)"
              className="px-3 py-2 rounded-lg text-xs bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            />
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Tone / pronunciation note (optional)"
              className="px-3 py-2 rounded-lg text-xs bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-stone-400 hover:bg-stone-200/60 dark:hover:bg-stone-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-teal-700 text-white hover:bg-teal-800 transition-colors cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Bar */}
      <ScriptAssemblerCard
        language={language}
        guideLanguage={guideLanguage}
        speechRate={speechRate}
        onAudioError={(reason) => setAudioNotice(reason)}
      />

      {audioNotice && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2">
          <span>{audioNotice}</span>
          <button
            type="button"
            onClick={() => setAudioNotice(null)}
            className="text-amber-700 dark:text-amber-300 hover:underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-stone-800 text-stone-100 dark:bg-stone-200 dark:text-stone-900'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isId ? 'Cari kata atau arti...' : 'Filter by text or meaning...'}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
          />
        </div>
      </div>

      {/* HSK 1-6 Filter (Mandarin only) */}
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

      {/* Topic Filter Pills */}
      {availableTopics.length > 2 && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {availableTopics.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTopicFilter(t)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                topicFilter === t
                  ? 'bg-teal-700/15 dark:bg-teal-400/15 border-teal-700/30 dark:border-teal-400/30 text-teal-900 dark:text-teal-200'
                  : 'bg-stone-50 dark:bg-stone-900/50 border-stone-200/80 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              {TOPIC_LABELS[t][guideLanguage]}
            </button>
          ))}
        </div>
      )}

      {/* Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-200 dark:border-stone-800 p-8 text-center text-sm text-stone-500 dark:text-stone-400">
          No matching items here yet. Try clearing the filter or adding your own.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredItems.map((item) => {
            const isFamiliar = familiarSet.has(item.id);
            return (
              <article
                key={item.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                  isFamiliar
                    ? 'bg-teal-50/40 dark:bg-teal-950/20 border-teal-600/25 dark:border-teal-400/25'
                    : 'bg-stone-50/80 dark:bg-stone-950/55 border-stone-200/80 dark:border-stone-800'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <span
                        className={`font-semibold text-stone-900 dark:text-stone-100 ${
                          item.kind === 'character' ? 'text-3xl' : 'text-xl sm:text-2xl'
                        }`}
                      >
                        {item.text}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-medium uppercase tracking-wider bg-stone-200/70 dark:bg-stone-800 text-stone-600 dark:text-stone-400">
                        {item.kind === 'character'
                          ? language === 'ko'
                            ? 'Hangul'
                            : 'Character'
                          : 'Word'}
                      </span>
                      {item.hskLevel && (
                        <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-teal-700/10 dark:bg-teal-400/10 text-teal-800 dark:text-teal-300">
                          HSK {item.hskLevel}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      {item.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomWord(item.id)}
                          title="Delete custom item"
                          className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-stone-200/60 dark:hover:bg-stone-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {ttsAvailable && (
                        <button
                          type="button"
                          onClick={() => {
                            setAudioNotice(null);
                            speakText({
                              text: item.speechText ?? item.text,
                              language,
                              rate: speechRate,
                              onError: (reason) => setAudioNotice(reason),
                            });
                          }}
                          title={`Listen to ${item.text}`}
                          aria-label={`Listen to ${item.text}`}
                          className="p-1.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-teal-700 dark:text-teal-400 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {visibility.showRomanization && item.romanization && (
                    <p className="text-xs sm:text-sm text-teal-800 dark:text-teal-300 font-medium">
                      {item.romanization}
                    </p>
                  )}

                  {visibility.showTranslation && (
                    <p className="text-sm text-stone-700 dark:text-stone-300">
                      {isId ? (item.meaningId ?? item.meaning) : item.meaning}
                    </p>
                  )}

                  {item.example && (
                    <div className="rounded-xl bg-white/80 dark:bg-stone-900/70 border border-stone-200/70 dark:border-stone-800 p-2.5 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-medium text-stone-800 dark:text-stone-200">
                          {item.example}
                        </p>
                        {ttsAvailable && (
                          <button
                            type="button"
                            onClick={() => {
                              setAudioNotice(null);
                              speakText({
                                text: item.example ?? item.text,
                                language,
                                rate: speechRate,
                                onError: (reason) => setAudioNotice(reason),
                              });
                            }}
                            title="Listen to example"
                            className="p-1 rounded-md text-stone-400 hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer shrink-0"
                          >
                            <Volume2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      {visibility.showRomanization && item.exampleRomanization && (
                        <p className="text-[11px] text-teal-700/80 dark:text-teal-300/80">
                          {item.exampleRomanization}
                        </p>
                      )}
                      {visibility.showTranslation &&
                        (isId ? item.exampleMeaningId : item.exampleMeaning) && (
                          <p className="text-[11px] text-stone-500 dark:text-stone-400">
                            {isId ? item.exampleMeaningId : item.exampleMeaning}
                          </p>
                        )}
                    </div>
                  )}

                  {visibility.showScriptTip && (isId ? item.noteId : item.note) && (
                    <p className="text-[11px] text-stone-500 dark:text-stone-400 flex items-start gap-1.5 pt-0.5">
                      <Sparkles className="w-3 h-3 mt-0.5 shrink-0 text-teal-600 dark:text-teal-400" />
                      <span>{isId ? item.noteId : item.note}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-200/70 dark:border-stone-800/80">
                  <button
                    type="button"
                    onClick={() => onToggleFamiliar(item.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors inline-flex items-center gap-1 cursor-pointer ${
                      isFamiliar
                        ? 'bg-teal-700 text-white border-teal-700 dark:bg-teal-600 dark:border-teal-600'
                        : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    {isId
                      ? isFamiliar
                        ? 'Sudah akrab'
                        : 'Tandai akrab'
                      : isFamiliar
                        ? 'Feels familiar'
                        : 'Mark familiar'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onPracticeItem(item)}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium text-teal-800 dark:text-teal-300 hover:bg-teal-700/10 dark:hover:bg-teal-400/10 transition-colors inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Mic className="w-3 h-3" />
                    {isId ? 'Ucapkan ini' : 'Say this'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
