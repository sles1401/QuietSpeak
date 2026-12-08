import { Download, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import type {
  AppSettings,
  GuideLanguage,
  PromptItem,
  QuietSpeakBackup,
  ScriptWordItem,
  SpeakingEntry,
} from '../types';
import { createBackupPayload, parseBackupPayload } from '../utils/storage';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  guideLanguage: GuideLanguage;
  settings: AppSettings;
  entries: SpeakingEntry[];
  customPrompts: PromptItem[];
  customWords: ScriptWordItem[];
  familiarWordIds: string[];
  onRestoreBackup: (backup: QuietSpeakBackup) => void;
}

export function BackupModal({
  isOpen,
  onClose,
  guideLanguage,
  settings,
  entries,
  customPrompts,
  customWords,
  familiarWordIds,
  onRestoreBackup,
}: BackupModalProps) {
  const isId = guideLanguage === 'id';
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExport = () => {
    const payload = createBackupPayload(
      settings,
      entries,
      customPrompts,
      customWords,
      familiarWordIds
    );
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `quietspeak-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setErrorMessage(null);
    setStatusMessage('Backup JSON downloaded.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseBackupPayload(text);
      onRestoreBackup(parsed);
      setErrorMessage(null);
      setStatusMessage(
        `Restored ${parsed.entries.length} session entries and ${parsed.customPrompts.length} custom prompts.`
      );
    } catch (err) {
      setStatusMessage(null);
      setErrorMessage(err instanceof Error ? err.message : 'Failed to read backup file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-stone-200 dark:border-stone-800 bg-[#fbfaf7] dark:bg-stone-900 p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="backup-modal-title"
              className="text-base font-semibold text-stone-900 dark:text-stone-100"
            >
              {isId ? 'Data Lokal & Cadangan' : 'Local Data & Backup'}
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              {isId
                ? 'Semua data tersimpan di localStorage browser. Ekspor kapan saja sebagai JSON.'
                : "All data stays in your browser's localStorage. Export anytime as JSON."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close backup modal"
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-xl bg-stone-100/70 dark:bg-stone-950/50 border border-stone-200/80 dark:border-stone-800 p-3.5 text-xs text-stone-600 dark:text-stone-400 space-y-1">
          <div>
            {isId ? 'Sesi tersimpan:' : 'Saved sessions:'}{' '}
            <strong className="text-stone-800 dark:text-stone-200">{entries.length}</strong>
          </div>
          <div>
            {isId ? 'Prompt kustom:' : 'Custom prompts:'}{' '}
            <strong className="text-stone-800 dark:text-stone-200">{customPrompts.length}</strong>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-teal-700 hover:bg-teal-800 text-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {isId ? 'Ekspor JSON' : 'Export JSON'}
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950/60 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            {isId ? 'Impor JSON' : 'Import JSON'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        {statusMessage && (
          <p className="text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
            {statusMessage}
          </p>
        )}

        {errorMessage && (
          <p className="text-xs text-rose-700 dark:text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
            {errorMessage}
          </p>
        )}
      </div>
    </div>
  );
}
