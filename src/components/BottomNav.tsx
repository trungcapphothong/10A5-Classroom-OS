import React from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { 
  Home, 
  BookOpen, 
  ClipboardCheck, 
  Sparkles, 
  User, 
  CalendarDays,
  Camera,
  Users
} from 'lucide-react';

export const BottomNav: React.FC = () => {
  const { currentTab, setCurrentTab, dashboardStats } = useClassroom();

  const navItems = [
    { id: 'home', label: 'Trang chủ', icon: Home },
    { 
      id: 'attendance', 
      label: 'Điểm danh', 
      icon: ClipboardCheck,
      badge: dashboardStats.absentToday > 0 ? `${dashboardStats.absentToday}v` : undefined,
      badgeColor: 'bg-amber-500'
    },
    { 
      id: 'assignments', 
      label: 'Bài tập', 
      icon: BookOpen, 
      badge: dashboardStats.activeAssignmentsCount > 0 ? dashboardStats.activeAssignmentsCount : undefined 
    },
    { 
      id: 'duties', 
      label: 'Trực nhật', 
      icon: Sparkles,
      badge: dashboardStats.pendingDutyCount > 0 ? dashboardStats.pendingDutyCount : undefined
    },
    { id: 'students', label: 'Lớp học', icon: Users },
  ];

  return (
    <nav id="mobile-bottom-nav" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-lg safe-bottom">
      <div className="flex items-center justify-around h-16 px-1 max-w-lg mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => setCurrentTab(item.id)}
              className={`flex-1 flex flex-col items-center justify-center py-1 relative min-h-[48px] rounded-lg transition-all duration-150 active:scale-95 ${
                isActive 
                  ? 'text-blue-600 font-bold' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
                {item.badge && (
                  <span className={`absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-extrabold text-white flex items-center justify-center ${item.badgeColor || 'bg-rose-500'} shadow-sm`}>
                    {item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[11px] mt-1 tracking-tight ${isActive ? 'font-bold text-blue-600' : 'font-medium text-slate-600'}`}>
                {item.label}
              </span>
              {isActive && (
                <div className="w-4 h-0.5 bg-blue-600 rounded-full mt-0.5"></div>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
