import React, { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { Menu, LogOut, Sun, Moon } from 'lucide-react';
import { format } from 'date-fns-jalali';
import { cn } from '../utils/cn';
import { useThemeStore } from '../store/useThemeStore';
import { motion } from 'motion/react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
}

interface LayoutProps {
  navItems: NavItem[];
  currentView: string;
  setCurrentView: (view: string) => void;
  children: React.ReactNode;
  title: string;
}

export const Layout: React.FC<LayoutProps> = ({ navItems, currentView, setCurrentView, children, title }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const { isDarkMode, toggleTheme } = useThemeStore();
  const today = new Date();
  const formattedDate = format(today, 'EEEE، d MMMM yyyy');

  return (
    <div className="flex h-screen overflow-hidden bg-bg-main text-text-main font-sans transition-colors selection:bg-primary selection:text-white" dir="rtl">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 right-0 z-50 w-64 glass-dark text-white flex flex-col transition-transform duration-500 ease-in-out md:relative md:translate-x-0 border-l border-primary/20 shadow-[10px_0_30px_rgba(0,0,0,0.5)]",
          sidebarOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="p-8 text-center border-b border-primary/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
          <div className="w-20 h-20 rounded-2xl border-2 border-primary mx-auto mb-4 bg-dark/50 flex items-center justify-center text-primary font-black text-3xl shadow-[0_0_20px_rgba(124,58,237,0.4)] relative z-10">
            {user?.name.charAt(0)}
          </div>
          <h3 className="font-black text-lg tracking-tight relative z-10">{title}</h3>
          <p className="text-[10px] text-text-secondary mt-2 uppercase tracking-[0.2em] font-black relative z-10">{user?.name}</p>
        </div>
        
        <ul className="flex-1 overflow-y-auto py-8 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id);
                  setSidebarOpen(false);
                }}
                className={cn(
                  "px-8 py-4 cursor-pointer transition-all border-r-4 text-xs flex items-center gap-4 group relative overflow-hidden",
                  currentView === item.id
                    ? "bg-primary/10 border-primary text-primary shadow-[inset_0_0_20px_rgba(124,58,237,0.1)]"
                    : "border-transparent text-text-secondary hover:bg-primary/5 hover:text-primary hover:border-primary/30"
                )}
              >
                {currentView === item.id && (
                  <motion.div 
                    layoutId="nav-active"
                    className="absolute inset-0 bg-primary/5 pointer-events-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  />
                )}
                <Icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", currentView === item.id ? "text-primary" : "text-text-secondary")} />
                <span className="font-black uppercase tracking-widest">{item.label}</span>
              </li>
            );
          })}
        </ul>

        <div className="p-6 space-y-2 border-t border-primary/10">
          <button 
            onClick={logout}
            className="w-full px-6 py-4 cursor-pointer transition-all border border-danger/20 rounded-2xl text-danger/70 hover:bg-danger/10 hover:text-danger text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 group"
          >
            <LogOut className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>خروج از سیستم</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-y-auto w-full bg-bg-main relative">
        <header className="glass px-6 py-5 flex justify-between items-center sticky top-0 z-10 border-b border-border-subtle">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 glass rounded-xl text-text-secondary hover:text-primary focus:outline-none transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex flex-col">
              <div className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] mb-1">سیستم عملیاتی</div>
              <div className="font-black text-text-main text-sm md:text-base flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-accent animate-pulse shadow-[0_0_10px_rgba(163,230,53,0.6)]" />
                {formattedDate}
              </div>
            </div>
          </div>
          <div className="flex gap-4 items-center">
            <button 
              onClick={toggleTheme}
              className="p-3 glass rounded-2xl text-text-secondary hover:text-primary transition-all hover:scale-110 active:scale-95 shadow-lg"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <div className="hidden md:flex items-center gap-2 bg-primary/10 text-primary border border-primary/20 px-5 py-2 rounded-2xl text-[10px] font-black tracking-[0.2em] uppercase shadow-[0_0_15px_rgba(124,58,237,0.2)]">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
              پروتکل فعال
            </div>
          </div>
        </header>
        
        <div className="p-6 md:p-8 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
};
