import React, { useState } from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { UserRole, AppPermission } from '../types';
import { 
  ShieldCheck, 
  CheckCircle2, 
  XCircle, 
  Crown, 
  School, 
  BookOpen, 
  Sparkles, 
  Camera, 
  User, 
  X, 
  Check, 
  Layers, 
  ArrowRight,
  Sparkle
} from 'lucide-react';
import { ROLE_PERMISSIONS_MAP, PERMISSION_DEFINITIONS } from '../data/authAccounts';

export const PermissionMatrixModal: React.FC = () => {
  const { 
    isPermissionModalOpen, 
    setIsPermissionModalOpen, 
    currentUser, 
    quickLoginAsRole 
  } = useClassroom();

  const [selectedRoleForTest, setSelectedRoleForTest] = useState<UserRole>(currentUser.role);

  if (!isPermissionModalOpen) return null;

  const roleColumns: { role: UserRole; title: string; short: string; badgeColor: string }[] = [
    { role: 'ADMIN', title: 'Ban Giám Hiệu / Quản trị', short: 'BGH', badgeColor: 'bg-indigo-100 text-indigo-800' },
    { role: 'TEACHER', title: 'Giáo viên Chủ nhiệm', short: 'GVCN', badgeColor: 'bg-blue-100 text-blue-800' },
    { role: 'CLASS_PRESIDENT', title: 'Lớp trưởng', short: 'LT', badgeColor: 'bg-amber-100 text-amber-800' },
    { role: 'ACADEMIC_VICE', title: 'Lớp phó Học tập', short: 'LP HT', badgeColor: 'bg-emerald-100 text-emerald-800' },
    { role: 'LABOR_VICE', title: 'Lớp phó Lao động', short: 'LP LĐ', badgeColor: 'bg-orange-100 text-orange-800' },
    { role: 'SECRETARY', title: 'Bí thư Chi đoàn', short: 'Bí thư', badgeColor: 'bg-rose-100 text-rose-800' },
    { role: 'GROUP_LEADER', title: 'Tổ trưởng (1, 2, 3, 4)', short: 'Tổ trưởng', badgeColor: 'bg-cyan-100 text-cyan-800' },
    { role: 'STUDENT', title: 'Học viên', short: 'Học viên', badgeColor: 'bg-slate-100 text-slate-700' },
  ];

  const handleSwitchAndClose = (role: UserRole) => {
    quickLoginAsRole(role);
    setIsPermissionModalOpen(false);
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-in fade-in"
      onClick={() => setIsPermissionModalOpen(false)}
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[94vh]"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Ma Trận Phân Quyền Vai Trò (RBAC Matrix)
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  Lớp 10A5
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Quy định quyền hạn chức danh tại Trung tâm GDNN-GDTX Thủ Đức
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsPermissionModalOpen(false)}
            className="w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current Active Role Bar with Quick Test Switcher */}
        <div className="bg-slate-50 p-3 px-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-medium">Bạn đang đăng nhập:</span>
            <span className="font-bold text-slate-900 px-2 py-0.5 rounded-md bg-blue-100 text-blue-800">
              {currentUser.roleTitle} ({currentUser.name})
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-slate-500 text-[11px] font-medium">Chuyển vai trò thử nghiệm:</span>
            {roleColumns.slice(0, 6).map(rc => (
              <button
                key={rc.role}
                onClick={() => handleSwitchAndClose(rc.role)}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  currentUser.role === rc.role 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'bg-white hover:bg-slate-200 text-slate-700 border border-slate-200'
                }`}
              >
                {rc.short}
              </button>
            ))}
          </div>
        </div>

        {/* Table Matrix Container */}
        <div className="p-4 sm:p-5 overflow-auto flex-1">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-200">
                <th className="py-3 px-3 w-64 bg-slate-50/80 font-bold text-slate-800 sticky left-0 z-10">
                  Quyền Hạn / Tác Vụ
                </th>
                {roleColumns.map(col => (
                  <th 
                    key={col.role} 
                    className={`py-3 px-2 text-center font-bold whitespace-nowrap ${
                      currentUser.role === col.role ? 'bg-blue-50/80 text-blue-900' : 'text-slate-700'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] ${col.badgeColor}`}>
                        {col.short}
                      </span>
                      <span className="text-[11px] max-w-[90px] truncate hidden md:block">
                        {col.title}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PERMISSION_DEFINITIONS.map((perm, idx) => {
                return (
                  <tr key={perm.key} className="hover:bg-slate-50/70 transition-colors">
                    {/* Left: Permission Info */}
                    <td className="py-2.5 px-3 bg-white sticky left-0 z-10 border-r border-slate-100">
                      <div className="font-bold text-slate-900">{perm.name}</div>
                      <div className="text-[10px] text-slate-500 line-clamp-1">{perm.description}</div>
                    </td>

                    {/* Role Permission Checkboxes */}
                    {roleColumns.map(col => {
                      const permissionsForRole = ROLE_PERMISSIONS_MAP[col.role] || [];
                      const hasPerm = col.role === 'ADMIN' || permissionsForRole.includes(perm.key);
                      const isCurrentActive = currentUser.role === col.role;

                      return (
                        <td 
                          key={col.role} 
                          className={`py-2.5 px-2 text-center ${
                            isCurrentActive ? 'bg-blue-50/50' : ''
                          }`}
                        >
                          {hasPerm ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 shadow-2xs font-bold">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-300">
                              -
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-3.5 px-5 border-t border-slate-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-3 text-slate-600 text-[11px]">
            <div className="flex items-center gap-1">
              <span className="w-3.5 h-3.5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">✓</span>
              <span>Được cấp phép</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3.5 h-3.5 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">-</span>
              <span>Không có quyền</span>
            </div>
          </div>

          <button
            onClick={() => setIsPermissionModalOpen(false)}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold transition-colors"
          >
            Đã hiểu & Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
