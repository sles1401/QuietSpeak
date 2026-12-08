import { Calendar, Clock, Feather, MessageSquare, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FRICTION_LABELS, FRICTION_LABELS_ID, LANGUAGE_META } from '../types';
import type { GuideLanguage, LanguageCode, SpeakingEntry } from '../types';
import { computePeriodStats, formatDuration } from '../utils/stats';

interface ProgressAndHistoryViewProps {
  guideLanguage: GuideLanguage;
  entries: SpeakingEntry[];
  onDeleteEntry: (id: string) => void;
}

export function ProgressAndHistoryView({
  guideLanguage,
  entries,
  onDeleteEntry,
}: ProgressAndHistoryViewProps) {
  const isId = guideLanguage === 'id';
  const frictionLabels = isId ? FRICTION_LABELS_ID : FRICTION_LABELS;
  const [periodDays, setPeriodDays] = useState<7 | 30>(7);
  const [langFilter, setLangFilter] = useState<LanguageCode | 'all'>('all');

  const stats = useMemo(
    () => computePeriodStats(entries, periodDays),
    [entries, periodDays]
  );

  const filteredEntries = useMemo(() => {
    const sorted = [...entries].sort(
      (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
    );
    if (langFilter === 'all') return sorted;
    return sorted.filter((e) => e.language === langFilter);
  }, [entries, langFilter]);

  return (
    <div className="space-y-6">
      {/* Non-Punitive Progress Tracker */}
      <section className="rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-white/85 dark:bg-stone-900/75 p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-stone-900 dark:text-stone-100">
              {isId ? 'Pelacak Progres Santai' : 'Gentle Progress Tracker'}
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              {isId
                ? 'Tanpa streak, tanpa penalti. Istirahat atau mengambil hari santai selalu boleh.'
                : 'No streaks, no penalties. Resting or taking a cool-down day is always okay.'}
            </p>
          </div>

          <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setPeriodDays(7)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                periodDays === 7
                  ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              {isId ? '7 hari terakhir' : 'Last 7 days'}
            </button>
            <button
              type="button"
              onClick={() => setPeriodDays(30)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                periodDays === 30
                  ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              {isId ? '30 hari terakhir' : 'Last 30 days'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-stone-50/90 dark:bg-stone-950/60 border border-stone-200/80 dark:border-stone-800 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
              <MessageSquare className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              {isId ? 'Sesi Latihan' : 'Attempts'}
            </div>
            <div className="text-2xl font-semibold text-stone-900 dark:text-stone-100 mt-1 tabular-nums">
              {stats.speakingAttempts}
            </div>
          </div>

          <div className="rounded-xl bg-stone-50/90 dark:bg-stone-950/60 border border-stone-200/80 dark:border-stone-800 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
              <Clock className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              {isId ? 'Menit Bicara' : 'Minutes Spoken'}
            </div>
            <div className="text-2xl font-semibold text-stone-900 dark:text-stone-100 mt-1 tabular-nums">
              {stats.totalMinutes}
            </div>
          </div>

          <div className="rounded-xl bg-stone-50/90 dark:bg-stone-950/60 border border-stone-200/80 dark:border-stone-800 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
              <Calendar className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              {isId ? 'Hari Hadir' : 'Days Showed Up'}
            </div>
            <div className="text-2xl font-semibold text-stone-900 dark:text-stone-100 mt-1 tabular-nums">
              {stats.activeDaysCount}
            </div>
          </div>

          <div className="rounded-xl bg-stone-50/90 dark:bg-stone-950/60 border border-stone-200/80 dark:border-stone-800 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
              <Feather className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              {isId ? 'Kendala Umum' : 'Common Friction'}
            </div>
            <div className="text-sm font-medium text-stone-900 dark:text-stone-100 mt-1.5 leading-snug">
              {stats.mostCommonFrictionTag
                ? frictionLabels[stats.mostCommonFrictionTag]
                : stats.speakingAttempts > 0
                  ? isId
                    ? 'Cukup lancar'
                    : 'Mostly smooth'
                  : isId
                    ? 'Belum ada data'
                    : 'No data yet'}
            </div>
          </div>
        </div>
      </section>

      {/* History List */}
      <section className="rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-white/85 dark:bg-stone-900/75 p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-stone-900 dark:text-stone-100">
            {isId ? 'Riwayat Sesi' : 'Session Log'}
          </h2>

          <div className="flex items-center gap-1.5 flex-wrap">
            {(['all', 'en', 'zh', 'ko'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLangFilter(code)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  langFilter === code
                    ? 'bg-stone-800 text-stone-100 dark:bg-stone-200 dark:text-stone-900'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                }`}
              >
                {code === 'all'
                  ? isId
                    ? 'Semua Bahasa'
                    : 'All Languages'
                  : LANGUAGE_META[code].name}
              </button>
            ))}
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-200 dark:border-stone-800 p-8 text-center text-sm text-stone-500 dark:text-stone-400">
            {isId
              ? 'Belum ada sesi tercatat. Setelah selesai latihan 1 menit, kamu bisa simpan catatan singkat—atau cukup latihan tenang tanpa mencatat.'
              : 'No sessions logged here yet. Whenever you finish a 1-minute prompt, you can save a quick note—or just practice quietly without logging.'}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredEntries.map((entry) => {
              const dateObj = new Date(entry.createdAt);
              const dateText = Number.isNaN(dateObj.getTime())
                ? entry.createdAt
                : dateObj.toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  });

              return (
                <article
                  key={entry.id}
                  className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-950/50 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-teal-700/10 dark:bg-teal-400/10 text-teal-800 dark:text-teal-300">
                        {LANGUAGE_META[entry.language].name}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300 capitalize">
                        {entry.mode}
                      </span>
                      <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                        {formatDuration(entry.durationSeconds)}
                      </span>
                      <span className="text-xs text-stone-400 dark:text-stone-500">
                        · {dateText}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      title="Delete entry"
                      aria-label="Delete session entry"
                      className="p-1 rounded-md text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-stone-200/60 dark:hover:bg-stone-800 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-sm font-medium text-stone-800 dark:text-stone-200">
                    {entry.promptTitle}: <span className="font-normal">{entry.promptText}</span>
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300">
                      {isId ? 'Kendala:' : 'Friction:'} {frictionLabels[entry.frictionTag]}
                    </span>
                    {entry.smallWin && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300">
                        {isId ? 'Capaian:' : 'Win:'} {entry.smallWin}
                      </span>
                    )}
                  </div>

                  {(entry.draftTranscript || entry.notes) && (
                    <div className="pt-2 border-t border-stone-200/60 dark:border-stone-800/70 space-y-1 text-xs text-stone-600 dark:text-stone-400">
                      {entry.draftTranscript && (
                        <p>
                          <span className="font-medium">Draft:</span> {entry.draftTranscript}
                        </p>
                      )}
                      {entry.notes && (
                        <p>
                          <span className="font-medium">Note:</span> {entry.notes}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
