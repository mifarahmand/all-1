import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useDataStore, Task } from '../store/useDataStore';
import { Home, TrendingUp, Flame, CheckCircle2, Clock, Target, Wind, Zap, Users, LogOut, Info, AlertCircle, X, ChevronDown, Trophy, Star, Coffee, Plus } from 'lucide-react';
import { cn } from '../utils/cn';
import { ProgressChart } from '../components/ProgressChart';
import { CheetahXMascot } from '../components/CheetahXMascot';
import { StudyTimer } from '../components/timer/StudyTimer';
import { motion, AnimatePresence } from 'motion/react';
import { MOTIVATIONAL_QUOTES } from '../constants/studentData';

export const StudentPanel: React.FC = () => {
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showTaskDetail, setShowTaskDetail] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  const [checklist, setChecklist] = useState({
    whiteNoise: false,
    caveProtocol: false
  });
  const [showProtocolInfo, setShowProtocolInfo] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showRest, setShowRest] = useState(false);
  const [pendingPayload, setPendingPayload] = useState<any>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [randomQuote, setRandomQuote] = useState("");

  useEffect(() => {
    if (currentTab === 'motivation') {
      const quote = MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
      setRandomQuote(quote);
    }
  }, [currentTab]);
  
  const { user, logout } = useAuthStore();
  const { students, getStudentTasksByDate, completeTask } = useDataStore();
  
  const WHITE_NOISE_SHOP = [
    { id: 'forest', name: 'جنگل استوایی', price: 200 },
    { id: 'rain', name: 'باران شدید', price: 300 },
    { id: 'cafe', name: 'کافه شلوغ', price: 500 },
    { id: 'space', name: 'اعماق فضا', price: 1000 },
  ];

  const MEDALS_SHOP = [
    { id: 'lion', name: 'مدال شیر (تداوم)', price: 1500 },
    { id: 'eagle', name: 'مدال عقاب (دقت)', price: 2000 },
    { id: 'wolf', name: 'مدال گرگ (تنهایی)', price: 2500 },
  ];

  const REST_IDEAS = [
    { title: "حرکت کششی", desc: "۱ دقیقه کشش عضلات کتف و گردن" },
    { title: "تنفس عمیق", desc: "۵ مرتبه دم ۵ ثانیه، حبس ۵ ثانیه، بازدم ۵ ثانیه" },
    { title: "نوشیدن آب", desc: "یک لیوان آب خنک برای ریکاوری مغز" },
    { title: "ارتباط چشمی", desc: "به دورترین نقطه ممکن خیره شو" },
    { title: "پیاده‌روی سریع", desc: "۲ دقیقه راه رفتن در محیط" },
    { title: "مدیتیشن کوتاه", desc: "۳ دقیقه سکوت مطلق و تمرکز روی تنفس" },
    { title: "شستن دست و صورت", desc: "آب سرد برای تحریک سیستم عصبی" },
  ];

  const [currentRest, setCurrentRest] = useState(REST_IDEAS[0]);

  const student = students.find(s => s.username === user?.username);
  const { updateStudent } = useDataStore();

  const buyItem = (id: string, price: number, type: 'noise' | 'medal') => {
    if (!student) return;
    if (student.points < price) return;

    if (type === 'noise') {
      if (student.whiteNoiseSettings.unlockedIds.includes(id)) return;
      updateStudent(student.id, {
        points: student.points - price,
        whiteNoiseSettings: {
          ...student.whiteNoiseSettings,
          unlockedIds: [...student.whiteNoiseSettings.unlockedIds, id]
        }
      });
    } else {
      if (student.unlockedMedals.includes(id)) return;
      updateStudent(student.id, {
        points: student.points - price,
        unlockedMedals: [...student.unlockedMedals, id]
      });
    }
  };

  const todayTasks = student ? getStudentTasksByDate(student.id, new Date().toISOString().split('T')[0]) : [];

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState({
    displayName: student?.displayName || '',
    bio: student?.bio || '',
    profileImage: student?.profileImage || ''
  });

  const tabs = [
    { id: 'dashboard', label: 'اتاق امن', icon: Home },
    { id: 'stats', label: 'وضعیت', icon: TrendingUp },
    { id: 'profile', label: 'پروفایل', icon: Users },
    { id: 'motivation', label: 'انگیزه', icon: Flame },
  ];

  return (
    <div className="min-h-screen bg-bg-main text-text-main font-sans selection:bg-primary/30 pb-24 rtl" dir="rtl">
      <header className="fixed top-0 left-0 right-0 z-40 glass border-b border-border-subtle px-6 py-5 flex justify-between items-center">
        <div className="flex items-center gap-5">
          <div className="relative group">
            <div className="w-14 h-14 rounded-[20px] bg-gradient-to-br from-primary to-aura flex items-center justify-center text-white font-black text-2xl shadow-[0_0_25px_rgba(124,58,237,0.4)] border border-white/20 group-hover:scale-105 transition-transform">
              {student?.name[0]}
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-accent rounded-full border-2 border-bg-main flex items-center justify-center shadow-lg">
              <Zap className="w-3.5 h-3.5 text-black fill-black" />
            </div>
          </div>
          <div className="relative">
            <h2 className="font-black text-base tracking-tight text-text-main">{student?.displayName || student?.name}</h2>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em]">میزان اعتبار:</span>
              <span className={cn(
                "text-[10px] font-black tracking-widest px-2 py-0.5 rounded-md",
                (student?.honor || 0) > 1000 ? "text-accent bg-accent/20" : "text-cherry bg-cherry/10"
              )}>
                {student?.honor} {(student?.honor || 0) > 1000 ? '⭐' : '🤡'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-xl border border-primary/20">
            <span className="text-xs font-black text-primary">{student?.points}</span>
            <Wind className="w-3.5 h-3.5 text-primary" />
          </div>
        </div>
      </header>

      <main className="pt-20 md:pt-24 px-4 md:px-6 max-w-lg mx-auto h-[calc(100vh-160px)] md:h-[calc(100vh-180px)] overflow-y-auto custom-scrollbar">
        {currentTab === 'dashboard' && (
          <div className="relative min-h-full flex flex-col pb-20">
            <div className="mb-8 flex justify-between items-center px-2 relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-4 -mt-4 opacity-[0.03] select-none pointer-events-none">
                <span className="text-8xl font-black tracking-tighter">SAFE</span>
              </div>
              <div className="space-y-1 relative z-10">
                <h1 className="text-4xl md:text-5xl font-black tracking-tighter leading-none">اتاق امن.</h1>
                <p className="text-text-secondary text-[10px] md:text-xs font-black uppercase tracking-[0.2em] opacity-70">
                  {todayTasks.length} مرحله تا هدف
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <div className="flex items-center gap-2 bg-black/40 px-4 py-2.5 rounded-2xl border border-white/10 shadow-xl backdrop-blur-md">
                  <span className="text-sm font-black text-accent">{student?.streak} روز</span>
                  <Flame className="w-5 h-5 text-accent fill-accent animate-pulse" />
                </div>
                <div className="text-[8px] font-black text-text-secondary uppercase tracking-widest opacity-60 mr-1">تداوم عملیاتی</div>
              </div>
            </div>

            {/* Duolingo Style Path */}
            <div className="relative flex flex-col items-center gap-16 py-10">
              {/* Crown at the top (visually) */}
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ 
                  scale: todayTasks.every(t => t.status === 'completed') && todayTasks.length > 0 ? [1, 1.1, 1] : 1,
                  opacity: 1 
                }}
                transition={{ 
                  scale: { repeat: Infinity, duration: 2, ease: "easeInOut" }
                }}
                className="relative z-10 flex flex-col items-center mb-10"
              >
                <div className={cn(
                  "w-24 h-24 rounded-full flex items-center justify-center border-4 border-white/20 transition-all duration-700 relative",
                  todayTasks.every(t => t.status === 'completed') && todayTasks.length > 0
                    ? "bg-gradient-to-b from-yellow-300 via-yellow-500 to-yellow-600 shadow-[0_0_50px_rgba(234,179,8,0.8)] border-yellow-300"
                    : "bg-white/5 shadow-none grayscale"
                )}>
                  {todayTasks.every(t => t.status === 'completed') && todayTasks.length > 0 && (
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-0 rounded-full border-2 border-dashed border-white/30"
                    />
                  )}
                  <Trophy className={cn(
                    "w-12 h-12 transition-all duration-500",
                    todayTasks.every(t => t.status === 'completed') && todayTasks.length > 0 ? "text-white scale-125" : "text-white/20"
                  )} />
                </div>
                <div className="flex gap-2 mt-4">
                  {[1, 2, 3].map(i => (
                    <motion.div
                      key={i}
                      animate={todayTasks.every(t => t.status === 'completed') && todayTasks.length > 0 ? {
                        y: [0, -5, 0],
                        scale: [1, 1.2, 1]
                      } : {}}
                      transition={{ delay: i * 0.2, repeat: Infinity, duration: 1.5 }}
                    >
                      <Star 
                        className={cn(
                          "w-6 h-6 transition-all duration-700",
                          todayTasks.every(t => t.status === 'completed') && todayTasks.length > 0
                            ? "text-yellow-400 fill-yellow-400 drop-shadow-[0_0_8px_rgba(234,179,8,0.8)]"
                            : "text-white/10 fill-transparent"
                        )} 
                      />
                    </motion.div>
                  ))}
                </div>
                <span className={cn(
                  "mt-4 text-[10px] font-black uppercase tracking-widest transition-all duration-500",
                  todayTasks.every(t => t.status === 'completed') && todayTasks.length > 0 ? "text-yellow-400" : "text-text-secondary"
                )}>
                  {todayTasks.every(t => t.status === 'completed') && todayTasks.length > 0 ? "👑 پادشاه روزانه" : "تاج سلطه روزانه"}
                </span>
              </motion.div>

              {/* SVG Path Connector */}
              <svg className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20" style={{ minHeight: '100%' }} viewBox={`0 0 512 ${todayTasks.length * 160 + 200}`} preserveAspectRatio="none">
                <path 
                  d={`M ${256} 100 ${todayTasks.map((_, i) => `L ${256 + (i % 2 === 0 ? 80 : -80)} ${(i + 1) * 160 + 100}`).join(' ')}`} 
                  fill="none" 
                  stroke="url(#path-gradient)" 
                  strokeWidth="8" 
                  strokeLinecap="round"
                  strokeDasharray="12 12"
                />
                <defs>
                  <linearGradient id="path-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="var(--color-yellow-500)" />
                    <stop offset="100%" stopColor="var(--color-primary)" />
                  </linearGradient>
                </defs>
              </svg>

              {todayTasks.length > 0 ? (
                todayTasks.map((task, index) => {
                  const isCompleted = task.status === 'completed';
                  const isNext = !isCompleted && (index === 0 || todayTasks[index - 1].status === 'completed');
                  const offset = index % 2 === 0 ? 'translate-x-20' : '-translate-x-20';

                  return (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className={cn(
                        "relative z-10 flex flex-col items-center group",
                        offset
                      )}
                    >
                      <button
                        onClick={() => {
                          setSelectedTask(task);
                          setShowTaskDetail(true);
                        }}
                        className={cn(
                          "w-20 h-20 md:w-24 md:h-24 rounded-[32px] flex items-center justify-center transition-all duration-300 relative",
                          isCompleted 
                            ? "bg-accent shadow-[0_10px_0_#84cc16] hover:translate-y-1 hover:shadow-[0_6px_0_#84cc16]" 
                            : isNext
                              ? "bg-primary shadow-[0_10px_0_#6d28d9] hover:translate-y-1 hover:shadow-[0_6px_0_#6d28d9] animate-bounce-subtle"
                              : "bg-white/5 border-2 border-white/10 text-text-secondary grayscale cursor-not-allowed"
                        )}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-10 h-10 text-black" />
                        ) : (
                          <Zap className={cn("w-10 h-10", isNext ? "text-white fill-white" : "text-text-secondary")} />
                        )}
                        
                        {isNext && (
                          <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-primary text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap shadow-xl animate-in fade-in zoom-in">
                            بزن بریم!
                            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-primary rotate-45" />
                          </div>
                        )}
                      </button>
                      <span className="mt-4 text-[10px] font-black uppercase tracking-widest text-text-secondary group-hover:text-text-main transition-colors max-w-[120px] text-center leading-tight">
                        {task.title}
                      </span>
                    </motion.div>
                  );
                })
              ) : (
                <div className="text-center py-20 glass rounded-[40px] border-2 border-dashed border-white/10 w-full">
                  <Wind className="w-16 h-16 text-text-secondary opacity-20 mx-auto mb-6" />
                  <h3 className="text-xl font-black mb-2">اتاق امن خالی است</h3>
                  <p className="text-text-secondary text-xs">هیچ تسکی برای امروز ثبت نشده است.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {currentTab === 'focus' && selectedTask && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="h-full flex flex-col">
            <div className="flex justify-start mb-4">
              <button 
                onClick={() => {
                  setCurrentTab('dashboard');
                  setSelectedTask(null);
                  setShowChecklist(false);
                }}
                className="p-3 glass rounded-2xl text-text-secondary hover:text-primary transition-all"
              >
                <ChevronDown className="w-6 h-6 rotate-90" />
              </button>
            </div>
            <div className="flex-1 flex flex-col justify-center">
            {showChecklist ? (
              <div className="glass p-8 md:p-12 rounded-[40px] border border-primary/30 space-y-10 max-w-md mx-auto w-full">
                <div className="text-center space-y-2">
                  <h2 className="text-2xl font-black tracking-tight">آماده‌سازی نهایی</h2>
                  <p className="text-text-secondary text-xs font-bold uppercase tracking-widest">قبل از شروع فاز عمیق تایید کنید</p>
                </div>

                <div className="space-y-6">
                  <label className="flex items-center gap-4 p-5 glass border border-white/5 rounded-2xl cursor-pointer hover:bg-white/5 transition-all group">
                    <input 
                      type="checkbox" 
                      checked={checklist.whiteNoise}
                      onChange={e => setChecklist({...checklist, whiteNoise: e.target.checked})}
                      className="w-6 h-6 rounded-lg border-2 border-primary bg-transparent checked:bg-primary transition-all cursor-pointer"
                    />
                    <span className="text-sm font-bold group-hover:text-primary transition-colors">وایت نویز و محیط ایزوله</span>
                  </label>

                  <div className="flex items-center gap-4 p-5 glass border border-white/5 rounded-2xl group relative">
                    <input 
                      type="checkbox" 
                      checked={checklist.caveProtocol}
                      onChange={e => setChecklist({...checklist, caveProtocol: e.target.checked})}
                      className="w-6 h-6 rounded-lg border-2 border-primary bg-transparent checked:bg-primary transition-all cursor-pointer"
                    />
                    <span className="text-sm font-bold group-hover:text-primary transition-colors flex-1">پروتوکل ورود به غار را رعایت کردی؟</span>
                    <button 
                      onClick={() => setShowProtocolInfo(true)}
                      className="p-2 hover:bg-white/10 rounded-xl transition-all"
                    >
                      <AlertCircle className="w-5 h-5 text-text-secondary" />
                    </button>
                  </div>
                </div>

                <button
                  disabled={!checklist.caveProtocol}
                  onClick={() => setShowChecklist(false)}
                  className="w-full py-6 bg-primary text-white font-black rounded-3xl text-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
                >
                  برو تو کارش
                </button>
              </div>
            ) : (
              <StudyTimer 
                activeTask={selectedTask} 
                canManualEntry={true} 
                autoStart={true}
                onSessionComplete={(payload) => { 
                  setPendingPayload(payload);
                  setShowFeedback(true);
                }} 
              />
            )}
            </div>
          </motion.div>
        )}

        {currentTab === 'stats' && (
          <div className="space-y-8 h-full overflow-y-auto pb-12">
            <div className="flex justify-between items-end">
              <h1 className="text-3xl font-black tracking-tighter">وضعیت پیشرفت.</h1>
              <div className="text-accent font-black text-xl">⭐ {student?.honor}</div>
            </div>
            <ProgressChart studentId={student?.id || ''} />
            
            <div className="grid grid-cols-2 gap-4">
              <div className="glass p-5 rounded-3xl border border-white/5">
                <h4 className="text-[9px] font-black text-text-secondary uppercase mb-2">نقاط قوت</h4>
                <p className="text-xs font-black text-accent">زیست‌شناسی، شیمی</p>
              </div>
              <div className="glass p-5 rounded-3xl border border-white/5">
                <h4 className="text-[9px] font-black text-text-secondary uppercase mb-2">نیاز به تلاش</h4>
                <p className="text-xs font-black text-cherry">ریاضی (مبحث لگاریتم)</p>
              </div>
            </div>

            <div className="glass p-6 rounded-[30px] border border-white/5">
              <h3 className="text-[10px] font-black text-text-secondary uppercase tracking-widest mb-4">روزهای طلایی</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center"><span className="text-sm font-bold">۱۴۰۳/۰۱/۲۰</span><span className="text-accent font-black">۱۲ ساعت</span></div>
                <div className="flex justify-between items-center"><span className="text-sm font-bold">۱۴۰۳/۰۱/۱۵</span><span className="text-accent font-black">۱۰.۵ ساعت</span></div>
              </div>
            </div>
          </div>
        )}

        {currentTab === 'profile' && (
          <div className="space-y-6 h-full overflow-y-auto pb-12 custom-scrollbar">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="relative group">
                <div className="w-24 h-24 rounded-[32px] bg-gradient-to-br from-primary to-aura flex items-center justify-center text-white font-black text-4xl shadow-2xl border-2 border-white/10 overflow-hidden">
                  {student?.profileImage ? (
                    <img src={student.profileImage} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    student?.displayName?.[0] || student?.name[0]
                  )}
                </div>
                {isEditingProfile && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 rounded-[32px] overflow-hidden p-2">
                    <input 
                      type="text" 
                      value={editForm.profileImage}
                      onChange={(e) => setEditForm({...editForm, profileImage: e.target.value})}
                      placeholder="لینک عکس جدید"
                      className="w-full text-[8px] p-2 glass border border-white/20 rounded-lg text-white mb-2"
                    />
                    <div className="flex gap-2">
                      <button className="p-2 bg-primary/20 rounded-lg"><Plus className="w-4 h-4 text-white" /></button>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="w-full max-w-xs mx-auto">
                {isEditingProfile ? (
                  <input 
                    type="text" 
                    value={editForm.displayName}
                    onChange={e => setEditForm({...editForm, displayName: e.target.value})}
                    placeholder="نام نمایشی"
                    className="w-full glass border border-primary/30 p-3 rounded-2xl text-center font-black text-xl mb-2 focus:ring-2 ring-primary/20 outline-none"
                  />
                ) : (
                  <h2 className="text-2xl font-black">{student?.displayName || student?.name}</h2>
                )}
                <p className="text-text-secondary text-xs uppercase tracking-widest">{student?.grade} | {student?.major}</p>
                <p className="text-[10px] text-primary/50 font-bold mt-1">نام رسمی: {student?.name}</p>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    if (isEditingProfile) {
                      updateStudent(student!.id, editForm);
                    }
                    setIsEditingProfile(!isEditingProfile);
                  }}
                  className="px-6 py-2 glass border border-primary/30 rounded-xl text-xs font-black text-primary hover:bg-primary/5 active:scale-95 transition-all"
                >
                  {isEditingProfile ? 'ذخیره تغییرات' : 'ویرایش پروفایل'}
                </button>
                <button 
                  onClick={logout}
                  className="px-4 py-2 glass border border-cherry/30 rounded-xl text-xs font-black text-cherry hover:bg-cherry/5 active:scale-95 transition-all flex items-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  خروج
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="glass p-6 rounded-3xl border border-white/5 space-y-4">
                <h3 className="text-[10px] font-black text-primary uppercase tracking-widest">فروشگاه امتیاز ({student?.points} امتیاز)</h3>
                
                <div className="space-y-4">
                  <div>
                    <span className="text-[9px] font-black text-text-secondary block mb-3">وایت نویزهای پریمیوم</span>
                    <div className="flex flex-wrap gap-2">
                      {WHITE_NOISE_SHOP.map(item => {
                        const isUnlocked = student?.whiteNoiseSettings.unlockedIds.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            disabled={isUnlocked || (student?.points || 0) < item.price}
                            onClick={() => buyItem(item.id, item.price, 'noise')}
                            className={cn(
                              "px-3 py-2 rounded-xl text-[10px] font-black border transition-all flex items-center gap-2",
                              isUnlocked 
                                ? "bg-accent/10 border-accent/20 text-accent"
                                : "glass border-white/10 text-text-secondary hover:border-primary/50"
                            )}
                          >
                            {item.name}
                            {!isUnlocked && <span className="opacity-50">({item.price})</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="text-[9px] font-black text-text-secondary block mb-3">مدال‌ها و افتخارات</span>
                    <div className="flex flex-wrap gap-2">
                      {MEDALS_SHOP.map(item => {
                        const isUnlocked = student?.unlockedMedals.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            disabled={isUnlocked || (student?.points || 0) < item.price}
                            onClick={() => buyItem(item.id, item.price, 'medal')}
                            className={cn(
                              "px-3 py-2 rounded-xl text-[10px] font-black border transition-all flex items-center gap-2",
                              isUnlocked 
                                ? "bg-primary/10 border-primary/20 text-primary"
                                : "glass border-white/10 text-text-secondary hover:border-accent/50"
                            )}
                          >
                            {item.name}
                            {!isUnlocked && <span className="opacity-50">({item.price})</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass p-6 rounded-3xl border border-white/5 space-y-3">
                <h3 className="text-[10px] font-black text-primary uppercase tracking-widest">بایو</h3>
                {isEditingProfile ? (
                  <textarea 
                    value={editForm.bio}
                    onChange={e => setEditForm({...editForm, bio: e.target.value})}
                    className="w-full glass border border-white/10 p-4 rounded-2xl text-xs font-medium text-text-secondary focus:ring-1 ring-primary/30 outline-none h-24"
                    placeholder="بایو خود را بنویسید..."
                  />
                ) : (
                  <p className="text-xs font-medium text-text-secondary leading-relaxed">
                    {student?.bio || 'این دانش‌آموز هنوز بایو خود را ثبت نکرده است. احتمالا در حال مطالعه است! 🗿'}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {currentTab === 'motivation' && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-8">
            <CheetahXMascot mood="energetic" slangType="motivation" className="w-48 h-48" />
            <div className="space-y-4">
              <h2 className="text-4xl font-black tracking-tighter">متفاوت ساخته شدی.</h2>
              <p className="text-text-secondary max-w-xs mx-auto">
                "{randomQuote}"
              </p>
            </div>
            <button onClick={() => setCurrentTab('dashboard')} className="px-8 py-4 glass border border-primary/30 rounded-2xl font-black text-primary hover:bg-primary/10 transition-all">برگشت به تلاش</button>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 glass-dark border-t border-white/5 px-6 py-4 flex justify-around items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <div key={tab.id} onClick={() => setCurrentTab(tab.id)} className={cn("flex flex-col items-center gap-1.5 cursor-pointer transition-all duration-300 glitch-hover", isActive ? "text-primary -translate-y-1" : "text-text-secondary")}>
              <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center transition-all", isActive ? "bg-primary/20 shadow-[0_0_15px_rgba(55,0,179,0.2)] border border-primary/30" : "hover:bg-white/5")}>
                <Icon className={cn("w-5 h-5", isActive ? "text-primary" : "")} />
              </div>
              <span className="text-[9px] font-bold uppercase tracking-tighter">{tab.label}</span>
            </div>
          );
        })}
      </nav>

      <AnimatePresence>
        {showSuccess && (
          <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }} className="fixed bottom-28 left-6 right-6 z-50 glass p-6 rounded-[30px] border-2 border-accent/50 shadow-[0_0_30px_rgba(204,255,0,0.2)] flex items-center gap-4">
            <div className="w-12 h-12 bg-accent/20 rounded-2xl flex items-center justify-center"><CheckCircle2 className="w-6 h-6 text-accent" /></div>
            <div><h4 className="font-black text-sm">برد سنگین ثبت شد.</h4><p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">وضعیت جدید با شبکه به اشتراک گذاشته شد. </p></div>
            <button onClick={() => setShowSuccess(false)} className="mr-auto p-2 glass rounded-xl"><Zap className="w-4 h-4 text-accent fill-accent" /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Task Detail Modal */}
      <AnimatePresence>
        {showTaskDetail && selectedTask && (
          <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-6 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="w-full max-w-md glass rounded-t-[40px] md:rounded-[40px] border-t-2 md:border-2 border-primary/30 p-8 md:p-10 space-y-8 shadow-2xl"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="px-3 py-1 bg-primary/10 text-primary text-[8px] font-black uppercase tracking-widest rounded-lg border border-primary/20">
                    {selectedTask.type === 'study' ? 'پروتکل مطالعه' : selectedTask.type === 'test' ? 'پروتکل تست' : 'پروتکل مرور'}
                  </span>
                  <h3 className="text-2xl font-black tracking-tight">{selectedTask.title}</h3>
                </div>
                <button onClick={() => setShowTaskDetail(false)} className="p-2 hover:bg-white/10 rounded-xl transition-all">
                  <X className="w-6 h-6 text-text-secondary" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="glass p-5 rounded-3xl border border-white/5">
                  <Clock className="w-6 h-6 text-primary mb-2" />
                  <div className="text-[9px] font-black text-text-secondary uppercase tracking-widest">زمان هدف</div>
                  <div className="text-xl font-black">{selectedTask.plannedMinutes} دقیقه</div>
                </div>
                <div className="glass p-5 rounded-3xl border border-white/5">
                  <Target className="w-6 h-6 text-accent mb-2" />
                  <div className="text-[9px] font-black text-text-secondary uppercase tracking-widest">تارگت تست</div>
                  <div className="text-xl font-black">{selectedTask.plannedTests} واحد</div>
                </div>
              </div>

              {selectedTask.status === 'pending' ? (
                <button
                  onClick={() => {
                    setShowTaskDetail(false);
                    setShowChecklist(true);
                    setCurrentTab('focus');
                  }}
                  className="w-full py-6 bg-primary text-white font-black rounded-3xl text-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  <Zap className="w-6 h-6 fill-white" />
                  بزن بریم
                </button>
              ) : (
                <div className="w-full py-6 bg-accent/10 border-2 border-accent/20 text-accent font-black rounded-3xl text-xl flex items-center justify-center gap-3">
                  <CheckCircle2 className="w-6 h-6" />
                  پیشرفت ثبت شده
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Protocol Info Modal */}
      <AnimatePresence>
        {showProtocolInfo && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-xs glass p-8 rounded-[40px] border border-white/10 text-center space-y-6"
            >
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto border border-primary/20">
                <Info className="w-8 h-8 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-black">پروتکل ورود به غار</h3>
                <p className="text-text-secondary text-sm">در دست ساخت!</p>
              </div>
              <button 
                onClick={() => setShowProtocolInfo(false)}
                className="w-full py-4 glass border border-white/10 rounded-2xl font-black text-text-main hover:bg-white/5 transition-all"
              >
                فهمیدم
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Post-Task Feedback Modal */}
      <AnimatePresence>
        {showFeedback && pendingPayload && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm glass p-10 rounded-[40px] border border-primary/30 text-center space-y-8"
            >
              <div className="space-y-2">
                <h3 className="text-2xl font-black">تا کجا خوندی؟</h3>
                <p className="text-text-secondary text-xs font-bold uppercase tracking-widest">صداقت، اولین قدم اعتبار است</p>
              </div>

              <div className="space-y-4">
                <button 
                  onClick={() => {
                    completeTask(pendingPayload.task_id, 'all', pendingPayload.actual_minutes, pendingPayload.actual_tests);
                    setShowFeedback(false);
                    setCurrentRest(REST_IDEAS[Math.floor(Math.random() * REST_IDEAS.length)]);
                    setShowRest(true);
                  }}
                  className="w-full p-6 glass border border-accent/20 rounded-3xl flex justify-between items-center group hover:bg-accent/5 transition-all"
                >
                  <span className="font-black text-text-main">همشو انجام دادم</span>
                  <span className="text-accent font-black">+۱۰۰ امتیاز</span>
                </button>

                <button 
                  onClick={() => {
                    completeTask(pendingPayload.task_id, 'less', pendingPayload.actual_minutes, pendingPayload.actual_tests);
                    setShowFeedback(false);
                    setCurrentRest(REST_IDEAS[Math.floor(Math.random() * REST_IDEAS.length)]);
                    setShowRest(true);
                  }}
                  className="w-full p-6 glass border border-cherry/20 rounded-3xl flex justify-between items-center group hover:bg-cherry/5 transition-all"
                >
                  <span className="font-black text-text-main">کمتر خوندم</span>
                  <span className="text-cherry font-black">-۵۰ رتبه</span>
                </button>

                <button 
                  onClick={() => {
                    completeTask(pendingPayload.task_id, 'more', pendingPayload.actual_minutes, pendingPayload.actual_tests);
                    setShowFeedback(false);
                    setCurrentRest(REST_IDEAS[Math.floor(Math.random() * REST_IDEAS.length)]);
                    setShowRest(true);
                  }}
                  className="w-full p-6 glass border border-primary/20 rounded-3xl flex justify-between items-center group hover:bg-primary/5 transition-all"
                >
                  <span className="font-black text-text-main">بیشتر خوندم</span>
                  <span className="text-primary font-black">+۲۰۰ امتیاز</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Rest Period Modal */}
      <AnimatePresence>
        {showRest && (
          <div className="fixed inset-0 z-[130] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm glass p-10 rounded-[40px] border border-accent/30 text-center space-y-8"
            >
              <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mx-auto border border-accent/20">
                <Coffee className="w-10 h-10 text-accent" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black">وقت استراحت!</h3>
                <p className="text-text-secondary text-sm">سیستم نیاز به بازسازی سلول‌های خاکستری دارد.</p>
              </div>
              
              <div className="glass p-6 rounded-3xl border border-white/5 bg-white/5">
                <div className="text-[10px] font-black text-accent uppercase tracking-widest mb-2">پیشنهاد سیستم</div>
                <p className="text-sm font-bold">{currentRest.title}</p>
                <p className="text-[10px] text-text-secondary mt-1">{currentRest.desc}</p>
              </div>

              <button 
                onClick={() => {
                  setShowRest(false);
                  setShowSuccess(true);
                  setCurrentTab('dashboard');
                  setSelectedTask(null);
                  setPendingPayload(null);
                  setChecklist({ whiteNoise: false, caveProtocol: false });
                }}
                className="w-full py-4 bg-accent text-black font-black rounded-2xl hover:scale-105 transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5" />
                استراحت تمام شد
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
