import { useCallback, useEffect, useRef, useState } from 'react';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

interface UseSpeakingTimerOptions {
  targetSeconds: number;
  onComplete?: (elapsedSeconds: number) => void;
}

export function useSpeakingTimer({ targetSeconds, onComplete }: UseSpeakingTimerOptions) {
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (status !== 'running') return;

    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (next >= targetSeconds) {
          window.clearInterval(interval);
          setStatus('completed');
          onCompleteRef.current?.(next);
          return targetSeconds;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [status, targetSeconds]);

  const start = useCallback(() => {
    setElapsedSeconds(0);
    setStatus('running');
  }, []);

  const pause = useCallback(() => {
    setStatus((prev) => (prev === 'running' ? 'paused' : prev));
  }, []);

  const resume = useCallback(() => {
    setStatus((prev) => (prev === 'paused' ? 'running' : prev));
  }, []);

  const finishEarly = useCallback(() => {
    setStatus('completed');
    onCompleteRef.current?.(elapsedSeconds);
  }, [elapsedSeconds]);

  const reset = useCallback(() => {
    setStatus('idle');
    setElapsedSeconds(0);
  }, []);

  const remainingSeconds = Math.max(0, targetSeconds - elapsedSeconds);
  const progress = targetSeconds > 0 ? Math.min(1, elapsedSeconds / targetSeconds) : 0;

  return {
    status,
    elapsedSeconds,
    remainingSeconds,
    progress,
    start,
    pause,
    resume,
    finishEarly,
    reset,
  };
}
