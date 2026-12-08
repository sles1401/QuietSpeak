import type {
  AppSettings,
  PromptItem,
  QuietSpeakBackup,
  ScriptWordItem,
  SpeakingEntry,
} from '../types';

const STORAGE_KEYS = {
  SETTINGS: 'quietspeak.settings.v1',
  ENTRIES: 'quietspeak.entries.v1',
  CUSTOM_PROMPTS: 'quietspeak.customPrompts.v1',
  CUSTOM_WORDS: 'quietspeak.customWords.v1',
  FAMILIAR_WORDS: 'quietspeak.familiarWords.v1',
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  guideLanguage: 'id',
  activeLanguage: 'en',
  practiceMode: 'speaking',
  timerDurationSeconds: 60,
  noCorrectionZone: true,
  lowEnergyMode: false,
  scriptVisibility: {
    showRomanization: true,
    showTranslation: true,
    showScriptTip: true,
  },
  speechRate: 0.9,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      scriptVisibility: {
        ...DEFAULT_SETTINGS.scriptVisibility,
        ...(parsed.scriptVisibility ?? {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage write errors in restricted environments
  }
}

export function loadEntries(): SpeakingEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ENTRIES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEntries(entries: SpeakingEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
  } catch {
    // Ignore storage write errors
  }
}

export function loadCustomPrompts(): PromptItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_PROMPTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomPrompts(prompts: PromptItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_PROMPTS, JSON.stringify(prompts));
  } catch {
    // Ignore storage write errors
  }
}

export function loadCustomWords(): ScriptWordItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_WORDS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomWords(words: ScriptWordItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_WORDS, JSON.stringify(words));
  } catch {
    // Ignore storage write errors
  }
}

export function loadFamiliarWordIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FAMILIAR_WORDS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFamiliarWordIds(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.FAMILIAR_WORDS, JSON.stringify(ids));
  } catch {
    // Ignore storage write errors
  }
}

export function createBackupPayload(
  settings: AppSettings,
  entries: SpeakingEntry[],
  customPrompts: PromptItem[],
  customWords: ScriptWordItem[] = [],
  familiarWordIds: string[] = []
): QuietSpeakBackup {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    entries,
    customPrompts,
    customWords,
    familiarWordIds,
  };
}

export function parseBackupPayload(jsonText: string): QuietSpeakBackup {
  const parsed = JSON.parse(jsonText) as Partial<QuietSpeakBackup>;
  if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
    throw new Error('Unrecognized backup format. Expected a QuietSpeak v1 JSON file.');
  }
  const entries = Array.isArray(parsed.entries) ? parsed.entries : [];
  const customPrompts = Array.isArray(parsed.customPrompts) ? parsed.customPrompts : [];
  const customWords = Array.isArray(parsed.customWords) ? parsed.customWords : [];
  const familiarWordIds = Array.isArray(parsed.familiarWordIds) ? parsed.familiarWordIds : [];
  const settings: AppSettings = {
    ...DEFAULT_SETTINGS,
    ...(parsed.settings ?? {}),
    scriptVisibility: {
      ...DEFAULT_SETTINGS.scriptVisibility,
      ...(parsed.settings?.scriptVisibility ?? {}),
    },
  };

  return {
    version: 1,
    exportedAt: parsed.exportedAt ?? new Date().toISOString(),
    settings,
    entries,
    customPrompts,
    customWords,
    familiarWordIds,
  };
}
