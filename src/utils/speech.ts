import { LANGUAGE_META } from '../types';
import type { LanguageCode } from '../types';

let cachedVoices: SpeechSynthesisVoice[] = [];
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeAudio: HTMLAudioElement | null = null;
let pendingSpeakTimer: number | null = null;

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined';
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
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

function stopActiveAudio(): void {
  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    activeAudio.src = '';
    activeAudio = null;
  }
}

export function stopSpeaking(): void {
  if (pendingSpeakTimer !== null) {
    window.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  activeUtterance = null;
  stopActiveAudio();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function getFallbackAudioUrls(text: string, language: LanguageCode): string[] {
  const encoded = encodeURIComponent(text.slice(0, 180));
  const googleLang = language === 'zh' ? 'zh-CN' : language;
  const youdaoLang = language === 'en' ? 'eng' : language;
  return [
    `https://translate.google.com/translate_tts?ie=UTF-8&tl=${googleLang}&client=tw-ob&q=${encoded}`,
    `https://dict.youdao.com/dictvoice?audio=${encoded}&le=${youdaoLang}`,
  ];
}

function playFallbackAudio(
  text: string,
  language: LanguageCode,
  rate: number,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: (reason: string) => void
): void {
  const urls = getFallbackAudioUrls(text, language);

  const tryUrl = (index: number) => {
    if (index >= urls.length) {
      onError?.(
        `Audio unavailable offline for ${LANGUAGE_META[language].name}. Check your internet connection or install a local ${LANGUAGE_META[language].name} speech voice.`
      );
      onEnd?.();
      return;
    }

    stopActiveAudio();
    const audio = new Audio(urls[index]);
    audio.playbackRate = Math.min(1.2, Math.max(0.6, rate));
    activeAudio = audio;

    audio.onplay = () => {
      onStart?.();
    };
    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
      onEnd?.();
    };
    audio.onerror = () => {
      if (activeAudio === audio) activeAudio = null;
      tryUrl(index + 1);
    };

    audio.play().catch(() => {
      if (activeAudio === audio) activeAudio = null;
      tryUrl(index + 1);
    });
  };

  tryUrl(0);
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

  if (!text.trim()) {
    onEnd?.();
    return false;
  }

  stopActiveAudio();
  if (pendingSpeakTimer !== null) {
    window.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }

  const hasSpeechApi = typeof window !== 'undefined' && 'speechSynthesis' in window;
  if (!hasSpeechApi) {
    playFallbackAudio(text, language, rate, onStart, onEnd, onError);
    return true;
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

    // If browser has voices loaded and none match this language, use cloud audio fallback
    if (voices.length > 0 && !matchingVoice) {
      playFallbackAudio(text, language, rate, onStart, onEnd, onError);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = bcp47;
    utterance.rate = Math.min(1.2, Math.max(0.6, rate));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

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
        playFallbackAudio(text, language, rate, onStart, onEnd, onError);
      } else {
        onEnd?.();
      }
    };

    if (synth.paused) {
      synth.resume();
    }
    synth.speak(utterance);

    window.setTimeout(() => {
      if (!started && activeUtterance === utterance && !synth.speaking && !synth.pending) {
        activeUtterance = null;
        playFallbackAudio(text, language, rate, onStart, onEnd, onError);
      }
    }, 700);
  };

  if (wasBusy) {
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
