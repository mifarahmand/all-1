import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { useDataStore } from '../store/useDataStore';

interface ProgressChartProps {
  studentId: string;
}

export const ProgressChart: React.FC<ProgressChartProps> = ({ studentId }) => {
  const { getStudentTasksByDate } = useDataStore();

  // Generate last 7 days data
  const data = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    
    // Format day name in Persian
    const dayName = new Intl.DateTimeFormat('fa-IR', { weekday: 'short' }).format(d);
    
    const tasks = getStudentTasksByDate(studentId, dateStr);
    
    let studyMinutes = 0;
    let testMinutes = 0;
    let reviewMinutes = 0;
    
    tasks.forEach(task => {
      if (task.status === 'completed') {
        if (task.type === 'study') studyMinutes += task.actualMinutes || 0;
        else if (task.type === 'test') testMinutes += task.actualMinutes || 0;
        else if (task.type === 'review') reviewMinutes += task.actualMinutes || 0;
      }
    });

    data.push({
      name: dayName,
      'مطالعه': studyMinutes,
      'تست': testMinutes,
      'مرور': reviewMinutes,
      'اعتبار': 1000 + (Math.sin(i) * 100), // Simulated trend
      'الماس': 50 + (i * 10) // Simulated trend
    });
  }

  return (
    <div className="space-y-8">
      <div className="w-full h-80 glass rounded-[32px] p-6 border border-white/5 shadow-2xl transition-all">
        <h3 className="text-[10px] font-black mb-6 text-text-secondary uppercase tracking-widest flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          گزارش ۷ روزه همگام‌سازی (دقیقه)
        </h3>
        <ResponsiveContainer width="100%" height="80%">
          <BarChart
            data={data}
            margin={{
              top: 5,
              right: 0,
              left: -20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9A9A9A', fontSize: 10, fontWeight: 'bold' }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9A9A9A', fontSize: 10, fontWeight: 'bold' }}
            />
            <Tooltip 
              cursor={{ fill: 'rgba(143,0,255,0.05)' }}
              contentStyle={{ 
                backgroundColor: 'rgba(18, 18, 18, 0.9)', 
                borderRadius: '16px', 
                border: '1px solid rgba(143,0,255,0.2)',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                fontSize: '12px',
                fontWeight: 'bold'
              }}
              itemStyle={{ color: '#E0E0E0' }}
            />
            <Legend 
              iconType="circle" 
              wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', paddingTop: '20px', textTransform: 'uppercase', letterSpacing: '0.1em' }} 
            />
            <Bar dataKey="مطالعه" stackId="a" fill="#8F00FF" radius={[0, 0, 4, 4]} />
            <Bar dataKey="تست" stackId="a" fill="#CCFF00" />
            <Bar dataKey="مرور" stackId="a" fill="#E0E0E0" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="w-full h-80 glass rounded-[32px] p-6 border border-white/5 shadow-2xl transition-all">
        <h3 className="text-[10px] font-black mb-6 text-text-secondary uppercase tracking-widest flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          روند رشد اعتبار و الماس‌های کسب شده ✨
        </h3>
        <ResponsiveContainer width="100%" height="80%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorHonor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8F00FF" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#8F00FF" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9A9A9A', fontSize: 10, fontWeight: 'bold' }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9A9A9A', fontSize: 10, fontWeight: 'bold' }} />
            <Tooltip 
              contentStyle={{ backgroundColor: 'rgba(18, 18, 18, 0.9)', borderRadius: '16px', border: '1px solid rgba(143,0,255,0.2)' }}
            />
             <Area type="monotone" dataKey="اعتبار" stroke="#8F00FF" fillOpacity={1} fill="url(#colorHonor)" />
             <Line type="monotone" dataKey="الماس" stroke="#CCFF00" strokeWidth={3} dot={{ fill: '#CCFF00', r: 4 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
