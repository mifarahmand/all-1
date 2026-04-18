import { create } from 'zustand';

export type TaskStatus = 'pending' | 'completed' | 'missed';

export interface Task {
  id: string;
  studentId: string;
  advisorId: string; // Added for multi-tenant isolation
  title: string; // e.g., "زیست شناسی - فصل ۳"
  type: 'study' | 'test' | 'review'; // مطالعه، تست، مرور
  plannedMinutes: number;
  actualMinutes?: number;
  plannedTests: number;
  actualTests?: number;
  status: TaskStatus;
  date: string; // YYYY-MM-DD
  notes?: string;
  priority?: 'low' | 'medium' | 'high';
  deadline?: string; // YYYY-MM-DD
}

export interface Student {
  id: string;
  username: string;
  name: string; // Legal Name (viewed by advisor/admin)
  displayName?: string; // Student-defined name
  grade: string;
  major: string;
  advisorId: string;
  diamonds: number;
  honor: number; // Credibility / Honor (formerly Aura)
  points: number; // Spendable points for white noise etc.
  streak: number;
  profileImage?: string;
  whiteNoiseSettings: {
    selectedId: string;
    unlockedIds: string[];
  };
  unlockedMedals: string[];
  // Personality Elements
  favoriteSong?: string;
  hobbies?: string[];
  favoriteSubject?: string;
  bio?: string;
  // CRM & Performance
  packageType?: string;
  contractStart?: string;
  contractEnd?: string;
  performanceTrends?: 'up' | 'down' | 'stable';
  subjectPerformance?: { [subject: string]: number }; // For Radar Chart (0-100)
  examHistory?: { date: string; traz: number }[]; // For Line Chart
  advisorNotes?: string;
  isSuspicious?: boolean;
}

export interface AdvisorTask {
  id: string;
  advisorId: string;
  title: string;
  isCompleted: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface SharedResource {
  id: string;
  title: string;
  type: 'pdf' | 'audio' | 'link';
  size?: string;
  url: string;
}

export interface BehavioralLog {
  id: string;
  studentId: string;
  advisorId: string;
  sessionData: string; // JSON string
  timestamp: string;
}

interface DataState {
  students: Student[];
  tasks: Task[];
  behavioralLogs: BehavioralLog[];
  advisorTasks: AdvisorTask[];
  sharedResources: SharedResource[];
  customSlang: string[];
  completeTask: (taskId: string, completionLevel: 'all' | 'less' | 'more', actualMinutes: number, actualTests: number) => void;
  updateHonor: (studentId: string, change: number) => void;
  logBehavior: (studentId: string, advisorId: string, data: any) => void;
  addTask: (task: Omit<Task, 'id' | 'status'>) => void;
  addTasks: (tasks: Omit<Task, 'id' | 'status'>[]) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  updateStudent: (studentId: string, updates: Partial<Student>) => void;
  toggleAdvisorTask: (taskId: string) => void;
  addAdvisorTask: (advisorId: string, title: string, priority: AdvisorTask['priority']) => void;
  addCustomSlang: (phrase: string) => void;
  getStudentTasksByDate: (studentId: string, date: string) => Task[];
  getTodayStats: (studentId: string, advisorId: string, date: string) => { totalMinutes: number; totalTests: number; completedTasks: number; totalTasks: number };
}

// Helper to get today's date string in YYYY-MM-DD format
const getTodayStr = () => new Date().toISOString().split('T')[0];

export const useDataStore = create<DataState>((set, get) => ({
  students: [
    { 
      id: 's1', 
      username: 'farahmand', 
      name: 'فراهمند (دانش‌آموز)', 
      grade: 'دوازدهم', 
      major: 'تجربی', 
      advisorId: 'a1', 
      diamonds: 720, 
      honor: 1000, 
      points: 500,
      streak: 5,
      whiteNoiseSettings: {
        selectedId: 'default',
        unlockedIds: ['default']
      },
      unlockedMedals: ['starter'],
      packageType: 'پکیج VIP ماسکولار',
      contractStart: '1403/01/15',
      contractEnd: '1403/04/15',
      performanceTrends: 'up',
      subjectPerformance: { 'زیست': 85, 'شیمی': 70, 'فیزیک': 60, 'ریاضی': 40, 'عمومی ۱': 90, 'عمومی ۲': 75 },
      examHistory: [
        { date: 'مهر', traz: 6100 },
        { date: 'آبان', traz: 6300 },
        { date: 'آذر', traz: 6200 },
        { date: 'بهمن', traz: 6800 },
        { date: 'اسفند', traz: 6700 },
        { date: 'فروردین', traz: 7100 },
      ]
    } as Student,
    { 
      id: 's2', 
      username: 'rezaei', 
      name: 'سارا رضایی', 
      grade: 'یازدهم', 
      major: 'ریاضی', 
      advisorId: 'a1', 
      diamonds: 450, 
      honor: 850, 
      points: 200,
      streak: 2,
      whiteNoiseSettings: {
        selectedId: 'default',
        unlockedIds: ['default']
      },
      unlockedMedals: [],
      packageType: 'اقتصادی ماهانه',
      contractStart: '1403/02/01',
      contractEnd: '1403/03/01',
      performanceTrends: 'stable',
      subjectPerformance: { 'ریاضی': 80, 'فیزیک': 75, 'شیمی': 65, 'هندسه': 70, 'آمار': 60, 'ادبیات': 85 },
      examHistory: [
        { date: 'آبان', traz: 5800 },
        { date: 'آذر', traz: 6000 },
        { date: 'دی', traz: 5900 },
      ]
    } as Student,
  ],
  tasks: [
    { id: 't1', studentId: 's1', advisorId: 'a1', title: 'زیست‌شناسی - گوارش', type: 'study', plannedMinutes: 120, plannedTests: 50, status: 'pending', date: getTodayStr() },
    { id: 't2', studentId: 's1', advisorId: 'a1', title: 'شیمی - اسید و باز', type: 'test', plannedMinutes: 90, plannedTests: 100, status: 'pending', date: getTodayStr() },
    { id: 't3', studentId: 's1', advisorId: 'a1', title: 'فیزیک - حرکت‌شناسی', type: 'review', plannedMinutes: 60, plannedTests: 30, status: 'pending', date: getTodayStr() },
  ],
  behavioralLogs: [],
  advisorTasks: [
    { id: 'at1', advisorId: 'a1', title: 'تماس با والدین علی احمدی', isCompleted: false, priority: 'high' },
    { id: 'at2', advisorId: 'a1', title: 'ارسال ویس انگیزشی در کانال تلگرام', isCompleted: false, priority: 'medium' },
    { id: 'at3', advisorId: 'a1', title: 'چک کردن برنامه‌های روز جمعه', isCompleted: true, priority: 'low' },
  ],
  sharedResources: [
    { id: 'sr1', title: 'جزوه جمع‌بندی شیمی دوازدهم', type: 'pdf', size: '2.5 MB', url: '#' },
    { id: 'sr2', title: 'ویس انگیزشی هفته پایانی', type: 'audio', size: '1.2 MB', url: '#' },
    { id: 'sr3', title: 'لینک تدریس ژنتیک استاد فلانی', type: 'link', url: '#' },
  ],
  customSlang: [],

  completeTask: (taskId, completionLevel, actualMinutes, actualTests) => set((state) => {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return {};

    const updatedTasks = state.tasks.map(t => 
      t.id === taskId ? { ...t, status: 'completed' as TaskStatus, actualMinutes, actualTests } : t
    );
    
    // Scoring system:
    // All: 100 points, +10 honor
    // Less: -50 points, -20 honor
    // More: 200 points, +30 honor
    let pointsChange = 0;
    let honorChange = 0;

    switch (completionLevel) {
      case 'all':
        pointsChange = 100;
        honorChange = 10;
        break;
      case 'less':
        pointsChange = -50;
        honorChange = -20;
        break;
      case 'more':
        pointsChange = 200;
        honorChange = 30;
        break;
    }

    const updatedStudents = state.students.map(s => 
      s.id === task.studentId ? { 
        ...s, 
        honor: Math.max(0, s.honor + honorChange), 
        points: Math.max(0, s.points + pointsChange) 
      } : s
    );

    return { tasks: updatedTasks, students: updatedStudents };
  }),

  updateHonor: (studentId, change) => set((state) => ({
    students: state.students.map(s => s.id === studentId ? { ...s, honor: Math.max(0, s.honor + change) } : s)
  })),

  logBehavior: (studentId, advisorId, data) => set((state) => ({
    behavioralLogs: [...state.behavioralLogs, {
      id: `log_${Date.now()}`,
      studentId,
      advisorId,
      sessionData: JSON.stringify(data),
      timestamp: new Date().toISOString()
    }]
  })),

  addTask: (taskData) => set((state) => ({
    tasks: [...state.tasks, { ...taskData, id: `t${Date.now()}`, status: 'pending' }]
  })),

  addTasks: (newTasks) => set((state) => {
    const tasksWithIds = newTasks.map((t, index) => ({
      ...t,
      id: `t${Date.now()}_${index}`,
      status: 'pending' as TaskStatus
    }));
    return { tasks: [...state.tasks, ...tasksWithIds] };
  }),
  
  updateTask: (taskId, updates) => set((state) => ({
    tasks: state.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t)
  })),

  updateStudent: (studentId, updates) => set((state) => ({
    students: state.students.map(s => s.id === studentId ? { ...s, ...updates } : s)
  })),

  toggleAdvisorTask: (taskId) => set((state) => ({
    advisorTasks: state.advisorTasks.map(t => t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t)
  })),

  addAdvisorTask: (advisorId, title, priority) => set((state) => ({
    advisorTasks: [...state.advisorTasks, { id: `at${Date.now()}`, advisorId, title, priority, isCompleted: false }]
  })),

  addCustomSlang: (phrase) => set((state) => ({
    customSlang: [...state.customSlang, phrase]
  })),

  getStudentTasksByDate: (studentId, date) => {
    return get().tasks.filter(t => t.studentId === studentId && t.date === date);
  },

  getTodayStats: (studentId, advisorId, date) => {
    const todayTasks = get().tasks.filter(t => t.studentId === studentId && t.date === date);
    // Security check: Ensure advisorId matches (simulated here)
    const student = get().students.find(s => s.id === studentId);
    if (student?.advisorId !== advisorId) return { totalMinutes: 0, totalTests: 0, completedTasks: 0, totalTasks: 0 };

    const completed = todayTasks.filter(t => t.status === 'completed');
    
    return {
      totalTasks: todayTasks.length,
      completedTasks: completed.length,
      totalMinutes: completed.reduce((acc, t) => acc + (t.actualMinutes || 0), 0),
      totalTests: completed.reduce((acc, t) => acc + (t.actualTests || 0), 0),
    };
  }
}));
