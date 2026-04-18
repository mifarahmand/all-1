import { useState, useEffect, useRef, useCallback } from 'react';
import { BehaviorLogger } from './BehaviorLogger';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

interface TimerState {
  status: TimerStatus;
  elapsedSeconds: number;
  pureStudySeconds: number;
}

export const useTimerCore = (logger: BehaviorLogger) => {
  const [state, setState] = useState<TimerState>({
    status: 'idle',
    elapsedSeconds: 0,
    pureStudySeconds: 0,
  });

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const wakeLockRef = useRef<any>(null);
  const hiddenTimeRef = useRef<number | null>(null);
  const gracePeriodTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [isWakeLockActive, setIsWakeLockActive] = useState(false);

  // Strategic Importance: Screen Wake Lock API
  // Prevents the device from sleeping during deep focus sessions.
  const requestWakeLock = async () => {
    if ('wakeLock' in navigator) {
      try {
        // Check if the document has permission to use the wake lock
        if ((navigator as any).permissions) {
          const status = await (navigator as any).permissions.query({ name: 'screen-wake-lock' });
          if (status.state === 'denied') {
            console.warn('Wake Lock permission is denied by policy.');
            setIsWakeLockActive(false);
            return;
          }
        }
        wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
        setIsWakeLockActive(true);
        console.log('Wake Lock active 🛡️');
      } catch (err: any) {
        setIsWakeLockActive(false);
        if (err.name === 'NotAllowedError') {
          console.warn('Wake Lock disallowed by permissions policy or user interaction requirement.');
        } else {
          console.error('Wake Lock failed:', err);
        }
      }
    }
  };

  const releaseWakeLock = () => {
    if (wakeLockRef.current) {
      wakeLockRef.current.release();
      wakeLockRef.current = null;
      setIsWakeLockActive(false);
    }
  };

  const startTimer = useCallback(() => {
    if (state.status === 'running') return;

    setState(prev => ({ ...prev, status: 'running' }));
    logger.log('start', state.elapsedSeconds);
    requestWakeLock();

    timerRef.current = setInterval(() => {
      setState(prev => ({
        ...prev,
        elapsedSeconds: prev.elapsedSeconds + 1,
        pureStudySeconds: prev.status === 'running' ? prev.pureStudySeconds + 1 : prev.pureStudySeconds,
      }));
    }, 1000);
  }, [state.status, state.elapsedSeconds, logger]);

  const pauseTimer = useCallback((reason: string = 'manual') => {
    if (state.status !== 'running') return;

    setState(prev => ({ ...prev, status: 'paused' }));
    logger.log('pause', state.elapsedSeconds, reason);
    releaseWakeLock();
  }, [state.status, state.elapsedSeconds, logger]);

  const resumeTimer = useCallback(() => {
    if (state.status !== 'paused') return;

    setState(prev => ({ ...prev, status: 'running' }));
    logger.log('resume', state.elapsedSeconds);
    requestWakeLock();
  }, [state.status, state.elapsedSeconds, logger]);

  const finishTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (gracePeriodTimerRef.current) clearTimeout(gracePeriodTimerRef.current);
    
    setState(prev => ({ ...prev, status: 'finished' }));
    logger.log('manual_finish', state.elapsedSeconds);
    releaseWakeLock();
  }, [state.elapsedSeconds, logger]);

  const elapsedSecondsRef = useRef(0);
  useEffect(() => {
    elapsedSecondsRef.current = state.elapsedSeconds;
  }, [state.elapsedSeconds]);

  // Strategic Importance: Page Visibility API & Anti-Cheat
  // Detects if the student leaves the tab. Auto-pauses after 60s grace period.
  useEffect(() => {
    const handleVisibilityChange = () => {
      const currentElapsed = elapsedSecondsRef.current;
      if (document.hidden) {
        logger.log('app_hidden', currentElapsed);
        hiddenTimeRef.current = Date.now();

        if (state.status === 'running') {
          // Start 60s grace period
          gracePeriodTimerRef.current = setTimeout(() => {
            pauseTimer('auto_pause_visibility');
            logger.log('auto_pause', currentElapsed, '60s_grace_expired');
          }, 60000);
        }
      } else {
        logger.log('app_visible', currentElapsed);
        if (gracePeriodTimerRef.current) {
          clearTimeout(gracePeriodTimerRef.current);
          gracePeriodTimerRef.current = null;
        }
        hiddenTimeRef.current = null;
        
        // Re-request wake lock if timer is running
        if (state.status === 'running') {
          requestWakeLock();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [state.status, logger, pauseTimer]);

  return {
    ...state,
    isWakeLockActive,
    startTimer,
    pauseTimer,
    resumeTimer,
    finishTimer,
  };
};
