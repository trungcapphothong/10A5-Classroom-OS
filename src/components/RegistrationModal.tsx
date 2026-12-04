import React, { useState, useMemo } from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { UserRole } from '../types';
import {
  UserPlus,
  ShieldCheck,
  CreditCard,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Award,
  Fingerprint,
  Info,
  X,
  FileCheck2,
  Building,
  GraduationCap
} from 'lucide-react';
import { getRoleBadge } from '../data/authAccounts';

export const RegistrationModal: React.FC = () => {
  const {
    isRegistrationModalOpen,
    setIsRegistrationModalOpen,
    registerAccount,
    setIsAuthModalOpen,
    classes
  } = useClassroom();

  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [citizenId, setCitizenId] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('STUDENT');
  const [classId, setClassId] = useState('class-10a5');
  const [reason, setReason] = useState('Đăng ký học viên lớp 10A5 - Niên khóa 2026-2027');
  const [bio, setBio] = useState('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<{
    message: string;
    accountId?: string;
    creditScore?: number;
  } | null>(null);

  // Live validation & credit score preview computation
  const validation = useMemo(() => {
    const isCitizenIdValid = /^\d{12}$/.test(citizenId.trim());
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    const isPhoneValid = /^(0[3|5|7|8|9])[0-9]{8}$/.test(phone.trim());
    const isUsernameValid = username.trim().length >= 3;
    const isNameValid = name.trim().length >= 3;

    let score = 650;
    if (isCitizenIdValid) score += 60;
    if (isEmailValid) score += 35;
    if (isPhoneValid) score += 35;

    const rating: 'AAA' | 'AA' | 'A' | 'B' = score >= 780 ? 'AAA' : score >= 740 ? 'AA' : score >= 680 ? 'A' : 'B';
    const limit = role === 'TEACHER' ? 20000000 : role === 'SUBJECT_TEACHER' ? 15000000 : 5000000;

    return {
      isCitizenIdValid,
      isEmailValid,
      isPhoneValid,
      isUsernameValid,
      isNameValid,
      isValidAll: isCitizenIdValid && isEmailValid && isPhoneValid && isUsernameValid && isNameValid,
      previewScore: score,
      previewRating: rating,
      previewLimit: limit
    };
  }, [citizenId, email, phone, username, name, role]);

  if (!isRegistrationModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const res = registerAccount({
      username,
      name,
      password,
      citizenId,
      email,
      phone,
      role,
      classId,
      reason,
      bio
    });

    if (res.success) {
      setSuccessResult({
        message: res.message,
        accountId: res.accountId,
        creditScore: res.creditScore
      });
    } else {
      setErrorMessage(res.message);
    }
  };

  const handleClose = () => {
    setIsRegistrationModalOpen(false);
    setErrorMessage(null);
    setSuccessResult(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600/30 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-inner">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Tự Đăng Ký Tài Khoản & Định Danh CCCD
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  ID 12 SỐ
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Xác thực định danh học viên • Cấp điểm tín nhiệm học tập tự động
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {successResult ? (
            <div className="space-y-4 py-2 text-center">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner border border-emerald-200">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">Gửi Hồ Sơ Đăng Ký Thành Công!</h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  {successResult.message}
                </p>
              </div>

              {/* Credit Preview Card */}
              <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-indigo-950 rounded-2xl p-4 text-left border border-emerald-800/40 shadow-lg text-white space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-slate-200">Thẻ Tín Nhiệm Học Tập (EduCredit ID)</span>
                  </div>
                  <span className="text-xs font-black px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Hạng {validation.previewRating}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">Điểm Tín Nhiệm</div>
                    <div className="text-lg font-black text-amber-400 mt-0.5">{successResult.creditScore || validation.previewScore}</div>
                  </div>
                  <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">Hạn mức đề xuất</div>
                    <div className="text-sm font-bold text-emerald-400 mt-1">{(validation.previewLimit).toLocaleString('vi-VN')} đ</div>
                  </div>
                  <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">Trạng thái</div>
                    <div className="text-xs font-bold text-amber-300 mt-1">Chờ Phê Duyệt</div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 italic">
                  💡 Sau khi Ban Quản trị hoặc Giáo viên chủ nhiệm phê duyệt và ký số (SmartCA), bạn có thể sử dụng tên đăng nhập <strong>{username}</strong> để truy cập hệ thống.
                </p>
              </div>

              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    setIsAuthModalOpen(true);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md"
                >
                  Về Trang Đăng Nhập
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Dynamic Live Scoring Box */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 border border-slate-800 text-white flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Hệ thống Tín nhiệm GDNN-GDTX 4.0</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Điểm số & hạn mức được tính toán thời gian thực theo định danh
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700">
                  <div className="text-right">
                    <div className="text-[9px] uppercase font-bold text-slate-400">Điểm dự kiến</div>
                    <div className="text-sm font-black text-amber-400 leading-none">{validation.previewScore} pts</div>
                  </div>
                  <span className="text-[11px] font-black px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {validation.previewRating}
                  </span>
                </div>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Họ và Tên Học viên / Giáo viên <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Nguyễn Văn Hoàng"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Username */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tên đăng nhập mong muốn <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: hoangnguyen10a5"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                  />
                </div>

                {/* 12-Digit Citizen ID */}
                <div className="sm:col-span-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Fingerprint className="w-4 h-4 text-blue-600" />
                      <span>Số Căn cước công dân (CCCD định danh 12 số)</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      validation.isCitizenIdValid ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {citizenId.length}/12 chữ số
                    </span>
                  </div>

                  <input
                    type="text"
                    required
                    maxLength={12}
                    placeholder="Nhập đúng 12 chữ số CCCD (ví dụ: 079206012345)"
                    value={citizenId}
                    onChange={(e) => setCitizenId(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono font-bold tracking-widest text-slate-900"
                  />

                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <Info className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    <span>Hệ thống tự động liên kết mã CCCD với hệ thống Chữ ký số từ xa (Remote Sign) và Cấp hạn mức tín dụng.</span>
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Địa chỉ Email <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      placeholder="tenhocvien@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Số điện thoại di động <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      maxLength={11}
                      placeholder="0912345678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mật khẩu khởi tạo <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Mật khẩu ít nhất 6 ký tự"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Role selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Vai trò đăng ký
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-semibold text-slate-800"
                  >
                    <option value="STUDENT">Học viên (Lớp 10A5)</option>
                    <option value="SUBJECT_TEACHER">Giáo viên Bộ môn</option>
                    <option value="TEACHER">Giáo viên Chủ nhiệm</option>
                  </select>
                </div>

                {/* Class */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Lớp sinh hoạt / Phụ trách
                  </label>
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name} - {c.grade} ({c.academicYear}) • GVCN: {c.homeroomTeacher}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Reason */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Lý do / Mục đích đăng ký
                  </label>
                  <textarea
                    rows={2}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Mục đích học tập, mượn thiết bị STEM hoặc phụ trách giảng dạy..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-200 gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                >
                  Hủy bỏ
                </button>

                <button
                  type="submit"
                  disabled={!validation.isValidAll}
                  className={`px-6 py-2.5 rounded-xl text-xs font-bold text-white transition-all shadow-md flex items-center gap-1.5 ${
                    validation.isValidAll
                      ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20 cursor-pointer'
                      : 'bg-slate-300 cursor-not-allowed opacity-60'
                  }`}
                >
                  <FileCheck2 className="w-4 h-4" />
                  <span>Gửi Hồ Sơ & Cấp Điểm Tín Nhiệm</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
