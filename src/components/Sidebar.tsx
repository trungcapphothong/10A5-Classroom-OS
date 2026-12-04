import React from 'react';
import { useClassroom } from '../context/ClassroomContext';
import {
  Home,
  LayoutDashboard,
  Users,
  ClipboardCheck,
  BookOpen,
  Award,
  Sparkles,
  Camera,
  Calendar,
  Bell,
  School,
  KeyRound,
  FileSignature,
  CreditCard
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { 
    currentTab, 
    setCurrentTab, 
    currentClass, 
    dashboardStats, 
    students, 
    classes,
    currentUser,
    hasPermission,
    pendingAccountsCount,
    setIsAuthModalOpen,
    setIsPermissionModalOpen,
    setIsRemoteSignModalOpen,
    setIsCreditModalOpen
  } = useClassroom();

  const classStudentsCount = students.filter(s => s.classId === currentClass.id).length || currentClass.totalStudents;
  const canAccessAdmin = hasPermission('ADMIN_ACCESS') || hasPermission('MANAGE_STUDENTS');

  const menuItems = [
    { id: 'home', label: 'Trang chủ Quản lý', icon: Home },
    { id: 'dashboard', label: `Tổng quan ${currentClass.name}`, icon: LayoutDashboard },
    { id: 'students', label: 'Danh sách học sinh', icon: Users, badge: `${classStudentsCount} HS` },
    { 
      id: 'attendance', 
      label: 'Điểm danh hằng ngày', 
      icon: ClipboardCheck,
      badge: dashboardStats.absentToday > 0 ? `${dashboardStats.absentToday} vắng` : undefined,
      badgeColor: 'bg-amber-100 text-amber-800'
    },
    { 
      id: 'assignments', 
      label: 'Bài tập & Học tập', 
      icon: BookOpen,
      badge: `${dashboardStats.activeAssignmentsCount} bài`,
      badgeColor: 'bg-blue-100 text-blue-800'
    },
    { id: 'discipline', label: 'Thi đua & Nề nếp', icon: Award },
    { 
      id: 'duties', 
      label: 'Trực nhật & Vệ sinh', 
      icon: Sparkles,
      badge: dashboardStats.pendingDutyCount > 0 ? `${dashboardStats.pendingDutyCount} việc` : undefined,
      badgeColor: 'bg-orange-100 text-orange-800'
    },
    { id: 'activities', label: 'Văn thể mỹ & Ảnh', icon: Camera },
    { id: 'schedule', label: 'Thời khóa biểu', icon: Calendar },
    { id: 'announcements', label: 'Bảng tin thông báo', icon: Bell },
    { 
      id: 'admin', 
      label: 'Quản trị Lớp & Cán bộ', 
      icon: School, 
      badge: pendingAccountsCount > 0 ? `${pendingAccountsCount} duyệt` : (canAccessAdmin ? `${classes.length} Lớp` : 'Quản trị'),
      badgeColor: pendingAccountsCount > 0 ? 'bg-amber-100 text-amber-800' : (canAccessAdmin ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-500')
    }
  ];

  return (
    <aside id="desktop-sidebar" className="hidden md:flex flex-col w-64 lg:w-72 bg-white border-r border-slate-200/90 min-h-[calc(100vh-3.5rem)] p-4 shrink-0">
      {/* Class Meta Card */}
      <div className="p-3.5 bg-gradient-to-br from-slate-50 to-blue-50/60 rounded-2xl border border-blue-100 mb-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-blue-600 text-white shadow-xs">
            Lớp {currentClass.name}
          </span>
          <span className="text-[11px] font-semibold text-slate-500">
            {currentClass.academicYear}
          </span>
        </div>
        <p className="text-xs text-slate-700 font-semibold mt-2 truncate">
          GVCN: <span className="text-slate-900">{currentClass.homeroomTeacher}</span>
        </p>
        <p className="text-[11px] text-slate-500 mt-0.5">
          Phòng học: {currentClass.room}
        </p>
      </div>

      {/* Main Navigation */}
      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2 mb-2">
        Phân hệ quản lý
      </div>
      <nav className="space-y-1 flex-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left ${
                isActive
                  ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${item.badgeColor || 'bg-slate-100 text-slate-600'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Quick Digital Services */}
      <div className="pt-3 mt-3 border-t border-slate-100 grid grid-cols-2 gap-1.5">
        <button
          onClick={() => setIsRemoteSignModalOpen(true)}
          className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-[11px] font-semibold text-slate-700 transition-colors cursor-pointer"
        >
          <FileSignature className="w-3.5 h-3.5 text-blue-700 shrink-0" />
          <span className="truncate">Ký số CA</span>
        </button>
        <button
          onClick={() => setIsCreditModalOpen(true)}
          className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-[11px] font-semibold text-slate-700 transition-colors cursor-pointer"
        >
          <CreditCard className="w-3.5 h-3.5 text-blue-700 shrink-0" />
          <span className="truncate">EduCredit</span>
        </button>
      </div>

      {/* Auth & RBAC Status Bar */}
      <div className="pt-3 mt-2 border-t border-slate-100 space-y-2">
        <div 
          onClick={() => setIsAuthModalOpen(true)}
          className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200/80 cursor-pointer transition-colors group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <img 
                src={currentUser.avatarUrl} 
                alt={currentUser.name} 
                className="w-7 h-7 rounded-lg bg-slate-200 object-cover border border-slate-300"
              />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold text-slate-800 truncate group-hover:text-blue-600">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-blue-600 font-semibold truncate">
                  {currentUser.roleTitle}
                </div>
              </div>
            </div>
            <KeyRound className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
          </div>

          <div className="mt-2 pt-1.5 border-t border-slate-200/60 flex items-center justify-between text-[10px]">
            <span className="text-slate-500">Quyền: <strong className="text-emerald-700 font-semibold">{currentUser.permissions.length} quyền</strong></span>
            <span 
              onClick={(e) => {
                e.stopPropagation();
                setIsPermissionModalOpen(true);
              }}
              className="text-blue-600 hover:underline font-bold"
            >
              Ma trận RBAC →
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};

