import React, { useMemo, useState } from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { UserAccount } from '../types';
import { WEEKLY_SCHEDULE } from '../data/seedData';
import { getRoleBadge } from '../data/authAccounts';
import { AccountApprovalModal } from './AccountApprovalModal';
import {
  LayoutGrid,
  LayoutDashboard,
  Users,
  ClipboardCheck,
  BookOpen,
  Award,
  Sparkles,
  Calendar,
  Bell,
  Camera,
  School,
  FileSignature,
  CreditCard,
  UserPlus,
  Download,
  Search,
  Pin,
  PinOff,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Wifi,
  WifiOff,
  RefreshCw,
  HardDriveDownload,
  Layers,
  Plus,
  X,
  AlertCircle,
  SlidersHorizontal
} from 'lucide-react';

interface HomeViewProps {
  onOpenInstall: () => void;
}

type ModuleCategory = 'ALL' | 'CLASSROOM' | 'ADMIN' | 'TOOLS';

interface AppModuleItem {
  id: string;
  title: string;
  description: string;
  category: Exclude<ModuleCategory, 'ALL'>;
  categoryLabel: string;
  metricText: string;
  accessLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  onOpen: () => void;
}

const PINNED_STORAGE_KEY = 'classroom_os_home_pinned_modules_v1';

export const HomeView: React.FC<HomeViewProps> = ({ onOpenInstall }) => {
  const {
    classes,
    currentClass,
    setCurrentClassId,
    teachers,
    students,
    assignments,
    discipline,
    duty,
    announcements,
    activities,
    authAccounts,
    currentUser,
    pendingAccountsCount,
    digitalSignedDocuments,
    creditTransactions,
    dashboardStats,
    setCurrentTab,
    hasPermission,
    isOnline,
    setIsOnline,
    syncQueue,
    triggerManualSync,
    isSyncing,
    isIndexedDBReady,
    createClass,
    batchApproveAccounts,
    setIsRegistrationModalOpen,
    setIsRemoteSignModalOpen,
    setIsCreditModalOpen,
    setIsPermissionModalOpen,
    setIsAuthModalOpen
  } = useClassroom();

  const [categoryFilter, setCategoryFilter] = useState<ModuleCategory>('ALL');
  const [moduleSearch, setModuleSearch] = useState('');
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(PINNED_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return ['dashboard', 'attendance', 'students', 'admin'];
  });

  // Inline quick class creation state
  const [showQuickCreateClass, setShowQuickCreateClass] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassRoom, setNewClassRoom] = useState('');
  const [newClassTeacher, setNewClassTeacher] = useState(teachers[0]?.name || 'Thầy Trương Minh Điệp');
  const [newClassYear, setNewClassYear] = useState('2026 - 2027');

  // Account approval modal state
  const [approvalAccount, setApprovalAccount] = useState<UserAccount | null>(null);

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const togglePin = (id: string) => {
    setPinnedIds(prev => {
      const next = prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id];
      try {
        localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Derived real metrics
  const currentDay = new Date().getDay() === 0 ? 2 : new Date().getDay() + 1;
  const todaySchedule = WEEKLY_SCHEDULE.find(s => s.dayOfWeek === currentDay) || WEEKLY_SCHEDULE[0];

  const classStudentsCount = useMemo(
    () => students.filter(s => s.classId === currentClass.id).length || currentClass.totalStudents,
    [students, currentClass]
  );

  const attendanceRate = useMemo(() => {
    if (dashboardStats.totalStudents === 0) return 0;
    return Math.round((dashboardStats.presentToday / dashboardStats.totalStudents) * 100);
  }, [dashboardStats.presentToday, dashboardStats.totalStudents]);

  const activeAccountsCount = useMemo(
    () => authAccounts.filter(a => a.status === 'ACTIVE').length,
    [authAccounts]
  );

  const pendingAccounts = useMemo(
    () => authAccounts.filter(a => a.status === 'PENDING'),
    [authAccounts]
  );

  const totalCreditDisbursed = useMemo(
    () =>
      creditTransactions.reduce(
        (sum, tx) => (tx.type === 'REPAYMENT' ? sum : sum + tx.amount),
        0
      ),
    [creditTransactions]
  );

  const completedDutyTasks = useMemo(
    () => duty.tasks.filter(t => t.completed).length,
    [duty.tasks]
  );

  const pinnedAnnouncementsCount = useMemo(
    () => announcements.filter(a => a.pinned).length,
    [announcements]
  );

  const canManageAdmin = hasPermission('ADMIN_ACCESS') || hasPermission('MANAGE_ACCOUNTS') || hasPermission('MANAGE_STUDENTS');
  const canApprove = hasPermission('APPROVE_ACCOUNTS') || hasPermission('ADMIN_ACCESS') || currentUser.role === 'ADMIN' || currentUser.role === 'CENTER_MANAGER';

  // Full App Modules Registry
  const appModules = useMemo<AppModuleItem[]>(() => [
    {
      id: 'dashboard',
      title: `Tổng quan lớp ${currentClass.name}`,
      description: 'Theo dõi sĩ số, lịch học hôm nay, thi đua 4 tổ và nội quy lớp học.',
      category: 'CLASSROOM',
      categoryLabel: 'Vận hành lớp',
      metricText: `${attendanceRate}% chuyên cần · ${todaySchedule.periods.length} tiết hôm nay`,
      accessLabel: 'Truy cập đầy đủ',
      icon: LayoutDashboard,
      onOpen: () => setCurrentTab('dashboard')
    },
    {
      id: 'attendance',
      title: 'Điểm danh hằng ngày',
      description: 'Ghi nhận có mặt, đi trễ, vắng có phép hoặc không phép theo từng tổ.',
      category: 'CLASSROOM',
      categoryLabel: 'Vận hành lớp',
      metricText: `${dashboardStats.presentToday}/${dashboardStats.totalStudents} có mặt · ${dashboardStats.absentToday} vắng`,
      accessLabel: hasPermission('TAKE_ATTENDANCE') ? 'Có quyền điểm danh' : 'Chỉ xem',
      icon: ClipboardCheck,
      onOpen: () => setCurrentTab('attendance')
    },
    {
      id: 'students',
      title: 'Hồ sơ & Danh sách học sinh',
      description: 'Quản lý danh sách học viên theo 4 tổ, ban cán sự và thông tin liên hệ.',
      category: 'CLASSROOM',
      categoryLabel: 'Vận hành lớp',
      metricText: `${classStudentsCount} học sinh · Lớp ${currentClass.name}`,
      accessLabel: hasPermission('MANAGE_STUDENTS') ? 'Có quyền chỉnh sửa' : 'Xem danh sách',
      icon: Users,
      onOpen: () => setCurrentTab('students')
    },
    {
      id: 'assignments',
      title: 'Bài tập & Học tập',
      description: 'Giao bài tập bộ môn, theo dõi hạn nộp và cập nhật tiến độ nộp bài.',
      category: 'CLASSROOM',
      categoryLabel: 'Vận hành lớp',
      metricText: `${dashboardStats.activeAssignmentsCount} bài đang mở · ${assignments.length} tổng số`,
      accessLabel: hasPermission('MANAGE_ASSIGNMENTS') ? 'Quản lý bài tập' : 'Nộp bài tập',
      icon: BookOpen,
      onOpen: () => setCurrentTab('assignments')
    },
    {
      id: 'discipline',
      title: 'Thi đua & Nề nếp',
      description: 'Cộng điểm khen thưởng, ghi nhận vi phạm và tổng kết xếp hạng thi đua.',
      category: 'CLASSROOM',
      categoryLabel: 'Vận hành lớp',
      metricText: `${discipline.length} lượt ghi nhận · ${dashboardStats.totalMeritPoints >= 0 ? '+' : ''}${dashboardStats.totalMeritPoints} điểm`,
      accessLabel: hasPermission('RECORD_DISCIPLINE') ? 'Ghi nhận điểm' : 'Xem bảng điểm',
      icon: Award,
      onOpen: () => setCurrentTab('discipline')
    },
    {
      id: 'duties',
      title: 'Trực nhật & Vệ sinh',
      description: 'Phân công trực nhật luân phiên theo tổ và kiểm tra danh mục hoàn thành.',
      category: 'CLASSROOM',
      categoryLabel: 'Vận hành lớp',
      metricText: `Tổ ${duty.groupId} phụ trách · ${completedDutyTasks}/${duty.tasks.length} mục xong`,
      accessLabel: hasPermission('MANAGE_DUTIES') ? 'Chấm điểm trực nhật' : 'Xem phân công',
      icon: Sparkles,
      onOpen: () => setCurrentTab('duties')
    },
    {
      id: 'schedule',
      title: 'Thời khóa biểu tuần',
      description: 'Tra cứu chi tiết 5 tiết học từ Thứ Hai đến Thứ Bảy và giáo viên bộ môn.',
      category: 'CLASSROOM',
      categoryLabel: 'Vận hành lớp',
      metricText: `${todaySchedule.dayName} · ${todaySchedule.periods.length} tiết học`,
      accessLabel: hasPermission('MANAGE_SCHEDULE') ? 'Chỉnh sửa lịch' : 'Tra cứu lịch',
      icon: Calendar,
      onOpen: () => setCurrentTab('schedule')
    },
    {
      id: 'announcements',
      title: 'Bảng tin thông báo',
      description: 'Đăng tải thông báo khẩn, lịch thi, hoạt động tập thể và ghim tin quan trọng.',
      category: 'CLASSROOM',
      categoryLabel: 'Vận hành lớp',
      metricText: `${announcements.length} thông báo · ${pinnedAnnouncementsCount} tin ghim`,
      accessLabel: hasPermission('POST_ANNOUNCEMENTS') ? 'Đăng thông báo' : 'Đọc bảng tin',
      icon: Bell,
      onOpen: () => setCurrentTab('announcements')
    },
    {
      id: 'activities',
      title: 'Hoạt động & Hình ảnh',
      description: 'Lưu trữ tư liệu văn nghệ, thể thao, ngoại khóa và phong trào Đoàn.',
      category: 'CLASSROOM',
      categoryLabel: 'Vận hành lớp',
      metricText: `${activities.length} tư liệu ảnh`,
      accessLabel: hasPermission('MANAGE_ACTIVITIES') ? 'Đăng tải ảnh' : 'Xem thư viện',
      icon: Camera,
      onOpen: () => setCurrentTab('activities')
    },
    {
      id: 'admin',
      title: 'Quản trị Lớp, GV & Tài khoản',
      description: 'Điều phối đa lớp học, phân công GVCN, ban cán sự và quản trị tài khoản RBAC.',
      category: 'ADMIN',
      categoryLabel: 'Quản trị & Bảo mật',
      metricText: `${classes.length} lớp · ${teachers.length} GV · ${authAccounts.length} tài khoản`,
      accessLabel: canManageAdmin ? 'Toàn quyền quản trị' : 'Giới hạn xem',
      icon: School,
      onOpen: () => setCurrentTab('admin')
    },
    {
      id: 'remote-sign',
      title: 'Chữ ký số từ xa (SmartCA)',
      description: 'Liên kết chứng thư số VNPT SmartCA / Viettel-CA và ký xác thực văn bản lớp.',
      category: 'ADMIN',
      categoryLabel: 'Quản trị & Bảo mật',
      metricText: `${digitalSignedDocuments.length} văn bản đã ký số`,
      accessLabel: currentUser.digitalSignature?.linked ? 'Đã liên kết CA' : 'Chưa liên kết',
      icon: FileSignature,
      onOpen: () => setIsRemoteSignModalOpen(true)
    },
    {
      id: 'edu-credit',
      title: 'Tín dụng học tập EduCredit',
      description: 'Quản lý điểm tín nhiệm CCCD, hạn mức mượn thiết bị STEM và lịch sử giao dịch.',
      category: 'TOOLS',
      categoryLabel: 'Tiện ích số',
      metricText: `${creditTransactions.length} giao dịch · ${(totalCreditDisbursed / 1000000).toFixed(1)} triệu đ`,
      accessLabel: hasPermission('MANAGE_CREDIT') ? 'Thẩm định hạn mức' : 'Xem thẻ tín dụng',
      icon: CreditCard,
      onOpen: () => setIsCreditModalOpen(true)
    }
  ], [
    currentClass.name,
    attendanceRate,
    todaySchedule.dayName,
    todaySchedule.periods.length,
    dashboardStats.presentToday,
    dashboardStats.totalStudents,
    dashboardStats.absentToday,
    dashboardStats.activeAssignmentsCount,
    dashboardStats.totalMeritPoints,
    classStudentsCount,
    assignments.length,
    discipline.length,
    duty.groupId,
    duty.tasks.length,
    completedDutyTasks,
    announcements.length,
    pinnedAnnouncementsCount,
    activities.length,
    classes.length,
    teachers.length,
    authAccounts.length,
    canManageAdmin,
    digitalSignedDocuments.length,
    currentUser.digitalSignature?.linked,
    creditTransactions.length,
    totalCreditDisbursed,
    hasPermission,
    setCurrentTab,
    setIsRemoteSignModalOpen,
    setIsCreditModalOpen
  ]);

  const filteredModules = useMemo(() => {
    const q = moduleSearch.trim().toLowerCase();
    return appModules.filter(mod => {
      const matchCategory = categoryFilter === 'ALL' || mod.category === categoryFilter;
      const matchQuery =
        !q ||
        mod.title.toLowerCase().includes(q) ||
        mod.description.toLowerCase().includes(q) ||
        mod.categoryLabel.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [appModules, categoryFilter, moduleSearch]);

  const pinnedModules = useMemo(
    () => appModules.filter(m => pinnedIds.includes(m.id)),
    [appModules, pinnedIds]
  );

  // Handlers
  const handleQuickCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newClassName.trim().toUpperCase();
    if (!trimmedName) return;

    const newId = createClass({
      schoolId: 'school-gdtx-td',
      schoolName: currentClass.schoolName || 'Trung tâm GDNN-GDTX Thủ Đức',
      name: trimmedName,
      academicYear: newClassYear.trim() || '2026 - 2027',
      homeroomTeacher: newClassTeacher.trim() || 'Chưa phân công',
      room: newClassRoom.trim() || 'Phòng A101',
      grade: parseInt(trimmedName.replace(/\D/g, '').slice(0, 2), 10) || 10
    });

    setCurrentClassId(newId);
    setNewClassName('');
    setNewClassRoom('');
    setShowQuickCreateClass(false);
    showToast(`Đã tạo và chuyển sang lớp ${trimmedName} thành công.`);
  };

  const handleBatchApprove = () => {
    if (pendingAccounts.length === 0) return;
    const res = batchApproveAccounts(pendingAccounts.map(a => a.id));
    showToast(res.message);
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      exportedBy: currentUser.name,
      app: '10A5 Classroom OS',
      summary: {
        classes: classes.length,
        teachers: teachers.length,
        students: students.length,
        accounts: authAccounts.length,
        signedDocuments: digitalSignedDocuments.length
      },
      data: {
        classes,
        teachers,
        students,
        assignments,
        discipline,
        announcements,
        digitalSignedDocuments,
        creditTransactions
      }
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `10a5-classroom-os-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Đã xuất tệp sao lưu dữ liệu ứng dụng (.json).');
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Feedback Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 max-w-md bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700 flex items-center gap-2.5 text-xs font-medium"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* 1. Command Header — Single Elevation Clean Surface */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span className="font-semibold text-blue-700">Trang chủ Quản lý Ứng dụng</span>
              <span aria-hidden="true">·</span>
              <span>{currentClass.schoolName || 'Trung tâm GDNN-GDTX Thủ Đức'}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Niên khóa {currentClass.academicYear}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight [text-wrap:balance]">
              Trung tâm Điều hành 10A5 Classroom OS
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              Xin chào <strong className="font-semibold text-slate-900">{currentUser.name}</strong> ({currentUser.roleTitle}).
              Đang quản lý lớp <strong className="font-semibold text-slate-900">{currentClass.name}</strong> tại {currentClass.room} · GVCN {currentClass.homeroomTeacher}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setCurrentTab('dashboard')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <span>Vào tổng quan lớp {currentClass.name}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsRemoteSignModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileSignature className="w-4 h-4 text-slate-600" />
              <span>Ký số từ xa</span>
            </button>

            <button
              onClick={() => setIsCreditModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CreditCard className="w-4 h-4 text-slate-600" />
              <span>EduCredit</span>
            </button>

            <button
              onClick={() => setIsRegistrationModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-slate-600" />
              <span>Đăng ký hồ sơ</span>
            </button>
          </div>
        </div>

        {/* Pinned Quick Shortcuts Bar */}
        {pinnedModules.length > 0 && (
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 mr-1 flex items-center gap-1.5">
              <Pin className="w-3.5 h-3.5 text-slate-400" />
              Lối tắt đã ghim:
            </span>
            {pinnedModules.map(mod => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  onClick={mod.onOpen}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5 text-blue-700" />
                  <span>{mod.title}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. 4-Column Full-Width App Management KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => setCurrentTab('admin')}
          className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-4 sm:p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Quy mô hệ thống</span>
            <School className="w-4 h-4 text-slate-400 group-hover:text-blue-700 transition-colors" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {classes.length} lớp
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {students.length} học sinh · {teachers.length} giáo viên
          </div>
        </button>

        <button
          onClick={() => setCurrentTab('admin')}
          className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-4 sm:p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Tài khoản & Phê duyệt</span>
            <ShieldCheck className="w-4 h-4 text-slate-400 group-hover:text-blue-700 transition-colors" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {authAccounts.length} hồ sơ
          </div>
          <div className="mt-1 text-xs tabular-nums flex items-center gap-1.5">
            {pendingAccountsCount > 0 ? (
              <span className="font-semibold text-amber-700 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {pendingAccountsCount} chờ duyệt
              </span>
            ) : (
              <span className="text-emerald-700 font-medium">Không có hồ sơ tồn</span>
            )}
            <span className="text-slate-400" aria-hidden="true">·</span>
            <span className="text-slate-500">{activeAccountsCount} hoạt động</span>
          </div>
        </button>

        <button
          onClick={() => setCurrentTab('attendance')}
          className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-4 sm:p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Chuyên cần lớp {currentClass.name}</span>
            <ClipboardCheck className="w-4 h-4 text-slate-400 group-hover:text-blue-700 transition-colors" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {attendanceRate}%
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {dashboardStats.presentToday}/{dashboardStats.totalStudents} có mặt · {dashboardStats.absentToday} vắng
          </div>
        </button>

        <button
          onClick={() => setIsRemoteSignModalOpen(true)}
          className="text-left bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-4 sm:p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Ký số & EduCredit</span>
            <FileSignature className="w-4 h-4 text-slate-400 group-hover:text-blue-700 transition-colors" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {digitalSignedDocuments.length} văn bản
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {totalCreditDisbursed.toLocaleString('vi-VN')} đ tín dụng đã cấp
          </div>
        </button>
      </section>

      {/* 3. App Module Directory & Management Matrix */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <LayoutGrid className="w-5 h-5 text-blue-700" />
              <span>Danh mục Phân hệ Ứng dụng</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Truy cập nhanh toàn bộ phân hệ quản lý lớp học, quản trị người dùng và tiện ích số. Ghim các mục thường dùng lên đầu trang.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={moduleSearch}
                onChange={e => setModuleSearch(e.target.value)}
                placeholder="Tìm phân hệ..."
                aria-label="Tìm phân hệ ứng dụng"
                className="w-full sm:w-52 pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            {/* Interactive Segmented Category Filter */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'ALL', label: 'Tất cả' },
                  { id: 'CLASSROOM', label: 'Vận hành lớp' },
                  { id: 'ADMIN', label: 'Quản trị' },
                  { id: 'TOOLS', label: 'Tiện ích số' }
                ] as { id: ModuleCategory; label: string }[]
              ).map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Modules Grid */}
        {filteredModules.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl">
            <p className="text-sm font-semibold text-slate-700">Không tìm thấy phân hệ phù hợp</p>
            <p className="text-xs text-slate-500 mt-1">Thử xóa bộ lọc hoặc tìm kiếm với từ khóa khác.</p>
            <button
              onClick={() => {
                setModuleSearch('');
                setCategoryFilter('ALL');
              }}
              className="mt-3 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
            >
              Đặt lại bộ lọc
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredModules.map(mod => {
              const Icon = mod.icon;
              const isPinned = pinnedIds.includes(mod.id);
              return (
                <div
                  key={mod.id}
                  className="p-4 rounded-xl bg-slate-50/70 hover:bg-white border border-slate-200/90 hover:border-blue-300 transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-blue-700 flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-slate-900 truncate">{mod.title}</h3>
                          <div className="text-[11px] text-slate-500 truncate">
                            {mod.categoryLabel} · {mod.accessLabel}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => togglePin(mod.id)}
                        title={isPinned ? 'Bỏ ghim lối tắt' : 'Ghim lên thanh lối tắt'}
                        aria-label={isPinned ? `Bỏ ghim ${mod.title}` : `Ghim ${mod.title}`}
                        className={`p-2 rounded-lg transition-colors shrink-0 cursor-pointer ${
                          isPinned
                            ? 'text-blue-700 bg-blue-50 hover:bg-blue-100'
                            : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200/60'
                        }`}
                      >
                        {isPinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
                      </button>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {mod.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-700 font-mono tabular-nums truncate">
                      {mod.metricText}
                    </span>
                    <button
                      onClick={mod.onOpen}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Mở</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Two-Column App Operations Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 7 Cols: Multi-Class Directory & Quick Create */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  Quản lý Danh sách Lớp học ({classes.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Chuyển đổi nhanh không gian làm việc giữa các lớp hoặc khởi tạo lớp học mới.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {canManageAdmin && (
                  <button
                    onClick={() => setShowQuickCreateClass(v => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {showQuickCreateClass ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    <span>{showQuickCreateClass ? 'Đóng form' : 'Tạo lớp nhanh'}</span>
                  </button>
                )}
                <button
                  onClick={() => setCurrentTab('admin')}
                  className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Quản trị chi tiết
                </button>
              </div>
            </div>

            {/* Inline Quick Create Class Form */}
            {showQuickCreateClass && (
              <form
                onSubmit={handleQuickCreateClass}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tên lớp *</label>
                  <input
                    type="text"
                    required
                    value={newClassName}
                    onChange={e => setNewClassName(e.target.value)}
                    placeholder="VD: 10A6, 11A2"
                    className="w-full px-3 py-2 text-xs rounded-lg bg-white border border-slate-300 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phòng học</label>
                  <input
                    type="text"
                    value={newClassRoom}
                    onChange={e => setNewClassRoom(e.target.value)}
                    placeholder="VD: Phòng B205"
                    className="w-full px-3 py-2 text-xs rounded-lg bg-white border border-slate-300 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Giáo viên chủ nhiệm</label>
                  <input
                    type="text"
                    value={newClassTeacher}
                    onChange={e => setNewClassTeacher(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg bg-white border border-slate-300 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Niên khóa</label>
                  <input
                    type="text"
                    value={newClassYear}
                    onChange={e => setNewClassYear(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg bg-white border border-slate-300 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowQuickCreateClass(false)}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200/70 cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    Lưu và chọn lớp mới
                  </button>
                </div>
              </form>
            )}

            {/* High-Density Class Management Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-2.5 px-3.5">Lớp & Phòng</th>
                    <th className="py-2.5 px-3.5">Giáo viên chủ nhiệm</th>
                    <th className="py-2.5 px-3.5 text-right">Sĩ số</th>
                    <th className="py-2.5 px-3.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {classes.map(cls => {
                    const isSelected = cls.id === currentClass.id;
                    const count = students.filter(s => s.classId === cls.id).length || cls.totalStudents;
                    return (
                      <tr
                        key={cls.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3 px-3.5">
                          <div className="font-bold text-slate-900">Lớp {cls.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {cls.room} · {cls.academicYear}
                          </div>
                        </td>
                        <td className="py-3 px-3.5">
                          <div className="font-medium text-slate-800">{cls.homeroomTeacher}</div>
                          {cls.homeroomTeacherPhone && (
                            <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                              {cls.homeroomTeacherPhone}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3.5 text-right font-mono tabular-nums font-semibold text-slate-800">
                          {count} HS
                        </td>
                        <td className="py-3 px-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            {isSelected ? (
                              <span className="text-[11px] font-semibold text-blue-700">Đang chọn</span>
                            ) : (
                              <button
                                onClick={() => {
                                  setCurrentClassId(cls.id);
                                  showToast(`Đã chuyển không gian làm việc sang lớp ${cls.name}.`);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                              >
                                Chọn lớp
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setCurrentClassId(cls.id);
                                setCurrentTab('dashboard');
                              }}
                              className="text-[11px] font-semibold text-blue-700 hover:underline whitespace-nowrap cursor-pointer"
                            >
                              Vào lớp →
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* App Data & Offline Storage Controls */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <SlidersHorizontal className="w-4 h-4 text-slate-500" />
                <span>Điều khiển Lưu trữ, Đồng bộ & Cài đặt Ứng dụng</span>
              </div>
              <span className="text-[11px] text-slate-500">
                IndexedDB: {isIndexedDBReady ? 'Sẵn sàng ngoại tuyến' : 'Đang khởi tạo'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setIsOnline(!isOnline)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isOnline ? (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Trực tuyến · Thử ngoại tuyến</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-amber-600" />
                    <span>Đang ngoại tuyến · Kết nối lại</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  triggerManualSync();
                  showToast(
                    syncQueue.length > 0
                      ? 'Đang đồng bộ hàng đợi thay đổi...'
                      : 'Dữ liệu cục bộ đã được đồng bộ đầy đủ.'
                  );
                }}
                disabled={isSyncing || !isOnline}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-blue-700 ${isSyncing ? 'animate-spin' : ''}`} />
                <span className="tabular-nums">Đồng bộ ({syncQueue.length} chờ)</span>
              </button>

              <button
                onClick={handleExportBackup}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <HardDriveDownload className="w-3.5 h-3.5 text-slate-600" />
                <span>Xuất sao lưu JSON</span>
              </button>

              <button
                onClick={() => setIsPermissionModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Layers className="w-3.5 h-3.5 text-slate-600" />
                <span>Ma trận RBAC</span>
              </button>

              <button
                onClick={onOpenInstall}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-slate-600" />
                <span>Cài ứng dụng PWA</span>
              </button>
            </div>
          </div>
        </section>

        {/* Right 5 Cols: Pending Approvals & Recent Digital Signatures */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-6">
          {/* Pending Account Approvals */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  Hồ sơ chờ phê duyệt ({pendingAccounts.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Xét duyệt tài khoản tự đăng ký và cấp hạn mức tín dụng ban đầu.
                </p>
              </div>
              {pendingAccounts.length > 0 && canApprove && (
                <button
                  onClick={handleBatchApprove}
                  className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Duyệt tất cả
                </button>
              )}
            </div>

            {pendingAccounts.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-800">Tất cả hồ sơ đã được xử lý</p>
                  <p className="text-slate-500 mt-0.5">Chưa có yêu cầu đăng ký tài khoản mới nào đang chờ duyệt.</p>
                </div>
                <button
                  onClick={() => setIsRegistrationModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Đăng ký thử
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {pendingAccounts.slice(0, 4).map(acc => (
                  <div key={acc.id} className="p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{acc.name}</div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {getRoleBadge(acc.role).label} · @{acc.username}
                        {acc.citizenId ? ` · CCCD ${acc.citizenId.slice(-4)}` : ''}
                      </div>
                    </div>
                    {canApprove ? (
                      <button
                        onClick={() => setApprovalAccount(acc)}
                        className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Thẩm định
                      </button>
                    ) : (
                      <button
                        onClick={() => setIsAuthModalOpen(true)}
                        className="text-xs font-semibold text-slate-500 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Đổi vai trò duyệt
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Remote Signed Documents */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  Văn bản Ký số gần đây
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Chứng thực văn bản điện tử qua SmartCA & dấu thời gian TSA.
                </p>
              </div>
              <button
                onClick={() => setIsRemoteSignModalOpen(true)}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ký văn bản →
              </button>
            </div>

            {digitalSignedDocuments.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-500">
                Chưa có văn bản nào được ký số.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {digitalSignedDocuments.slice(0, 3).map(doc => (
                  <div
                    key={doc.id}
                    onClick={() => setIsRemoteSignModalOpen(true)}
                    className="p-3.5 hover:bg-slate-50 transition-colors cursor-pointer space-y-1"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xs font-bold text-slate-900 line-clamp-1">{doc.docTitle}</h3>
                      <span className="text-[11px] font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                        Hợp lệ
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span>{doc.signerName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{doc.provider || doc.certProvider || 'VNPT_SMART_CA'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Clock className="w-3 h-3" />
                        {doc.signedAt}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Account Approval Modal launched directly from Home */}
      <AccountApprovalModal
        account={approvalAccount}
        isOpen={Boolean(approvalAccount)}
        onClose={() => setApprovalAccount(null)}
        onSuccessToast={msg => showToast(msg)}
      />
    </div>
  );
};
