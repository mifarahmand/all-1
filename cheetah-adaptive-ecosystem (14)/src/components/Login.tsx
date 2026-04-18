import React, { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { Lock, User } from 'lucide-react';

export const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const login = useAuthStore((state) => state.login);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (username === 'iones' && password === '1234') {
      login('iones', 'superadmin', 'مدیر کل');
    } else if (username === 'mohammad' && password === '1234') {
      login('mohammad', 'advisor', 'محمد (مشاور)');
    } else if (username === 'farahmand' && password === '1234') {
      login('farahmand', 'student', 'فراهمند (دانش‌آموز)');
    } else {
      setError('نام کاربری یا رمز عبور اشتباه است.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-main p-4 transition-colors">
      <div className="glass p-8 rounded-[32px] border border-white/10 w-full max-w-md shadow-2xl">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-primary/10 border-2 border-primary rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(109,40,217,0.2)] animate-pulse">
            <Lock className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-3xl font-black text-text-main tracking-tight">ورود به پلتفرم</h1>
          <p className="text-text-secondary mt-3 text-sm font-medium uppercase tracking-widest">Cheat-Code Protocol</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest mr-2">نام کاربری</label>
            <div className="relative">
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-text-secondary" />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="block w-full pr-12 pl-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent text-sm transition-all outline-none"
                placeholder="نام کاربری خود را وارد کنید"
                dir="ltr"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-text-secondary uppercase tracking-widest mr-2">رمز عبور</label>
            <div className="relative">
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-text-secondary" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full pr-12 pl-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent text-sm transition-all outline-none"
                placeholder="••••••••"
                dir="ltr"
              />
            </div>
          </div>

          {error && (
            <div className="bg-danger/10 border border-danger/20 text-danger text-xs py-3 px-4 rounded-xl text-center font-bold animate-shake">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full flex justify-center py-4 px-4 border border-transparent rounded-2xl shadow-[0_0_20px_rgba(109,40,217,0.3)] text-sm font-black text-white bg-primary hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            ورود به سیستم
          </button>
        </form>

        <div className="mt-10 pt-8 border-t border-white/5 text-[10px] text-text-secondary text-center space-y-3 uppercase tracking-widest font-bold">
          <p className="text-primary opacity-50">اکانت‌های تست:</p>
          <div className="grid grid-cols-1 gap-1">
            <p dir="ltr">Super Admin: iones / 1234</p>
            <p dir="ltr">Advisor: mohammad / 1234</p>
            <p dir="ltr">Student: farahmand / 1234</p>
          </div>
        </div>
      </div>
    </div>
  );
};
