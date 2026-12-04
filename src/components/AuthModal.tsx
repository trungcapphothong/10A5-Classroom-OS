import React, { useState } from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { UserRole } from '../types';
import { 
  User, 
  Lock, 
  KeyRound, 
  CheckCircle2, 
  ShieldCheck, 
  Crown, 
  BookOpen, 
  Sparkles, 
  Camera, 
  School, 
  LogIn, 
  LogOut, 
  X, 
  HelpCircle, 
  Phone, 
  Eye, 
  EyeOff, 
  ArrowRight,
  Shield,
  Layers,
  Info,
  Edit2,
  Building,
  GraduationCap,
  Award,
  AlertTriangle
} from 'lucide-react';
import { ROLE_PERMISSIONS_MAP, PERMISSION_DEFINITIONS, getRoleBadge } from '../data/authAccounts';

export const AuthModal: React.FC = () => {
  const { 
    isAuthModalOpen, 
    setIsAuthModalOpen, 
    currentUser, 
    isAuthenticated, 
    login, 
    quickLoginAsRole, 
    logout,
    setIsPermissionModalOpen,
    setIsProfileModalOpen,
    authAccounts
  } = useClassroom();

  const [activeTab, setActiveTab] = useState<'quick' | 'form' | 'profile'>('quick');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [selectedVerifyRole, setSelectedVerifyRole] = useState<string>('AUTO');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const handleFormLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!identifier.trim()) {
      setErrorMessage('Vui lòng nhập Tên đăng nhập, Mã học viên hoặc Số điện thoại.');
      return;
    }

    const expectedRole = selectedVerifyRole !== 'AUTO' ? (selectedVerifyRole as UserRole) : undefined;
    const result = login(identifier, password, expectedRole);

    if (result.success) {
      setSuccessMessage(result.message);
      setTimeout(() => {
        setIsAuthModalOpen(false);
        setSuccessMessage(null);
        setIdentifier('');
        setPassword('');
      }, 900);
    } else {
      setErrorMessage(result.message);
    }
  };

  const handleQuickRoleSelect = (role: UserRole) => {
    quickLoginAsRole(role);
    const badge = getRoleBadge(role);
    setSuccessMessage(`Đã đăng nhập thành công với vai trò: ${badge.label}`);
    setTimeout(() => {
      setIsAuthModalOpen(false);
      setSuccessMessage(null);
    }, 600);
  };

  const rolePresets: {
    role: UserRole;
    name: string;
    title: string;
    username: string;
    passwordHint: string;
    avatar: string;
    icon: any;
    color: string;
    desc: string;
  }[] = [
    {
      role: 'ADMIN',
      name: 'Ban Giám Hiệu GDNN-GDTX',
      title: 'Quản trị viên Hệ thống (BGH)',
      username: 'admin',
      passwordHint: 'admin123',
      avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=AdminGDTX',
      icon: School,
      color: 'from-slate-800 to-indigo-950 text-indigo-400 border-indigo-700/50',
      desc: 'Toàn quyền quản trị đa lớp, phân bổ giáo viên, duyệt tài khoản & cài đặt PWA.'
    },
    {
      role: 'CENTER_MANAGER',
      name: 'Ban Giám đốc Trung tâm',
      title: 'Quản lý Nhà trường / Trung tâm',
      username: 'quanly_gdtx',
      passwordHint: 'admin123',
      avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=QuanLyGDTX',
      icon: Building,
      color: 'from-purple-900 to-slate-900 text-purple-400 border-purple-700/50',
      desc: 'Giám sát chuyên cần toàn trường, duyệt báo cáo tổng kết và phân công nhân sự.'
    },
    {
      role: 'TEACHER',
      name: 'Thầy Trương Minh Điệp',
      title: 'Giáo viên Chủ nhiệm Lớp 10A5',
      username: 'gv_truongminhdiep',
      passwordHint: 'gvcn123',
      avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=ThayDiep',
      icon: ShieldCheck,
      color: 'from-blue-900 to-slate-900 text-blue-400 border-blue-700/50',
      desc: 'Quản lý học sinh, duyệt thi đua, phân công trực nhật, quản trị thời khóa biểu & thông báo.'
    },
    {
      role: 'SUBJECT_TEACHER',
      name: 'Cô Nguyễn Thị Mai',
      title: 'Giáo viên Bộ môn Toán',
      username: 'gv_toan_mai',
      passwordHint: '123456',
      avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=CoMai',
      icon: GraduationCap,
      color: 'from-teal-900 to-slate-900 text-teal-400 border-teal-700/50',
      desc: 'Giao bài tập môn Toán, chấm điểm, phê duyệt nộp bài và nhận xét học tập.'
    },
    {
      role: 'CLASS_PRESIDENT',
      name: 'Trương Thuý An',
      title: 'Lớp trưởng 10A5',
      username: '10a501',
      passwordHint: '123456',
      avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=TruongThuyAn',
      icon: Crown,
      color: 'from-amber-900/80 to-slate-900 text-amber-400 border-amber-700/50',
      desc: 'Điểm danh hằng ngày, quản lý nề nếp thi đua, đăng thông báo và điều phối các tổ.'
    },
    {
      role: 'ACADEMIC_VICE',
      name: 'Nguyễn Trung Hiếu',
      title: 'Lớp phó Học tập',
      username: '10a506',
      passwordHint: '123456',
      avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=NguyenTrungHieu',
      icon: BookOpen,
      color: 'from-emerald-900/80 to-slate-900 text-emerald-400 border-emerald-700/50',
      desc: 'Giao bài tập, quản lý ôn thi, điểm danh chuyên cần và hỗ trợ học tập.'
    },
    {
      role: 'LABOR_VICE',
      name: 'Phạm Mạnh Hùng',
      title: 'Lớp phó Lao động',
      username: '10a509',
      passwordHint: '123456',
      avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=PhamManhHung',
      icon: Sparkles,
      color: 'from-orange-900/80 to-slate-900 text-orange-400 border-orange-700/50',
      desc: 'Phân công tổ trực nhật, kiểm tra vệ sinh lớp học và ghi nhận nề nếp lao động.'
    },
    {
      role: 'SECRETARY',
      name: 'Bùi Nguyễn Phương Linh',
      title: 'Bí thư Chi đoàn',
      username: '10a513',
      passwordHint: '123456',
      avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=BuiNguyenPhuongLinh',
      icon: Camera,
      color: 'from-rose-900/80 to-slate-900 text-rose-400 border-rose-700/50',
      desc: 'Phụ trách phong trào Đoàn TNCS, đăng ảnh hoạt động văn thể mỹ và kỷ luật đoàn viên.'
    },
    {
      role: 'STUDENT',
      name: 'Nguyễn Trọng Nhân',
      title: 'Học viên Tổ 2 (10A512)',
      username: '10a512',
      passwordHint: '123456',
      avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=NguyenTrongNhan',
      icon: User,
      color: 'from-slate-800 to-slate-900 text-slate-300 border-slate-700',
      desc: 'Xem điểm danh, tra cứu thời khóa biểu, xem thông báo, nộp bài tập & theo dõi thi đua cá nhân.'
    }
  ];

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in"
      onClick={() => setIsAuthModalOpen(false)}
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]"
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400 shadow-inner">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Đăng Nhập & Phân Quyền Hệ Thống
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                  RBAC V3
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Trung tâm GDNN-GDTX Thủ Đức • Quản lý Lớp 10A5
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAuthModalOpen(false)}
            className="w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center bg-slate-100 p-1.5 border-b border-slate-200 text-xs font-bold gap-1">
          <button
            onClick={() => {
              setActiveTab('quick');
              setErrorMessage(null);
            }}
            className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'quick' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>1-Click Đăng nhập theo Vai trò</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('form');
              setErrorMessage(null);
            }}
            className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'form' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Xác thực Đăng nhập & Vai trò</span>
          </button>

          {isAuthenticated && (
            <button
              onClick={() => {
                setActiveTab('profile');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'profile' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Tài khoản ({currentUser.permissions.length} quyền)</span>
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Notification Messages */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* TAB 1: 1-CLICK ROLE LOGIN PRESETS */}
          {activeTab === 'quick' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Chọn chức vụ để đăng nhập nhanh & trải nghiệm phân quyền:
                </span>
                <button
                  onClick={() => {
                    setIsAuthModalOpen(false);
                    setIsPermissionModalOpen(true);
                  }}
                  className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Ma trận Phân quyền</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {rolePresets.map((preset) => {
                  const Icon = preset.icon;
                  const isCurrent = currentUser.role === preset.role;
                  return (
                    <div
                      key={preset.role}
                      onClick={() => handleQuickRoleSelect(preset.role)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer group flex items-start gap-3 relative ${
                        isCurrent 
                          ? 'bg-blue-50/80 border-blue-300 ring-2 ring-blue-500/20' 
                          : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300 hover:shadow-xs'
                      }`}
                    >
                      <div className="relative shrink-0">
                        <img 
                          src={preset.avatar} 
                          alt={preset.name} 
                          className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 object-cover"
                        />
                        <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-md flex items-center justify-center bg-gradient-to-br ${preset.color}`}>
                          <Icon className="w-3 h-3" />
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors uppercase truncate">
                            {preset.name}
                          </h4>
                          {isCurrent && (
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-blue-600 text-white shrink-0">
                              Đang chọn
                            </span>
                          )}
                        </div>

                        <span className="inline-block text-[11px] font-semibold text-indigo-700">
                          {preset.title}
                        </span>

                        <p className="text-[10px] text-slate-500 mt-1 leading-snug line-clamp-2">
                          {preset.desc}
                        </p>

                        <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                          <span>User: <strong className="text-slate-700 font-mono">{preset.username}</strong></span>
                          <span>Pass: <strong className="text-slate-700 font-mono">{preset.passwordHint}</strong></span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: MANUAL LOGIN FORM WITH ROLE VALIDATION */}
          {activeTab === 'form' && (
            <form onSubmit={handleFormLogin} className="space-y-4">
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-1 text-xs text-slate-600">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Info className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Hướng dẫn đăng nhập & xác thực vai trò:</span>
                </div>
                <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-500 pl-1">
                  <li><strong>Ban Giám Hiệu:</strong> <code className="text-indigo-600 bg-white px-1 py-0.5 rounded border border-slate-200 font-bold">admin</code> (Pass: <code className="text-indigo-600 font-bold">admin123</code>)</li>
                  <li><strong>Quản lý Trung tâm:</strong> <code className="text-purple-600 bg-white px-1 py-0.5 rounded border border-slate-200 font-bold">quanly_gdtx</code> (Pass: <code className="text-purple-600 font-bold">admin123</code>)</li>
                  <li><strong>GVCN Thầy Điệp:</strong> <code className="text-blue-600 bg-white px-1 py-0.5 rounded border border-slate-200 font-bold">gv_truongminhdiep</code> hoặc SĐT <code className="text-blue-600">0917889257</code> (Pass: <code className="text-blue-600 font-bold">gvcn123</code>)</li>
                  <li><strong>Học viên / Cán sự 10A5:</strong> Mã học viên <code className="text-slate-800 bg-white px-1 py-0.5 rounded border border-slate-200 font-bold">10a501</code> (An), <code className="text-slate-800 bg-white px-1 py-0.5 rounded border border-slate-200 font-bold">10a506</code> (Hiếu)... (Pass: <code className="text-slate-800 font-bold">123456</code>)</li>
                </ul>
              </div>

              <div className="space-y-3">
                {/* Role Verification Selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Xác thực đúng vai trò đăng nhập <span className="text-slate-400 font-normal">(Tùy chọn kiểm tra)</span>
                  </label>
                  <select
                    value={selectedVerifyRole}
                    onChange={(e) => setSelectedVerifyRole(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="AUTO">✨ Tự động nhận diện vai trò của tài khoản</option>
                    <option value="ADMIN">🏛️ Ban Giám Hiệu (Quản trị viên ADMIN)</option>
                    <option value="CENTER_MANAGER">🏢 Quản lý Nhà trường / Trung tâm</option>
                    <option value="TEACHER">👨‍🏫 Giáo viên Chủ nhiệm (GVCN)</option>
                    <option value="SUBJECT_TEACHER">👩‍🏫 Giáo viên Bộ môn (GVBM)</option>
                    <option value="CLASS_PRESIDENT">👑 Lớp trưởng</option>
                    <option value="ACADEMIC_VICE">📚 Lớp phó Học tập</option>
                    <option value="LABOR_VICE">🧹 Lớp phó Lao động</option>
                    <option value="SECRETARY">🎗️ Bí thư Chi đoàn</option>
                    <option value="STUDENT">🎒 Học viên</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tên đăng nhập / Mã học viên / SĐT <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      required
                      placeholder="Ví dụ: admin, quanly_gdtx, gv_truongminhdiep, 10a501..."
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mật khẩu truy cập <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="Nhập mật khẩu tài khoản..."
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('quick')}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Quay lại Đăng nhập 1-Click
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 flex items-center gap-1.5 transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Xác thực & Đăng nhập</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: CURRENT PROFILE & PERMISSIONS INSPECTOR */}
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.name}
                    className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 object-cover"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/30 text-blue-300 border border-blue-400/30">
                        ĐANG ĐĂNG NHẬP
                      </span>
                      {currentUser.status === 'LOCKED' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/30 text-rose-300 border border-rose-400/30">
                          BỊ KHÓA
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-white uppercase mt-0.5">{currentUser.name}</h3>
                    <p className="text-xs text-indigo-200">{currentUser.roleTitle} • @{currentUser.username}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => {
                      setIsAuthModalOpen(false);
                      setIsProfileModalOpen(true);
                    }}
                    className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Sửa Hồ sơ</span>
                  </button>

                  <button
                    onClick={logout}
                    className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                    Danh sách quyền hạn được cấp ({currentUser.permissions.length} quyền):
                  </h4>
                  <button
                    onClick={() => {
                      setIsAuthModalOpen(false);
                      setIsPermissionModalOpen(true);
                    }}
                    className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Xem Ma trận Chi tiết</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                  {PERMISSION_DEFINITIONS.map((perm) => {
                    const isGranted = (currentUser.permissions || []).includes(perm.key) || currentUser.role === 'ADMIN';
                    return (
                      <div
                        key={perm.key}
                        className={`p-2.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                          isGranted 
                            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950 font-medium' 
                            : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                          isGranted ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-400'
                        }`}>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-bold">{perm.name}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{perm.description}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs">
          <span className="text-slate-500 font-medium hidden sm:inline">
            Hệ thống GDNN-GDTX Thủ Đức • Phân quyền & Hồ sơ cá nhân
          </span>
          <button
            onClick={() => setIsAuthModalOpen(false)}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold ml-auto transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
