import { BatteryLow, BookOpen, Database, History, Mic, Moon, Sun } from 'lucide-react';
import type { GuideLanguage } from '../types';

interface HeaderBarProps {
  activeTab: 'practice' | 'lab' | 'history';
  onTabChange: (tab: 'practice' | 'lab' | 'history') => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  guideLanguage: GuideLanguage;
  onToggleGuideLanguage: () => void;
  lowEnergyMode: boolean;
  onToggleLowEnergy: () => void;
  onOpenBackup: () => void;
  entryCount: number;
}

export function HeaderBar({
  activeTab,
  onTabChange,
  theme,
  onToggleTheme,
  guideLanguage,
  onToggleGuideLanguage,
  lowEnergyMode,
  onToggleLowEnergy,
  onOpenBackup,
  entryCount,
}: HeaderBarProps) {
  const isId = guideLanguage === 'id';
  return (
    <header className="border-b border-stone-200/80 dark:border-stone-800/80 bg-[#f7f6f2]/90 dark:bg-[#141716]/90 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-teal-700/10 dark:bg-teal-400/10 border border-teal-700/20 dark:border-teal-400/20 flex items-center justify-center text-teal-800 dark:text-teal-300">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-stone-900 dark:text-stone-100 leading-none">
              QuietSpeak
            </h1>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              {isId
                ? 'Latihan bicara pelan & tenang, tanpa tuntutan sempurna'
                : 'Quiet, low-friction output over perfection'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <nav
            aria-label="Primary"
            className="flex items-center p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800/70"
          >
            <button
              type="button"
              onClick={() => onTabChange('practice')}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'practice'
                  ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              {isId ? 'Latihan' : 'Practice'}
            </button>
            <button
              type="button"
              onClick={() => onTabChange('lab')}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'lab'
                  ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {isId ? 'Huruf & Kata' : 'Script & Words'}
              </span>
              <span className="sm:hidden">{isId ? 'Kata' : 'Words'}</span>
            </button>
            <button
              type="button"
              onClick={() => onTabChange('history')}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              {isId ? 'Progres' : 'Progress'}
              {entryCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[11px] bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300">
                  {entryCount}
                </span>
              )}
            </button>
          </nav>

          <button
            type="button"
            onClick={onToggleGuideLanguage}
            title="Switch guide language (Indonesian / English)"
            className="px-2 py-1.5 rounded-xl text-xs font-semibold border border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-900/70 text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer"
          >
            {guideLanguage.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={onToggleLowEnergy}
            title={
              isId
                ? 'Mode Santai: hanya prompt 1 kalimat & ikuti suara'
                : 'Low-Energy / Cool-Down Mode: 1-sentence & shadowing-only prompts'
            }
            className={`px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-colors flex items-center gap-1.5 cursor-pointer ${
              lowEnergyMode
                ? 'bg-amber-500/15 border-amber-600/30 text-amber-800 dark:text-amber-300 dark:border-amber-400/30'
                : 'bg-white/70 dark:bg-stone-900/70 border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            <BatteryLow className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isId ? 'Mode Santai' : 'Cool-Down'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenBackup}
            title={isId ? 'Cadangkan & Pulihkan (JSON)' : 'Backup & Restore (JSON)'}
            aria-label="Backup and restore JSON"
            className="p-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-900/70 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 transition-colors cursor-pointer"
          >
            <Database className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title={
              theme === 'light'
                ? isId
                  ? 'Ubah ke mode gelap'
                  : 'Switch to dark mode'
                : isId
                  ? 'Ubah ke mode terang'
                  : 'Switch to light mode'
            }
            aria-label="Toggle color theme"
            className="p-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-900/70 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 transition-colors cursor-pointer"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
