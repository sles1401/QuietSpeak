import { Check, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { FRICTION_LABELS, FRICTION_LABELS_ID } from '../types';
import type { FrictionTag, GuideLanguage } from '../types';
import { formatDuration } from '../utils/stats';

interface PostSpeakingLogModalProps {
  isOpen: boolean;
  guideLanguage: GuideLanguage;
  elapsedSeconds: number;
  draftTranscript: string;
  recordedAudioUrl?: string | null;
  onSave: (data: {
    frictionTag: FrictionTag;
    smallWin: string;
    notes: string;
    draftTranscript: string;
  }) => void;
  onSkip: () => void;
}

const FRICTION_OPTIONS: FrictionTag[] = [
  'none',
  'vocabulary-recall',
  'sentence-flow',
  'pronunciation-tone',
  'voice-hesitation',
];

export function PostSpeakingLogModal({
  isOpen,
  guideLanguage,
  elapsedSeconds,
  draftTranscript,
  recordedAudioUrl,
  onSave,
  onSkip,
}: PostSpeakingLogModalProps) {
  const isId = guideLanguage === 'id';
  const frictionLabels = isId ? FRICTION_LABELS_ID : FRICTION_LABELS;
  const [frictionTag, setFrictionTag] = useState<FrictionTag>('none');
  const [smallWin, setSmallWin] = useState('');
  const [notes, setNotes] = useState('');
  const [editableDraft, setEditableDraft] = useState(draftTranscript);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      frictionTag,
      smallWin: smallWin.trim(),
      notes: notes.trim(),
      draftTranscript: editableDraft.trim(),
    });
    setFrictionTag('none');
    setSmallWin('');
    setNotes('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-session-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-2xl border border-stone-200 dark:border-stone-800 bg-[#fbfaf7] dark:bg-stone-900 p-5 sm:p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 dark:text-teal-400">
              <Sparkles className="w-3.5 h-3.5" />
              {isId ? 'Ulasan Sesi' : 'Post-Session Review'} · {formatDuration(elapsedSeconds)}
            </span>
            <h2
              id="post-session-title"
              className="text-lg font-semibold text-stone-900 dark:text-stone-100 mt-0.5"
            >
              {isId ? 'Catat Cepat 2 Langkah' : 'Quick 2-Step Capture'}
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              {isId
                ? 'Opsional saja—isi singkat atau lewati kalau ingin langsung istirahat.'
                : 'Totally optional—keep it light, or skip if you just want to rest.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onSkip}
            aria-label="Skip log"
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Step 1: One Friction Point */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300">
              {isId ? '1. Satu Kendala' : '1. One Friction Point'}
            </label>
            <div className="flex flex-wrap gap-2">
              {FRICTION_OPTIONS.map((tag) => {
                const selected = frictionTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setFrictionTag(tag)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-teal-700 text-white border-teal-700 dark:bg-teal-600 dark:border-teal-600'
                        : 'bg-white dark:bg-stone-950/50 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-300 dark:hover:border-stone-600'
                    }`}
                  >
                    {frictionLabels[tag]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: One Small Win / Phrase Kept */}
          <div className="space-y-1.5">
            <label
              htmlFor="small-win-input"
              className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300"
            >
              {isId ? '2. Satu Kemenangan Kecil / Frasa yang Berhasil' : '2. One Small Win / Phrase Kept'}
            </label>
            <input
              id="small-win-input"
              type="text"
              value={smallWin}
              onChange={(e) => setSmallWin(e.target.value)}
              placeholder={
                isId
                  ? "cth: Berhasil bilang '我觉得有点累' tanpa berhenti"
                  : "e.g., Said '我觉得有点累' without pausing mid-phrase"
              }
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-stone-950/60 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            />
          </div>

          {/* Self-Recording Playback (only revealed after session ends) */}
          {recordedAudioUrl && (
            <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950/60 p-3 space-y-1.5">
              <span className="block text-xs font-medium text-stone-600 dark:text-stone-300">
                {isId
                  ? 'Putar Ulang Suaramu (lokal saja — dengarkan dengan tenang)'
                  : 'Your Voice Playback (local only — listen back calmly)'}
              </span>
              <audio controls src={recordedAudioUrl} className="w-full h-9" />
            </div>
          )}

          {/* Revealed Draft (if captured during No-Correction Zone) */}
          {draftTranscript && (
            <div className="space-y-1.5">
              <label
                htmlFor="draft-review-input"
                className="block text-xs font-medium text-stone-500 dark:text-stone-400"
              >
                {isId
                  ? 'Draf Teks (sekarang aman untuk dilihat atau diedit)'
                  : 'Captured Draft (now safe to review or edit)'}
              </label>
              <textarea
                id="draft-review-input"
                rows={2}
                value={editableDraft}
                onChange={(e) => setEditableDraft(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-stone-950/60 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
              />
            </div>
          )}

          {/* Optional extra note */}
          <div className="space-y-1.5">
            <label
              htmlFor="session-notes-input"
              className="block text-xs font-medium text-stone-500 dark:text-stone-400"
            >
              {isId ? 'Catatan Tambahan (Opsional)' : 'Optional Note'}
            </label>
            <input
              id="session-notes-input"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                isId
                  ? 'Ada hal lain yang ingin diingat untuk sesi berikutnya?'
                  : 'Anything else to remember for next time?'
              }
              className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-stone-950/60 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200/80 dark:border-stone-800">
            <button
              type="button"
              onClick={onSkip}
              className="px-4 py-2 rounded-xl text-xs font-medium text-stone-600 dark:text-stone-400 hover:bg-stone-200/60 dark:hover:bg-stone-800 cursor-pointer"
            >
              {isId ? 'Lewati' : 'Skip & Return'}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium bg-teal-700 hover:bg-teal-800 text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              {isId ? 'Simpan Catatan' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
