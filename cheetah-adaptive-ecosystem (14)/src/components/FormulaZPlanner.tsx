import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, Settings, Calendar, Edit2, X, Target, Save, AlertTriangle, Info, Mic } from 'lucide-react';
import { Student, Task } from '../store/useDataStore';
import { cn } from '../utils/cn';

interface FormulaZPlannerProps {
  student: Student;
  onClose: () => void;
  onPublish: (tasks: Omit<Task, 'id' | 'status'>[]) => void;
}

type DraftTask = Omit<Task, 'id' | 'status'>;

const SUBJECTS_DB = [
  { id: 'bio', name: 'زیست‌شناسی', coeff: 12, type: 'specific', category: 'high' },
  { id: 'chem', name: 'شیمی', coeff: 9, type: 'specific', category: 'high' },
  { id: 'phys', name: 'فیزیک', coeff: 7, type: 'specific', category: 'medium' },
  { id: 'math', name: 'ریاضی', coeff: 7, type: 'specific', category: 'medium' },
  { id: 'lit', name: 'ادبیات', coeff: 4, type: 'general', category: 'high' },
  { id: 'rel', name: 'دینی', coeff: 3, type: 'general', category: 'medium' },
  { id: 'ara', name: 'عربی', coeff: 2, type: 'general', category: 'skill' },
  { id: 'eng', name: 'زبان', coeff: 2, type: 'general', category: 'volatile' },
];

export const FormulaZPlanner: React.FC<FormulaZPlannerProps> = ({ student, onClose, onPublish }) => {
  const [step, setStep] = useState(1);
  
  // Step 1: Basic Info
  const [dailyHours, setDailyHours] = useState<number>(8);
  const [testingAbility, setTestingAbility] = useState<number>(30); // tests per hour

  // Step 2: Subjects & Difficulty
  const [selectedSubjects, setSelectedSubjects] = useState<Record<string, { difficulty: number, pages: number, tests: number, priority: 'low' | 'medium' | 'high' }>>(() => {
    // Basic adaptive pre-fill
    const diff = student.honor > 800 ? 1.4 : student.honor < 400 ? 1.1 : 1.25;
    return {
      'bio': { difficulty: diff, pages: 20, tests: 100, priority: 'medium' },
      'chem': { difficulty: diff, pages: 15, tests: 80, priority: 'medium' },
    };
  });

  // Step 3: Calculation Results & Balancing
  const [calcResults, setCalcResults] = useState<any>(null);
  const [showWarning, setShowWarning] = useState(false);

  // Step 4: Drafts
  const [draftTasks, setDraftTasks] = useState<DraftTask[]>([]);
  const [editingTaskIndex, setEditingTaskIndex] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<{ title: string, plannedMinutes: number, plannedTests: number, priority: 'low' | 'medium' | 'high', notes: string, deadline: string }>({ 
    title: '', 
    plannedMinutes: 0, 
    plannedTests: 0,
    priority: 'medium',
    notes: '',
    deadline: ''
  });

  const [isListening, setIsListening] = useState(false);

  const handleSubjectToggle = (id: string) => {
    const newSubs = { ...selectedSubjects };
    if (newSubs[id]) {
      delete newSubs[id];
    } else {
      const diff = student.honor > 800 ? 1.4 : student.honor < 400 ? 1.1 : 1.25;
      newSubs[id] = { difficulty: diff, pages: 10, tests: 50, priority: 'medium' };
    }
    setSelectedSubjects(newSubs);
  };

  const updateSubject = (id: string, field: string, value: any) => {
    setSelectedSubjects(prev => ({
      ...prev,
      [id]: { ...prev[id], [field]: value }
    }));
  };

  const calculateFormulaZ = () => {
    // 1. Available Time
    const pureDailyTime = dailyHours - 1.5; // Subtract 1.5h fixed daily review
    const totalPureTime = pureDailyTime * 12; // 12 days (2 weeks without Fridays)

    // Calculate Mx for each subject
    let sumMx = 0;
    const subjectsData = Object.keys(selectedSubjects).map(id => {
      const sub = SUBJECTS_DB.find(s => s.id === id)!;
      const data = selectedSubjects[id];
      const Mx = sub.coeff * data.difficulty;
      sumMx += Mx;
      return { id, name: sub.name, coeff: sub.coeff, type: sub.type, category: sub.category, Mx, data };
    });

    const Z = totalPureTime / sumMx;

    let totalRequiredTime = 0;
    let totalAvailableTime = 0;

    const subjectResults = subjectsData.map(sub => {
      // Available Time for this subject (in hours)
      const availableTimeH = sub.Mx * Z;
      totalAvailableTime += availableTimeH;

      // Required Time
      const readingTimeH = (sub.data.pages * 10) / 60; // 10 mins per page
      const testingTimeH = sub.data.tests / testingAbility;
      const requiredTimeH = readingTimeH + testingTimeH;
      totalRequiredTime += requiredTimeH;

      return {
        ...sub,
        availableTimeH,
        requiredTimeH,
        readingTimeH,
        testingTimeH
      };
    });

    setCalcResults({
      totalPureTime,
      totalRequiredTime,
      subjectResults
    });

    setShowWarning(totalRequiredTime > totalPureTime);
    setStep(3);
  };

  const generatePlan = () => {
    const tasks: DraftTask[] = [];
    const today = new Date();
    
    // Apply balancing if needed
    let balancedSubjects = calcResults.subjectResults.map((sub: any) => {
      let finalTests = sub.data.tests;
      if (calcResults.totalRequiredTime > calcResults.totalPureTime) {
        // Halve tests for general or low coeff subjects
        if (sub.type === 'general' || sub.coeff < 7) {
          finalTests = Math.floor(finalTests / 2);
        }
      }
      // Calculate final daily minutes (divided by 12 days)
      // We use available time as the base, but ensure it's reasonable
      const finalTotalMinutes = sub.availableTimeH * 60;
      return { ...sub, finalTests, finalTotalMinutes };
    });

    // Generate 12 days
    let currentDayOffset = 1;
    for (let day = 1; day <= 12; day++) {
      const date = new Date(today);
      // Skip Fridays (day 5 in JS is Friday, but let's just add days and skip if Friday)
      while (true) {
        date.setDate(today.getDate() + currentDayOffset);
        if (date.getDay() !== 5) { // 5 is Friday
          currentDayOffset++;
          break;
        }
        currentDayOffset++;
      }
      
      const dateStr = date.toISOString().split('T')[0];

      // Daily Fixed Review
      tasks.push({
        studentId: student.id,
        advisorId: student.advisorId,
        title: 'مرور روزانه (فرمول Z)',
        type: 'review',
        plannedMinutes: 90,
        plannedTests: 0,
        date: dateStr
      });

      // Arrangement Rules
      let addedSpecific = 0;
      let addedGeneral = 0;

      balancedSubjects.forEach((sub: any) => {
        const dailyMinutes = Math.round(sub.finalTotalMinutes / 12);
        const dailyTests = Math.round(sub.finalTests / 12);

        if (dailyMinutes < 15) return; // Skip if too short

        // Rule: 1-2 high coeff specific every day
        if (sub.type === 'specific' && sub.category === 'high' && addedSpecific < 2) {
          tasks.push({ studentId: student.id, advisorId: student.advisorId, title: sub.name, type: 'study', plannedMinutes: dailyMinutes, plannedTests: dailyTests, date: dateStr });
          addedSpecific++;
        }
        // Rule: 1 high coeff general every day
        else if (sub.type === 'general' && sub.category === 'high' && addedGeneral < 1) {
          tasks.push({ studentId: student.id, advisorId: student.advisorId, title: sub.name, type: 'study', plannedMinutes: dailyMinutes, plannedTests: dailyTests, date: dateStr });
          addedGeneral++;
        }
        // Rule: Volatile every day but short
        else if (sub.category === 'volatile') {
          tasks.push({ studentId: student.id, advisorId: student.advisorId, title: sub.name, type: 'review', plannedMinutes: 30, plannedTests: dailyTests, date: dateStr });
        }
        // Rule: Skill (Arabic) in blocks (e.g., days 1-4)
        else if (sub.category === 'skill' && day <= 4) {
          tasks.push({ studentId: student.id, advisorId: student.advisorId, title: sub.name, type: 'study', plannedMinutes: dailyMinutes * 3, plannedTests: dailyTests * 3, date: dateStr });
        }
        // Other subjects
        else if (sub.type === 'specific' && sub.category !== 'high') {
           tasks.push({ studentId: student.id, advisorId: student.advisorId, title: sub.name, type: 'study', plannedMinutes: dailyMinutes, plannedTests: dailyTests, date: dateStr });
        }
      });

      // Add Complementary Exercises
      if (day % 3 === 0) {
        tasks.push({
          studentId: student.id,
          advisorId: student.advisorId,
          title: 'تمرینات مکمل (Stroop / کمان‌خوانی)',
          type: 'review',
          plannedMinutes: 15,
          plannedTests: 0,
          date: dateStr
        });
      }
    }

    setDraftTasks(tasks);
    setStep(4);
  };

  const handleEditSave = () => {
    if (editingTaskIndex !== null) {
      const newTasks = [...draftTasks];
      newTasks[editingTaskIndex] = {
        ...newTasks[editingTaskIndex],
        title: editForm.title,
        plannedMinutes: editForm.plannedMinutes,
        plannedTests: editForm.plannedTests,
        priority: editForm.priority,
        notes: editForm.notes,
        deadline: editForm.deadline
      };
      setDraftTasks(newTasks);
      setEditingTaskIndex(null);
    }
  };

  const groupedTasks = draftTasks.reduce((acc, task, index) => {
    if (!acc[task.date]) acc[task.date] = [];
    acc[task.date].push({ ...task, originalIndex: index });
    return acc;
  }, {} as Record<string, (DraftTask & { originalIndex: number })[]>);

  return (
    <div className="glass rounded-[40px] border border-white/5 overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-accent/80 p-8 text-white flex justify-between items-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
        <div className="relative z-10">
          <h2 className="text-2xl font-black flex items-center gap-3 tracking-tight">
            <Settings className="w-8 h-8 animate-spin-slow" />
            موتور برنامه‌ریزی Formula Z
          </h2>
          <p className="text-white/70 text-xs mt-2 uppercase tracking-widest font-bold">در حال راه‌اندازی برنامه برای: {student.name}</p>
        </div>
        <button onClick={onClose} className="relative z-10 p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all glitch-hover">
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-between px-8 py-6 bg-black/20 border-b border-white/5 overflow-x-auto">
        {[
          { num: 1, label: 'تنظیمات پایه' },
          { num: 2, label: 'ماتریس دروس' },
          { num: 3, label: 'محاسبات Z' },
          { num: 4, label: 'خروجی نهایی' }
        ].map((s, i) => (
          <div key={s.num} className="flex items-center gap-4 flex-shrink-0">
            <div className={cn(
              "w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm transition-all shadow-lg",
              step >= s.num ? "bg-primary text-white shadow-primary/20" : "bg-white/5 text-text-secondary border border-white/10"
            )}>
              {step > s.num ? <CheckCircle2 className="w-6 h-6" /> : s.num}
            </div>
            <span className={cn("text-xs font-black uppercase tracking-widest", step >= s.num ? "text-text-main" : "text-text-secondary")}>
              {s.label}
            </span>
            {i < 3 && <div className="w-8 h-px bg-white/10 mx-2"></div>}
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="p-8">
        {step === 1 && (
          <div className="space-y-8 animate-in slide-in-from-left-4">
            <div className="glass p-6 rounded-3xl border border-primary/20 flex gap-4 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
              <Info className="w-8 h-8 text-primary flex-shrink-0" />
              <div className="text-sm leading-relaxed text-text-secondary">
                <strong className="text-primary uppercase tracking-widest block mb-2">فاز ۱: محاسبه زمان در دسترس</strong>
                بر اساس متد استاد فرحمند، برنامه برای ۱۲ روز (بدون جمعه‌ها) تنظیم می‌شود. ۱.۵ ساعت مرور ثابت روزانه به صورت خودکار کسر خواهد شد.
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-xs font-black text-text-secondary uppercase tracking-widest flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  ساعات مطالعه روزانه
                </label>
                <div className="relative group">
                  <input 
                    type="number" 
                    value={dailyHours}
                    onChange={(e) => setDailyHours(Number(e.target.value))}
                    className="w-full p-5 glass border border-white/10 rounded-2xl text-lg font-bold focus:border-primary transition-all outline-none"
                  />
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-text-secondary text-xs font-black uppercase">ساعت</span>
                </div>
                <p className="text-[10px] text-primary font-bold uppercase tracking-tighter">خالص روزانه: {Math.max(0, dailyHours - 1.5)}ساعت</p>
              </div>
              <div className="space-y-3">
                <label className="text-xs font-black text-text-secondary uppercase tracking-widest flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  سرعت تست‌زنی
                </label>
                <div className="relative group">
                  <input 
                    type="number" 
                    value={testingAbility}
                    onChange={(e) => setTestingAbility(Number(e.target.value))}
                    className="w-full p-5 glass border border-white/10 rounded-2xl text-lg font-bold focus:border-primary transition-all outline-none"
                  />
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-text-secondary text-xs font-black uppercase">تست در ساعت</span>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end pt-4">
              <button 
                onClick={() => setStep(2)}
                className="bg-primary text-white px-10 py-5 rounded-[24px] font-black flex items-center gap-3 hover:bg-primary-hover transition-all shadow-lg shadow-primary/20 uppercase tracking-widest glitch-hover"
              >
                بعدی: تنظیم ماتریس
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8 animate-in slide-in-from-left-4">
            <div className="glass p-6 rounded-3xl border border-primary/20 flex gap-4 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
              <Info className="w-8 h-8 text-primary flex-shrink-0" />
              <div className="text-sm leading-relaxed text-text-secondary">
                <strong className="text-primary uppercase tracking-widest block mb-2">فاز ۲: تحلیل زمان مورد نیاز</strong>
                دروس مدنظر برای این ۲ هفته را انتخاب کنید. ضریب سختی (قوی: ۱.۱، متوسط: ۱.۲۵، ضعیف: ۱.۴) و حجم کار را مشخص کنید.
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 max-h-[450px] overflow-y-auto pr-4 custom-scrollbar">
              {SUBJECTS_DB.map((sub) => {
                const isSelected = !!selectedSubjects[sub.id];
                return (
                  <div key={sub.id} className={cn(
                    "glass rounded-3xl p-6 border transition-all group",
                    isSelected ? "border-primary/50 bg-primary/5" : "border-white/5 hover:border-white/20"
                  )}>
                    <div className="flex items-center gap-4 cursor-pointer" onClick={() => handleSubjectToggle(sub.id)}>
                      <div className={cn(
                        "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                        isSelected ? "bg-primary border-primary" : "border-white/20"
                      )}>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                      </div>
                      <span className="font-black text-lg text-text-main group-hover:text-primary transition-colors">{sub.name}</span>
                      <span className="text-[10px] font-black bg-white/5 text-text-secondary px-3 py-1.5 rounded-xl uppercase tracking-widest">ضریب: {sub.coeff}</span>
                    </div>
                    
                    {isSelected && (
                      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 pl-10">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest">سطح سختی</label>
                          <select 
                            value={selectedSubjects[sub.id].difficulty}
                            onChange={(e) => updateSubject(sub.id, 'difficulty', Number(e.target.value))}
                            className="w-full glass text-sm border border-white/10 rounded-xl p-3 text-text-main outline-none focus:border-primary transition-all"
                          >
                            <option value={1.1}>بالا (۱.۱)</option>
                            <option value={1.25}>متوسط (۱.۲۵)</option>
                            <option value={1.4}>پایین (۱.۴)</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest">تعداد صفحه</label>
                          <input 
                            type="number" 
                            value={selectedSubjects[sub.id].pages}
                            onChange={(e) => updateSubject(sub.id, 'pages', Number(e.target.value))}
                            className="w-full glass text-sm border border-white/10 rounded-xl p-3 text-text-main outline-none focus:border-primary transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest">تعداد تست</label>
                          <input 
                            type="number" 
                            value={selectedSubjects[sub.id].tests}
                            onChange={(e) => updateSubject(sub.id, 'tests', Number(e.target.value))}
                            className="w-full glass text-sm border border-white/10 rounded-xl p-3 text-text-main outline-none focus:border-primary transition-all"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between pt-4">
              <button 
                onClick={() => setStep(1)}
                className="text-text-secondary px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:text-text-main transition-all uppercase tracking-widest glitch-hover"
              >
                <ChevronRight className="w-5 h-5" />
                قبلی
              </button>
              <button 
                onClick={calculateFormulaZ}
                disabled={Object.keys(selectedSubjects).length === 0}
                className="bg-primary text-white px-10 py-5 rounded-[24px] font-black flex items-center gap-3 hover:bg-primary-hover transition-all shadow-lg shadow-primary/20 disabled:opacity-50 uppercase tracking-widest glitch-hover"
              >
                محاسبه فرمول Z
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && calcResults && (
          <div className="space-y-8 animate-in slide-in-from-left-4">
            <div className="glass p-6 rounded-3xl border border-primary/20 flex gap-4 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
              <Info className="w-8 h-8 text-primary flex-shrink-0" />
              <div className="text-sm leading-relaxed text-text-secondary">
                <strong className="text-primary uppercase tracking-widest block mb-2">فاز ۳: تعادل و چیدمان</strong>
                زمان در دسترس و مورد نیاز مقایسه شده است. فرمول Z زمان‌ها را بر اساس $M_x$ تقسیم کرده است.
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="glass p-8 rounded-[32px] border border-white/5 text-center">
                <p className="text-[10px] font-black text-text-secondary uppercase tracking-widest mb-2">زمان خالص در دسترس</p>
                <p className="text-4xl font-black text-text-main">{calcResults.totalPureTime.toFixed(1)}ساعت</p>
              </div>
              <div className={cn(
                "glass p-8 rounded-[32px] border text-center",
                showWarning ? "border-danger/30 bg-danger/5" : "border-accent/30 bg-accent/5"
              )}>
                <p className={cn("text-[10px] font-black uppercase tracking-widest mb-2", showWarning ? "text-danger" : "text-accent")}>زمان مورد نیاز</p>
                <p className={cn("text-4xl font-black", showWarning ? "text-danger" : "text-accent")}>
                  {calcResults.totalRequiredTime.toFixed(1)}ساعت
                </p>
              </div>
            </div>

            {showWarning && (
              <div className="glass p-6 rounded-3xl border border-danger/30 bg-danger/5 text-danger flex gap-4">
                <AlertTriangle className="w-8 h-8 flex-shrink-0" />
                <div className="text-sm leading-relaxed">
                  <strong className="uppercase tracking-widest block mb-1">هشدار تعادل:</strong> زمان مورد نیاز بیشتر از زمان در دسترس است. طبق قوانین فرمول Z، تعداد تست‌های دروس عمومی و کم‌ضریب نصف خواهد شد.
                </div>
              </div>
            )}

            <div className="glass rounded-3xl border border-white/5 overflow-hidden">
              <table className="w-full text-right text-sm">
                <thead>
                  <tr className="bg-white/5 text-text-secondary uppercase tracking-widest text-[10px] font-black">
                    <th className="p-5">درس</th>
                    <th className="p-5">ضریب Mx</th>
                    <th className="p-5">در دسترس</th>
                    <th className="p-5">مورد نیاز</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {calcResults.subjectResults.map((sub: any) => (
                    <tr key={sub.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-5 font-black text-text-main">{sub.name}</td>
                      <td className="p-5 text-text-secondary font-mono">{sub.Mx.toFixed(2)}</td>
                      <td className="p-5 text-primary font-black">{sub.availableTimeH.toFixed(1)}ساعت</td>
                      <td className="p-5 text-accent font-black">{sub.requiredTimeH.toFixed(1)}ساعت</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between pt-4">
              <button 
                onClick={() => setStep(2)}
                className="text-text-secondary px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:text-text-main transition-all uppercase tracking-widest glitch-hover"
              >
                <ChevronRight className="w-5 h-5" />
                قبلی
              </button>
              <button 
                onClick={generatePlan}
                className="bg-primary text-white px-10 py-5 rounded-[24px] font-black flex items-center gap-3 hover:bg-primary-hover transition-all shadow-lg shadow-primary/20 uppercase tracking-widest glitch-hover"
              >
                <Settings className="w-6 h-6 animate-spin-slow" />
                نهایی‌سازی ساختار
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-8 animate-in slide-in-from-left-4">
            <div className="glass p-6 rounded-3xl border border-primary/20 flex gap-4 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
              <Info className="w-8 h-8 text-primary flex-shrink-0" />
              <div className="text-sm leading-relaxed text-text-secondary">
                <strong className="text-primary uppercase tracking-widest block mb-2">فاز ۴: همگام‌سازی نهایی</strong>
                برنامه بر اساس قوانین چیدمان (دروس مهارتی، فرار، هم‌جنس) چیده شد. تایم‌های استراحت و تمرینات مکمل لحاظ شده‌اند.
              </div>
            </div>

            <div className="flex justify-between items-center">
              <h3 className="text-lg font-black tracking-tight">پیش‌نمایش برنامه</h3>
              <span className="bg-accent/10 text-accent border border-accent/20 px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest">
                {draftTasks.length} گره مطالعاتی ایجاد شد
              </span>
            </div>

            <div className="max-h-[450px] overflow-y-auto pr-4 space-y-8 custom-scrollbar">
              {Object.entries(groupedTasks).map(([date, tasks], dayIndex) => (
                <div key={date} className="glass rounded-[32px] p-6 border border-white/5">
                  <div className="flex justify-between items-center mb-6">
                    <h4 className="font-black text-primary flex items-center gap-3 uppercase tracking-widest text-xs">
                      <Calendar className="w-4 h-4" />
                      روز {dayIndex + 1} <span className="text-text-secondary opacity-50">/ {date}</span>
                    </h4>
                    {dayIndex < 3 && (
                      <span className="text-[10px] bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded-xl font-black uppercase tracking-widest">فاز P2P</span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {tasks.map((task) => (
                      <div key={task.originalIndex} className={cn(
                        "glass p-5 rounded-2xl border flex justify-between items-center group transition-all",
                        task.priority === 'high' ? "border-danger/30 bg-danger/5" : "border-white/5 hover:border-primary/30"
                      )}>
                        <div>
                          <div className="flex items-center gap-2">
                            <div className="font-black text-sm text-text-main group-hover:text-primary transition-colors">{task.title}</div>
                            {task.priority === 'high' && <span className="text-[8px] bg-danger text-white px-2 py-0.5 rounded-full font-black animate-pulse">فوری</span>}
                          </div>
                          <div className="text-[10px] text-text-secondary mt-2 uppercase tracking-tighter flex gap-4 font-bold">
                            <span className="flex items-center gap-1"><div className="w-1 h-1 rounded-full bg-primary" /> {task.plannedMinutes}دقیقه</span>
                            {task.plannedTests > 0 && <span className="flex items-center gap-1"><div className="w-1 h-1 rounded-full bg-accent" /> {task.plannedTests} تست</span>}
                          </div>
                        </div>
                        <button 
                          onClick={() => {
                            setEditingTaskIndex(task.originalIndex);
                            setEditForm({ 
                              title: task.title, 
                              plannedMinutes: task.plannedMinutes, 
                              plannedTests: task.plannedTests,
                              priority: task.priority || 'medium',
                              notes: task.notes || '',
                              deadline: task.deadline || ''
                            });
                          }}
                          className="p-3 text-text-secondary hover:text-primary hover:bg-primary/10 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between pt-6 border-t border-white/5">
              <button 
                onClick={() => setStep(3)}
                className="text-text-secondary px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:text-text-main transition-all uppercase tracking-widest glitch-hover"
              >
                <ChevronRight className="w-5 h-5" />
                برگشت
              </button>
              <button 
                onClick={() => onPublish(draftTasks)}
                className="bg-accent text-dark px-10 py-5 rounded-[24px] font-black flex items-center gap-3 hover:bg-accent/80 transition-all shadow-lg shadow-accent/20 uppercase tracking-widest glitch-hover"
              >
                <CheckCircle2 className="w-6 h-6" />
                اشتراک‌گذاری با عامل
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Task Modal */}
      {editingTaskIndex !== null && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-8 animate-in fade-in">
          <div className="glass w-full max-w-md rounded-[40px] border border-white/10 p-10 shadow-2xl">
            <h3 className="text-xl font-black mb-8 tracking-tight uppercase tracking-widest">ویرایش گره مطالعاتی</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest">عنوان گره</label>
                <input 
                  type="text" 
                  value={editForm.title}
                  onChange={e => setEditForm({...editForm, title: e.target.value})}
                  className="w-full p-4 glass border border-white/10 rounded-2xl text-text-main font-bold focus:border-primary outline-none transition-all"
                />
              </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest">زمان گره (دقیقه)</label>
                            <input 
                              type="range" 
                              min="15" 
                              max="300" 
                              step="15"
                              value={editForm.plannedMinutes}
                              onChange={e => setEditForm({...editForm, plannedMinutes: Number(e.target.value)})}
                              className="w-full accent-primary"
                            />
                            <div className="text-center font-black text-primary">{editForm.plannedMinutes} دقیقه</div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest">تعداد تست هدف</label>
                            <input 
                              type="range" 
                              min="0" 
                              max="200" 
                              step="5"
                              value={editForm.plannedTests}
                              onChange={e => setEditForm({...editForm, plannedTests: Number(e.target.value)})}
                              className="w-full accent-accent"
                            />
                            <div className="text-center font-black text-accent">{editForm.plannedTests} تست</div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest">اولویت گره</label>
                            <select 
                              value={editForm.priority}
                              onChange={e => setEditForm({...editForm, priority: e.target.value as any})}
                              className="w-full p-4 glass border border-white/10 rounded-2xl text-xs font-bold focus:border-primary outline-none"
                            >
                              <option value="low">کم‌اولویت</option>
                              <option value="medium">متوسط</option>
                              <option value="high">فوری / بحرانی</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest">ددلاین اختصاصی</label>
                            <input 
                              type="date" 
                              value={editForm.deadline}
                              onChange={e => setEditForm({...editForm, deadline: e.target.value})}
                              className="w-full p-4 glass border border-white/10 rounded-2xl text-xs font-bold focus:border-primary outline-none"
                            />
                          </div>
                        </div>

                        <div className="space-y-2 relative">
                          <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest flex items-center gap-2">
                            توضیحات و نکات تسک
                            <button 
                              onClick={() => {
                                setIsListening(!isListening);
                                if (!isListening) {
                                  setTimeout(() => {
                                    setEditForm(p => ({ ...p, notes: p.notes + ' (توضیح صوتی آزمایشی)' }));
                                    setIsListening(false);
                                  }, 2000);
                                }
                              }}
                              className={cn("p-2 rounded-lg transition-all", isListening ? "bg-danger text-white animate-pulse" : "bg-primary/10 text-primary hover:bg-primary/20")}
                            >
                              <Mic className="w-3 h-3" />
                            </button>
                          </label>
                          <textarea 
                            value={editForm.notes}
                            onChange={e => setEditForm({...editForm, notes: e.target.value})}
                            placeholder="جزئیات این تسک را وارد کنید..."
                            className="w-full p-4 glass border border-white/10 rounded-2xl text-xs font-bold focus:border-primary outline-none h-24 resize-none"
                          />
                        </div>
            <div className="flex gap-4 mt-10">
              <button 
                onClick={handleEditSave}
                className="flex-1 bg-primary text-white py-5 rounded-[24px] font-black hover:bg-primary-hover flex justify-center items-center gap-3 transition-all uppercase tracking-widest glitch-hover"
              >
                <Save className="w-5 h-5" /> ذخیره
              </button>
              <button 
                onClick={() => setEditingTaskIndex(null)}
                className="flex-1 glass text-text-secondary py-5 rounded-[24px] font-black hover:text-text-main transition-all uppercase tracking-widest"
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
