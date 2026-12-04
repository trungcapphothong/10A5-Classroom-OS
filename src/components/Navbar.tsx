import React, { useState } from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { UserRole } from '../types';
import { 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  User, 
  ChevronDown, 
  School, 
  Download, 
  Bell, 
  CheckCircle2, 
  Sparkles, 
  Search,
  KeyRound,
  ShieldCheck,
  Layers,
  LogOut,
  LogIn,
  Crown,
  BookOpen
} from 'lucide-react';

interface NavbarProps {
  onOpenInstallModal: () => void;
  onOpenSearch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenInstallModal, onOpenSearch }) => {
  const { 
    classes, 
    currentClass, 
    setCurrentClassId, 
    currentUser, 
    isAuthenticated,
    quickLoginAsRole,
    logout,
    setIsAuthModalOpen,
    setIsProfileModalOpen,
    setIsPermissionModalOpen,
    isOnline,
    setIsOnline,
    syncQueue,
    triggerManualSync,
    isSyncing,
    announcements,
    setCurrentTab,
    hasPermission
  } = useClassroom();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showClassMenu, setShowClassMenu] = useState(false);

  const roleOptions: { role: UserRole; title: string; desc: string; icon: string }[] = [
    { role: 'ADMIN', title: 'Ban Giám Hiệu GDNN-GDTX', desc: 'Quản trị viên toàn hệ thống', icon: '🏛️' },
    { role: 'CENTER_MANAGER', title: 'Ban Giám đốc / Quản lý', desc: 'Giám sát nề nếp toàn trường', icon: '🏢' },
    { role: 'TEACHER', title: 'Thầy Trương Minh Điệp', desc: 'Giáo viên Chủ nhiệm 10A5', icon: '👨‍🏫' },
    { role: 'SUBJECT_TEACHER', title: 'Cô Nguyễn Thị Mai', desc: 'Giáo viên Bộ môn Toán', icon: '👩‍🏫' },
    { role: 'CLASS_PRESIDENT', title: 'Trương Thuý An', desc: 'Lớp trưởng 10A5', icon: '👑' },
    { role: 'ACADEMIC_VICE', title: 'Nguyễn Trung Hiếu', desc: 'Lớp phó Học tập', icon: '📚' },
    { role: 'LABOR_VICE', title: 'Phạm Mạnh Hùng', desc: 'Lớp phó Lao động', icon: '🧹' },
    { role: 'SECRETARY', title: 'Bùi Nguyễn Phương Linh', desc: 'Bí thư Chi đoàn', icon: '🎗️' },
    { role: 'STUDENT', title: 'Nguyễn Trọng Nhân', desc: 'Học viên 10A5 (10A512)', icon: '🎒' },
  ];

  return (
    <header id="app-header" className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md text-white border-b border-slate-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 h-14 flex items-center justify-between gap-2">
        {/* Left: App Logo & Class Switcher */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div 
            onClick={() => setCurrentTab('home')}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <School className="w-5 h-5" />
            </div>
            <div className="hidden xs:block">
              <div className="flex items-center gap-1.5 font-bold tracking-tight text-slate-100 text-sm sm:text-base whitespace-nowrap">
                <span>10A5 Classroom OS</span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium hidden sm:block">GDNN-GDTX Thủ Đức · PWA</p>
            </div>
          </div>

          {/* Class Switcher Dropdown (Multi-class architecture) */}
          <div className="relative">
            <button
              id="btn-switch-class"
              onClick={() => {
                setShowClassMenu(!showClassMenu);
                setShowRoleMenu(false);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700/80 transition-colors"
              title="Đổi lớp học"
            >
              <span className="truncate max-w-[80px] sm:max-w-[120px]">{currentClass.name}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showClassMenu && (
              <div className="absolute left-0 mt-2 w-56 bg-slate-800 border border-slate-700 rounded-xl shadow-xl py-1 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-700">
                  Chọn lớp học (Đa lớp)
                </div>
                {classes.map(c => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setCurrentClassId(c.id);
                      setShowClassMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-700 transition-colors ${
                      c.id === currentClass.id ? 'text-blue-400 font-bold bg-blue-950/40' : 'text-slate-200'
                    }`}
                  >
                    <div>
                      <div className="font-semibold">{c.name}</div>
                      <div className="text-[10px] text-slate-400">{c.homeroomTeacher} • {c.totalStudents} HS</div>
                    </div>
                    {c.id === currentClass.id && <CheckCircle2 className="w-4 h-4 text-blue-400" />}
                  </button>
                ))}

                <div className="pt-1.5 mt-1 border-t border-slate-700">
                  <button
                    onClick={() => {
                      setCurrentTab('admin');
                      setShowClassMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-indigo-400 hover:text-indigo-300 hover:bg-slate-700 font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <School className="w-3.5 h-3.5" />
                    <span>Quản trị & Tạo Lớp mới</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Search Trigger (Desktop & Tablet) */}
        <button
          id="btn-global-search"
          onClick={onOpenSearch}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-xs border border-slate-700/60 transition-colors w-48 lg:w-64"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="truncate">Tìm học sinh, bài tập...</span>
          <span className="ml-auto text-[10px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded font-mono">/</span>
        </button>

        {/* Right: Network Status, Sync Queue, Install PWA, Role Switcher */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Quick Search on mobile */}
          <button
            onClick={onOpenSearch}
            className="md:hidden p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
            title="Tìm kiếm"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Network Toggle Button (Simulate Online / Offline Mode for Low-End tests) */}
          <button
            id="btn-toggle-network"
            onClick={() => setIsOnline(!isOnline)}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
              isOnline 
                ? 'bg-emerald-950/50 text-emerald-300 border-emerald-800/60 hover:bg-emerald-900/60' 
                : 'bg-amber-950/60 text-amber-300 border-amber-800/80 animate-pulse'
            }`}
            title={isOnline ? 'Đang Online (Bấm để thử nghiệm chế độ Offline)' : 'Đang Offline (Bấm để kết nối lại)'}
          >
            {isOnline ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Online</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-bold">Offline</span>
              </>
            )}
          </button>

          {/* Pending Sync Queue Badge */}
          {syncQueue.length > 0 && (
            <button
              id="btn-manual-sync"
              onClick={triggerManualSync}
              disabled={isSyncing || !isOnline}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-900/60 text-blue-200 border border-blue-700 text-[11px] font-medium hover:bg-blue-800 transition-colors disabled:opacity-50"
              title={`${syncQueue.length} thay đổi chờ đồng bộ lên đám mây`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-blue-400' : ''}`} />
              <span className="font-bold">{syncQueue.length}</span>
              <span className="hidden lg:inline">chờ gửi</span>
            </button>
          )}

          {/* PWA Install Button */}
          <button
            id="btn-pwa-install"
            onClick={onOpenInstallModal}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-sm transition-all"
            title="Cài đặt PWA cho điện thoại hoặc máy tính"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Cài App</span>
          </button>

          {/* Notification Quick Tab */}
          <button
            onClick={() => setCurrentTab('announcements')}
            className="relative p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Thông báo lớp"
          >
            <Bell className="w-4 h-4" />
            {announcements.filter(a => a.pinned).length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500"></span>
            )}
          </button>

          {/* Auth & Role Switcher */}
          <div className="relative">
            <button
              id="btn-user-role-menu"
              onClick={() => {
                setShowRoleMenu(!showRoleMenu);
                setShowClassMenu(false);
              }}
              className="flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700/80 transition-colors shadow-xs"
            >
              <img 
                src={currentUser.avatarUrl} 
                alt={currentUser.name} 
                className="w-6 h-6 rounded-full bg-slate-700 object-cover border border-slate-600"
              />
              <div className="text-left hidden lg:block">
                <div className="text-xs font-bold text-slate-200 leading-tight truncate max-w-[110px]">{currentUser.name}</div>
                <div className="text-[10px] text-blue-400 font-semibold leading-tight">{currentUser.roleTitle}</div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                {/* User Current Profile Card */}
                <div className="px-3.5 py-2.5 bg-slate-900/60 mx-2 rounded-xl border border-slate-700/60 mb-2">
                  <div className="flex items-center gap-2.5">
                    <img 
                      src={currentUser.avatarUrl} 
                      alt={currentUser.name} 
                      className="w-9 h-9 rounded-xl bg-slate-700 object-cover border border-slate-600"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-white truncate">{currentUser.name}</div>
                      <div className="text-[10px] text-blue-400 font-semibold truncate">{currentUser.roleTitle}</div>
                      <div className="text-[9px] text-slate-400 font-mono">@{currentUser.username}</div>
                    </div>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-slate-800 flex flex-col gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setShowRoleMenu(false);
                          setIsProfileModalOpen(true);
                        }}
                        className="flex-1 py-1.5 px-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                      >
                        <User className="w-3 h-3" />
                        <span>Hồ sơ & Đổi mật khẩu</span>
                      </button>

                      <button
                        onClick={() => {
                          setShowRoleMenu(false);
                          setIsPermissionModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                        title="Xem Ma trận Phân quyền"
                      >
                        <Layers className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        setShowRoleMenu(false);
                        setIsAuthModalOpen(true);
                      }}
                      className="w-full py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors border border-slate-700"
                    >
                      <KeyRound className="w-3 h-3 text-blue-400" />
                      <span>Đăng nhập / Đổi tài khoản</span>
                    </button>
                  </div>
                </div>

                {/* Role Switcher List */}
                <div className="px-3 pb-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Chuyển vai trò thử nghiệm</p>
                </div>
                <div className="py-1 max-h-60 overflow-y-auto">
                  {roleOptions.map(opt => (
                    <button
                      key={opt.role}
                      onClick={() => {
                        quickLoginAsRole(opt.role);
                        setShowRoleMenu(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs flex items-center gap-2.5 hover:bg-slate-700/80 transition-colors ${
                        currentUser.role === opt.role ? 'bg-blue-950/60 text-blue-300 font-semibold' : 'text-slate-200'
                      }`}
                    >
                      <span className="text-base">{opt.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold truncate text-[11px]">{opt.title}</div>
                        <div className="text-[10px] text-slate-400 truncate">{opt.desc}</div>
                      </div>
                      {currentUser.role === opt.role && <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
                    </button>
                  ))}
                </div>

                {/* Footer Actions */}
                <div className="mt-1 pt-1 border-t border-slate-700/80 px-2 flex items-center justify-between text-[11px]">
                  <button
                    onClick={() => {
                      setShowRoleMenu(false);
                      setIsPermissionModalOpen(true);
                    }}
                    className="py-1 px-2 text-slate-400 hover:text-blue-400 font-medium flex items-center gap-1"
                  >
                    <ShieldCheck className="w-3 h-3" />
                    <span>Quyền hạn ({currentUser.permissions.length})</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowRoleMenu(false);
                      logout();
                    }}
                    className="py-1 px-2 text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
