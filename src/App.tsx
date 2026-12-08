import { useEffect, useMemo, useState } from 'react';
import { BackupModal } from './components/BackupModal';
import { HeaderBar } from './components/HeaderBar';
import { LanguageContextBar } from './components/LanguageContextBar';
import { PostSpeakingLogModal } from './components/PostSpeakingLogModal';
import { ProgressAndHistoryView } from './components/ProgressAndHistoryView';
import { PromptWorkspace } from './components/PromptWorkspace';
import { SpeakingTimerPanel } from './components/SpeakingTimerPanel';
import { BUILTIN_PROMPTS } from './data/prompts';
import type {
  AppSettings,
  FrictionTag,
  LanguageCode,
  PromptCategory,
  PromptItem,
  QuietSpeakBackup,
  SpeakingEntry,
} from './types';
import {
  loadCustomPrompts,
  loadEntries,
  loadSettings,
  saveCustomPrompts,
  saveEntries,
  saveSettings,
} from './utils/storage';

export function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [entries, setEntries] = useState<SpeakingEntry[]>(() => loadEntries());
  const [customPrompts, setCustomPrompts] = useState<PromptItem[]>(() =>
    loadCustomPrompts()
  );

  const [activeTab, setActiveTab] = useState<'practice' | 'history'>('practice');
  const [categoryFilter, setCategoryFilter] = useState<PromptCategory | 'all'>('all');
  const [isBackupOpen, setIsBackupOpen] = useState(false);

  const [pendingSession, setPendingSession] = useState<{
    elapsedSeconds: number;
    draftTranscript: string;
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

  const availablePrompts = useMemo(() => {
    const combined = [...customPrompts, ...BUILTIN_PROMPTS].filter(
      (p) => p.language === settings.activeLanguage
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

  const handleSessionComplete = (elapsedSeconds: number, draftTranscript: string) => {
    setPendingSession({ elapsedSeconds, draftTranscript });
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
    setPendingSession(null);
  };

  const handleRestoreBackup = (backup: QuietSpeakBackup) => {
    setSettings(backup.settings);
    setEntries(backup.entries);
    setCustomPrompts(backup.customPrompts);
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
        lowEnergyMode={settings.lowEnergyMode}
        onToggleLowEnergy={handleToggleLowEnergy}
        onOpenBackup={() => setIsBackupOpen(true)}
        entryCount={entries.length}
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        {activeTab === 'practice' ? (
          <>
            <LanguageContextBar
              activeLanguage={settings.activeLanguage}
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
        ) : (
          <ProgressAndHistoryView
            entries={entries}
            onDeleteEntry={(id) =>
              setEntries((prev) => prev.filter((entry) => entry.id !== id))
            }
          />
        )}
      </main>

      <footer className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-5 text-center text-xs text-stone-400 dark:text-stone-500">
        QuietSpeak · Stored locally in your browser · Speak gently, one fragment at a time
      </footer>

      <PostSpeakingLogModal
        key={pendingSession ? `session-${pendingSession.elapsedSeconds}-${pendingSession.draftTranscript.length}` : 'closed'}
        isOpen={pendingSession !== null}
        elapsedSeconds={pendingSession?.elapsedSeconds ?? 0}
        draftTranscript={pendingSession?.draftTranscript ?? ''}
        onSave={handleSaveEntry}
        onSkip={() => setPendingSession(null)}
      />

      <BackupModal
        isOpen={isBackupOpen}
        onClose={() => setIsBackupOpen(false)}
        settings={settings}
        entries={entries}
        customPrompts={customPrompts}
        onRestoreBackup={handleRestoreBackup}
      />
    </div>
  );
}

export default App;
