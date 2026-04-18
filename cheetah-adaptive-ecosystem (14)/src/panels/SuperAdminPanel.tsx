import React, { useState } from 'react';
import { Layout } from '../components/Layout';
import { LayoutDashboard, Users, Shield, Activity, Moon, Sun, Database, Cpu, Zap } from 'lucide-react';
import { useDataStore } from '../store/useDataStore';
import { useThemeStore } from '../store/useThemeStore';
import { cn } from '../utils/cn';
import { motion } from 'motion/react';

export const SuperAdminPanel: React.FC = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const { students, getTodayStats } = useDataStore();
  const { isDarkMode, toggleTheme } = useThemeStore();

  const navItems = [
    { id: 'dashboard', label: 'هسته مرکزی', icon: LayoutDashboard },
    { id: 'advisors', label: 'مدیریت فرماندهان', icon: Users },
    { id: 'system', label: 'پیکربندی سیستم', icon: Shield },
    { id: 'logs', label: 'مانیتورینگ شبکه', icon: Activity },
  ];

  // Aggregate stats across the whole platform
  const totalStudents = students.length;
  const totalAdvisors = 1; // Hardcoded for now based on test accounts
  
  let platformTotalMinutes = 0;
  let platformTotalTests = 0;
  const todayStr = new Date().toISOString().split('T')[0];

  students.forEach(s => {
    const stats = getTodayStats(s.id, todayStr, s.advisorId);
    platformTotalMinutes += stats.totalMinutes;
    platformTotalTests += stats.totalTests;
  });

  const formatHours = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h > 0 ? `${h}س ` : ''}${m > 0 ? `${m}د` : '0د'}`;
  };

  return (
    <Layout navItems={navItems} currentView={currentView} setCurrentView={setCurrentView} title="هسته مرکزی چیتا">
      {currentView === 'dashboard' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="glass p-8 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-primary/30 transition-all">
              <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-all" />
              <p className="text-[10px] font-black text-text-secondary uppercase tracking-widest mb-2">کل فرماندهان</p>
              <h3 className="text-3xl font-black text-text-main relative z-10">{totalAdvisors}</h3>
              <Users className="absolute top-6 left-6 w-6 h-6 text-primary opacity-20" />
            </div>
            <div className="glass p-8 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-accent/30 transition-all">
              <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-accent/5 rounded-full blur-3xl group-hover:bg-accent/10 transition-all" />
              <p className="text-[10px] font-black text-text-secondary uppercase tracking-widest mb-2">عامل‌های فعال</p>
              <h3 className="text-3xl font-black text-text-main relative z-10">{totalStudents}</h3>
              <Database className="absolute top-6 left-6 w-6 h-6 text-accent opacity-20" />
            </div>
            <div className="glass p-8 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-primary/30 transition-all">
              <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-all" />
              <p className="text-[10px] font-black text-text-secondary uppercase tracking-widest mb-2">زمان کل تمرکز</p>
              <h3 className="text-3xl font-black text-primary relative z-10 drop-shadow-[0_0_10px_rgba(143,0,255,0.3)]">{formatHours(platformTotalMinutes)}</h3>
              <Cpu className="absolute top-6 left-6 w-6 h-6 text-primary opacity-20" />
            </div>
            <div className="glass p-8 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-accent/30 transition-all">
              <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-accent/5 rounded-full blur-3xl group-hover:bg-accent/10 transition-all" />
              <p className="text-[10px] font-black text-text-secondary uppercase tracking-widest mb-2">بلاک‌های داده رمزگشایی شده</p>
              <h3 className="text-3xl font-black text-accent relative z-10 drop-shadow-[0_0_10px_rgba(204,255,0,0.3)]">{platformTotalTests}</h3>
              <Zap className="absolute top-6 left-6 w-6 h-6 text-accent opacity-20" />
            </div>
          </div>

          <div className="glass rounded-[40px] p-8 border border-white/5 shadow-2xl">
            <h2 className="text-xl font-black mb-8 tracking-tight uppercase tracking-widest flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              عملکرد برترین فرماندهان
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead>
                  <tr className="bg-white/5 text-text-secondary uppercase tracking-widest text-[10px] font-black">
                    <th className="p-5">فرمانده</th>
                    <th className="p-5">عامل‌ها</th>
                    <th className="p-5">نرخ موفقیت</th>
                    <th className="p-5">وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <tr className="hover:bg-white/5 transition-colors group">
                    <td className="p-5 font-black text-text-main group-hover:text-primary transition-colors">محمد (مشاور تستی)</td>
                    <td className="p-5 text-text-secondary font-mono">{totalStudents}</td>
                    <td className="p-5 text-accent font-black">100%</td>
                    <td className="p-5">
                      <span className="bg-accent/10 text-accent border border-accent/20 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest">عملیاتی</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {currentView === 'system' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-[40px] p-8 border border-white/5 shadow-2xl"
        >
          <h2 className="text-2xl font-black mb-10 tracking-tight uppercase tracking-widest">پیکربندی سیستم</h2>
          
          <div className="space-y-6">
            <div className="flex items-center justify-between p-8 glass border border-white/10 rounded-[32px] group hover:border-primary/30 transition-all">
              <div>
                <h3 className="text-lg font-black text-text-main mb-2 tracking-tight">تنظیمات رابط کاربری (تم)</h3>
                <p className="text-sm text-text-secondary">تغییر بین حالت‌های روشن و تاریک.</p>
              </div>
              <button
                onClick={toggleTheme}
                className={cn(
                  "relative inline-flex h-10 w-20 items-center rounded-full transition-all focus:outline-none border-2",
                  isDarkMode ? "bg-primary border-primary/50" : "bg-white/10 border-white/20"
                )}
              >
                <motion.span
                  layout
                  className={cn(
                    "inline-block h-8 w-8 transform rounded-full bg-white shadow-lg flex items-center justify-center",
                    isDarkMode ? "ml-10" : "ml-1"
                  )}
                >
                  {isDarkMode ? (
                    <Moon className="w-4 h-4 text-primary" />
                  ) : (
                    <Sun className="w-4 h-4 text-orange-500" />
                  )}
                </motion.span>
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {currentView !== 'dashboard' && currentView !== 'system' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-[40px] p-12 border border-white/5 shadow-2xl text-center"
        >
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-primary/20">
            <Activity className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-2xl font-black mb-4 tracking-tight">
            {navItems.find(i => i.id === currentView)?.label}
          </h2>
          <p className="text-text-secondary text-sm max-w-md mx-auto leading-relaxed">
            این بخش از هسته مرکزی در حال حاضر در دسترسی محدود است. سیستم‌های نظارتی در حال ارتقا هستند.
          </p>
        </motion.div>
      )}
    </Layout>
  );
};
