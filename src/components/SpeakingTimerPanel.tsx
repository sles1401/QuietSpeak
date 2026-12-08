import {
  CheckCircle2,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSpeakingTimer } from '../hooks/useSpeakingTimer';
import { LANGUAGE_META } from '../types';
import type { GuideLanguage, LanguageCode, PracticeMode } from '../types';
import {
  getSpeechRecognitionConstructor,
  isSttSupported,
} from '../utils/speech';
import type { SpeechRecognitionLike } from '../utils/speech';
import { formatDuration } from '../utils/stats';

interface SpeakingTimerPanelProps {
  language: LanguageCode;
  guideLanguage: GuideLanguage;
  practiceMode: PracticeMode;
  onChangePracticeMode: (mode: PracticeMode) => void;
  targetSeconds: number;
  onChangeTargetSeconds: (sec: number) => void;
  noCorrectionZone: boolean;
  onToggleNoCorrectionZone: () => void;
  lowEnergyMode: boolean;
  onSessionComplete: (
    elapsedSeconds: number,
    draftTranscript: string,
    recordedAudioUrl: string | null
  ) => void;
}

const DURATION_PRESETS = [
  { label: '60s', seconds: 60 },
  { label: '2m', seconds: 120 },
  { label: '3m', seconds: 180 },
  { label: '5m', seconds: 300 },
];

export function SpeakingTimerPanel({
  language,
  guideLanguage,
  practiceMode,
  onChangePracticeMode,
  targetSeconds,
  onChangeTargetSeconds,
  noCorrectionZone,
  onToggleNoCorrectionZone,
  lowEnergyMode,
  onSessionComplete,
}: SpeakingTimerPanelProps) {
  const isId = guideLanguage === 'id';
  const sttSupported = isSttSupported();
  const recorderSupported =
    typeof window !== 'undefined' &&
    typeof MediaRecorder !== 'undefined' &&
    !!navigator.mediaDevices?.getUserMedia;

  const [captureMicEnabled, setCaptureMicEnabled] = useState(false);
  const [recordAudioEnabled, setRecordAudioEnabled] = useState(false);
  const [micStatus, setMicStatus] = useState<'off' | 'listening' | 'blocked' | 'unsupported'>(
    sttSupported ? 'off' : 'unsupported'
  );
  const [draftTranscript, setDraftTranscript] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const draftRef = useRef('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    draftRef.current = draftTranscript;
  }, [draftTranscript]);

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already stopped
      }
      recognitionRef.current = null;
    }
    if (sttSupported) {
      setMicStatus('off');
    }
  }, [sttSupported]);

  const startRecognition = useCallback(() => {
    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      setMicStatus('unsupported');
      return;
    }

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = LANGUAGE_META[language].bcp47;
      recognition.continuous = true;
      recognition.interimResults = true;

      let finalized = '';
      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0]?.transcript ?? '';
          if (event.results[i].isFinal) {
            finalized += (finalized ? ' ' : '') + piece.trim();
          } else {
            interim += piece;
          }
        }
        const combined = [finalized, interim.trim()].filter(Boolean).join(' ');
        setDraftTranscript(combined);
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicStatus('blocked');
        }
      };

      recognition.onend = () => {
        setMicStatus((prev) => (prev === 'listening' ? 'off' : prev));
      };

      recognition.start();
      recognitionRef.current = recognition;
      setMicStatus('listening');
    } catch {
      setMicStatus('blocked');
    }
  }, [language]);

  const stopAudioRecorder = useCallback((): Promise<string | null> => {
    return new Promise((resolve) => {
      const recorder = mediaRecorderRef.current;
      if (!recorder || recorder.state === 'inactive') {
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
        }
        resolve(null);
        return;
      }

      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        audioChunksRef.current = [];
        mediaRecorderRef.current = null;
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
        }
        resolve(blob.size > 0 ? URL.createObjectURL(blob) : null);
      };

      try {
        recorder.stop();
      } catch {
        resolve(null);
      }
    });
  }, []);

  const startAudioRecorder = useCallback(async () => {
    if (!recorderSupported) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
    } catch {
      setMicStatus('blocked');
    }
  }, [recorderSupported]);

  const handleTimerComplete = useCallback(
    async (elapsed: number) => {
      stopRecognition();
      const audioUrl = await stopAudioRecorder();
      onSessionComplete(elapsed, draftRef.current, audioUrl);
    },
    [onSessionComplete, stopAudioRecorder, stopRecognition]
  );

  const {
    status,
    elapsedSeconds,
    remainingSeconds,
    progress,
    start,
    pause,
    resume,
    finishEarly,
    reset,
  } = useSpeakingTimer({
    targetSeconds,
    onComplete: handleTimerComplete,
  });

  // Clean up speech recognition & audio recorder on unmount
  useEffect(() => {
    return () => {
      stopRecognition();
      void stopAudioRecorder();
    };
  }, [stopAudioRecorder, stopRecognition]);

  const handleStart = () => {
    setDraftTranscript('');
    draftRef.current = '';
    start();
    if (captureMicEnabled && sttSupported) {
      startRecognition();
    }
    if (recordAudioEnabled && recorderSupported) {
      void startAudioRecorder();
    }
  };

  const handlePause = () => {
    pause();
    stopRecognition();
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.pause();
    }
  };

  const handleResume = () => {
    resume();
    if (captureMicEnabled && sttSupported) {
      startRecognition();
    }
    if (mediaRecorderRef.current?.state === 'paused') {
      mediaRecorderRef.current.resume();
    }
  };

  const handleReset = () => {
    stopRecognition();
    void stopAudioRecorder();
    setDraftTranscript('');
    draftRef.current = '';
    reset();
  };

  const effectiveModeLabel = lowEnergyMode
    ? isId
      ? 'Mode Santai'
      : 'Cool-Down'
    : practiceMode === 'shadowing'
      ? isId
        ? 'Ikuti Suara'
        : 'Shadowing'
      : practiceMode === 'dialogue'
        ? isId
          ? 'Dialog'
          : 'Dialogue'
        : isId
          ? 'Bicara'
          : 'Speaking';

  return (
    <section className="rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-white/85 dark:bg-stone-900/75 p-5 sm:p-6 shadow-2xs space-y-5">
      {/* Mode & Duration Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-stone-100 dark:bg-stone-800/80 p-1 rounded-xl">
          <button
            type="button"
            disabled={status === 'running'}
            onClick={() => onChangePracticeMode('speaking')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
              practiceMode === 'speaking'
                ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            {isId ? 'Bicara Bebas' : 'Free Speaking'}
          </button>
          <button
            type="button"
            disabled={status === 'running'}
            onClick={() => onChangePracticeMode('shadowing')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
              practiceMode === 'shadowing'
                ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            {isId ? 'Ikuti Suara' : 'Shadowing'}
          </button>
          <button
            type="button"
            disabled={status === 'running'}
            onClick={() => onChangePracticeMode('dialogue')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
              practiceMode === 'dialogue'
                ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            {isId ? 'Dialog' : 'Dialogue'}
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <Timer className="w-3.5 h-3.5 text-stone-400" />
          {DURATION_PRESETS.map((preset) => (
            <button
              key={preset.seconds}
              type="button"
              disabled={status !== 'idle'}
              onClick={() => onChangeTargetSeconds(preset.seconds)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                targetSeconds === preset.seconds
                  ? 'bg-teal-700 text-white dark:bg-teal-600'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Center Timer Display */}
      <div className="rounded-2xl bg-stone-50/90 dark:bg-stone-950/60 border border-stone-200/80 dark:border-stone-800 p-5 sm:p-6 flex flex-col items-center text-center space-y-4">
        <div className="flex items-center gap-2 text-xs font-medium text-stone-500 dark:text-stone-400">
          <span
            className={`w-2 h-2 rounded-full ${
              status === 'running'
                ? 'bg-teal-500 animate-pulse'
                : status === 'paused'
                  ? 'bg-amber-500'
                  : 'bg-stone-300 dark:bg-stone-700'
            }`}
          />
          <span>
            {status === 'idle' &&
              (isId
                ? `Siap · ${effectiveModeLabel} (${formatDuration(targetSeconds)})`
                : `Ready · ${effectiveModeLabel} (${formatDuration(targetSeconds)})`)}
            {status === 'running' &&
              (isId
                ? `${effectiveModeLabel} sedang berjalan`
                : `${effectiveModeLabel} in progress`)}
            {status === 'paused' &&
              (isId ? 'Dijeda — santai saja' : 'Paused — take your time')}
            {status === 'completed' && (isId ? 'Sesi selesai' : 'Session complete')}
          </span>
        </div>

        <div className="flex items-baseline gap-4">
          <div className="text-4xl sm:text-5xl font-semibold tracking-tight tabular-nums text-stone-900 dark:text-stone-100">
            {formatDuration(remainingSeconds)}
          </div>
          <div className="text-xs text-stone-400 dark:text-stone-500 tabular-nums">
            {formatDuration(elapsedSeconds)} {isId ? 'berjalan' : 'elapsed'}
          </div>
        </div>

        {/* Gentle Progress Bar */}
        <div className="w-full max-w-md h-1.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
          <div
            className="h-full bg-teal-600 dark:bg-teal-500 transition-all duration-500 ease-out"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          {status === 'idle' && (
            <button
              type="button"
              onClick={handleStart}
              className="px-5 py-2.5 rounded-xl text-sm font-medium bg-teal-700 hover:bg-teal-800 text-white shadow-xs transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {isId ? `Mulai ${effectiveModeLabel}` : `Begin ${effectiveModeLabel}`}
            </button>
          )}

          {status === 'running' && (
            <>
              <button
                type="button"
                onClick={handlePause}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 hover:bg-stone-300/80 dark:hover:bg-stone-700 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Pause className="w-4 h-4" />
                {isId ? 'Jeda' : 'Pause'}
              </button>
              <button
                type="button"
                onClick={finishEarly}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-teal-700 hover:bg-teal-800 text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isId ? 'Selesai dulu' : 'Done for now'}
              </button>
            </>
          )}

          {status === 'paused' && (
            <>
              <button
                type="button"
                onClick={handleResume}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-teal-700 hover:bg-teal-800 text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                {isId ? 'Lanjut' : 'Resume'}
              </button>
              <button
                type="button"
                onClick={finishEarly}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 hover:bg-stone-300/80 dark:hover:bg-stone-700 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isId ? 'Selesai & Catat' : 'Finish & Log'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="p-2 rounded-xl text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                title={isId ? 'Ulangi timer' : 'Reset timer'}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}

          {status === 'completed' && (
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 hover:bg-stone-300/80 dark:hover:bg-stone-700 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {isId ? 'Mulai sesi baru' : 'Start another round'}
            </button>
          )}
        </div>
      </div>

      {/* No-Correction Zone & Optional Speech Draft Capture */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onToggleNoCorrectionZone}
          className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors inline-flex items-center gap-2 cursor-pointer text-left ${
            noCorrectionZone
              ? 'bg-emerald-500/10 border-emerald-600/25 text-emerald-900 dark:text-emerald-300'
              : 'bg-stone-50 dark:bg-stone-800/50 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400'
          }`}
        >
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>
            {isId ? 'Zona Tanpa Koreksi:' : 'No-Correction Zone:'}{' '}
            <strong>{noCorrectionZone ? 'ON' : 'OFF'}</strong>
            <span className="hidden md:inline text-stone-500 dark:text-stone-400 font-normal">
              {' '}
              {isId
                ? '— sembunyikan edit & teks sampai timer selesai'
                : '— hides edits & draft text until timer ends'}
            </span>
          </span>
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          {recorderSupported && (
            <button
              type="button"
              disabled={status === 'running'}
              onClick={() => setRecordAudioEnabled((prev) => !prev)}
              className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                recordAudioEnabled
                  ? 'bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300'
                  : 'bg-stone-50 dark:bg-stone-800/50 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              {isId
                ? recordAudioEnabled
                  ? 'Rekam Suara: ON'
                  : 'Rekam Suara: OFF'
                : recordAudioEnabled
                  ? 'Record Voice: ON'
                  : 'Record Voice: OFF'}
            </button>
          )}

          <button
            type="button"
            disabled={!sttSupported}
            onClick={() => setCaptureMicEnabled((prev) => !prev)}
            className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              captureMicEnabled && sttSupported
                ? 'bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300'
                : 'bg-stone-50 dark:bg-stone-800/50 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400'
            }`}
          >
            {captureMicEnabled && sttSupported ? (
              <Mic className="w-3.5 h-3.5" />
            ) : (
              <MicOff className="w-3.5 h-3.5" />
            )}
            {!sttSupported
              ? isId
                ? 'Tulis suara tidak didukung browser'
                : 'Voice draft unavailable in browser'
              : captureMicEnabled
                ? isId
                  ? 'Tulis Otomatis: ON'
                  : 'Draft Capture: ON'
                : isId
                  ? 'Tulis Otomatis: OFF'
                  : 'Draft Capture: OFF'}
          </button>
        </div>
      </div>

      {/* Live Draft Status / Fallback Notice */}
      {captureMicEnabled && sttSupported && (
        <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-950/40 px-4 py-3 text-xs text-stone-600 dark:text-stone-400">
          {micStatus === 'blocked' ? (
            <span>
              Microphone access was blocked or muted. You can still speak out loud freely—no mic
              required.
            </span>
          ) : noCorrectionZone && status === 'running' ? (
            <span className="italic">
              {micStatus === 'listening'
                ? 'Listening quietly in the background… draft stays hidden until you finish.'
                : 'Draft capture ready.'}
            </span>
          ) : draftTranscript ? (
            <p className="text-stone-700 dark:text-stone-300 leading-relaxed">
              <span className="font-medium text-stone-500 dark:text-stone-400 mr-1.5">
                Draft:
              </span>
              {draftTranscript}
            </p>
          ) : (
            <span>
              {micStatus === 'listening'
                ? 'Listening… speak at your own pace.'
                : 'Optional speech-to-text draft will appear here after you speak.'}
            </span>
          )}
        </div>
      )}
    </section>
  );
}
