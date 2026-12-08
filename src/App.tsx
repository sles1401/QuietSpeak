import { useEffect, useMemo, useState } from 'react';
import { BackupModal } from './components/BackupModal';
import { HeaderBar } from './components/HeaderBar';
import { LanguageContextBar } from './components/LanguageContextBar';
import { PostSpeakingLogModal } from './components/PostSpeakingLogModal';
import { ProgressAndHistoryView } from './components/ProgressAndHistoryView';
import { PromptWorkspace } from './components/PromptWorkspace';
import { ScriptAndWordLab } from './components/ScriptAndWordLab';
import { SpeakingTimerPanel } from './components/SpeakingTimerPanel';
import { BUILTIN_PROMPTS } from './data/prompts';
import { HSK_PROMPTS, HSK_SCRIPT_WORDS } from './data/hskBank';
import { BUILTIN_SCRIPT_WORDS } from './data/scriptWords';
import type {
  AppSettings,
  FrictionTag,
  LanguageCode,
  PromptCategory,
  PromptItem,
  QuietSpeakBackup,
  ScriptWordItem,
  SpeakingEntry,
} from './types';
import {
  loadCustomPrompts,
  loadCustomWords,
  loadEntries,
  loadFamiliarWordIds,
  loadSettings,
  saveCustomPrompts,
  saveCustomWords,
  saveEntries,
  saveFamiliarWordIds,
  saveSettings,
} from './utils/storage';

export function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [entries, setEntries] = useState<SpeakingEntry[]>(() => loadEntries());
  const [customPrompts, setCustomPrompts] = useState<PromptItem[]>(() =>
    loadCustomPrompts()
  );
  const [customWords, setCustomWords] = useState<ScriptWordItem[]>(() =>
    loadCustomWords()
  );
  const [familiarWordIds, setFamiliarWordIds] = useState<string[]>(() =>
    loadFamiliarWordIds()
  );

  const [activeTab, setActiveTab] = useState<'practice' | 'lab' | 'history'>('practice');
  const [categoryFilter, setCategoryFilter] = useState<PromptCategory | 'all'>('all');
  const [isBackupOpen, setIsBackupOpen] = useState(false);

  const [pendingSession, setPendingSession] = useState<{
    elapsedSeconds: number;
    draftTranscript: string;
    recordedAudioUrl: string | null;
  } | null>(null);

  // Sync theme to <html> element
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings.theme]);

  // Persist state to localStorage
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  useEffect(() => {
    saveCustomPrompts(customPrompts);
  }, [customPrompts]);

  useEffect(() => {
    saveCustomWords(customWords);
  }, [customWords]);

  useEffect(() => {
    saveFamiliarWordIds(familiarWordIds);
  }, [familiarWordIds]);

  const allScriptWords = useMemo(() => {
    const base = [...customWords, ...BUILTIN_SCRIPT_WORDS, ...HSK_SCRIPT_WORDS];
    return base.map((item) =>
      item.language === 'zh' && !item.hskLevel && !item.isCustom
        ? { ...item, hskLevel: 1 as const }
        : item
    );
  }, [customWords]);

  const availablePrompts = useMemo(() => {
    const combined = [...customPrompts, ...BUILTIN_PROMPTS, ...HSK_PROMPTS]
      .filter((p) => p.language === settings.activeLanguage)
      .map((p) =>
        p.language === 'zh' && !p.hskLevel && !p.isCustom
          ? { ...p, hskLevel: (p.category === 'micro-monologue' ? 2 : 1) as 1 | 2 }
          : p
      );

    const energyFiltered = settings.lowEnergyMode
      ? combined.filter(
          (p) => p.category === 'quick-starter' || p.category === 'shadowing'
        )
      : combined;

    const effectivePool = energyFiltered.length > 0 ? energyFiltered : combined;

    if (categoryFilter === 'all') return effectivePool;
    const catFiltered = effectivePool.filter((p) => p.category === categoryFilter);
    return catFiltered.length > 0 ? catFiltered : effectivePool;
  }, [customPrompts, settings.activeLanguage, settings.lowEnergyMode, categoryFilter]);

  const [selectedPromptId, setSelectedPromptId] = useState<string>(
    () => availablePrompts[0]?.id ?? ''
  );

  const selectedPrompt = useMemo(() => {
    return (
      availablePrompts.find((p) => p.id === selectedPromptId) ?? availablePrompts[0]
    );
  }, [availablePrompts, selectedPromptId]);

  const handleSelectLanguage = (lang: LanguageCode) => {
    setSettings((prev) => ({ ...prev, activeLanguage: lang }));
    setCategoryFilter('all');
  };

  const handleToggleLowEnergy = () => {
    setSettings((prev) => {
      const nextLowEnergy = !prev.lowEnergyMode;
      return {
        ...prev,
        lowEnergyMode: nextLowEnergy,
        timerDurationSeconds: nextLowEnergy ? 60 : prev.timerDurationSeconds,
      };
    });
    setCategoryFilter('all');
  };

  const handleSessionComplete = (
    elapsedSeconds: number,
    draftTranscript: string,
    recordedAudioUrl: string | null
  ) => {
    setPendingSession({ elapsedSeconds, draftTranscript, recordedAudioUrl });
  };

  const closePendingSession = () => {
    if (pendingSession?.recordedAudioUrl) {
      URL.revokeObjectURL(pendingSession.recordedAudioUrl);
    }
    setPendingSession(null);
  };

  const handleSaveEntry = (data: {
    frictionTag: FrictionTag;
    smallWin: string;
    notes: string;
    draftTranscript: string;
  }) => {
    if (!pendingSession || !selectedPrompt) return;

    const newEntry: SpeakingEntry = {
      id: `entry-${Date.now()}`,
      createdAt: new Date().toISOString(),
      language: settings.activeLanguage,
      mode: settings.lowEnergyMode ? 'cool-down' : settings.practiceMode,
      durationSeconds: Math.max(1, pendingSession.elapsedSeconds),
      promptTitle: selectedPrompt.title,
      promptText: selectedPrompt.promptText,
      frictionTag: data.frictionTag,
      smallWin: data.smallWin,
      draftTranscript: data.draftTranscript,
      notes: data.notes,
    };

    setEntries((prev) => [newEntry, ...prev]);
    closePendingSession();
  };

  const handleRestoreBackup = (backup: QuietSpeakBackup) => {
    setSettings(backup.settings);
    setEntries(backup.entries);
    setCustomPrompts(backup.customPrompts);
    if (backup.customWords) setCustomWords(backup.customWords);
    if (backup.familiarWordIds) setFamiliarWordIds(backup.familiarWordIds);
  };

  const handleToggleFamiliarWord = (id: string) => {
    setFamiliarWordIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handlePracticeScriptWord = (item: ScriptWordItem) => {
    const promptId = `word-practice-${item.id}`;
    const existing = customPrompts.find((p) => p.id === promptId);
    if (!existing) {
      const targetText = item.example ?? item.text;
      const newPrompt: PromptItem = {
        id: promptId,
        language: item.language,
        category: 'quick-starter',
        title: `Word: ${item.text}`,
        promptText: targetText,
        romanization: item.exampleRomanization ?? item.romanization,
        translation: item.exampleMeaning ?? item.meaning,
        scriptNote: item.note,
        fragments: [
          {
            stepLabel: 'Focus Item',
            text: item.text,
            romanization: item.romanization,
            translation: item.meaning,
          },
          {
            stepLabel: 'Say in Context',
            text: targetText,
            romanization: item.exampleRomanization ?? item.romanization,
            translation: item.exampleMeaning ?? item.meaning,
          },
          {
            stepLabel: 'Your Turn',
            text: 'Add one short thought using this word.',
          },
        ],
        isCustom: true,
      };
      setCustomPrompts((prev) => [newPrompt, ...prev]);
    }
    setCategoryFilter('all');
    setSelectedPromptId(promptId);
    setActiveTab('practice');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <HeaderBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        theme={settings.theme}
        onToggleTheme={() =>
          setSettings((prev) => ({
            ...prev,
            theme: prev.theme === 'light' ? 'dark' : 'light',
          }))
        }
        guideLanguage={settings.guideLanguage ?? 'id'}
        onToggleGuideLanguage={() =>
          setSettings((prev) => ({
            ...prev,
            guideLanguage: prev.guideLanguage === 'id' ? 'en' : 'id',
          }))
        }
        lowEnergyMode={settings.lowEnergyMode}
        onToggleLowEnergy={handleToggleLowEnergy}
        onOpenBackup={() => setIsBackupOpen(true)}
        entryCount={entries.length}
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        {activeTab === 'practice' && (
          <>
            <LanguageContextBar
              activeLanguage={settings.activeLanguage}
              guideLanguage={settings.guideLanguage ?? 'id'}
              onSelectLanguage={handleSelectLanguage}
              visibility={settings.scriptVisibility}
              onUpdateVisibility={(next) =>
                setSettings((prev) => ({
                  ...prev,
                  scriptVisibility: { ...prev.scriptVisibility, ...next },
                }))
              }
            />

            {selectedPrompt && (
              <PromptWorkspace
                language={settings.activeLanguage}
                guideLanguage={settings.guideLanguage ?? 'id'}
                prompts={availablePrompts}
                selectedPrompt={selectedPrompt}
                onSelectPrompt={(prompt) => setSelectedPromptId(prompt.id)}
                onAddCustomPrompt={(prompt) =>
                  setCustomPrompts((prev) => [prompt, ...prev])
                }
                onDeleteCustomPrompt={(id) =>
                  setCustomPrompts((prev) => prev.filter((p) => p.id !== id))
                }
                visibility={settings.scriptVisibility}
                lowEnergyMode={settings.lowEnergyMode}
                speechRate={settings.speechRate}
                onChangeSpeechRate={(rate) =>
                  setSettings((prev) => ({ ...prev, speechRate: rate }))
                }
                categoryFilter={categoryFilter}
                onChangeCategoryFilter={setCategoryFilter}
              />
            )}

            <SpeakingTimerPanel
              language={settings.activeLanguage}
              guideLanguage={settings.guideLanguage ?? 'id'}
              practiceMode={settings.practiceMode}
              onChangePracticeMode={(mode) =>
                setSettings((prev) => ({ ...prev, practiceMode: mode }))
              }
              targetSeconds={settings.timerDurationSeconds}
              onChangeTargetSeconds={(sec) =>
                setSettings((prev) => ({ ...prev, timerDurationSeconds: sec }))
              }
              noCorrectionZone={settings.noCorrectionZone}
              onToggleNoCorrectionZone={() =>
                setSettings((prev) => ({
                  ...prev,
                  noCorrectionZone: !prev.noCorrectionZone,
                }))
              }
              lowEnergyMode={settings.lowEnergyMode}
              onSessionComplete={handleSessionComplete}
            />
          </>
        )}

        {activeTab === 'lab' && (
          <>
            <LanguageContextBar
              activeLanguage={settings.activeLanguage}
              guideLanguage={settings.guideLanguage ?? 'id'}
              onSelectLanguage={handleSelectLanguage}
              visibility={settings.scriptVisibility}
              onUpdateVisibility={(next) =>
                setSettings((prev) => ({
                  ...prev,
                  scriptVisibility: { ...prev.scriptVisibility, ...next },
                }))
              }
            />
            <ScriptAndWordLab
              language={settings.activeLanguage}
              guideLanguage={settings.guideLanguage ?? 'id'}
              items={allScriptWords}
              familiarIds={familiarWordIds}
              onToggleFamiliar={handleToggleFamiliarWord}
              onAddCustomWord={(item) =>
                setCustomWords((prev) => [item, ...prev])
              }
              onDeleteCustomWord={(id) =>
                setCustomWords((prev) => prev.filter((w) => w.id !== id))
              }
              onPracticeItem={handlePracticeScriptWord}
              visibility={settings.scriptVisibility}
              speechRate={settings.speechRate}
            />
          </>
        )}

        {activeTab === 'history' && (
          <ProgressAndHistoryView
            guideLanguage={settings.guideLanguage ?? 'id'}
            entries={entries}
            onDeleteEntry={(id) =>
              setEntries((prev) => prev.filter((entry) => entry.id !== id))
            }
          />
        )}
      </main>

      <footer className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-5 text-center text-xs text-stone-400 dark:text-stone-500">
        {(settings.guideLanguage ?? 'id') === 'id'
          ? 'QuietSpeak · Tersimpan lokal di browser · Bicara pelan, satu potong pikiran pada satu waktu'
          : 'QuietSpeak · Stored locally in your browser · Speak gently, one fragment at a time'}
      </footer>

      <PostSpeakingLogModal
        key={pendingSession ? `session-${pendingSession.elapsedSeconds}-${pendingSession.draftTranscript.length}` : 'closed'}
        isOpen={pendingSession !== null}
        guideLanguage={settings.guideLanguage ?? 'id'}
        elapsedSeconds={pendingSession?.elapsedSeconds ?? 0}
        draftTranscript={pendingSession?.draftTranscript ?? ''}
        recordedAudioUrl={pendingSession?.recordedAudioUrl}
        onSave={handleSaveEntry}
        onSkip={closePendingSession}
      />

      <BackupModal
        isOpen={isBackupOpen}
        onClose={() => setIsBackupOpen(false)}
        guideLanguage={settings.guideLanguage ?? 'id'}
        settings={settings}
        entries={entries}
        customPrompts={customPrompts}
        customWords={customWords}
        familiarWordIds={familiarWordIds}
        onRestoreBackup={handleRestoreBackup}
      />
    </div>
  );
}

export default App;
