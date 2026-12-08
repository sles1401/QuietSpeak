import { Eye, EyeOff, Languages } from 'lucide-react';
import { LANGUAGE_META } from '../types';
import type { GuideLanguage, LanguageCode, ScriptVisibilitySettings } from '../types';

interface LanguageContextBarProps {
  activeLanguage: LanguageCode;
  guideLanguage: GuideLanguage;
  onSelectLanguage: (lang: LanguageCode) => void;
  visibility: ScriptVisibilitySettings;
  onUpdateVisibility: (next: Partial<ScriptVisibilitySettings>) => void;
  disabled?: boolean;
}

const LANGUAGES: LanguageCode[] = ['en', 'zh', 'ko'];

export function LanguageContextBar({
  activeLanguage,
  guideLanguage,
  onSelectLanguage,
  visibility,
  onUpdateVisibility,
  disabled = false,
}: LanguageContextBarProps) {
  const isId = guideLanguage === 'id';
  const meta = LANGUAGE_META[activeLanguage];
  const langDisplayName: Record<LanguageCode, string> = isId
    ? { en: 'Inggris', zh: 'Mandarin', ko: 'Korea' }
    : { en: 'English', zh: 'Mandarin', ko: 'Korean' };

  return (
    <section
      aria-label="Language and script context"
      className="rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-white/80 dark:bg-stone-900/70 p-4 shadow-2xs"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 dark:text-stone-400 mr-1">
            <Languages className="w-3.5 h-3.5" />
            {isId ? 'Bahasa' : 'Language'}
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {LANGUAGES.map((code) => {
              const item = LANGUAGE_META[code];
              const isSelected = activeLanguage === code;
              return (
                <button
                  key={code}
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelectLanguage(code)}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    isSelected
                      ? 'bg-teal-700 text-white dark:bg-teal-600 shadow-xs'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200/80 dark:hover:bg-stone-700'
                  }`}
                >
                  {langDisplayName[code]}
                  {code !== 'en' && (
                    <span
                      className={`ml-1.5 text-[11px] ${
                        isSelected ? 'text-teal-100' : 'text-stone-500 dark:text-stone-400'
                      }`}
                    >
                      {item.nativeName}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {activeLanguage !== 'en' && (
            <>
              <button
                type="button"
                onClick={() =>
                  onUpdateVisibility({ showRomanization: !visibility.showRomanization })
                }
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                  visibility.showRomanization
                    ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300'
                    : 'bg-stone-100/70 dark:bg-stone-800/70 border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-400'
                }`}
              >
                {visibility.showRomanization ? (
                  <Eye className="w-3.5 h-3.5" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5" />
                )}
                {activeLanguage === 'zh'
                  ? 'Pinyin'
                  : isId
                    ? 'Romanisasi'
                    : meta.romanizationLabel}
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateVisibility({ showTranslation: !visibility.showTranslation })
                }
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                  visibility.showTranslation
                    ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300'
                    : 'bg-stone-100/70 dark:bg-stone-800/70 border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-400'
                }`}
              >
                {visibility.showTranslation ? (
                  <Eye className="w-3.5 h-3.5" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5" />
                )}
                {isId ? 'Arti' : 'Meaning'}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => onUpdateVisibility({ showScriptTip: !visibility.showScriptTip })}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
              visibility.showScriptTip
                ? 'bg-stone-100 dark:bg-stone-800 border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200'
                : 'bg-stone-100/50 dark:bg-stone-800/40 border-stone-200 dark:border-stone-800 text-stone-500 dark:text-stone-400'
            }`}
          >
            {visibility.showScriptTip ? (
              <Eye className="w-3.5 h-3.5" />
            ) : (
              <EyeOff className="w-3.5 h-3.5" />
            )}
            {isId
              ? activeLanguage === 'en'
                ? 'Petunjuk'
                : activeLanguage === 'zh'
                  ? 'Tips Pinyin & Nada'
                  : 'Panduan Hangul'
              : activeLanguage === 'en'
                ? 'Cue'
                : meta.scriptLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
