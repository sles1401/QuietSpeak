import { ChevronDown, ChevronUp, Puzzle, Volume2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { GuideLanguage, LanguageCode } from '../types';
import { isTtsSupported, speakText } from '../utils/speech';

interface ScriptAssemblerCardProps {
  language: LanguageCode;
  guideLanguage: GuideLanguage;
  speechRate: number;
  onAudioError?: (reason: string) => void;
}

// Standard Unicode Hangul Jamo tables
const CHO_LIST = [
  { jamo: 'ㄱ', rom: 'g', idx: 0 },
  { jamo: 'ㄴ', rom: 'n', idx: 2 },
  { jamo: 'ㄷ', rom: 'd', idx: 3 },
  { jamo: 'ㄹ', rom: 'r', idx: 5 },
  { jamo: 'ㅁ', rom: 'm', idx: 6 },
  { jamo: 'ㅂ', rom: 'b', idx: 7 },
  { jamo: 'ㅅ', rom: 's', idx: 9 },
  { jamo: 'ㅇ', rom: '', idx: 11 },
  { jamo: 'ㅈ', rom: 'j', idx: 12 },
  { jamo: 'ㅎ', rom: 'h', idx: 18 },
] as const;

const JUNG_LIST = [
  { jamo: 'ㅏ', rom: 'a', idx: 0, layout: 'side' },
  { jamo: 'ㅐ', rom: 'ae', idx: 1, layout: 'side' },
  { jamo: 'ㅓ', rom: 'eo', idx: 4, layout: 'side' },
  { jamo: 'ㅔ', rom: 'e', idx: 5, layout: 'side' },
  { jamo: 'ㅗ', rom: 'o', idx: 8, layout: 'stack' },
  { jamo: 'ㅜ', rom: 'u', idx: 13, layout: 'stack' },
  { jamo: 'ㅡ', rom: 'eu', idx: 18, layout: 'stack' },
  { jamo: 'ㅣ', rom: 'i', idx: 20, layout: 'side' },
] as const;

const JONG_LIST = [
  { jamo: '—', label: 'None', rom: '', idx: 0 },
  { jamo: 'ㄱ', label: 'ㄱ', rom: 'k', idx: 1 },
  { jamo: 'ㄴ', label: 'ㄴ', rom: 'n', idx: 4 },
  { jamo: 'ㄹ', label: 'ㄹ', rom: 'l', idx: 8 },
  { jamo: 'ㅁ', label: 'ㅁ', rom: 'm', idx: 16 },
  { jamo: 'ㅂ', label: 'ㅂ', rom: 'p', idx: 17 },
  { jamo: 'ㅇ', label: 'ㅇ', rom: 'ng', idx: 21 },
] as const;

// Mandarin Pinyin Builder tables
const PINYIN_INITIALS = ['', 'm', 'n', 'h', 'l', 'b', 'p', 'g', 'k', 'sh', 'zh', 'x', 'j'] as const;
const PINYIN_FINALS = ['a', 'o', 'e', 'i', 'u', 'ai', 'ao', 'an', 'ang', 'ou'] as const;
const TONE_MARKS: Record<string, [string, string, string, string]> = {
  a: ['ā', 'á', 'ǎ', 'à'],
  o: ['ō', 'ó', 'ǒ', 'ò'],
  e: ['ē', 'é', 'ě', 'è'],
  i: ['ī', 'í', 'ǐ', 'ì'],
  u: ['ū', 'ú', 'ǔ', 'ù'],
};
const TONE_DESC: Record<1 | 2 | 3 | 4, { en: string; id: string }> = {
  1: { en: '1st tone (ˉ): high & flat', id: 'Nada 1 (ˉ): tinggi & datar' },
  2: { en: '2nd tone (ˊ): rising like a question', id: 'Nada 2 (ˊ): naik seperti bertanya' },
  3: { en: '3rd tone (ˇ): low & dipping', id: 'Nada 3 (ˇ): turun-naik di bawah' },
  4: { en: '4th tone (ˋ): short & falling', id: 'Nada 4 (ˋ): turun singkat & tegas' },
};

const HANGUL_VOWEL_EAR_CHECK = [
  { syllable: '어', rom: 'eo', cue: 'Relaxed mouth, unrounded ("uh/aw")', cueId: 'Mulut rileks, bibir tidak membulat' },
  { syllable: '오', rom: 'o', cue: 'Rounded lips ("oh")', cueId: 'Bibir membulat ("o")' },
  { syllable: '으', rom: 'eu', cue: 'Flat smiling lips ("eu")', cueId: 'Bibir datar sedikit senyum ("eu")' },
  { syllable: '애', rom: 'ae', cue: 'Like "e" in "bed"', cueId: 'Seperti "e" pada kata "bebek"' },
] as const;

const HANGUL_READING_RULES = [
  {
    title: 'ㅇ at top vs bottom',
    titleId: 'ㅇ di atas vs di bawah',
    sample: '아 · 방',
    speak: '아, 방',
    rom: 'a · bang',
    cue: 'Silent at top/start; "-ng" at bottom (batchim)',
    cueId: 'Diam di atas/awal; bunyi "-ng" di bawah (batchim)',
  },
  {
    title: 'ㄹ at start vs bottom',
    titleId: 'ㄹ di awal vs di bawah',
    sample: '라 · 물',
    speak: '라, 물',
    rom: 'ra · mul',
    cue: 'Light tongue tap "r" at start; clear "l" at bottom',
    cueId: 'Ketukan lidah ringan "r" di awal; "l" jelas di bawah',
  },
  {
    title: 'Liaison (Connected sound)',
    titleId: 'Bunyi nyambung (Liaison)',
    sample: '마음이',
    speak: '마음이',
    rom: 'ma-eu-mi',
    cue: 'Bottom ㅁ flows into ㅇ → [마으미]',
    cueId: 'ㅁ di bawah menyambung ke ㅇ → [마으미]',
  },
  {
    title: 'Silent ㅎ between vowels',
    titleId: 'ㅎ bisu di antara vokal',
    sample: '좋아요',
    speak: '좋아요',
    rom: 'jo-a-yo',
    cue: 'ㅎ softens/disappears → [조아요]',
    cueId: 'ㅎ melebur/hilang → [조아요]',
  },
  {
    title: 'Tense ㄲ / ㅆ (No air)',
    titleId: 'Konsonan ganda ㄲ / ㅆ',
    sample: '잠깐',
    speak: '잠깐',
    rom: 'jam-kkan',
    cue: 'Press softly without a puff of air',
    cueId: 'Ditekan tanpa hembusan angin keluar',
  },
  {
    title: 'Aspirated ㅊ / ㅋ / ㅌ',
    titleId: 'Konsonan berhembus ㅊ / ㅋ / ㅌ',
    sample: '친구',
    speak: '친구',
    rom: 'chin-gu',
    cue: 'Strong burst of air (ch, k, t, p)',
    cueId: 'Keluar hembusan angin kuat (ch, k, t, p)',
  },
] as const;

const PINYIN_FOUR_TONES = [
  { tone: 1, pinyin: 'mā', hanzi: '妈', meaning: 'mom', meaningId: 'ibu', cue: 'Flat & high', cueId: 'Datar & tinggi' },
  { tone: 2, pinyin: 'má', hanzi: '麻', meaning: 'hemp', meaningId: 'rami', cue: 'Rising ("Hah?")', cueId: 'Naik ("Hah?")' },
  { tone: 3, pinyin: 'mǎ', hanzi: '马', meaning: 'horse', meaningId: 'kuda', cue: 'Low dip', cueId: 'Turun-naik' },
  { tone: 4, pinyin: 'mà', hanzi: '骂', meaning: 'scold', meaningId: 'memarahi', cue: 'Sharp drop', cueId: 'Turun tegas' },
] as const;

const PINYIN_SOUND_TRAPS = [
  { letter: 'q', cue: 'like "ch" + breath (not "k")', cueId: 'seperti "c" + angin (bukan "k")', examplePinyin: 'qù', hanzi: '去', meaning: 'go' },
  { letter: 'x', cue: 'soft "s/sh" with smile', cueId: '"s/sy" tipis sambil tersenyum', examplePinyin: 'xiè', hanzi: '谢', meaning: 'thank' },
  { letter: 'c', cue: '"ts" + puff of air', cueId: '"ts" + hembusan angin', examplePinyin: 'cài', hanzi: '菜', meaning: 'dish' },
  { letter: 'z', cue: 'light "dz/ds"', cueId: '"dz/ds" ringan', examplePinyin: 'zài', hanzi: '在', meaning: 'at/in' },
  { letter: 'zh', cue: '"j" with tongue curled up', cueId: '"j" dengan lidah ditekuk ke atas', examplePinyin: 'zhī', hanzi: '知', meaning: 'know' },
  { letter: 'ch', cue: '"ch" curled + breath', cueId: '"c" lidah ditekuk + angin', examplePinyin: 'chī', hanzi: '吃', meaning: 'eat' },
  { letter: 'sh', cue: '"sh" with tongue curled up', cueId: '"sy" dengan lidah ditekuk', examplePinyin: 'shū', hanzi: '书', meaning: 'book' },
  { letter: 'r', cue: 'curled "r", no trill', cueId: '"r" lidah ditekuk tanpa getar', examplePinyin: 'rén', hanzi: '人', meaning: 'person' },
] as const;

// Map common Pinyin + tone to a representative Hanzi so TTS reads it naturally
const PINYIN_SAMPLE_HANZI: Record<string, string> = {
  mā: '妈',
  má: '麻',
  mǎ: '马',
  mà: '骂',
  nǐ: '你',
  hǎo: '好',
  hē: '喝',
  lái: '来',
  lèi: '累',
  bù: '不',
  shū: '书',
  shuǐ: '水',
  zhè: '这',
  xiǎng: '想',
  jīn: '今',
  màn: '慢',
  kàn: '看',
  gāo: '高',
};

function applyPinyinTone(finalStr: string, tone: 1 | 2 | 3 | 4): string {
  const idx = tone - 1;
  // Standard Pinyin tone placement: a > o/e > last vowel
  if (finalStr.includes('a')) return finalStr.replace('a', TONE_MARKS.a[idx]);
  if (finalStr.includes('o')) return finalStr.replace('o', TONE_MARKS.o[idx]);
  if (finalStr.includes('e')) return finalStr.replace('e', TONE_MARKS.e[idx]);
  if (finalStr.includes('i')) return finalStr.replace('i', TONE_MARKS.i[idx]);
  if (finalStr.includes('u')) return finalStr.replace('u', TONE_MARKS.u[idx]);
  return finalStr;
}

export function ScriptAssemblerCard({
  language,
  guideLanguage,
  speechRate,
  onAudioError,
}: ScriptAssemblerCardProps) {
  const isId = guideLanguage === 'id';
  const [isOpen, setIsOpen] = useState(true);

  // Korean Hangul state
  const [choIdx, setChoIdx] = useState(9); // ㅎ
  const [jungIdx, setJungIdx] = useState(0); // ㅏ
  const [jongIdx, setJongIdx] = useState(2); // ㄴ -> 한

  // Mandarin Pinyin state
  const [pyInitial, setPyInitial] = useState<string>('h');
  const [pyFinal, setPyFinal] = useState<string>('ao');
  const [pyTone, setPyTone] = useState<1 | 2 | 3 | 4>(3);

  const ttsAvailable = isTtsSupported();

  const hangulResult = useMemo(() => {
    const cho = CHO_LIST[choIdx];
    const jung = JUNG_LIST[jungIdx];
    const jong = JONG_LIST[jongIdx];
    const code = 0xac00 + (cho.idx * 21 + jung.idx) * 28 + jong.idx;
    const syllable = String.fromCharCode(code);
    const romanization = `${cho.rom}${jung.rom}${jong.rom}`;
    const structureText = isId
      ? jong.idx === 0
        ? jung.layout === 'side'
          ? 'Bersebelahan (Konsonan + Vokal Berdiri)'
          : 'Atas-bawah (Konsonan di atas Vokal Tidur)'
        : jung.layout === 'side'
          ? 'Bersebelahan + Batchim di bawah'
          : 'Atas-bawah + Batchim di bawah'
      : jong.idx === 0
        ? jung.layout === 'side'
          ? 'Side-by-side (Consonant + Vertical Vowel)'
          : 'Top-to-bottom (Consonant over Horizontal Vowel)'
        : jung.layout === 'side'
          ? 'Side-by-side + Batchim consonant underneath'
          : 'Top-to-bottom + Batchim consonant underneath';

    return { cho, jung, jong, syllable, romanization, structureText };
  }, [choIdx, jungIdx, jongIdx, isId]);

  const pinyinResult = useMemo(() => {
    const tonedFinal = applyPinyinTone(pyFinal, pyTone);
    const syllable = `${pyInitial}${tonedFinal}`;
    const sampleHanzi = PINYIN_SAMPLE_HANZI[syllable];
    return { syllable, tonedFinal, sampleHanzi };
  }, [pyInitial, pyFinal, pyTone]);

  if (language === 'en') {
    return null;
  }

  return (
    <section className="rounded-2xl border border-teal-700/20 dark:border-teal-400/20 bg-teal-50/45 dark:bg-teal-950/20 p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex items-center gap-2 text-left cursor-pointer"
        >
          <Puzzle className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
          <div>
            <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
              {isId
                ? language === 'ko'
                  ? 'Cara Menyusun Blok Hangul'
                  : 'Cara Menyusun Pinyin & Nada'
                : language === 'ko'
                  ? 'How Hangul Blocks Are Built'
                  : 'How Pinyin & Tones Combine'}
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {isId
                ? language === 'ko'
                  ? 'Pilih konsonan + vokal + huruf bawah opsional (batchim) untuk melihat & mendengar susunan suku katanya.'
                  : 'Pilih awalan + akhiran + nada (1–4) untuk melihat posisi tanda nada dan mendengar bunyinya.'
                : language === 'ko'
                  ? 'Tap a consonant + vowel + optional bottom letter (batchim) to see & hear how a syllable block forms.'
                  : 'Tap an initial + final + tone (1–4) to see where the tone mark goes and hear how it sounds.'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Toggle builder"
          className="p-1.5 rounded-lg text-stone-500 hover:bg-white/60 dark:hover:bg-stone-800 cursor-pointer"
        >
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {isOpen && language === 'ko' && (
        <div className="space-y-4 pt-1">
          {/* Live Result Display */}
          <div className="rounded-xl bg-white/90 dark:bg-stone-900/80 border border-stone-200/80 dark:border-stone-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-teal-700/10 dark:bg-teal-400/10 border border-teal-700/20 dark:border-teal-400/20 flex items-center justify-center text-4xl font-semibold text-stone-900 dark:text-stone-100">
                {hangulResult.syllable}
              </div>
              <div className="space-y-1">
                <div className="text-xs text-stone-500 dark:text-stone-400 font-mono">
                  {hangulResult.cho.jamo} + {hangulResult.jung.jamo}
                  {hangulResult.jong.idx > 0 ? ` + ${hangulResult.jong.jamo}` : ''} ={' '}
                  <strong className="text-stone-900 dark:text-stone-100">
                    {hangulResult.syllable}
                  </strong>{' '}
                  <span className="text-teal-700 dark:text-teal-300">
                    ({hangulResult.romanization})
                  </span>
                </div>
                <p className="text-xs text-stone-600 dark:text-stone-400">
                  {hangulResult.structureText}
                </p>
              </div>
            </div>

            {ttsAvailable && (
              <button
                type="button"
                onClick={() =>
                  speakText({
                    text: hangulResult.syllable,
                    language: 'ko',
                    rate: speechRate,
                    onError: onAudioError,
                  })
                }
                className="self-start sm:self-auto px-3 py-2 rounded-xl text-xs font-medium bg-teal-700 hover:bg-teal-800 text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                {isId ? `Dengar "${hangulResult.syllable}"` : `Listen "${hangulResult.syllable}"`}
              </button>
            )}
          </div>

          {/* 3-Step Selector */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                {isId ? '1. Konsonan Awal (초성)' : '1. Initial Consonant (초성)'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CHO_LIST.map((item, i) => (
                  <button
                    key={item.jamo}
                    type="button"
                    onClick={() => setChoIdx(i)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                      choIdx === i
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200'
                    }`}
                  >
                    {item.jamo}{' '}
                    <span className="opacity-70 text-[10px]">
                      {item.rom || 'silent'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                {isId ? '2. Vokal (중성)' : '2. Vowel (중성)'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {JUNG_LIST.map((item, i) => (
                  <button
                    key={item.jamo}
                    type="button"
                    onClick={() => setJungIdx(i)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                      jungIdx === i
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200'
                    }`}
                  >
                    {item.jamo} <span className="opacity-70 text-[10px]">{item.rom}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                {isId ? '3. Huruf Bawah / Batchim (종성)' : '3. Bottom / Batchim (종성)'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {JONG_LIST.map((item, i) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setJongIdx(i)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                      jongIdx === i
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200'
                    }`}
                  >
                    {item.label}{' '}
                    {item.rom && <span className="opacity-70 text-[10px]">{item.rom}</span>}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Beginner Hangul Reading Guide */}
          <div className="pt-3 border-t border-teal-700/15 dark:border-teal-400/15 space-y-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                  {isId
                    ? 'Cek Vokal Mirip (ㅓ vs ㅗ vs ㅡ vs ㅐ)'
                    : 'Tricky Vowels Ear Check (ㅓ vs ㅗ vs ㅡ vs ㅐ)'}
                </span>
                {ttsAvailable && (
                  <button
                    type="button"
                    onClick={() =>
                      speakText({
                        text: '어, 오, 으, 애',
                        language: 'ko',
                        rate: Math.min(0.85, speechRate),
                        onError: onAudioError,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-teal-800 dark:text-teal-300 hover:bg-stone-100 dark:hover:bg-stone-800 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3 h-3" />
                    {isId ? 'Dengar semua 4 vokal' : 'Listen all 4 vowels'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {HANGUL_VOWEL_EAR_CHECK.map((item) => (
                  <button
                    key={item.syllable}
                    type="button"
                    onClick={() =>
                      ttsAvailable &&
                      speakText({
                        text: item.syllable,
                        language: 'ko',
                        rate: speechRate,
                        onError: onAudioError,
                      })
                    }
                    className="rounded-xl p-2.5 bg-white/90 dark:bg-stone-900/80 border border-stone-200/80 dark:border-stone-800 hover:border-teal-600/40 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-base font-semibold text-teal-800 dark:text-teal-300">
                        {item.syllable}{' '}
                        <span className="text-xs font-normal text-stone-500 dark:text-stone-400">
                          ({item.rom})
                        </span>
                      </span>
                      <Volume2 className="w-3 h-3 text-stone-400" />
                    </div>
                    <div className="text-[11px] text-stone-600 dark:text-stone-400 mt-0.5 leading-snug">
                      {isId ? item.cueId : item.cue}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                {isId
                  ? 'Cara Baca Hangul di Kata Asli (Batchim & Nyambung · Ketuk untuk dengar)'
                  : 'How Hangul Reads in Real Words (Batchim & Liaison · Tap to hear)'}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {HANGUL_READING_RULES.map((rule) => (
                  <button
                    key={rule.title}
                    type="button"
                    onClick={() =>
                      ttsAvailable &&
                      speakText({
                        text: rule.speak,
                        language: 'ko',
                        rate: speechRate,
                        onError: onAudioError,
                      })
                    }
                    className="rounded-xl p-2.5 bg-white/90 dark:bg-stone-900/80 border border-stone-200/80 dark:border-stone-800 hover:border-teal-600/40 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                        {rule.sample}{' '}
                        <span className="font-normal text-teal-700 dark:text-teal-300">
                          ({rule.rom})
                        </span>
                      </span>
                      <Volume2 className="w-3 h-3 text-stone-400 shrink-0" />
                    </div>
                    <div className="text-[10px] font-medium text-stone-500 dark:text-stone-400 mt-0.5">
                      {isId ? rule.titleId : rule.title}
                    </div>
                    <div className="text-[11px] text-stone-600 dark:text-stone-400 mt-0.5 leading-snug">
                      {isId ? rule.cueId : rule.cue}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {isOpen && language === 'zh' && (
        <div className="space-y-4 pt-1">
          {/* Live Result Display */}
          <div className="rounded-xl bg-white/90 dark:bg-stone-900/80 border border-stone-200/80 dark:border-stone-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="px-4 h-16 rounded-2xl bg-teal-700/10 dark:bg-teal-400/10 border border-teal-700/20 dark:border-teal-400/20 flex items-center justify-center text-2xl sm:text-3xl font-semibold text-teal-900 dark:text-teal-200">
                {pinyinResult.syllable}
                {pinyinResult.sampleHanzi && (
                  <span className="ml-2 text-stone-800 dark:text-stone-100">
                    ({pinyinResult.sampleHanzi})
                  </span>
                )}
              </div>
              <div className="space-y-1">
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  {pyInitial ? `${pyInitial} + ` : isId ? '(tanpa awalan) + ' : '(no initial) + '}
                  {pyFinal} + {isId ? `Nada ${pyTone}` : `Tone ${pyTone}`} ={' '}
                  <strong className="text-stone-900 dark:text-stone-100">
                    {pinyinResult.syllable}
                  </strong>
                </div>
                <p className="text-xs text-stone-600 dark:text-stone-400">
                  {TONE_DESC[pyTone][guideLanguage]} ·{' '}
                  {isId
                    ? 'Aturan: tanda nada ditaruh di huruf a dulu, lalu o / e, lalu i / u.'
                    : 'Rule: tone mark sits on a first, then o / e, then i / u.'}
                </p>
              </div>
            </div>

            {ttsAvailable && (
              <button
                type="button"
                onClick={() =>
                  speakText({
                    text: pinyinResult.sampleHanzi ?? pinyinResult.syllable,
                    language: 'zh',
                    rate: speechRate,
                    onError: onAudioError,
                  })
                }
                className="self-start sm:self-auto px-3 py-2 rounded-xl text-xs font-medium bg-teal-700 hover:bg-teal-800 text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                {isId
                  ? `Dengar "${pinyinResult.sampleHanzi ?? pinyinResult.syllable}"`
                  : `Listen "${pinyinResult.sampleHanzi ?? pinyinResult.syllable}"`}
              </button>
            )}
          </div>

          {/* 3-Step Pinyin Selector */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                {isId ? '1. Awalan (声母)' : '1. Initial (声母)'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PINYIN_INITIALS.map((init) => (
                  <button
                    key={init || 'none'}
                    type="button"
                    onClick={() => setPyInitial(init)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                      pyInitial === init
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200'
                    }`}
                  >
                    {init || '—'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                {isId ? '2. Akhiran (韵母)' : '2. Final (韵母)'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PINYIN_FINALS.map((fin) => (
                  <button
                    key={fin}
                    type="button"
                    onClick={() => setPyFinal(fin)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                      pyFinal === fin
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200'
                    }`}
                  >
                    {fin}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                {isId ? '3. Nada (声调)' : '3. Tone (声调)'}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {([1, 2, 3, 4] as const).map((tone) => (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => setPyTone(tone)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors text-left ${
                      pyTone === tone
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200'
                    }`}
                  >
                    {tone === 1 && '1 ˉ Flat'}
                    {tone === 2 && '2 ˊ Rising'}
                    {tone === 3 && '3 ˇ Dip'}
                    {tone === 4 && '4 ˋ Fall'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Beginner Pinyin Sound Guide */}
          <div className="pt-3 border-t border-teal-700/15 dark:border-teal-400/15 space-y-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                  {isId
                    ? 'Cek Pendengaran 4 Nada (Suku kata sama, beda arti)'
                    : 'Beginner 4-Tone Ear Check (Same syllable, different meaning)'}
                </span>
                {ttsAvailable && (
                  <button
                    type="button"
                    onClick={() =>
                      speakText({
                        text: '妈，麻，马，骂',
                        language: 'zh',
                        rate: Math.min(0.85, speechRate),
                        onError: onAudioError,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-teal-800 dark:text-teal-300 hover:bg-stone-100 dark:hover:bg-stone-800 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3 h-3" />
                    {isId ? 'Dengar semua 4 nada' : 'Listen all 4 tones'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PINYIN_FOUR_TONES.map((item) => (
                  <button
                    key={item.tone}
                    type="button"
                    onClick={() =>
                      ttsAvailable &&
                      speakText({
                        text: item.hanzi,
                        language: 'zh',
                        rate: speechRate,
                        onError: onAudioError,
                      })
                    }
                    className="rounded-xl p-2.5 bg-white/90 dark:bg-stone-900/80 border border-stone-200/80 dark:border-stone-800 hover:border-teal-600/40 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-teal-800 dark:text-teal-300">
                        {item.pinyin}
                      </span>
                      <Volume2 className="w-3 h-3 text-stone-400" />
                    </div>
                    <div className="text-[11px] text-stone-600 dark:text-stone-400 mt-0.5">
                      {isId
                        ? `${item.cueId} · "${item.meaningId}"`
                        : `${item.cue} · "${item.meaning}"`}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                {isId
                  ? 'Huruf Jebakan Pinyin (Ketuk kartu untuk dengar)'
                  : 'Tricky Pinyin Letters (Tap any card to hear)'}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PINYIN_SOUND_TRAPS.map((item) => (
                  <button
                    key={item.letter}
                    type="button"
                    onClick={() =>
                      ttsAvailable &&
                      speakText({
                        text: item.hanzi,
                        language: 'zh',
                        rate: speechRate,
                        onError: onAudioError,
                      })
                    }
                    className="rounded-xl p-2.5 bg-white/90 dark:bg-stone-900/80 border border-stone-200/80 dark:border-stone-800 hover:border-teal-600/40 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                        {item.letter}{' '}
                        <span className="text-xs font-normal text-teal-700 dark:text-teal-300">
                          ({item.examplePinyin})
                        </span>
                      </span>
                      <Volume2 className="w-3 h-3 text-stone-400 shrink-0" />
                    </div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 leading-snug">
                      {isId ? item.cueId : item.cue}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
