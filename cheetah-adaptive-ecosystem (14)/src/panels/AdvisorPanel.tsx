import React, { useState, useMemo } from 'react';
import { Layout } from '../components/Layout';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  CreditCard, 
  Search, 
  ChevronRight, 
  CheckCircle2, 
  Settings, 
  Edit2, 
  Activity,
  TrendingUp,
  AlertCircle,
  FileText,
  Volume2,
  Link as LinkIcon,
  Mic,
  Plus,
  Download,
  Share2,
  PieChart,
  Save,
  ArrowUpDown,
  MessageSquare
} from 'lucide-react';
import { useDataStore, Student, Task } from '../store/useDataStore';
import { cn } from '../utils/cn';
import { FormulaZPlanner } from '../components/FormulaZPlanner';
import { CheetahXMascot } from '../components/CheetahXMascot';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar, Cell
} from 'recharts';

// --- Sub-components for better organization ---

const StatCard: React.FC<{ title: string; value: string | number; icon: any; color: string; trend?: string }> = ({ title, value, icon: Icon, color, trend }) => (
  <div className={cn("glass p-8 rounded-[40px] border relative overflow-hidden group transition-all hover:scale-[1.02]", color)}>
    <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition-all duration-700" />
    <div className="relative z-10">
      <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-6 border border-white/20">
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div className="flex items-baseline gap-2">
        <h3 className="text-4xl font-black text-white tracking-tighter">{value}</h3>
        {trend && <span className="text-[10px] font-bold text-white/70">{trend}</span>}
      </div>
      <p className="text-[9px] text-white/60 mt-2 uppercase tracking-[0.2em] font-black">{title}</p>
    </div>
  </div>
);

const RadarPerformance: React.FC<{ data: { [key: string]: number } }> = ({ data }) => {
  const chartData = Object.entries(data).map(([subject, value]) => ({ subject, value }));
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
          <PolarGrid stroke="rgba(255,255,255,0.1)" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }} />
          <Radar
            name="Performance"
            dataKey="value"
            stroke="var(--color-primary)"
            fill="var(--color-primary)"
            fillOpacity={0.4}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

const TrendLine: React.FC<{ data: { date: string; traz: number }[] }> = ({ data }) => (
  <div className="h-64 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }} axisLine={false} tickLine={false} domain={['dataMin - 500', 'dataMax + 500']} />
        <Tooltip 
          contentStyle={{ backgroundColor: 'rgba(20,20,20,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', fontSize: '12px' }}
          itemStyle={{ color: 'var(--color-accent)' }}
        />
        <Line type="monotone" dataKey="traz" stroke="var(--color-accent)" strokeWidth={3} dot={{ fill: 'var(--color-accent)', r: 4 }} activeDot={{ r: 6, stroke: 'white', strokeWidth: 2 }} />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

export const AdvisorPanel: React.FC = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showPlanner, setShowPlanner] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Student>>({});
  const [studentTab, setStudentTab] = useState('analysis');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGrade, setFilterGrade] = useState('all');
  const [filterMajor, setFilterMajor] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskFilterStatus, setTaskFilterStatus] = useState<string>('all');
  const [taskFilterType, setTaskFilterType] = useState<string>('all');
  
  const [advisorNoteDraft, setAdvisorNoteDraft] = useState('');

  const { 
    students, 
    behavioralLogs,
    getTodayStats, 
    addTasks, 
    updateStudent, 
    updateTask,
    getStudentTasksByDate,
    advisorTasks,
    toggleAdvisorTask,
    sharedResources,
  } = useDataStore();

  const avgFocusRate = useMemo(() => {
    if (!behavioralLogs || behavioralLogs.length === 0) return 84;
    const totalFocus = behavioralLogs.reduce((acc, log) => {
      try {
        const data = JSON.parse(log.sessionData);
        return acc + (data.focus_rating || 0);
      } catch { return acc; }
    }, 0);
    return Math.round(totalFocus / behavioralLogs.length);
  }, [behavioralLogs]);
  
  // In a real app, we'd filter by the logged-in advisor's ID
  let myStudents = students.filter(s => 
    (filterGrade === 'all' || s.grade === filterGrade) &&
    (filterMajor === 'all' || s.major === filterMajor) &&
    (s.id.toLowerCase().includes(searchQuery.toLowerCase()) || s.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  myStudents = [...myStudents].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'grade') return a.grade.localeCompare(b.grade);
    if (sortBy === 'major') return a.major.localeCompare(b.major);
    if (sortBy === 'honor') return b.honor - a.honor;
    if (sortBy === 'points') return b.points - a.points;
    if (sortBy === 'diamonds') return b.diamonds - a.diamonds;
    return 0;
  });
  
  const expiringContracts = students.filter(s => {
    if (!s.contractEnd) return false;
    const end = new Date(s.contractEnd.replace(/\//g, '-'));
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    return diff > 0 && diff < (1000 * 60 * 60 * 24 * 15); // 15 days
  }).length;
  
  const todayStr = new Date().toISOString().split('T')[0];

  // Calculate aggregate stats for dashboard
  let totalTasksCount = 0;
  let totalCompletedTasksCount = 0;
  students.forEach(s => {
    const stats = getTodayStats(s.id, 'a1', todayStr);
    totalTasksCount += stats.totalTasks;
    totalCompletedTasksCount += stats.completedTasks;
  });

  const advisorProgressRate = totalTasksCount > 0 ? Math.round((totalCompletedTasksCount / totalTasksCount) * 100) : 0;
  
  const getStudentTasks = (studentId: string) => {
    const allTasks = getStudentTasksByDate(studentId, todayStr);
    return allTasks.filter(t => 
      (taskFilterStatus === 'all' || t.status === taskFilterStatus) &&
      (taskFilterType === 'all' || t.type === taskFilterType)
    );
  };

  const handleStartEdit = () => {
    if (selectedStudent) {
      setEditForm({
        name: selectedStudent.name,
        grade: selectedStudent.grade,
        major: selectedStudent.major,
        bio: selectedStudent.bio || '',
        favoriteSong: selectedStudent.favoriteSong || '',
        hobbies: selectedStudent.hobbies || [],
      });
      setIsEditing(true);
    }
  };

  const handleSaveEdit = () => {
    if (selectedStudent) {
      updateStudent(selectedStudent.id, editForm);
      setSelectedStudent({ ...selectedStudent, ...editForm });
      setIsEditing(false);
      setToastMessage('اطلاعات دانش‌آموز با موفقیت بروزرسانی شد!');
      setTimeout(() => setToastMessage(''), 3000);
    }
  };

  const handleSaveAdvisorNote = () => {
    if (selectedStudent) {
      updateStudent(selectedStudent.id, { advisorNotes: advisorNoteDraft });
      setSelectedStudent({ ...selectedStudent, advisorNotes: advisorNoteDraft });
      setToastMessage('یادداشت خصوصی ذخیره شد!');
      setTimeout(() => setToastMessage(''), 3000);
    }
  };

  const handleStartEditTask = (task: Task) => {
    setEditingTask(task);
  };

  const handleSaveTaskEdit = (updates: Partial<Task>) => {
    if (editingTask) {
      updateTask(editingTask.id, updates);
      setEditingTask(null);
      setToastMessage('تسک با موفقیت ویرایش شد!');
      setTimeout(() => setToastMessage(''), 3000);
    }
  };

  const handlePublishPlan = (draftTasks: Omit<Task, 'id' | 'status'>[]) => {
    addTasks(draftTasks);
    setShowPlanner(false);
    setToastMessage('برنامه با موفقیت برای دانش‌آموز منتشر شد!');
    setTimeout(() => setToastMessage(''), 3000);
  };

  const navItems = [
    { id: 'dashboard', label: 'مرکز فرماندهی', icon: LayoutDashboard },
    { id: 'overview', label: 'دید کلی پلتفرم', icon: PieChart },
    { id: 'students', label: 'دانش‌آموزان', icon: Users },
    { id: 'toolkit', label: 'جعبه ابزار', icon: Briefcase },
    { id: 'financial', label: 'مدیریت مالی', icon: CreditCard },
  ];

  // Use the pre-calculated stats or recalculate if needed, but avoid re-declaring block-scoped variables
  let totalStudentsCount = students.length;
  let totalMinutesAggregate = 0;

  students.forEach(s => {
    const stats = getTodayStats(s.id, 'a1', todayStr);
    totalMinutesAggregate += stats.totalMinutes;
  });

  const avgMinutes = totalStudentsCount > 0 ? Math.round(totalMinutesAggregate / totalStudentsCount) : 0;
  const formatHours = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h > 0 ? `${h}س ` : ''}${m > 0 ? `${m}د` : '0د'}`;
  };

  return (
    <Layout navItems={navItems} currentView={currentView} setCurrentView={setCurrentView} title="سیستم فرماندهی چیتا">
      {currentView === 'dashboard' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-10"
        >
          {/* Dashboard Header Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="عامل‌های فعال" value={totalStudentsCount} icon={Users} color="border-primary/20 bg-primary/10" />
            <StatCard title="نرخ پیشرفت کل" value={`${advisorProgressRate}%`} icon={TrendingUp} color="border-accent/20 bg-accent/10" />
            <StatCard title="تسک‌های تکمیل شده" value={totalCompletedTasksCount} icon={CheckCircle2} color="border-white/10" />
            <StatCard title="نیاز به تمدید" value={expiringContracts} icon={AlertCircle} color="border-danger/20 bg-danger/10" trend="فوری" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Advisor Performance Insights */}
            <div className="lg:col-span-3">
              <div className="glass rounded-[48px] p-10 border border-border-subtle shadow-2xl relative overflow-hidden bg-gradient-to-br from-white/[0.02] to-transparent">
                <div className="flex justify-between items-center mb-10">
                  <h2 className="text-2xl font-black tracking-tight flex items-center gap-4">
                    <TrendingUp className="w-6 h-6 text-accent" />
                    تحلیل عملکرد شما به عنوان لیدر 💎
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                  <div className="p-8 glass border border-white/5 rounded-[32px] text-center">
                    <p className="text-[10px] font-black text-text-secondary uppercase tracking-widest mb-2">دانش‌آموزان هدفمند</p>
                    <p className="text-3xl font-black text-accent">{students.filter(s => s.honor > 900).length}</p>
                    <p className="text-[10px] text-text-secondary mt-1">بیش از ۹۰۰ اعتبار</p>
                  </div>
                  <div className="p-8 glass border border-white/5 rounded-[32px] text-center">
                    <p className="text-[10px] font-black text-text-secondary uppercase tracking-widest mb-2">استمرار طلایی</p>
                    <p className="text-3xl font-black text-primary">{students.filter(s => s.streak > 7).length}</p>
                    <p className="text-[10px] text-text-secondary mt-1">زنجیره بیش از ۷ روز</p>
                  </div>
                  <div className="p-8 glass border border-white/5 rounded-[32px] text-center">
                    <p className="text-[10px] font-black text-text-secondary uppercase tracking-widest mb-2">فشار کاری (تسک/عامل)</p>
                    <p className="text-3xl font-black text-white">{(totalTasksCount / (totalStudentsCount || 1)).toFixed(1)}</p>
                    <p className="text-[10px] text-text-secondary mt-1">تراکم وظایف روزانه</p>
                  </div>
                  <div className="p-8 glass border border-white/5 rounded-[32px] text-center">
                    <p className="text-[10px] font-black text-text-secondary uppercase tracking-widest mb-2">رضایت عامل‌ها</p>
                    <p className="text-3xl font-black text-accent">۹۸٪</p>
                    <p className="text-[10px] text-text-secondary mt-1">بر اساس فعالیت مستمر</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Alerts & Insights */}
            <div className="lg:col-span-2 space-y-10">
              <div className="glass rounded-[48px] p-10 border border-border-subtle shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-danger/30 to-transparent" />
                <div className="flex justify-between items-center mb-10">
                  <h2 className="text-2xl font-black tracking-tight flex items-center gap-4">
                    <div className="w-3 h-3 rounded-full bg-danger animate-ping" />
                    هشدارهای هوشمند سیستم 🚨
                  </h2>
                </div>
                <div className="space-y-6">
                  {students.filter(s => getTodayStats(s.id, 'a1', todayStr).completedTasks === 0 && getTodayStats(s.id, 'a1', todayStr).totalTasks > 0).length > 0 ? (
                    students.filter(s => getTodayStats(s.id, 'a1', todayStr).completedTasks === 0 && getTodayStats(s.id, 'a1', todayStr).totalTasks > 0).map(student => (
                      <div key={student.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-8 glass border border-danger/10 rounded-[32px] hover:border-danger/30 transition-all group relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-danger/20" />
                        <div className="mb-4 md:mb-0">
                          <h4 className="font-black text-xl group-hover:text-danger transition-colors">{student.name}</h4>
                          <p className="text-xs text-text-secondary mt-2 font-medium">افت شدید ساعت مطالعه: ۳ روز است که گزارشی ثبت نشده است.</p>
                        </div>
                        <button 
                          onClick={() => {
                            setSelectedStudent(student);
                            setCurrentView('students');
                          }}
                          className="px-8 py-4 bg-danger/10 text-danger border border-danger/20 rounded-2xl text-[10px] font-black hover:bg-danger hover:text-white transition-all uppercase tracking-[0.2em] shadow-lg"
                        >
                          بررسی فوری
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-20 glass rounded-[32px] border border-dashed border-white/10">
                      <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-accent/20">
                        <CheckCircle2 className="w-8 h-8 text-accent" />
                      </div>
                      <p className="text-text-secondary text-sm font-bold uppercase tracking-widest">تمام سیستم‌ها در وضعیت عملیاتی ۱۰۰٪ هستند. 🎉</p>
                    </div>
                  )}
                  
                  {/* Additional insights mock */}
                  <div className="p-8 glass border border-primary/10 rounded-[32px] flex items-center gap-6">
                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                      <TrendingUp className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-black text-lg">تحلیل هفتگی آماده شد</h4>
                      <p className="text-xs text-text-secondary mt-1">تیم دوازدهم تجربی با ۱۵٪ صعود در تست‌زنی، رکورد جدیدی ثبت کرد.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Advisor To-Do List */}
            <div className="lg:col-span-1">
              <div className="glass rounded-[48px] p-10 border border-border-subtle shadow-2xl h-full">
                <div className="flex justify-between items-center mb-10">
                  <h3 className="text-2xl font-black tracking-tight">تسک‌های امروز ✅</h3>
                </div>
                <div className="space-y-6">
                  {advisorTasks.map(task => (
                    <div 
                      key={task.id} 
                      onClick={() => toggleAdvisorTask(task.id)}
                      className={cn(
                        "p-6 rounded-3xl border transition-all cursor-pointer flex items-center gap-4 group",
                        task.isCompleted 
                          ? "bg-white/5 border-white/10 opacity-50" 
                          : "glass border-primary/20 hover:border-primary"
                      )}
                    >
                      <div className={cn(
                        "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                        task.isCompleted ? "bg-primary border-primary" : "border-primary/40 group-hover:border-primary"
                      )}>
                        {task.isCompleted && <CheckCircle2 className="w-4 h-4 text-white" />}
                      </div>
                      <div className="flex-1">
                        <p className={cn("text-xs font-bold", task.isCompleted ? "line-through text-text-secondary" : "text-text-main")}>
                          {task.title}
                        </p>
                        <span className={cn(
                          "text-[8px] font-black uppercase tracking-widest mt-1 inline-block px-2 py-0.5 rounded-md",
                          task.priority === 'high' ? "bg-danger/10 text-danger" : 
                          task.priority === 'medium' ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"
                        )}>
                          {task.priority === 'high' ? 'مهم' : task.priority === 'medium' ? 'عادی' : 'روتین'}
                        </span>
                      </div>
                    </div>
                  ))}
                  <button className="w-full py-4 border-2 border-dashed border-white/10 rounded-2xl text-[10px] font-black text-text-secondary hover:border-primary/40 hover:text-primary transition-all flex items-center justify-center gap-2">
                    <Plus className="w-4 h-4" /> افزودن تسک جدید
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {currentView === 'overview' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-10"
        >
          {/* Enhanced Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass p-8 rounded-[40px] border border-primary/20 bg-primary/5">
              <p className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] mb-2">میانگین مطالعه امروز</p>
              <h3 className="text-3xl font-black text-text-main">{formatHours(avgMinutes)}</h3>
              <div className="mt-4 flex items-center gap-2 text-[10px] text-accent font-bold">
                <TrendingUp className="w-3 h-3" /> +۱۲٪ نسبت به دیروز
              </div>
            </div>
            <div className="glass p-8 rounded-[40px] border border-accent/20 bg-accent/5">
              <p className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] mb-2">تمرکز میانگین شبکه</p>
              <h3 className="text-3xl font-black text-text-main">{avgFocusRate}٪</h3>
              <p className="text-[10px] text-text-secondary mt-2">بر اساس آنالیز رفتاری CheetahX</p>
            </div>
            <div className="glass p-8 rounded-[40px] border border-white/10">
              <p className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] mb-2">تراکنش الماس‌ها</p>
              <h3 className="text-3xl font-black text-text-main">۱.۲۴۰ 💎</h3>
              <p className="text-[10px] text-text-secondary mt-2">گردش الماس در بین واحدهای تحت فرمان</p>
            </div>
          </div>

          <div className="glass rounded-[48px] p-10 border border-border-subtle shadow-2xl">
            <h2 className="text-2xl font-black mb-10">دید کلی وضعیت تمام عامل‌ها 📊</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold text-text-secondary">توزیع وضعیت تسک‌ها</h3>
                  <div className="text-[10px] font-black text-text-secondary uppercase tracking-widest">مجموع کل: {totalTasksCount}</div>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { name: 'تکمیل شده', count: totalCompletedTasksCount, color: 'var(--color-accent)' },
                      { name: 'باقی مانده', count: totalTasksCount - totalCompletedTasksCount, color: 'var(--color-primary)' }
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'rgba(20,20,20,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }}
                      />
                      <Bar dataKey="count" radius={[10, 10, 0, 0]}>
                        <Cell key="cell-0" fill="var(--color-accent)" />
                        <Cell key="cell-1" fill="var(--color-primary)" />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-text-secondary">برترین عامل‌ها از نظر اعتبار</h3>
                <div className="space-y-4">
                  {students.sort((a,b) => b.honor - a.honor).slice(0, 5).map(s => (
                    <div key={s.id} className="flex items-center justify-between p-4 glass border border-white/5 rounded-2xl hover:border-primary/30 transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center font-bold text-xs text-primary">{s.name.charAt(0)}</div>
                        <span className="text-sm font-bold">{s.name}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-[10px] text-text-secondary font-black">{s.streak} روز 🔥</span>
                        <span className="text-accent font-black">{s.honor} 🏅</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="mt-12 p-8 glass border border-primary/20 rounded-[32px] bg-primary/5">
              <h3 className="text-lg font-black mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                فعالیت‌های اخیر شبکه
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { text: 'امیرحسین یک تسک ۳ ساعته را تمام کرد.', time: '۱۰ دقیقه پیش', type: 'success' },
                  { text: 'بهار به اعتبار ۱۲۰۰ رسید.', time: '۲۵ دقیقه پیش', type: 'honor' },
                  { text: 'هشدار: افت فعالیت برای ۳ عامل شناسایی شد.', time: '۱ ساعت پیش', type: 'warning' },
                ].map((log, i) => (
                  <div key={i} className={cn(
                    "p-4 border-l-2 rounded-r-xl",
                    log.type === 'success' ? "border-accent/50 bg-accent/5" :
                    log.type === 'warning' ? "border-danger/50 bg-danger/5" : "border-primary/50 bg-primary/5"
                  )}>
                    <p className="text-xs font-bold text-text-main">{log.text}</p>
                    <span className="text-[8px] font-black text-text-secondary uppercase mt-2 block">{log.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
      
      {currentView === 'students' && !selectedStudent && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass rounded-[48px] p-10 border border-border-subtle shadow-2xl"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12">
            <div>
              <h2 className="text-3xl font-black tracking-tight tracking-tighter uppercase">پایگاه داده عامل‌ها</h2>
              <p className="text-[10px] text-text-secondary mt-2 uppercase tracking-[0.2em] font-black">مدیریت و نظارت بر واحدهای تحت فرمان</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
              <div className="flex items-center gap-2 glass border border-white/10 px-4 rounded-2xl">
                <ArrowUpDown className="w-4 h-4 text-text-secondary" />
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent py-4 text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer"
                >
                  <option value="name">مرتب‌سازی: نام</option>
                  <option value="grade">پایه</option>
                  <option value="major">رشته</option>
                  <option value="honor">اعتبار (آئورا)</option>
                  <option value="points">امتیاز</option>
                  <option value="diamonds">الماس</option>
                </select>
              </div>

              <select 
                value={filterGrade}
                onChange={(e) => setFilterGrade(e.target.value)}
                className="px-6 py-4 glass border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none focus:border-primary transition-all cursor-pointer"
              >
                <option value="all">همه پایه‌ها</option>
                <option value="دوازدهم">دوازدهم</option>
                <option value="یازدهم">یازدهم</option>
                <option value="دهم">دهم</option>
              </select>

              <select 
                value={filterMajor}
                onChange={(e) => setFilterMajor(e.target.value)}
                className="px-6 py-4 glass border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none focus:border-primary transition-all cursor-pointer"
              >
                <option value="all">همه رشته‌ها</option>
                <option value="تجربی">تجربی</option>
                <option value="ریاضی">ریاضی</option>
                <option value="انسانی">انسانی</option>
              </select>

              <div className="relative w-full md:w-80">
                <Search className="w-5 h-5 absolute right-5 top-1/2 -translate-y-1/2 text-text-secondary" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="جستجوی شناسه عامل..." 
                  className="w-full pl-6 pr-14 py-5 glass border border-white/10 rounded-[20px] text-sm font-bold focus:outline-none focus:border-primary transition-all outline-none shadow-inner"
                />
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {myStudents.map(student => {
              const stats = getTodayStats(student.id, 'a1', todayStr);
              const progress = stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0;
              
              return (
                <motion.div 
                  key={student.id} 
                  whileHover={{ y: -8, scale: 1.02 }}
                  onClick={() => setSelectedStudent(student)}
                  className="glass border border-white/5 rounded-[40px] p-8 hover:border-primary/40 hover:shadow-[0_20px_40px_rgba(124,58,237,0.15)] transition-all cursor-pointer group relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  {/* Status Indicator */}
                  <div className="absolute top-6 left-6 flex items-center gap-2">
                    {student.isSuspicious && (
                      <div className="px-2 py-1 bg-danger text-white text-[8px] font-black rounded-lg animate-pulse shadow-lg shadow-danger/20">
                        رفتار مشکوک!
                      </div>
                    )}
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      student.performanceTrends === 'up' ? "bg-accent shadow-[0_0_10px_#ccff00]" : 
                      student.performanceTrends === 'down' ? "bg-danger shadow-[0_0_10px_#ef4444]" : "bg-primary shadow-[0_0_10px_#7c3aed]"
                    )} />
                  </div>

                  <div className="flex justify-between items-start mb-8">
                    <div className="flex items-center gap-5">
                      <div className="w-16 h-16 rounded-[20px] border-2 border-primary/20 bg-primary/5 text-primary flex items-center justify-center font-black text-2xl group-hover:border-primary group-hover:bg-primary/10 transition-all shadow-lg">
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-black text-xl group-hover:text-primary transition-colors">{student.name}</h3>
                        <p className="text-[10px] text-text-secondary uppercase tracking-[0.2em] mt-2 font-black">{student.grade} | {student.major}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="flex justify-between items-end">
                      <div className="space-y-1">
                        <p className="text-[9px] font-black text-text-secondary uppercase tracking-widest">تحلیل روند</p>
                        <div className={cn(
                          "text-[10px] font-black px-3 py-1 rounded-lg inline-block",
                          student.performanceTrends === 'up' ? "bg-accent/10 text-accent border border-accent/20" : 
                          student.performanceTrends === 'down' ? "bg-danger/10 text-danger border border-danger/20" : "bg-primary/10 text-primary border border-primary/20"
                        )}>
                          {student.performanceTrends === 'up' ? "صعودی (+۱۵٪)" : student.performanceTrends === 'down' ? "نزولی (-۵٪)" : "ثابت"}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] font-black text-text-secondary uppercase tracking-widest mb-1">همگام‌سازی</p>
                        <span className="text-primary font-black text-xs">{progress}%</span>
                      </div>
                    </div>
                    <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden border border-white/5">
                      <motion.div 
                        className="bg-primary h-full shadow-[0_0_15px_rgba(124,58,237,0.6)]" 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {currentView === 'students' && selectedStudent && (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-10"
        >
          {toastMessage && (
            <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-accent text-dark px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4 fade-in z-[100] font-bold">
              <CheckCircle2 className="w-5 h-5" />
              {toastMessage}
            </div>
          )}

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <button 
              onClick={() => {
                setSelectedStudent(null);
                setAdvisorNoteDraft('');
              }}
              className="flex items-center gap-3 text-text-secondary hover:text-primary transition-all group font-black uppercase tracking-widest text-xs"
            >
              <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              بازگشت به پایگاه داده
            </button>
            <div className="flex items-center gap-4">
              <button className="px-6 py-3 glass border border-primary/20 text-primary rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-primary/10 transition-all flex items-center gap-2">
                <Mic className="w-4 h-4" /> پیام صوتی
              </button>
              <button className="px-6 py-3 bg-accent text-dark rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg flex items-center gap-2">
                <Download className="w-4 h-4" /> گزارش والدین
              </button>
            </div>
          </div>

          {showPlanner ? (
            <FormulaZPlanner 
              student={selectedStudent} 
              onClose={() => setShowPlanner(false)} 
              onPublish={handlePublishPlan}
            />
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-10">
              {/* Profile Card */}
              <div className="xl:col-span-1 space-y-8">
                <div className="glass rounded-[48px] p-10 border border-border-subtle shadow-2xl relative overflow-hidden">
                  <div className="text-center mb-10">
                    <div className="w-24 h-24 rounded-[32px] border-4 border-primary/20 bg-primary/5 text-primary flex items-center justify-center font-black text-4xl mx-auto mb-6 shadow-2xl">
                      {selectedStudent.name.charAt(0)}
                    </div>
                    <h2 className="text-2xl font-black tracking-tight">{selectedStudent.name}</h2>
                    <p className="text-[10px] text-text-secondary mt-3 uppercase tracking-[0.2em] font-black">
                      {selectedStudent.grade} | {selectedStudent.major}
                    </p>
                    {selectedStudent.isSuspicious && (
                      <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-danger/10 text-danger border border-danger/30 rounded-xl text-[10px] font-black uppercase tracking-widest animate-pulse">
                        <AlertCircle className="w-3 h-3" />
                        هشدار تقلب/افت تمرکز
                      </div>
                    )}
                  </div>

                  <div className="mb-10 p-6 glass border border-white/5 rounded-[32px] flex items-center justify-center">
                    <CheetahXMascot 
                      mood={selectedStudent.honor > 900 ? 'energetic' : (selectedStudent.honor < 400 ? 'cautionary' : 'focused')} 
                    />
                  </div>

                  <div className="space-y-6">
                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-text-secondary border-b border-white/5 pb-4">
                      <span>استمرار</span>
                      <span className="text-accent">{selectedStudent.streak} روز 🔥</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-text-secondary border-b border-white/5 pb-4">
                      <span>امتیاز</span>
                      <span className="text-accent">{selectedStudent.points} ⭐</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-text-secondary border-b border-white/5 pb-4">
                      <span>اعتبار</span>
                      <span className="text-primary">{selectedStudent.honor} 🏅</span>
                    </div>
                  </div>

                  <div className="mt-10 pt-10 border-t border-white/10 space-y-6">
                    <div className="flex justify-between items-center">
                      <h4 className="text-[10px] font-black text-text-secondary uppercase tracking-widest">پروفایل و نام رسمی</h4>
                      {!isEditing && (
                        <button onClick={handleStartEdit} className="p-2 glass rounded-xl text-primary hover:bg-primary/10 transition-all">
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    
                    {isEditing ? (
                      <div className="space-y-4">
                        <input 
                          type="text"
                          value={editForm.name}
                          onChange={e => setEditForm({...editForm, name: e.target.value})}
                          placeholder="نام جدید دانش‌آموز"
                          className="w-full p-4 glass border border-white/10 rounded-2xl text-xs font-bold focus:border-primary outline-none"
                        />
                        <textarea 
                          value={editForm.bio}
                          onChange={e => setEditForm({...editForm, bio: e.target.value})}
                          placeholder="اهداف و بیوگرافی..."
                          className="w-full p-4 glass border border-white/10 rounded-2xl text-xs font-bold focus:border-primary outline-none h-32 resize-none"
                        />
                        <button 
                          onClick={handleSaveEdit}
                          className="w-full bg-primary text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest"
                        >
                          ذخیره اطلاعات
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs font-bold text-text-secondary leading-relaxed bg-white/5 p-5 rounded-2xl border border-white/5">
                        {selectedStudent.bio || 'دیتایی ثبت نشده است.'}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Main Content Area (Tabs) */}
              <div className="xl:col-span-3 space-y-10">
                <div className="glass rounded-[48px] p-4 border border-border-subtle bg-white/5 flex gap-4 overflow-x-auto">
                  {[
                    { id: 'analysis', label: 'تحلیل داده', icon: Activity },
                    { id: 'strategy', label: 'استراتژی آزمون', icon: TrendingUp },
                    { id: 'planner', label: 'برنامه‌ریز', icon: Settings },
                    { id: 'notes', label: 'یادداشت‌های من', icon: MessageSquare },
                    { id: 'financial', label: 'وضعیت قرارداد', icon: CreditCard },
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setStudentTab(tab.id)}
                      className={cn(
                        "px-8 py-5 rounded-[32px] text-[10px] font-black uppercase tracking-widest flex items-center gap-3 transition-all whitespace-nowrap",
                        studentTab === tab.id 
                          ? "bg-primary text-white shadow-xl shadow-primary/20 scale-105" 
                          : "text-text-secondary hover:bg-white/5"
                      )}
                    >
                      <tab.icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  {studentTab === 'analysis' && (
                    <motion.div 
                      key="analysis"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="grid grid-cols-1 md:grid-cols-2 gap-10"
                    >
                      <div className="glass rounded-[48px] p-10 border border-white/5">
                        <h4 className="text-xl font-black mb-8 tracking-tight">رادار توانمندی دروس</h4>
                        <RadarPerformance data={selectedStudent.subjectPerformance || {}} />
                      </div>
                      <div className="glass rounded-[48px] p-10 border border-white/5">
                        <h4 className="text-xl font-black mb-8 tracking-tight">روند پیشرفت تراز موثر</h4>
                        <TrendLine data={selectedStudent.examHistory || []} />
                      </div>
                    </motion.div>
                  )}

                  {studentTab === 'strategy' && (
                    <motion.div 
                      key="strategy"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass rounded-[48px] p-10 border border-white/5"
                    >
                      <div className="flex justify-between items-center mb-10">
                        <h4 className="text-xl font-black tracking-tight">مقایسه عملکرد قلمچی vs ماز</h4>
                        <div className="flex gap-2">
                           <div className="flex items-center gap-2 text-[10px] font-bold text-text-secondary px-3 py-1 bg-white/5 rounded-full">
                             <div className="w-2 h-2 rounded-full bg-primary" /> قلمچی
                           </div>
                           <div className="flex items-center gap-2 text-[10px] font-bold text-text-secondary px-3 py-1 bg-white/5 rounded-full">
                             <div className="w-2 h-2 rounded-full bg-accent" /> ماز
                           </div>
                        </div>
                      </div>
                      <div className="space-y-6">
                        {['زیست', 'شیمی', 'ریاضی'].map(subj => (
                          <div key={subj} className="p-6 glass border border-white/5 rounded-3xl flex items-center justify-between">
                            <span className="font-black text-lg">{subj}</span>
                            <div className="flex gap-10">
                              <div className="text-center">
                                <p className="text-[8px] font-black text-text-secondary uppercase mb-1">درصد قلمچی</p>
                                <p className="text-xl font-black text-primary">۷۵٪</p>
                              </div>
                              <div className="text-center">
                                <p className="text-[8px] font-black text-text-secondary uppercase mb-1">درصد ماز</p>
                                <p className="text-xl font-black text-accent">۶۸٪</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {studentTab === 'planner' && (
                    <motion.div 
                      key="planner"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-10"
                    >
                      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex gap-4">
                          <select 
                            value={taskFilterStatus}
                            onChange={(e) => setTaskFilterStatus(e.target.value)}
                            className="px-4 py-3 glass border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none"
                          >
                            <option value="all">همه وضعیت‌ها</option>
                            <option value="pending">در انتظار</option>
                            <option value="completed">تکمیل شده</option>
                            <option value="missed">انجام نشده</option>
                          </select>
                          <select 
                            value={taskFilterType}
                            onChange={(e) => setTaskFilterType(e.target.value)}
                            className="px-4 py-3 glass border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none"
                          >
                            <option value="all">همه انواع</option>
                            <option value="study">مطالعه</option>
                            <option value="test">تست</option>
                            <option value="review">مرور</option>
                          </select>
                        </div>
                        <button 
                          onClick={() => setShowPlanner(true)}
                          className="px-8 py-4 bg-primary text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-hover transition-all shadow-lg flex items-center gap-3 group"
                        >
                          <Plus className="w-4 h-4" /> طراحی برنامه اختصاصی
                        </button>
                      </div>

                      <div className="glass rounded-[48px] p-10 border border-border-subtle shadow-2xl">
                        <h3 className="text-2xl font-black mb-8">وظایف همگام‌سازی شده (امروز)</h3>
                        <div className="space-y-6">
                          {getStudentTasks(selectedStudent.id).length > 0 ? (
                            getStudentTasks(selectedStudent.id).map(task => (
                              <div key={task.id} className="flex flex-col md:flex-row items-center justify-between p-6 glass border border-white/5 rounded-[32px] group hover:border-primary/20 transition-all gap-4">
                                <div className="flex items-center gap-6">
                                  <div className={cn(
                                    "w-12 h-12 rounded-2xl flex items-center justify-center border transition-all",
                                    task.status === 'completed' 
                                      ? "bg-accent/10 border-accent/20 text-accent" 
                                      : "bg-white/5 border-white/10 text-white/40"
                                  )}>
                                    {task.status === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : <Activity className="w-6 h-6" />}
                                  </div>
                                  <div>
                                    <h4 className="font-black text-lg">{task.title}</h4>
                                    <p className="text-[10px] text-text-secondary font-black uppercase tracking-widest mt-1">
                                      {task.plannedMinutes} دقیقه | {task.plannedTests} تست
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-4">
                                  <button 
                                    onClick={() => handleStartEditTask(task)}
                                    className="p-3 glass border border-white/10 rounded-xl text-primary hover:bg-primary/10 transition-all"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <div className={cn(
                                    "text-[10px] font-black px-4 py-2 rounded-xl uppercase tracking-widest border",
                                    task.status === 'completed' ? "bg-accent/10 text-accent border-accent/20" : "bg-white/5 text-text-secondary border-white/10"
                                  )}>
                                    {task.status === 'completed' ? 'تکمیل شده' : 'در انتظار'}
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : (
                            <p className="text-text-secondary text-sm font-bold text-center py-10 opacity-50 uppercase tracking-widest">هیچ تسکی با این فیلتر یافت نشد.</p>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {editingTask && (
                    <EditTaskModal 
                      task={editingTask} 
                      onClose={() => setEditingTask(null)}
                      onSave={handleSaveTaskEdit}
                    />
                  )}

                  {studentTab === 'notes' && (
                    <motion.div 
                      key="notes"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass rounded-[48px] p-10 border border-white/5 space-y-10"
                    >
                      <div className="flex justify-between items-center">
                        <div className="space-y-1">
                          <h4 className="text-2xl font-black tracking-tight flex items-center gap-3">
                            یادداشت‌های محرمانه مشاور 🔐
                          </h4>
                          <p className="text-[10px] text-text-secondary uppercase tracking-[0.2em] font-black">این یادداشت‌ها توسط دانش‌آموز یا والدین قابل مشاهده نیست</p>
                        </div>
                        <button 
                          onClick={handleSaveAdvisorNote}
                          className="px-10 py-5 bg-primary text-white rounded-[24px] font-black text-[10px] uppercase tracking-widest hover:bg-primary-hover shadow-lg shadow-primary/20 transition-all flex items-center gap-2"
                        >
                          <Save className="w-4 h-4" /> ذخیره نهایی
                        </button>
                      </div>

                      <div className="relative group">
                        <div className="absolute top-8 right-8 z-10 w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center border border-primary/20 group-hover:bg-primary/20 transition-all">
                          <Edit2 className="w-5 h-5 text-primary" />
                        </div>
                        <textarea 
                          value={advisorNoteDraft || selectedStudent.advisorNotes || ''}
                          onChange={(e) => setAdvisorNoteDraft(e.target.value)}
                          placeholder="تحلیل رفتار، نقاط ضعف شناسایی شده و برنامه‌ریزی‌های آتی را اینجا بنویسید..."
                          className="w-full h-80 p-10 glass border border-white/10 rounded-[40px] text-sm font-bold focus:border-primary outline-none resize-none leading-relaxed transition-all shadow-inner bg-white/[0.02]"
                        />
                      </div>

                      <div className="p-10 glass border border-accent/20 rounded-[40px] bg-accent/5">
                        <h5 className="text-xs font-black text-accent uppercase tracking-widest mb-4 flex items-center gap-2">
                          <Activity className="w-4 h-4" /> چک‌لیست مشاوره اختصاصی
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           {[
                             { label: 'وضعیت روحی عامل', value: 'عالی' },
                             { label: 'میزان تعهد به برنامه', value: '۹۰٪' },
                             { label: 'نیاز به جلسه حضوری', value: 'خیر' },
                             { label: 'اولویت پیگیری', value: 'عادی' },
                           ].map((item, i) => (
                             <div key={i} className="flex justify-between items-center p-4 glass border border-white/5 rounded-2xl bg-white/5">
                               <span className="text-[10px] font-bold text-text-secondary">{item.label}</span>
                               <span className="text-xs font-black text-text-main">{item.value}</span>
                             </div>
                           ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {studentTab === 'financial' && (
                    <motion.div 
                      key="financial"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass rounded-[48px] p-10 border border-white/5"
                    >
                      <h4 className="text-xl font-black mb-8 tracking-tight">جزئیات قرارداد و پنل مالی</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="p-8 glass border border-white/5 rounded-3xl space-y-4">
                          <p className="text-[9px] font-black text-text-secondary uppercase tracking-widest">نوع پکیج</p>
                          <p className="text-xl font-black text-white">{selectedStudent.packageType || 'ثبت نشده'}</p>
                        </div>
                        <div className="p-8 glass border border-white/5 rounded-3xl space-y-4">
                          <p className="text-[9px] font-black text-text-secondary uppercase tracking-widest">تاریخ انقضا</p>
                          <p className="text-xl font-black text-danger">{selectedStudent.contractEnd || 'ثبت نشده'}</p>
                        </div>
                      </div>
                      <div className="mt-10 p-10 glass bg-primary/5 border border-primary/20 rounded-[32px] flex items-center justify-between">
                        <div>
                          <h5 className="font-black text-xl">درخواست تمدید قرارداد</h5>
                          <p className="text-sm text-text-secondary mt-2">ارسال فاکتور مستقیم به پنل والدین با یک کلیک.</p>
                        </div>
                        <button className="px-10 py-5 bg-primary text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all">
                          ارسال فاکتور تمدید
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {currentView === 'toolkit' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-10"
        >
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-black tracking-tight">جعبه ابزار (Toolkit)</h2>
            <button className="px-6 py-3 bg-primary text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg flex items-center gap-2">
              <Plus className="w-4 h-4" /> افزودن منبع جدید
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {sharedResources.map(resource => (
              <div key={resource.id} className="glass p-8 rounded-[40px] border border-white/5 hover:border-primary/30 transition-all group">
                <div className="flex items-center gap-6 mb-8">
                  <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 group-hover:bg-primary/10 group-hover:border-primary/20 transition-all">
                    {resource.type === 'pdf' ? <FileText className="w-6 h-6 text-danger" /> :
                     resource.type === 'audio' ? <Volume2 className="w-6 h-6 text-accent" /> :
                     <LinkIcon className="w-6 h-6 text-primary" />}
                  </div>
                  <div>
                    <h3 className="font-black text-lg">{resource.title}</h3>
                    <p className="text-[10px] text-text-secondary uppercase tracking-widest mt-1 font-black">{resource.size || resource.type}</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button className="flex-1 py-3 glass border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all flex items-center justify-center gap-2">
                    <Download className="w-4 h-4" /> دانلود
                  </button>
                  <button className="w-12 h-12 glass border border-white/10 rounded-xl flex items-center justify-center hover:text-primary transition-all">
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {currentView === 'financial' && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass rounded-[48px] p-10 border border-border-subtle shadow-2xl"
        >
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-3xl font-black tracking-tight">مدیریت قراردادها (CRM)</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="pb-6 text-[10px] font-black uppercase tracking-widest text-text-secondary">نام دانش‌آموز</th>
                  <th className="pb-6 text-[10px] font-black uppercase tracking-widest text-text-secondary">نوع پکیج</th>
                  <th className="pb-6 text-[10px] font-black uppercase tracking-widest text-text-secondary">شروع</th>
                  <th className="pb-6 text-[10px] font-black uppercase tracking-widest text-text-secondary">پایان</th>
                  <th className="pb-6 text-[10px] font-black uppercase tracking-widest text-text-secondary">وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {students.map(s => (
                  <tr key={s.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                    <td className="py-6 font-bold">{s.name}</td>
                    <td className="py-6 text-xs text-text-secondary">{s.packageType || 'نامشخص'}</td>
                    <td className="py-6 text-xs text-text-secondary font-mono">{s.contractStart || '---'}</td>
                    <td className="py-6 text-xs text-text-secondary font-mono">{s.contractEnd || '---'}</td>
                    <td className="py-6">
                      <span className="text-[10px] font-black px-3 py-1 bg-accent/10 text-accent rounded-full border border-accent/20">
                        فعال
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </Layout>
  );
};

const EditTaskModal: React.FC<{
  task: Task;
  onClose: () => void;
  onSave: (updates: Partial<Task>) => void;
}> = ({ task, onClose, onSave }) => {
  const [form, setForm] = useState({
    title: task.title,
    plannedMinutes: task.plannedMinutes,
    plannedTests: task.plannedTests,
    priority: task.priority || 'medium',
    notes: task.notes || '',
    deadline: task.deadline || ''
  });

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-xl" onClick={onClose} />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="glass w-full max-w-xl rounded-[48px] p-10 border border-white/10 relative z-10 space-y-8"
      >
        <div className="flex justify-between items-center">
          <h3 className="text-2xl font-black tracking-tight">ویرایش تسک عامل 🛠️</h3>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl transition-all">✕</button>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest mr-2">عنوان تسک</label>
            <input 
              type="text" 
              value={form.title}
              onChange={(e) => setForm({...form, title: e.target.value})}
              className="w-full p-4 glass border border-white/10 rounded-2xl text-xs font-bold outline-none focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest mr-2">زمان (دقیقه)</label>
              <input 
                type="number" 
                value={form.plannedMinutes}
                onChange={(e) => setForm({...form, plannedMinutes: parseInt(e.target.value) || 0})}
                className="w-full p-4 glass border border-white/10 rounded-2xl text-xs font-bold outline-none focus:border-primary"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest mr-2">تعداد تست</label>
              <input 
                type="number" 
                value={form.plannedTests}
                onChange={(e) => setForm({...form, plannedTests: parseInt(e.target.value) || 0})}
                className="w-full p-4 glass border border-white/10 rounded-2xl text-xs font-bold outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest mr-2">اولویت</label>
              <select 
                value={form.priority}
                onChange={(e) => setForm({...form, priority: e.target.value as any})}
                className="w-full p-4 glass border border-white/10 rounded-2xl text-xs font-bold outline-none focus:border-primary"
              >
                <option value="low">پایین</option>
                <option value="medium">متوسط</option>
                <option value="high">بالا</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest mr-2">ددلاین</label>
              <input 
                type="date" 
                value={form.deadline}
                onChange={(e) => setForm({...form, deadline: e.target.value})}
                className="w-full p-4 glass border border-white/10 rounded-2xl text-xs font-bold outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest mr-2">توضیحات/یادداشت</label>
            <textarea 
              value={form.notes}
              onChange={(e) => setForm({...form, notes: e.target.value})}
              className="w-full p-4 glass border border-white/10 rounded-2xl text-xs font-bold outline-none focus:border-primary h-24 resize-none"
            />
          </div>
        </div>

        <div className="flex gap-4">
          <button 
            onClick={() => onSave(form)}
            className="flex-1 py-4 bg-primary text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-[1.02] transition-all shadow-lg"
          >
            ذخیره تغییرات
          </button>
          <button 
            onClick={onClose}
            className="px-8 py-4 glass border border-white/10 rounded-2xl font-black text-[10px] uppercase tracking-widest"
          >
            انصراف
          </button>
        </div>
      </motion.div>
    </div>
  );
};
