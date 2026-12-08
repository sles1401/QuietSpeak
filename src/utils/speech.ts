import { LANGUAGE_META } from '../types';
import type { LanguageCode } from '../types';

let cachedVoices: SpeechSynthesisVoice[] = [];
let activeUtterance: SpeechSynthesisUtterance | null = null;
let pendingSpeakTimer: number | null = null;

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (!isTtsSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    refreshVoices();
  });
}

export function stopSpeaking(): void {
  if (pendingSpeakTimer !== null) {
    window.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  activeUtterance = null;
  if (!isTtsSupported()) return;
  window.speechSynthesis.cancel();
}

export interface SpeakTextOptions {
  text: string;
  language: LanguageCode;
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

export function speakText(
  textOrOptions: string | SpeakTextOptions,
  languageArg?: LanguageCode,
  rateArg = 0.9,
  onStartArg?: () => void,
  onEndArg?: () => void
): boolean {
  const opts: SpeakTextOptions =
    typeof textOrOptions === 'string'
      ? {
          text: textOrOptions,
          language: languageArg ?? 'en',
          rate: rateArg,
          onStart: onStartArg,
          onEnd: onEndArg,
        }
      : textOrOptions;

  const { text, language, rate = 0.9, onStart, onEnd, onError } = opts;

  if (!isTtsSupported() || !text.trim()) {
    onError?.('Browser speech synthesis is unavailable here.');
    onEnd?.();
    return false;
  }

  if (pendingSpeakTimer !== null) {
    window.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }

  const synth = window.speechSynthesis;
  const wasBusy = synth.speaking || synth.pending;
  if (wasBusy) {
    synth.cancel();
  }

  const startUtterance = () => {
    const bcp47 = LANGUAGE_META[language].bcp47;
    const langPrefix = bcp47.split('-')[0].toLowerCase();
    const voices = refreshVoices();

    const matchingVoice =
      voices.find((v) => v.lang.toLowerCase() === bcp47.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));

    if (voices.length > 0 && !matchingVoice) {
      onError?.(
        `No ${LANGUAGE_META[language].name} (${bcp47}) voice is installed in this browser. On Windows, try Microsoft Edge (built-in online voices) or add the ${LANGUAGE_META[language].name} voice in OS Speech Settings.`
      );
      onEnd?.();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = bcp47;
    utterance.rate = Math.min(1.2, Math.max(0.6, rate));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    // Keep reference to prevent GC before onend fires in Chrome/Safari
    activeUtterance = utterance;

    let started = false;
    utterance.onstart = () => {
      started = true;
      onStart?.();
    };
    utterance.onend = () => {
      if (activeUtterance === utterance) {
        activeUtterance = null;
      }
      onEnd?.();
    };
    utterance.onerror = (event) => {
      if (activeUtterance === utterance) {
        activeUtterance = null;
      }
      const errCode = (event as SpeechSynthesisErrorEvent).error;
      if (errCode !== 'canceled' && errCode !== 'interrupted') {
        onError?.(
          voices.length > 0 && !matchingVoice
            ? `No ${LANGUAGE_META[language].name} voice is installed in this browser/OS.`
            : `Audio playback failed (${errCode || 'unavailable'}).`
        );
      }
      onEnd?.();
    };

    if (synth.paused) {
      synth.resume();
    }
    synth.speak(utterance);

    // Fallback check if browser silently drops utterance without firing onstart/onerror
    window.setTimeout(() => {
      if (!started && activeUtterance === utterance && !synth.speaking && !synth.pending) {
        activeUtterance = null;
        if (voices.length > 0 && !matchingVoice) {
          onError?.(
            `No ${LANGUAGE_META[language].name} voice found on this device. Try Microsoft Edge or install the ${LANGUAGE_META[language].name} speech pack.`
          );
        }
        onEnd?.();
      }
    }, 800);
  };

  if (wasBusy) {
    // Chrome/Edge drops speak() if called synchronously right after cancel()
    pendingSpeakTimer = window.setTimeout(() => {
      pendingSpeakTimer = null;
      startUtterance();
    }, 60);
  } else {
    startUtterance();
  }

  return true;
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

export function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSttSupported(): boolean {
  return getSpeechRecognitionConstructor() !== null;
}
