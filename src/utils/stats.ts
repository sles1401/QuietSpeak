import { FRICTION_LABELS } from '../types';
import type { FrictionTag, SpeakingEntry } from '../types';

export interface PeriodStats {
  days: 7 | 30;
  speakingAttempts: number;
  totalMinutes: number;
  mostCommonFrictionTag: FrictionTag | null;
  mostCommonFrictionLabel: string;
  activeDaysCount: number;
}

export function computePeriodStats(entries: SpeakingEntry[], days: 7 | 30): PeriodStats {
  const now = Date.now();
  const cutoff = now - days * 24 * 60 * 60 * 1000;

  const filtered = entries.filter((entry) => {
    const ts = Date.parse(entry.createdAt);
    return !Number.isNaN(ts) && ts >= cutoff;
  });

  const speakingAttempts = filtered.length;
  const totalSeconds = filtered.reduce((acc, item) => acc + (item.durationSeconds || 0), 0);
  const totalMinutes = Math.round((totalSeconds / 60) * 10) / 10;

  const uniqueDays = new Set(
    filtered.map((item) => new Date(item.createdAt).toISOString().slice(0, 10))
  );

  const frictionCounts: Partial<Record<FrictionTag, number>> = {};
  for (const item of filtered) {
    if (item.frictionTag && item.frictionTag !== 'none') {
      frictionCounts[item.frictionTag] = (frictionCounts[item.frictionTag] ?? 0) + 1;
    }
  }

  let mostCommonFrictionTag: FrictionTag | null = null;
  let maxCount = 0;
  (Object.keys(frictionCounts) as FrictionTag[]).forEach((tag) => {
    const count = frictionCounts[tag] ?? 0;
    if (count > maxCount) {
      maxCount = count;
      mostCommonFrictionTag = tag;
    }
  });

  const mostCommonFrictionLabel = mostCommonFrictionTag
    ? FRICTION_LABELS[mostCommonFrictionTag]
    : speakingAttempts > 0
      ? 'Mostly smooth'
      : 'No data yet';

  return {
    days,
    speakingAttempts,
    totalMinutes,
    mostCommonFrictionTag,
    mostCommonFrictionLabel,
    activeDaysCount: uniqueDays.size,
  };
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
