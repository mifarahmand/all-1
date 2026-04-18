import { useEffect } from 'react';
import { useAuthStore } from './store/useAuthStore';
import { useThemeStore } from './store/useThemeStore';
import { Login } from './components/Login';
import { SuperAdminPanel } from './panels/SuperAdminPanel';
import { AdvisorPanel } from './panels/AdvisorPanel';
import { StudentPanel } from './panels/StudentPanel';

export default function App() {
  const { isAuthenticated, user } = useAuthStore();
  const { isDarkMode } = useThemeStore();

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  if (!isAuthenticated || !user) {
    return <Login />;
  }

  switch (user.role) {
    case 'superadmin':
      return <SuperAdminPanel />;
    case 'advisor':
      return <AdvisorPanel />;
    case 'student':
      return <StudentPanel />;
    default:
      return <Login />;
  }
}
