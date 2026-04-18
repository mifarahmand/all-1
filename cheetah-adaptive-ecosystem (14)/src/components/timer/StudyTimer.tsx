import React, { useState, useEffect, useMemo, useRef } from 'react';
import Lottie from 'lottie-react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, Square, Users, CheckCircle2, ShieldAlert, Target, Clock, Volume2, Zap } from 'lucide-react';
import { BehaviorLogger } from './BehaviorLogger';
import { useTimerCore } from './useTimerCore';
import { Task, useDataStore } from '../../store/useDataStore';
import { getGenZSlang } from '../../utils/genZPersona';
import { cn } from '../../utils/cn';
import { WHITE_NOISES } from '../../constants/studentData';

interface StudyTimerProps {
  activeTask?: Task | null;
  canManualEntry?: boolean;
  onSessionComplete?: (payload: any) => void;
  autoStart?: boolean;
}

export const StudyTimer: React.FC<StudyTimerProps> = ({ 
  activeTask,
  onSessionComplete,
  autoStart = false
}) => {
  const logger = useMemo(() => new BehaviorLogger(), []);
  const { 
    status, 
    elapsedSeconds, 
    pureStudySeconds, 
    isWakeLockActive,
    startTimer, 
    pauseTimer, 
    resumeTimer, 
    finishTimer 
  } = useTimerCore(logger);

  const updateHonor = useDataStore(state => state.updateHonor);
  const logBehavior = useDataStore(state => state.logBehavior);
  const student = useDataStore(state => state.students.find(s => s.id === activeTask?.studentId));
  const updateStudent = useDataStore(state => state.updateStudent);

  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showMilestone, setShowMilestone] = useState<{ title: string, message: string } | null>(null);
  const [milestonesReached, setMilestonesReached] = useState<number[]>([]);
  const [showNoiseSelector, setShowNoiseSelector] = useState(false);
  const [longPressProgress, setLongPressProgress] = useState(0);
  const [isCherryAlert, setIsCherryAlert] = useState(false);
  const [showLottieSuccess, setShowLottieSuccess] = useState(false);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const checkInFailTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [showSummary, setShowSummary] = useState<any>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const whiteNoiseSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const whiteNoiseGainRef = useRef<GainNode | null>(null);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'fa-IR';
      utterance.pitch = 0.8;
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    if (autoStart && status === 'idle') {
      startTimer();
      playSound('click');
      speak("پروتکل غار فعال شد");
    }
  }, [autoStart, status, startTimer]);

  // Strategic Importance: Futuristic Sound Engine
  const playSound = (type: 'hum' | 'click' | 'success' | 'glitch') => {
    if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    const ctx = audioCtxRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);

    switch (type) {
      case 'hum':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(110, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        osc.start();
        return { stop: () => osc.stop() };
      case 'click':
        osc.type = 'square';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
        break;
      case 'success':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.5);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
        break;
      case 'glitch':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, ctx.currentTime);
        osc.frequency.setValueAtTime(400, ctx.currentTime + 0.05);
        osc.frequency.setValueAtTime(200, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
        break;
    }
  };

  const humRef = useRef<{ stop: () => void } | null>(null);

  // Strategic Importance: White Noise Engine
  useEffect(() => {
    if (status === 'running' && student?.whiteNoiseSettings.selectedId !== 'default') {
      const noiseId = student?.whiteNoiseSettings.selectedId;
      if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const ctx = audioCtxRef.current;
      
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      
      for (let i = 0; i < bufferSize; i++) {
        // Pink or Brown noise logic could go here, for now simple white noise with filter
        output[i] = Math.random() * 2 - 1;
      }
      
      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;
      
      const filter = ctx.createBiquadFilter();
      if (noiseId === 'rain') {
        filter.type = 'lowpass';
        filter.frequency.value = 800;
      } else if (noiseId === 'forest') {
        filter.type = 'lowpass';
        filter.frequency.value = 400;
      } else if (noiseId === 'cafe') {
        filter.type = 'bandpass';
        filter.frequency.value = 1000;
        filter.Q.value = 1;
      } else if (noiseId === 'waves') {
        filter.type = 'lowpass';
        filter.frequency.value = 200;
      } else if (noiseId === 'space') {
        filter.type = 'allpass';
        filter.frequency.value = 500;
      } else {
        filter.type = 'bandpass';
        filter.frequency.value = 500;
      }
      
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 2);
      
      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      source.start();
      whiteNoiseSourceRef.current = source;
      whiteNoiseGainRef.current = gain;
      
    } else {
      if (whiteNoiseGainRef.current && audioCtxRef.current) {
        const ctx = audioCtxRef.current;
        whiteNoiseGainRef.current.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
        setTimeout(() => {
          whiteNoiseSourceRef.current?.stop();
          whiteNoiseSourceRef.current = null;
        }, 1000);
      }
    }
    
    return () => {
      whiteNoiseSourceRef.current?.stop();
    };
  }, [status, student?.whiteNoiseSettings.selectedId]);

  useEffect(() => {
    if (status === 'running') {
      humRef.current = playSound('hum') || null;
    } else {
      humRef.current?.stop();
      humRef.current = null;
    }
    return () => humRef.current?.stop();
  }, [status]);

  // Mouse Tracking
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (status === 'running') logger.trackMouse(e.clientX, e.clientY);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [status, logger]);

  // Strategic Importance: Cherry Red Visual Alerts
  useEffect(() => {
    if (status === 'paused' || (status === 'running' && document.hidden)) {
      setIsCherryAlert(true);
      if ('vibrate' in navigator) navigator.vibrate([100, 50, 100]);
    } else {
      setIsCherryAlert(false);
    }
  }, [status]);

  // Strategic Importance: Random Check-ins
  useEffect(() => {
    if (status === 'running' && elapsedSeconds > 2700) {
      const interval = setInterval(() => {
        if (Math.random() > 0.7 && !showCheckIn) {
          setShowCheckIn(true);
          logger.log('check_in_trigger', elapsedSeconds);
          
          if (checkInFailTimerRef.current) clearTimeout(checkInFailTimerRef.current);
          checkInFailTimerRef.current = setTimeout(() => {
            finishTimer();
            playSound('glitch');
            logger.log('check_in_fail', elapsedSeconds, 'idle_terminated');
            if (activeTask) updateHonor(activeTask.studentId, -50);
            setShowCheckIn(false);
          }, 300000);
        }
      }, 60000);
      return () => {
        clearInterval(interval);
        if (checkInFailTimerRef.current) clearTimeout(checkInFailTimerRef.current);
      };
    }
  }, [status, elapsedSeconds, logger, finishTimer, activeTask, updateHonor, showCheckIn]);

  // Battery Progress & Milestones
  useEffect(() => {
    if (status === 'running' && activeTask) {
      const progress = (elapsedSeconds / (activeTask.plannedMinutes * 60)) * 100;
      
      const milestones = [
        { p: 5, title: "بابا خرخون نکوشیمون!", message: "داری با قدرت شروع میکنی. همین فرمون رو برو." },
        { p: 15, title: "۹۷ درصد بچه‌ها به این مرحله نمیرسن", message: "تو الان جزو ۳ درصد برتر هستی. ابهتت داره شارژ میشه." },
        { p: 75, title: "گاوو پوست کندی رسیدی به دمش!", message: "فقط یه هل دیگه مونده تا برد نهایی. جا نزن!" }
      ];

      milestones.forEach(m => {
        if (progress >= m.p && !milestonesReached.includes(m.p)) {
          setMilestonesReached(prev => [...prev, m.p]);
          setShowMilestone({ title: m.title, message: m.message });
          playSound('success');
        }
      });
    }
  }, [elapsedSeconds, activeTask, status, milestonesReached]);

  const handleCheckIn = () => {
    setShowCheckIn(false);
    if (checkInFailTimerRef.current) {
      clearTimeout(checkInFailTimerRef.current);
      checkInFailTimerRef.current = null;
    }
    playSound('click');
    logger.log('check_in_success', elapsedSeconds);
    if (activeTask) updateHonor(activeTask.studentId, 10);
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const startLongPress = () => {
    let progress = 0;
    longPressTimerRef.current = setInterval(() => {
      progress += 5;
      setLongPressProgress(progress);
      if (progress >= 100) {
        clearInterval(longPressTimerRef.current!);
        handleFinish();
      }
    }, 50);
  };

  const stopLongPress = () => {
    if (longPressTimerRef.current) {
      clearInterval(longPressTimerRef.current);
      setLongPressProgress(0);
    }
  };

  const handleFinish = () => {
    finishTimer();
    playSound('success');
    setShowLottieSuccess(true);
    const payload = {
      task_id: activeTask?.id,
      total_duration: elapsedSeconds,
      pure_study_time: pureStudySeconds,
      behavior_log_json: logger.generatePayload(),
      focus_rating: Math.round((pureStudySeconds / elapsedSeconds) * 100) || 0,
      actual_minutes: Math.ceil(pureStudySeconds / 60),
      actual_tests: activeTask?.plannedTests || 0,
      is_rest_transition: true
    };
    
    if (activeTask) {
      logBehavior(activeTask.studentId, activeTask.advisorId, payload);
    }
    
    setShowSummary(payload);
    setShowLottieSuccess(false);
  };

  const currentProgress = activeTask ? Math.min((elapsedSeconds / (activeTask.plannedMinutes * 60)) * 100, 100) : 0;

  const handleUnlockNoise = (noiseId: string, price: number) => {
    if (!student) return;
    if (student.points >= price) {
      updateStudent(student.id, {
        points: student.points - price,
        whiteNoiseSettings: {
          ...student.whiteNoiseSettings,
          unlockedIds: [...student.whiteNoiseSettings.unlockedIds, noiseId]
        }
      });
      playSound('success');
    } else {
      playSound('glitch');
    }
  };

  const handleSelectNoise = (noiseId: string) => {
    if (!student) return;
    updateStudent(student.id, {
      whiteNoiseSettings: {
        ...student.whiteNoiseSettings,
        selectedId: noiseId
      }
    });
    playSound('click');
  };

  const previewNoiseRef = useRef<AudioBufferSourceNode | null>(null);
  const playPreview = (noiseId: string) => {
    if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    const ctx = audioCtxRef.current;
    
    if (previewNoiseRef.current) {
        previewNoiseRef.current.stop();
        previewNoiseRef.current = null;
    }

    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;

    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = noiseId === 'rain' ? 800 : noiseId === 'forest' ? 400 : 1000;
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 0.5);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 3);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    
    source.start();
    previewNoiseRef.current = source;
    setTimeout(() => {
        source.stop();
    }, 3000);
  };

  return (
    <div className={cn(
      "flex flex-col items-center justify-center space-y-6 md:space-y-8 p-6 md:p-8 glass rounded-[30px] md:rounded-[40px] border transition-all duration-500 shadow-2xl max-w-2xl mx-auto relative overflow-hidden rtl",
      isCherryAlert ? "border-cherry/50 shadow-[0_0_50px_rgba(210,4,45,0.2)]" : "border-white/5 shadow-2xl"
    )} dir="rtl">
      <div className={cn(
        "absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 md:w-64 md:h-64 rounded-full blur-[80px] md:blur-[100px] pointer-events-none transition-colors duration-500",
        isCherryAlert ? "bg-cherry/20" : "bg-primary/10"
      )} />

      <div className="text-center space-y-3 md:space-y-4 relative z-10 w-full">
        <div className="flex justify-between items-start">
          <button 
            onClick={() => setShowNoiseSelector(true)}
            className="p-3 glass rounded-2xl text-text-secondary hover:text-primary transition-all border border-white/5"
          >
            <Volume2 className="w-5 h-5" />
          </button>
          <div className="space-y-1 flex-1">
            <h2 className="text-xl md:text-2xl font-black text-text-main tracking-tight uppercase tracking-widest">
              {isCherryAlert ? "رفتار مشکوک شناسایی شد" : "پروتکل تمرکز عمیق"}
            </h2>
            <div className="flex items-center justify-center gap-2 text-accent text-[8px] md:text-[10px] font-black uppercase tracking-widest bg-accent/10 px-3 py-1 md:px-4 md:py-1.5 rounded-full border border-accent/20 mx-auto w-fit">
              <Users className="w-3 h-3" />
              <span>{getGenZSlang(isCherryAlert ? 'warning' : 'motivation')}</span>
            </div>
          </div>
          <div className="w-11" /> {/* Spacer */}
        </div>

        {activeTask && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass p-3 md:p-4 rounded-xl md:rounded-2xl border border-primary/30 bg-primary/5"
          >
            <div className="text-[8px] md:text-[10px] font-black text-primary uppercase tracking-widest mb-1">تسک فعال</div>
            <div className="text-base md:text-lg font-black text-text-main mb-2 md:mb-3">{activeTask.title}</div>
            <div className="flex justify-center gap-4 md:gap-6">
              <div className="flex items-center gap-1.5 md:gap-2 text-[8px] md:text-[10px] text-text-secondary">
                <Clock className="w-3 h-3 md:w-3.5 md:h-3.5 text-primary" />
                <span>هدف: {activeTask.plannedMinutes} دقیقه</span>
              </div>
              <div className="flex items-center gap-1.5 md:gap-2 text-[8px] md:text-[10px] text-text-secondary">
                <Target className="w-3 h-3 md:w-3.5 md:h-3.5 text-accent" />
                <span>تست: {activeTask.plannedTests}</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center">
        <div className="absolute inset-0 border-4 border-white/5 rounded-full" />
        <motion.div 
          className={cn(
            "absolute inset-0 border-4 rounded-full border-t-transparent",
            isCherryAlert ? "border-cherry" : "border-primary"
          )}
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        />
        
        <div className="text-center z-10">
          <div className={cn(
            "text-4xl md:text-5xl font-black font-mono tracking-tighter mb-1 md:mb-2 transition-colors",
            isCherryAlert ? "text-cherry" : "text-text-main"
          )}>
            {formatTime(elapsedSeconds)}
          </div>
          <div className="text-[8px] md:text-[10px] font-black text-text-secondary uppercase tracking-widest">
            {status === 'running' ? 'در حال همگام‌سازی ابهت...' : 'وضعیت سیاهی‌لشکر بیکار'}
          </div>
        </div>

        <div className="absolute inset-0 z-20 pointer-events-none">
          {showLottieSuccess && (
            <Lottie 
              animationData={{
                v: "5.5.7",
                fr: 60,
                ip: 0,
                op: 60,
                w: 100,
                h: 100,
                nm: "Success",
                ddd: 0,
                assets: [],
                layers: [
                  {
                    ddd: 0,
                    ind: 1,
                    ty: 4,
                    nm: "Burst",
                    sr: 1,
                    ks: {
                      o: { a: 1, k: [{ t: 0, s: [100], h: 0 }, { t: 60, s: [0], h: 0 }] },
                      r: { a: 0, k: 0 },
                      p: { a: 0, k: [50, 50, 0] },
                      a: { a: 0, k: [0, 0, 0] },
                      s: { a: 1, k: [{ t: 0, s: [0, 0, 100], h: 0 }, { t: 30, s: [150, 150, 100], h: 0 }] }
                    },
                    shapes: [
                      {
                        ty: "gr",
                        it: [
                          { ty: "rc", s: { a: 0, k: [10, 10] }, p: { a: 0, k: [0, 0] }, r: { a: 0, k: 0 }, nm: "Rect" },
                          { ty: "fl", c: { a: 0, k: [0.8, 1, 0, 1] }, o: { a: 0, k: 100 }, nm: "Fill" },
                          { ty: "tr", p: { a: 0, k: [0, -30] }, r: { a: 0, k: 0 }, s: { a: 0, k: [100, 100] }, o: { a: 0, k: 100 }, nm: "Trans" }
                        ]
                      }
                    ]
                  }
                ]
              }}
              loop={false}
              style={{ width: '100%', height: '100%' }}
            />
          )}
        </div>
      </div>

      <div className="w-full max-w-md space-y-2 relative z-10">
        <div className="flex justify-between text-[8px] font-black text-text-secondary uppercase tracking-widest px-1">
          <span>پیشرفت پارت</span>
          <span>{Math.round(currentProgress)}%</span>
        </div>
        <div className="h-4 bg-white/5 rounded-full border border-white/10 p-1 relative overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-primary to-accent rounded-full shadow-[0_0_15px_rgba(124,58,237,0.4)]"
            initial={{ width: 0 }}
            animate={{ width: `${currentProgress}%` }}
          />
          {/* Battery Terminals */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-2 bg-white/20 rounded-r-sm" />
        </div>
      </div>

      <div className="flex items-center gap-4 md:gap-6 relative z-10">
        {status === 'idle' ? (
          <button onClick={() => { startTimer(); playSound('click'); }} className="w-16 h-16 md:w-20 md:h-20 bg-primary rounded-full flex items-center justify-center cyber-glow-hover transition-all group">
            <Play className="w-6 h-6 md:w-8 md:h-8 text-white fill-white group-hover:scale-110 transition-transform" />
          </button>
        ) : status === 'running' ? (
          <button onClick={() => { pauseTimer('manual_pause'); playSound('click'); }} className="w-16 h-16 md:w-20 md:h-20 bg-white/5 border border-white/10 rounded-full flex items-center justify-center hover:bg-white/10 transition-all group">
            <Pause className="w-6 h-6 md:w-8 md:h-8 text-text-main group-hover:scale-110 transition-transform" />
          </button>
        ) : status === 'paused' ? (
          <button onClick={() => { resumeTimer(); playSound('click'); }} className="w-16 h-16 md:w-20 md:h-20 bg-primary rounded-full flex items-center justify-center cyber-glow-hover transition-all group">
            <Play className="w-6 h-6 md:w-8 md:h-8 text-white fill-white group-hover:scale-110 transition-transform" />
          </button>
        ) : null}

        {status !== 'idle' && status !== 'finished' && (
          <div className="relative">
            <button 
              onMouseDown={startLongPress} onMouseUp={stopLongPress} onMouseLeave={stopLongPress}
              onTouchStart={startLongPress} onTouchEnd={stopLongPress}
              className="w-14 h-14 md:w-16 md:h-16 bg-cherry/10 border border-cherry/30 rounded-full flex items-center justify-center hover:bg-cherry/20 transition-all group overflow-hidden"
            >
              <Square className="w-5 h-5 md:w-6 md:h-6 text-cherry fill-cherry group-hover:scale-110 transition-transform" />
              <div className="absolute bottom-0 left-0 w-full bg-cherry/40 transition-all duration-75" style={{ height: `${longPressProgress}%` }} />
            </button>
            <div className="absolute -bottom-6 md:-bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-[6px] md:text-[8px] font-black text-cherry/50 uppercase tracking-widest">
              برای پایان پارت نگه دارید
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showCheckIn && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
            <div className="glass p-12 rounded-[40px] border border-accent/30 shadow-[0_0_50px_rgba(204,255,0,0.1)] text-center max-w-sm space-y-8">
              <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mx-auto border border-accent/20">
                <ShieldAlert className="w-10 h-10 text-accent" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-text-main">هنوز در حال مطالعه‌ای؟</h3>
                <p className="text-text-secondary text-sm">وضعیت برتر خودت رو تایید کن تا زنجیره پیروزی قطع نشه.</p>
              </div>
              <button onClick={handleCheckIn} className="w-full py-4 bg-accent text-black font-black rounded-2xl cyber-glow-lime hover:scale-105 transition-all">
                بله، من متفاوتم
              </button>
            </div>
          </motion.div>
        )}

        {showMilestone && (
          <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }} className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
            <div className="glass p-10 rounded-[40px] border border-primary/30 shadow-[0_0_50px_rgba(124,58,237,0.2)] text-center max-w-sm space-y-6">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto border border-primary/20">
                <Zap className="w-8 h-8 text-primary fill-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-black text-text-main">{showMilestone.title}</h3>
                <p className="text-text-secondary text-xs font-medium leading-relaxed">{showMilestone.message}</p>
              </div>
              <button onClick={() => setShowMilestone(null)} className="w-full py-4 bg-primary text-white font-black rounded-2xl hover:scale-105 transition-all">
                هنوز دارم می‌خونم!
              </button>
            </div>
          </motion.div>
        )}

        {showNoiseSelector && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md glass p-8 rounded-[40px] border border-white/10 space-y-6 max-h-[80vh] overflow-hidden flex flex-col"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-black">انتخاب وایت نویز</h3>
                <div className="flex items-center gap-2 bg-accent/10 px-3 py-1 rounded-full border border-accent/20">
                  <Zap className="w-3 h-3 text-accent fill-accent" />
                  <span className="text-xs font-black text-accent">{student?.points} امتیاز</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 overflow-y-auto pr-2 custom-scrollbar">
                {WHITE_NOISES.map(noise => {
                  const isUnlocked = student?.whiteNoiseSettings.unlockedIds.includes(noise.id);
                  const isSelected = student?.whiteNoiseSettings.selectedId === noise.id;
                  
                  return (
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      key={noise.id}
                      className={cn(
                        "p-4 rounded-2xl border transition-all text-right flex flex-col gap-2 relative overflow-hidden group",
                        isSelected 
                          ? "bg-primary/20 border-primary shadow-[0_0_15px_rgba(124,58,237,0.2)]" 
                          : isUnlocked
                            ? "bg-white/5 border-white/10 hover:border-primary/30"
                            : "bg-black/40 border-white/5 opacity-60 grayscale hover:grayscale-0"
                      )}
                    >
                      <div className="flex justify-between items-center" onClick={() => isUnlocked ? handleSelectNoise(noise.id) : handleUnlockNoise(noise.id, noise.price)}>
                        <span className="text-xs font-black">{noise.name}</span>
                        {!isUnlocked && (
                          <div className="flex items-center gap-1 text-[8px] font-black text-accent">
                            <Zap className="w-2 h-2 fill-accent" />
                            {noise.price}
                          </div>
                        )}
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); playPreview(noise.id); }}
                        className="mt-2 text-[8px] font-black text-text-secondary hover:text-primary flex items-center gap-1"
                      >
                        <Play className="w-2 h-2" /> پیش‌نمایش
                      </button>
                      {isSelected && <div className="absolute top-0 left-0 w-1 h-full bg-primary" />}
                    </motion.div>
                  );
                })}
              </div>

              <button 
                onClick={() => setShowNoiseSelector(false)}
                className="w-full py-4 glass border border-white/10 rounded-2xl font-black text-text-main hover:bg-white/5 transition-all"
              >
                بستن
              </button>
            </motion.div>
          </div>
        )}
        {showSummary && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl">
            <div className="glass p-8 md:p-12 rounded-[50px] border border-white/10 shadow-2xl text-center max-w-lg w-full space-y-8 relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-accent to-primary animate-pulse" />
               <div className="space-y-2">
                 <h2 className="text-3xl font-black text-text-main">پارت با موفقیت به اتمام رسید! ⚡️</h2>
                 <p className="text-text-secondary text-sm font-bold">خلاصه عملیات همگام‌سازی ابهت</p>
               </div>

               <div className="grid grid-cols-2 gap-4">
                 <div className="glass-light p-6 rounded-[32px] border border-white/5">
                   <div className="text-[10px] font-black text-primary uppercase tracking-widest mb-2">زمان خالص</div>
                   <div className="text-2xl font-black text-text-main">{showSummary.actual_minutes} <span className="text-xs">دقیقه</span></div>
                 </div>
                 <div className="glass-light p-6 rounded-[32px] border border-white/5">
                   <div className="text-[10px] font-black text-accent uppercase tracking-widest mb-2">امتیاز تمرکز</div>
                   <div className="text-2xl font-black text-text-main">{showSummary.focus_rating}%</div>
                 </div>
               </div>

               <div className="p-6 glass border border-white/10 rounded-[32px] text-right space-y-4">
                 <div className="flex items-center gap-2 text-xs font-black text-text-main">
                   <CheckCircle2 className="w-4 h-4 text-accent" />
                   <span>تحلیل فیزیولوژیک: {showSummary.focus_rating > 80 ? 'عملکرد عالی مغزی' : 'سطح تمرکز متوسط'}</span>
                 </div>
                 <p className="text-[10px] leading-6 text-text-secondary font-bold">
                    {student?.honor && student.honor > 700 
                      ? "سیستم ابهت شما در وضعیت پایداری قرار دارد. تلاشت ستودنی بود." 
                      : "برای رسیدن به سطح نخبگان، نیاز به تداوم بیشتری داری. جا نزن!"}
                 </p>
               </div>

               <button 
                 onClick={() => {
                   onSessionComplete?.(showSummary);
                   setShowSummary(null);
                 }}
                 className="w-full py-5 bg-primary text-white font-black rounded-3xl cyber-glow hover:scale-[1.02] transition-all"
               >
                 تایید و دریافت استراحت
               </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-4 text-[8px] font-black text-text-secondary uppercase tracking-widest opacity-30">
        <div className="flex items-center gap-1"><CheckCircle2 className="w-2 h-2" /><span>پایش حضور</span></div>
        <div className={cn("flex items-center gap-1 transition-colors", isWakeLockActive ? "text-accent opacity-100" : "text-text-secondary")}>
          <CheckCircle2 className="w-2 h-2" />
          <span>بیدارباش {isWakeLockActive ? 'فعال' : 'غیرفعال'}</span>
        </div>
        <div className="flex items-center gap-1"><CheckCircle2 className="w-2 h-2" /><span>ثبت رفتار</span></div>
      </div>
    </div>
  );
};
