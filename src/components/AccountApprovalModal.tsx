import React, { useState } from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { UserAccount, UserRole, AppPermission } from '../types';
import {
  CheckCircle2,
  X,
  FileSignature,
  ShieldCheck,
  AlertTriangle,
  User,
  CreditCard,
  Mail,
  Phone,
  Fingerprint,
  Calendar,
  Sparkles,
  Award,
  Layers
} from 'lucide-react';
import { getRoleBadge, ROLE_PERMISSIONS_MAP } from '../data/authAccounts';

interface AccountApprovalModalProps {
  account: UserAccount | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccessToast: (msg: string) => void;
}

export const AccountApprovalModal: React.FC<AccountApprovalModalProps> = ({
  account,
  isOpen,
  onClose,
  onSuccessToast
}) => {
  const {
    approveAccount,
    rejectAccount,
    currentUser,
    classes
  } = useClassroom();

  const [approvedRole, setApprovedRole] = useState<UserRole>(account?.role || 'STUDENT');
  const [creditLimit, setCreditLimit] = useState<number>(account?.creditInfo?.creditLimit || 5000000);
  const [note, setNote] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);

  if (!isOpen || !account) return null;

  const handleApprove = () => {
    const res = approveAccount(account.id, {
      approvedRole,
      creditLimit: Number(creditLimit),
      note: note || `Phê duyệt kích hoạt tài khoản bởi ${currentUser.name}`
    });

    if (res.success) {
      onSuccessToast(res.message);
      onClose();
    }
  };

  const handleReject = () => {
    if (!rejectReason.trim()) return;
    const res = rejectAccount(account.id, rejectReason);
    if (res.success) {
      onSuccessToast(res.message);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600/30 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-inner">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Thẩm Định & Phê Duyệt Hồ Sơ
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
                  CHỜ DUYỆT
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Định danh CCCD 12 số • Cấp quyền & Hạn mức tín dụng học tập
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {/* User Info Overview */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center gap-3">
              <img
                src={account.avatarUrl}
                alt={account.name}
                className="w-12 h-12 rounded-2xl bg-white border border-slate-200 shadow-xs"
              />
              <div className="flex-1">
                <h3 className="text-sm font-bold text-slate-900">{account.name}</h3>
                <div className="text-xs text-slate-500 font-mono">@{account.username}</div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-blue-100 text-blue-800">
                {account.roleTitle}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-medium text-slate-700 pt-2 border-t border-slate-200">
              <div className="flex items-center gap-2">
                <Fingerprint className="w-4 h-4 text-blue-600 shrink-0" />
                <span>CCCD: <strong className="font-mono">{account.citizenId || '079206012345'}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>SĐT: <strong className="font-mono">{account.phone || '0901234567'}</strong></span>
              </div>
              <div className="flex items-center gap-2 col-span-2">
                <Mail className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="truncate">Email: <strong>{account.email || 'hocvien@gdtx.edu.vn'}</strong></span>
              </div>
            </div>

            {account.registrationDetails?.reason && (
              <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-xs text-slate-600 italic">
                "{account.registrationDetails.reason}"
              </div>
            )}
          </div>

          {/* Credit & Identity Rating Badge */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400">Điểm Tín Nhiệm Đề Xuất</div>
              <div className="text-xl font-black text-amber-400">{account.creditInfo?.creditScore || 750} pts</div>
            </div>
            <div className="text-right">
              <span className="text-xs font-black px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                HẠNG {account.creditInfo?.ratingLevel || 'AA'}
              </span>
              <div className="text-[10px] text-slate-400 mt-1">Định danh 3 lớp CCCD/Email/SĐT</div>
            </div>
          </div>

          {!isRejecting ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Chuẩn Y Vai Trò
                  </label>
                  <select
                    value={approvedRole}
                    onChange={(e) => setApprovedRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 font-semibold"
                  >
                    <option value="STUDENT">Học viên tiêu chuẩn</option>
                    <option value="CLASS_PRESIDENT">Lớp trưởng</option>
                    <option value="ACADEMIC_VICE">Lớp phó Học tập</option>
                    <option value="LABOR_VICE">Lớp phó Lao động</option>
                    <option value="SECRETARY">Bí thư Chi đoàn</option>
                    <option value="SUBJECT_TEACHER">Giáo viên Bộ môn</option>
                    <option value="TEACHER">Giáo viên Chủ nhiệm</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Hạn Mức Tín Dụng Cấp (VNĐ)
                  </label>
                  <input
                    type="number"
                    step={500000}
                    value={creditLimit}
                    onChange={(e) => setCreditLimit(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ghi chú phê duyệt / Quyết định
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Đủ điều kiện hồ sơ định danh, cấp quyền truy cập hệ thống và mượn thiết bị học tập..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>

              {/* SmartCA Stamping notice */}
              {currentUser.digitalSignature?.linked && (
                <div className="bg-indigo-50 p-2.5 rounded-xl border border-indigo-200 text-xs text-indigo-900 flex items-center gap-2">
                  <FileSignature className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Hệ thống sẽ tự động đóng dấu <strong>Ký số từ xa ({currentUser.digitalSignature.provider})</strong> vào Quyết định chuẩn y.</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-200 gap-2">
                <button
                  type="button"
                  onClick={() => setIsRejecting(true)}
                  className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors"
                >
                  Từ Chối Hồ Sơ
                </button>

                <button
                  type="button"
                  onClick={handleApprove}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-500/20 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Chuẩn Y & Kích Hoạt Tài Khoản</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 bg-rose-50 p-4 rounded-2xl border border-rose-200">
              <h4 className="text-xs font-bold text-rose-900">Nhập Lý Do Từ Chối Hồ Sơ:</h4>
              <textarea
                rows={2}
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Số CCCD không trùng khớp danh sách hoặc thông tin chưa chính xác..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-rose-300 focus:outline-hidden focus:ring-2 focus:ring-rose-500 bg-white"
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsRejecting(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  Quay lại
                </button>

                <button
                  type="button"
                  onClick={handleReject}
                  className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md"
                >
                  Xác Nhận Từ Chối
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
