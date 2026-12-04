import React, { useState, useMemo } from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { UserRole, AppPermission, UserAccount } from '../types';
import { 
  Users, 
  UserPlus, 
  Search, 
  ShieldCheck, 
  KeyRound, 
  Lock, 
  Unlock, 
  Edit2, 
  Trash2, 
  LogIn, 
  RefreshCw, 
  Download, 
  CheckCircle2, 
  X, 
  AlertTriangle, 
  Eye, 
  EyeOff, 
  Crown, 
  BookOpen, 
  Sparkles, 
  School, 
  Layers, 
  Filter,
  Phone,
  Mail,
  User,
  Shield,
  Check,
  CheckSquare,
  Square,
  HelpCircle,
  Award
} from 'lucide-react';
import { 
  ROLE_PERMISSIONS_MAP, 
  PERMISSION_DEFINITIONS, 
  getRoleBadge 
} from '../data/authAccounts';

export const UserManagementView: React.FC = () => {
  const {
    authAccounts,
    currentUser,
    createAccount,
    updateAccount,
    deleteAccount,
    toggleAccountStatus,
    resetAccountPassword,
    syncAccountsFromStudents,
    login,
    hasPermission,
    setIsPermissionModalOpen,
    students,
    classes
  } = useClassroom();

  const canManageAccounts = hasPermission('MANAGE_ACCOUNTS') || currentUser.role === 'ADMIN' || currentUser.role === 'CENTER_MANAGER';

  // Filters and search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isResetPassModalOpen, setIsResetPassModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isPermDetailModalOpen, setIsPermDetailModalOpen] = useState(false);

  // Selected account for action
  const [selectedAccount, setSelectedAccount] = useState<UserAccount | null>(null);

  // Form states
  const [formUsername, setFormUsername] = useState('');
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('STUDENT');
  const [formRoleTitle, setFormRoleTitle] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formClassId, setFormClassId] = useState('class-10a5');
  const [formPermissions, setFormPermissions] = useState<AppPermission[]>([]);
  const [formStatus, setFormStatus] = useState<'ACTIVE' | 'LOCKED'>('ACTIVE');

  // Password reset state
  const [newResetPassword, setNewResetPassword] = useState('123456');
  const [showResetPassword, setShowResetPassword] = useState(true);

  // Notifications
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // -------------------------------------------------------------
  // Filtered Accounts
  // -------------------------------------------------------------
  const filteredAccounts = useMemo(() => {
    return authAccounts.filter(acc => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = !q || 
        acc.name.toLowerCase().includes(q) ||
        acc.username.toLowerCase().includes(q) ||
        (acc.phone && acc.phone.includes(q)) ||
        (acc.email && acc.email.toLowerCase().includes(q)) ||
        (acc.roleTitle && acc.roleTitle.toLowerCase().includes(q));

      const matchRole = selectedRoleFilter === 'ALL' || acc.role === selectedRoleFilter;
      const matchStatus = selectedStatusFilter === 'ALL' || acc.status === selectedStatusFilter;

      return matchSearch && matchRole && matchStatus;
    });
  }, [authAccounts, searchQuery, selectedRoleFilter, selectedStatusFilter]);

  // Statistics
  const stats = useMemo(() => {
    const total = authAccounts.length;
    const staff = authAccounts.filter(a => ['ADMIN', 'CENTER_MANAGER', 'TEACHER', 'SUBJECT_TEACHER'].includes(a.role)).length;
    const officers = authAccounts.filter(a => ['CLASS_PRESIDENT', 'ACADEMIC_VICE', 'LABOR_VICE', 'DISCIPLINE_VICE', 'SECRETARY'].includes(a.role)).length;
    const regularStudents = authAccounts.filter(a => a.role === 'STUDENT').length;
    const locked = authAccounts.filter(a => a.status === 'LOCKED').length;

    return { total, staff, officers, regularStudents, locked };
  }, [authAccounts]);

  // -------------------------------------------------------------
  // Modal Handlers
  // -------------------------------------------------------------
  const handleOpenCreateModal = () => {
    setFormUsername('');
    setFormName('');
    setFormRole('STUDENT');
    setFormRoleTitle('Học viên');
    setFormPassword('123456');
    setFormPhone('');
    setFormEmail('');
    setFormClassId('class-10a5');
    setFormPermissions(ROLE_PERMISSIONS_MAP.STUDENT);
    setFormStatus('ACTIVE');
    setIsCreateModalOpen(true);
  };

  const handleRoleChangeInForm = (role: UserRole) => {
    setFormRole(role);
    const badge = getRoleBadge(role);
    setFormRoleTitle(badge.label);
    setFormPermissions(ROLE_PERMISSIONS_MAP[role] || ROLE_PERMISSIONS_MAP.STUDENT);
  };

  const handleTogglePermission = (perm: AppPermission) => {
    setFormPermissions(prev => {
      if (prev.includes(perm)) {
        return prev.filter(p => p !== perm);
      } else {
        return [...prev, perm];
      }
    });
  };

  const handleSelectAllPermissions = () => {
    setFormPermissions(PERMISSION_DEFINITIONS.map(p => p.key));
  };

  const handleResetDefaultPermissions = () => {
    setFormPermissions(ROLE_PERMISSIONS_MAP[formRole] || ROLE_PERMISSIONS_MAP.STUDENT);
  };

  const handleSaveNewAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formUsername.trim()) {
      showToast('Tên đăng nhập không được để trống!', 'error');
      return;
    }
    if (!formName.trim()) {
      showToast('Họ và tên không được để trống!', 'error');
      return;
    }

    // Check duplicate
    const cleanUsername = formUsername.trim().toLowerCase();
    const isDuplicate = authAccounts.some(a => a.username.toLowerCase() === cleanUsername);
    if (isDuplicate) {
      showToast(`Tên đăng nhập "${cleanUsername}" đã tồn tại trên hệ thống!`, 'error');
      return;
    }

    createAccount({
      username: cleanUsername,
      name: formName.trim(),
      role: formRole,
      roleTitle: formRoleTitle.trim() || getRoleBadge(formRole).label,
      password: formPassword.trim() || '123456',
      passwordHint: formPassword.trim() || '123456',
      phone: formPhone.trim() || undefined,
      email: formEmail.trim() || undefined,
      classId: formClassId,
      permissions: formPermissions,
      status: formStatus
    });

    setIsCreateModalOpen(false);
    showToast(`Đã tạo thành công tài khoản "${cleanUsername}" (${formName})`);
  };

  const handleOpenEditModal = (acc: UserAccount) => {
    setSelectedAccount(acc);
    setFormUsername(acc.username);
    setFormName(acc.name);
    setFormRole(acc.role);
    setFormRoleTitle(acc.roleTitle);
    setFormPassword(acc.password || acc.passwordHint || '123456');
    setFormPhone(acc.phone || '');
    setFormEmail(acc.email || '');
    setFormClassId(acc.classId || 'class-10a5');
    setFormPermissions(acc.permissions || ROLE_PERMISSIONS_MAP[acc.role] || ROLE_PERMISSIONS_MAP.STUDENT);
    setFormStatus(acc.status || 'ACTIVE');
    setIsEditModalOpen(true);
  };

  const handleSaveEditAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAccount) return;
    if (!formName.trim()) {
      showToast('Họ và tên không được để trống!', 'error');
      return;
    }

    updateAccount(selectedAccount.id, {
      name: formName.trim(),
      role: formRole,
      roleTitle: formRoleTitle.trim() || getRoleBadge(formRole).label,
      phone: formPhone.trim() || undefined,
      email: formEmail.trim() || undefined,
      classId: formClassId,
      permissions: formPermissions,
      status: formStatus
    });

    setIsEditModalOpen(false);
    showToast(`Đã cập nhật thông tin tài khoản "${selectedAccount.username}"`);
  };

  const handleOpenResetPassword = (acc: UserAccount) => {
    setSelectedAccount(acc);
    setNewResetPassword('123456');
    setIsResetPassModalOpen(true);
  };

  const handleConfirmResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAccount) return;
    if (!newResetPassword || newResetPassword.length < 4) {
      showToast('Mật khẩu mới phải có ít nhất 4 ký tự!', 'error');
      return;
    }

    resetAccountPassword(selectedAccount.id, newResetPassword.trim());
    setIsResetPassModalOpen(false);
    showToast(`Đã đặt lại mật khẩu cho tài khoản "${selectedAccount.username}" thành công!`);
  };

  const handleOpenDelete = (acc: UserAccount) => {
    if (acc.role === 'ADMIN' && authAccounts.filter(a => a.role === 'ADMIN').length <= 1) {
      showToast('Không thể xóa tài khoản Quản trị viên (Admin) duy nhất của hệ thống!', 'error');
      return;
    }
    setSelectedAccount(acc);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!selectedAccount) return;
    deleteAccount(selectedAccount.id);
    setIsDeleteModalOpen(false);
    showToast(`Đã xóa tài khoản "${selectedAccount.username}" khỏi hệ thống.`);
  };

  const handleQuickLoginAsUser = (acc: UserAccount) => {
    if (acc.status === 'LOCKED') {
      showToast(`Tài khoản "${acc.username}" đang bị tạm khóa. Vui lòng mở khóa trước khi đăng nhập!`, 'error');
      return;
    }
    const res = login(acc.username, acc.password || acc.passwordHint);
    if (res.success) {
      showToast(`Đã chuyển quyền đăng nhập sang: ${acc.name} (${acc.roleTitle})`);
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleBatchSyncStudents = () => {
    const count = syncAccountsFromStudents();
    if (count > 0) {
      showToast(`Đã tạo mới và đồng bộ thành công ${count} tài khoản học viên vào hệ thống!`);
    } else {
      showToast(`Tất cả 51 học viên đều đã có tài khoản sẵn sàng trên hệ thống.`);
    }
  };

  const handleExportCSV = () => {
    const headers = ['Mã/ID', 'Tên đăng nhập', 'Họ và tên', 'Vai trò', 'Chức danh', 'Số điện thoại', 'Email', 'Trạng thái', 'Mật khẩu gợi ý'];
    const rows = filteredAccounts.map(a => [
      `"${a.id}"`,
      `"${a.username}"`,
      `"${a.name}"`,
      `"${a.role}"`,
      `"${a.roleTitle}"`,
      `"${a.phone || ''}"`,
      `"${a.email || ''}"`,
      `"${a.status || 'ACTIVE'}"`,
      `"${a.passwordHint || a.password || '123456'}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `danh_sach_tai_khoan_gdtx_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Đã xuất danh sách tài khoản ra file CSV!');
  };

  const roleOptions: { role: UserRole; label: string; desc: string }[] = [
    { role: 'ADMIN', label: 'Quản trị viên Hệ thống (BGH)', desc: 'Toàn quyền điều hành toàn trường' },
    { role: 'CENTER_MANAGER', label: 'Quản lý Nhà trường / Trung tâm', desc: 'Báo cáo, giám sát chuyên cần & giáo viên' },
    { role: 'TEACHER', label: 'Giáo viên Chủ nhiệm (GVCN)', desc: 'Quản lý học sinh, nề nếp, thi đua lớp' },
    { role: 'SUBJECT_TEACHER', label: 'Giáo viên Bộ môn (GVBM)', desc: 'Giao bài tập, chấm điểm chuyên môn' },
    { role: 'CLASS_PRESIDENT', label: 'Lớp trưởng', desc: 'Điểm danh hằng ngày, quản lý nề nếp' },
    { role: 'ACADEMIC_VICE', label: 'Lớp phó Học tập', desc: 'Quản lý bài tập, theo dõi chuyên cần' },
    { role: 'LABOR_VICE', label: 'Lớp phó Lao động', desc: 'Phân công trực nhật, vệ sinh phòng học' },
    { role: 'DISCIPLINE_VICE', label: 'Lớp phó Kỷ luật / Trật tự', desc: 'Ghi nhận vi phạm, kiểm tra đồng phục' },
    { role: 'SECRETARY', label: 'Bí thư Chi đoàn', desc: 'Phong trào Đoàn TNCS, kỷ yếu hoạt động' },
    { role: 'STUDENT', label: 'Học viên (Học sinh)', desc: 'Xem thời khóa biểu, nộp bài, xem điểm danh' },
  ];

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed bottom-5 right-5 z-50 p-4 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-bold text-white border transition-all ${
          toastMessage.type === 'success' ? 'bg-slate-900 border-emerald-500/50' : 'bg-rose-950 border-rose-500/50'
        }`}>
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-5 sm:p-6 text-white border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-inner">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                Quản Lý Tài Khoản & Phân Quyền Quản Trị
              </h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                RBAC MATRIX
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Phân quyền đa cấp: Ban Giám Hiệu • Quản lý Trung tâm • GVCN • GV Bộ môn • Ban Cán sự lớp • Học viên
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setIsPermissionModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <Layers className="w-4 h-4 text-blue-400" />
            <span>Ma trận Phân quyền</span>
          </button>

          <button
            onClick={handleBatchSyncStudents}
            className="px-3.5 py-2 rounded-xl bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 text-xs font-semibold border border-indigo-700/60 flex items-center gap-1.5 transition-colors"
            title="Tự động đồng bộ tài khoản cho 51 học viên trong danh sách lớp"
          >
            <RefreshCw className="w-4 h-4 text-indigo-400" />
            <span>Đồng bộ 51 Học viên</span>
          </button>

          <button
            onClick={handleOpenCreateModal}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-500/20 flex items-center gap-1.5 transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>Tạo Tài khoản mới</span>
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Tổng tài khoản</div>
          <div className="text-2xl font-black text-slate-900 mt-1">{stats.total}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Tất cả tài khoản hệ thống</div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider">Cán bộ / Giáo viên</div>
          <div className="text-2xl font-black text-indigo-700 mt-1">{stats.staff}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">BGH, Quản lý, GVCN, GVBM</div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">Ban Cán sự lớp</div>
          <div className="text-2xl font-black text-amber-700 mt-1">{stats.officers}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Lớp trưởng, phó, bí thư</div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">Học viên tiêu chuẩn</div>
          <div className="text-2xl font-black text-blue-700 mt-1">{stats.regularStudents}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Học sinh lớp 10A5</div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs col-span-2 sm:col-span-1">
          <div className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">Tài khoản bị khóa</div>
          <div className="text-2xl font-black text-rose-700 mt-1">{stats.locked}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Tạm ngưng truy cập</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên, username, SĐT, email..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
            >
              ✕
            </button>
          )}
        </div>

        {/* Role & Status Filter */}
        <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
          <div className="flex items-center gap-1 text-xs text-slate-500 font-semibold">
            <Filter className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Lọc vai trò:</span>
          </div>

          <select
            value={selectedRoleFilter}
            onChange={(e) => setSelectedRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">Tất cả vai trò ({authAccounts.length})</option>
            <option value="ADMIN">Quản trị viên BGH</option>
            <option value="CENTER_MANAGER">Quản lý Trung tâm</option>
            <option value="TEACHER">Giáo viên Chủ nhiệm</option>
            <option value="SUBJECT_TEACHER">Giáo viên Bộ môn</option>
            <option value="CLASS_PRESIDENT">Lớp trưởng</option>
            <option value="ACADEMIC_VICE">Lớp phó Học tập</option>
            <option value="LABOR_VICE">Lớp phó Lao động</option>
            <option value="DISCIPLINE_VICE">Lớp phó Kỷ luật</option>
            <option value="SECRETARY">Bí thư Chi đoàn</option>
            <option value="STUDENT">Học viên</option>
          </select>

          <select
            value={selectedStatusFilter}
            onChange={(e) => setSelectedStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="ACTIVE">Đang hoạt động</option>
            <option value="LOCKED">Bị tạm khóa</option>
          </select>

          <button
            onClick={handleExportCSV}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors ml-auto md:ml-0"
            title="Xuất danh sách ra file CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Xuất CSV</span>
          </button>
        </div>
      </div>

      {/* Accounts List Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Danh sách tài khoản & Phân quyền ({filteredAccounts.length})
            </h3>
            {searchQuery && (
              <span className="text-[11px] text-slate-500">
                (Khớp với từ khóa "{searchQuery}")
              </span>
            )}
          </div>
          <span className="text-[11px] text-slate-500">
            Click vào nút <strong>🔑 Đăng nhập</strong> để chuyển tài khoản tức thì
          </span>
        </div>

        {filteredAccounts.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm font-bold text-slate-600">Không tìm thấy tài khoản nào phù hợp.</p>
            <p className="text-xs mt-1 text-slate-400">Hãy thử thay đổi bộ lọc hoặc tạo tài khoản mới.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <th className="py-3 px-4">Tài khoản & Học viên</th>
                  <th className="py-3 px-3">Vai trò & Chức danh</th>
                  <th className="py-3 px-3">Liên hệ</th>
                  <th className="py-3 px-3">Quyền hạn (RBAC)</th>
                  <th className="py-3 px-3">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAccounts.map((acc) => {
                  const roleBadge = getRoleBadge(acc.role);
                  const isCurrent = currentUser.username.toLowerCase() === acc.username.toLowerCase();
                  const isLocked = acc.status === 'LOCKED';

                  return (
                    <tr 
                      key={acc.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isCurrent ? 'bg-blue-50/50' : ''
                      } ${isLocked ? 'opacity-70 bg-rose-50/20' : ''}`}
                    >
                      {/* User column */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img 
                            src={acc.avatarUrl || `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(acc.name)}`} 
                            alt={acc.name} 
                            className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-900 truncate max-w-[140px] sm:max-w-[180px]">
                                {acc.name}
                              </span>
                              {isCurrent && (
                                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-blue-600 text-white shrink-0">
                                  Bạn
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                              @{acc.username}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Role & Title */}
                      <td className="py-3 px-3">
                        <div>
                          <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${roleBadge.bg} ${roleBadge.color} ${roleBadge.border}`}>
                            <span>{roleBadge.icon}</span>
                            <span>{roleBadge.label}</span>
                          </span>
                          <div className="text-[10px] text-slate-500 font-medium mt-1 truncate max-w-[160px]">
                            {acc.roleTitle}
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="py-3 px-3">
                        <div className="space-y-0.5 text-[11px] text-slate-600">
                          {acc.phone && (
                            <div className="flex items-center gap-1 font-mono">
                              <Phone className="w-3 h-3 text-slate-400" />
                              <span>{acc.phone}</span>
                            </div>
                          )}
                          {acc.email && (
                            <div className="flex items-center gap-1 text-slate-500 truncate max-w-[160px]">
                              <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{acc.email}</span>
                            </div>
                          )}
                          {!acc.phone && !acc.email && (
                            <span className="text-slate-400 italic text-[10px]">Chưa có thông tin</span>
                          )}
                        </div>
                      </td>

                      {/* Permissions */}
                      <td className="py-3 px-3">
                        <button
                          onClick={() => {
                            setSelectedAccount(acc);
                            setIsPermDetailModalOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] border border-indigo-200/80 flex items-center gap-1 transition-colors"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                          <span>{acc.permissions?.length || 0} quyền</span>
                        </button>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3">
                        <button
                          onClick={() => toggleAccountStatus(acc.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-colors ${
                            acc.status === 'LOCKED'
                              ? 'bg-rose-100 text-rose-800 border-rose-300 hover:bg-rose-200'
                              : 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                          }`}
                          title="Bấm để Khóa / Mở khóa tài khoản"
                        >
                          {acc.status === 'LOCKED' ? (
                            <>
                              <Lock className="w-3 h-3" />
                              <span>Bị khóa</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Hoạt động</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Action buttons */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Quick Login button */}
                          <button
                            onClick={() => handleQuickLoginAsUser(acc)}
                            className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white transition-colors"
                            title={`Đăng nhập trực tiếp bằng tài khoản ${acc.username}`}
                          >
                            <LogIn className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit button */}
                          <button
                            onClick={() => handleOpenEditModal(acc)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-800 text-slate-600 hover:text-white transition-colors"
                            title="Chỉnh sửa tài khoản & phân quyền"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Reset Password button */}
                          <button
                            onClick={() => handleOpenResetPassword(acc)}
                            className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-600 text-amber-700 hover:text-white transition-colors"
                            title="Đặt lại mật khẩu"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete button */}
                          <button
                            onClick={() => handleOpenDelete(acc)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white transition-colors"
                            title="Xóa tài khoản"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ============================================================= */}
      {/* MODAL 1: CREATE ACCOUNT */}
      {/* ============================================================= */}
      {isCreateModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => setIsCreateModalOpen(false)}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]"
          >
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Tạo Tài Khoản Người Dùng Mới</h3>
                  <p className="text-xs text-slate-300">Cấp tài khoản & tùy chỉnh ma trận quyền truy cập</p>
                </div>
              </div>
              <button 
                onClick={() => setIsCreateModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNewAccount} className="p-4 sm:p-5 overflow-y-auto space-y-4">
              {/* Role selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Vai trò chức vụ hệ thống <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {roleOptions.map((opt) => {
                    const badge = getRoleBadge(opt.role);
                    const isSelected = formRole === opt.role;
                    return (
                      <button
                        type="button"
                        key={opt.role}
                        onClick={() => handleRoleChangeInForm(opt.role)}
                        className={`p-2 rounded-xl border text-left transition-all ${
                          isSelected 
                            ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-500/20' 
                            : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm">{badge.icon}</span>
                          <span className="text-xs font-bold text-slate-900 truncate">{badge.label}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Username & Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tên đăng nhập (Username / Mã học viên) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={formUsername}
                      onChange={(e) => setFormUsername(e.target.value.toLowerCase().trim())}
                      required
                      placeholder="vd: gv_toan, 10a515, bgh_nguyen..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Họ và tên người dùng <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                    placeholder="vd: Thầy Nguyễn Văn A..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Password & Title */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mật khẩu khởi tạo <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={formPassword}
                      onChange={(e) => setFormPassword(e.target.value)}
                      required
                      placeholder="Mặc định: 123456"
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium font-mono focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Chức danh hiển thị
                  </label>
                  <input
                    type="text"
                    value={formRoleTitle}
                    onChange={(e) => setFormRoleTitle(e.target.value)}
                    placeholder="vd: GV Bộ môn Toán 10..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Phone & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="vd: 0912345678"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email liên hệ
                  </label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="vd: user@gdtx.edu.vn"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Granular Permissions Checklist */}
              <div className="pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-800">
                      Tùy chỉnh ma trận quyền truy cập ({formPermissions.length}/{PERMISSION_DEFINITIONS.length} quyền)
                    </label>
                    <span className="text-[11px] text-slate-500">Được tự động áp dụng theo vai trò, bạn có thể tùy chỉnh riêng</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSelectAllPermissions}
                      className="text-[11px] font-bold text-blue-600 hover:underline"
                    >
                      Chọn tất cả
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={handleResetDefaultPermissions}
                      className="text-[11px] font-bold text-slate-600 hover:underline"
                    >
                      Mặc định vai trò
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-200">
                  {PERMISSION_DEFINITIONS.map((perm) => {
                    const isChecked = formPermissions.includes(perm.key);
                    return (
                      <div
                        key={perm.key}
                        onClick={() => handleTogglePermission(perm.key)}
                        className={`p-2 rounded-lg border text-xs cursor-pointer flex items-start gap-2 select-none transition-colors ${
                          isChecked ? 'bg-blue-50 border-blue-300 text-blue-950 font-semibold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <div className="mt-0.5 text-blue-600 shrink-0">
                          {isChecked ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 text-slate-400" />}
                        </div>
                        <div className="min-w-0">
                          <div>{perm.name}</div>
                          <div className="text-[10px] text-slate-500 font-normal leading-tight line-clamp-1">{perm.description}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center gap-4 pt-2">
                <label className="text-xs font-bold text-slate-700">Trạng thái tài khoản:</label>
                <label className="flex items-center gap-1.5 text-xs text-emerald-700 font-bold cursor-pointer">
                  <input
                    type="radio"
                    name="accountStatus"
                    checked={formStatus === 'ACTIVE'}
                    onChange={() => setFormStatus('ACTIVE')}
                  />
                  <span>Hoạt động (Active)</span>
                </label>
                <label className="flex items-center gap-1.5 text-xs text-rose-700 font-bold cursor-pointer">
                  <input
                    type="radio"
                    name="accountStatus"
                    checked={formStatus === 'LOCKED'}
                    onChange={() => setFormStatus('LOCKED')}
                  />
                  <span>Tạm khóa (Locked)</span>
                </label>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                >
                  Hủy bỏ
                </button>

                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 flex items-center gap-1.5 transition-all"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Xác nhận Tạo tài khoản</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* MODAL 2: EDIT ACCOUNT */}
      {/* ============================================================= */}
      {isEditModalOpen && selectedAccount && (
        <div 
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => setIsEditModalOpen(false)}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]"
          >
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                  <Edit2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Chỉnh Sửa Tài Khoản & Phân Quyền</h3>
                  <p className="text-xs text-slate-300">@{selectedAccount.username} • {selectedAccount.name}</p>
                </div>
              </div>
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditAccount} className="p-4 sm:p-5 overflow-y-auto space-y-4">
              {/* Role selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Vai trò chức vụ hệ thống
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {roleOptions.map((opt) => {
                    const badge = getRoleBadge(opt.role);
                    const isSelected = formRole === opt.role;
                    return (
                      <button
                        type="button"
                        key={opt.role}
                        onClick={() => handleRoleChangeInForm(opt.role)}
                        className={`p-2 rounded-xl border text-left transition-all ${
                          isSelected 
                            ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-500/20' 
                            : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm">{badge.icon}</span>
                          <span className="text-xs font-bold text-slate-900 truncate">{badge.label}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Username & Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tên đăng nhập (Username)
                  </label>
                  <input
                    type="text"
                    value={formUsername}
                    disabled
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-medium text-slate-500 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Họ và tên <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Title & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Chức danh hiển thị
                  </label>
                  <input
                    type="text"
                    value={formRoleTitle}
                    onChange={(e) => setFormRoleTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Granular Permissions Checklist */}
              <div className="pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-800">
                      Tùy chỉnh ma trận quyền truy cập ({formPermissions.length}/{PERMISSION_DEFINITIONS.length} quyền)
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSelectAllPermissions}
                      className="text-[11px] font-bold text-blue-600 hover:underline"
                    >
                      Chọn tất cả
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={handleResetDefaultPermissions}
                      className="text-[11px] font-bold text-slate-600 hover:underline"
                    >
                      Mặc định vai trò
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-200">
                  {PERMISSION_DEFINITIONS.map((perm) => {
                    const isChecked = formPermissions.includes(perm.key);
                    return (
                      <div
                        key={perm.key}
                        onClick={() => handleTogglePermission(perm.key)}
                        className={`p-2 rounded-lg border text-xs cursor-pointer flex items-start gap-2 select-none transition-colors ${
                          isChecked ? 'bg-blue-50 border-blue-300 text-blue-950 font-semibold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <div className="mt-0.5 text-blue-600 shrink-0">
                          {isChecked ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 text-slate-400" />}
                        </div>
                        <div className="min-w-0">
                          <div>{perm.name}</div>
                          <div className="text-[10px] text-slate-500 font-normal leading-tight line-clamp-1">{perm.description}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center gap-4 pt-2">
                <label className="text-xs font-bold text-slate-700">Trạng thái tài khoản:</label>
                <label className="flex items-center gap-1.5 text-xs text-emerald-700 font-bold cursor-pointer">
                  <input
                    type="radio"
                    name="accountEditStatus"
                    checked={formStatus === 'ACTIVE'}
                    onChange={() => setFormStatus('ACTIVE')}
                  />
                  <span>Hoạt động (Active)</span>
                </label>
                <label className="flex items-center gap-1.5 text-xs text-rose-700 font-bold cursor-pointer">
                  <input
                    type="radio"
                    name="accountEditStatus"
                    checked={formStatus === 'LOCKED'}
                    onChange={() => setFormStatus('LOCKED')}
                  />
                  <span>Tạm khóa (Locked)</span>
                </label>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                >
                  Hủy bỏ
                </button>

                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 flex items-center gap-1.5 transition-all"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Lưu thay đổi</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* MODAL 3: RESET PASSWORD */}
      {/* ============================================================= */}
      {isResetPassModalOpen && selectedAccount && (
        <div 
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => setIsResetPassModalOpen(false)}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto"
          >
            <div className="bg-amber-600 text-white p-4 sm:p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-white">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Đặt Lại Mật Khẩu</h3>
                  <p className="text-xs text-amber-100">@{selectedAccount.username} ({selectedAccount.name})</p>
                </div>
              </div>
              <button 
                onClick={() => setIsResetPassModalOpen(false)}
                className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/30 text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmResetPassword} className="p-5 space-y-4">
              <p className="text-xs text-slate-600">
                Nhập mật khẩu mới cho người dùng. Bạn có thể chọn nhanh mật khẩu mặc định bên dưới:
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mật khẩu mới <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showResetPassword ? 'text' : 'password'}
                    value={newResetPassword}
                    onChange={(e) => setNewResetPassword(e.target.value)}
                    required
                    className="w-full px-3 py-2 pr-10 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono font-bold text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword(!showResetPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Quick suggestions */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-500">Mẫu nhanh:</span>
                <button
                  type="button"
                  onClick={() => setNewResetPassword('123456')}
                  className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-mono text-[11px] font-bold text-slate-700"
                >
                  123456
                </button>
                <button
                  type="button"
                  onClick={() => setNewResetPassword('admin123')}
                  className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-mono text-[11px] font-bold text-slate-700"
                >
                  admin123
                </button>
                <button
                  type="button"
                  onClick={() => setNewResetPassword('gvcn123')}
                  className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-mono text-[11px] font-bold text-slate-700"
                >
                  gvcn123
                </button>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsResetPassModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                >
                  Hủy bỏ
                </button>

                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md shadow-amber-500/20 flex items-center gap-1.5 transition-all"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Xác nhận Đặt lại</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* MODAL 4: DELETE CONFIRM */}
      {/* ============================================================= */}
      {isDeleteModalOpen && selectedAccount && (
        <div 
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => setIsDeleteModalOpen(false)}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto"
          >
            <div className="bg-rose-600 text-white p-4 sm:p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-white">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Xác Nhận Xóa Tài Khoản</h3>
                  <p className="text-xs text-rose-100">Hành động này không thể hoàn tác</p>
                </div>
              </div>
              <button 
                onClick={() => setIsDeleteModalOpen(false)}
                className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/30 text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs text-slate-600">
                Bạn có chắc chắn muốn xóa tài khoản <strong className="text-slate-900">@{selectedAccount.username}</strong> ({selectedAccount.name} - {selectedAccount.roleTitle}) khỏi hệ thống không?
              </p>

              <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-[11px] text-rose-800">
                Người dùng này sẽ không thể đăng nhập hoặc thực thi quyền hạn được cấp sau khi bị xóa.
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                >
                  Hủy bỏ
                </button>

                <button
                  onClick={handleConfirmDelete}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-500/20 flex items-center gap-1.5 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xóa vĩnh viễn</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* MODAL 5: PERMISSIONS DETAIL INSPECTOR */}
      {/* ============================================================= */}
      {isPermDetailModalOpen && selectedAccount && (
        <div 
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => setIsPermDetailModalOpen(false)}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[90vh]"
          >
            <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Chi Tiết Quyền Hạn RBAC</h3>
                  <p className="text-xs text-slate-300">
                    @{selectedAccount.username} • {selectedAccount.name} ({selectedAccount.roleTitle})
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsPermDetailModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 uppercase">
                  Danh sách quyền hạn ({selectedAccount.permissions?.length || 0}/{PERMISSION_DEFINITIONS.length}):
                </span>
                <button
                  onClick={() => {
                    setIsPermDetailModalOpen(false);
                    handleOpenEditModal(selectedAccount);
                  }}
                  className="font-bold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Sửa phân quyền</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto pr-1">
                {PERMISSION_DEFINITIONS.map((perm) => {
                  const isGranted = (selectedAccount.permissions || []).includes(perm.key) || selectedAccount.role === 'ADMIN';
                  return (
                    <div
                      key={perm.key}
                      className={`p-2.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                        isGranted 
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950' 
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

            <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setIsPermDetailModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
