export type LanguageCode = 'en' | 'zh' | 'ko';

export type GuideLanguage = 'id' | 'en';

export type HskLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type PracticeMode = 'speaking' | 'shadowing' | 'dialogue' | 'cool-down';

export type PromptCategory = 'quick-starter' | 'micro-monologue' | 'shadowing' | 'dialogue';

export type FrictionTag =
  | 'none'
  | 'vocabulary-recall'
  | 'sentence-flow'
  | 'pronunciation-tone'
  | 'voice-hesitation';

export interface FragmentChunk {
  stepLabel: string; // e.g., "Context", "Core Idea", "Quick Detail"
  stepLabelId?: string;
  text: string;
  romanization?: string; // Pinyin or Korean romanization
  translation?: string;
  translationId?: string;
}

export interface DialogueLine {
  speaker: 'A' | 'B';
  text: string;
  romanization?: string;
  translation?: string;
  translationId?: string;
}

export interface PromptItem {
  id: string;
  language: LanguageCode;
  category: PromptCategory;
  hskLevel?: HskLevel;
  title: string;
  titleId?: string;
  promptText: string;
  romanization?: string; // Pinyin with tones or Korean romanization
  translation?: string; // English meaning for zh/ko
  translationId?: string; // Indonesian meaning
  scriptNote?: string; // Tone tip (Mandarin) or Hangul/batchim tip (Korean)
  scriptNoteId?: string; // Indonesian tip
  dialogueLines?: DialogueLine[];
  fragments: FragmentChunk[];
  isCustom?: boolean;
}

export interface SpeakingEntry {
  id: string;
  createdAt: string; // ISO timestamp
  language: LanguageCode;
  mode: PracticeMode;
  durationSeconds: number;
  promptTitle: string;
  promptText: string;
  frictionTag: FrictionTag;
  smallWin: string;
  draftTranscript: string;
  notes: string;
}

export interface ScriptVisibilitySettings {
  showRomanization: boolean; // Pinyin / Korean romanization
  showTranslation: boolean;
  showScriptTip: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  guideLanguage: GuideLanguage;
  activeLanguage: LanguageCode;
  practiceMode: PracticeMode;
  timerDurationSeconds: number; // 60, 120, 180, 300
  noCorrectionZone: boolean;
  lowEnergyMode: boolean;
  scriptVisibility: ScriptVisibilitySettings;
  speechRate: number; // 0.7 to 1.1 for gentle TTS playback
}

export type ScriptWordKind = 'character' | 'word';

export type WordTopic =
  | 'basics'
  | 'intro'
  | 'numbers'
  | 'family'
  | 'work-places'
  | 'routine-time'
  | 'daily';

export interface ScriptWordItem {
  id: string;
  language: LanguageCode;
  kind: ScriptWordKind;
  topic?: WordTopic;
  hskLevel?: HskLevel;
  text: string; // Hanzi, Hangul jamo/syllable/word, or English word/chunk
  speechText?: string; // Optional TTS-friendly text (e.g., Hangul jamo name + syllable)
  romanization?: string; // Pinyin, Korean romanization, or English stress/IPA cue
  meaning: string;
  meaningId?: string;
  example?: string;
  exampleRomanization?: string;
  exampleMeaning?: string;
  exampleMeaningId?: string;
  note?: string; // Tone contour, Hangul batchim/shape tip, or usage cue
  noteId?: string;
  isCustom?: boolean;
}

export interface QuietSpeakBackup {
  version: 1;
  exportedAt: string;
  settings: AppSettings;
  entries: SpeakingEntry[];
  customPrompts: PromptItem[];
  customWords?: ScriptWordItem[];
  familiarWordIds?: string[];
}

export const LANGUAGE_META: Record<
  LanguageCode,
  {
    name: string;
    nativeName: string;
    bcp47: string;
    scriptLabel: string;
    romanizationLabel: string;
  }
> = {
  en: {
    name: 'English',
    nativeName: 'English',
    bcp47: 'en-US',
    scriptLabel: 'Natural phrasing',
    romanizationLabel: 'Pronunciation cue',
  },
  zh: {
    name: 'Mandarin',
    nativeName: '普通话',
    bcp47: 'zh-CN',
    scriptLabel: 'Pinyin & Tone helper',
    romanizationLabel: 'Pinyin',
  },
  ko: {
    name: 'Korean',
    nativeName: '한국어',
    bcp47: 'ko-KR',
    scriptLabel: 'Hangul guide',
    romanizationLabel: 'Romanization',
  },
};

export const FRICTION_LABELS: Record<FrictionTag, string> = {
  none: 'Felt smooth / No friction',
  'vocabulary-recall': 'Vocabulary recall',
  'sentence-flow': 'Sentence flow',
  'pronunciation-tone': 'Pronunciation / Tone',
  'voice-hesitation': 'Voice hesitation',
};

export const FRICTION_LABELS_ID: Record<FrictionTag, string> = {
  none: 'Lancar / Tanpa kendala',
  'vocabulary-recall': 'Ingat kosakata',
  'sentence-flow': 'Alur kalimat',
  'pronunciation-tone': 'Pelafalan / Nada',
  'voice-hesitation': 'Ragu saat bersuara',
};
