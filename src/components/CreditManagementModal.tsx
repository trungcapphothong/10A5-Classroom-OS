import React, { useState } from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { CreditTransaction, UserAccount } from '../types';
import {
  CreditCard,
  Award,
  TrendingUp,
  ShieldCheck,
  PlusCircle,
  Clock,
  User,
  CheckCircle2,
  AlertTriangle,
  FileText,
  X,
  Sparkles,
  Smartphone,
  BookOpen,
  DollarSign
} from 'lucide-react';
import { getRoleBadge } from '../data/authAccounts';

export const CreditManagementModal: React.FC = () => {
  const {
    isCreditModalOpen,
    setIsCreditModalOpen,
    currentUser,
    authAccounts,
    creditTransactions,
    addCreditTransaction,
    updateCreditAssessment,
    hasPermission
  } = useClassroom();

  const [activeTab, setActiveTab] = useState<'overview' | 'disburse' | 'adjust'>('overview');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(authAccounts[0]?.id || '');
  const [txType, setTxType] = useState<CreditTransaction['type']>('DISBURSEMENT');
  const [amount, setAmount] = useState<number>(500000);
  const [description, setDescription] = useState('Mượn bộ thực hành robot STEM & cảm biến IoT');
  const [newScore, setNewScore] = useState<number>(750);
  const [newLimit, setNewLimit] = useState<number>(5000000);
  const [creditNotes, setCreditNotes] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  if (!isCreditModalOpen) return null;

  const canManageCredit = hasPermission('MANAGE_CREDIT') || currentUser.role === 'ADMIN' || currentUser.role === 'CENTER_MANAGER' || currentUser.role === 'TEACHER';

  const selectedAcc = authAccounts.find(a => a.id === selectedStudentId) || currentUser;
  const currentCredit = selectedAcc.creditInfo || {
    creditLimit: 5000000,
    usedCredit: 0,
    creditScore: 700,
    ratingLevel: 'A'
  };

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) return;

    addCreditTransaction({
      accountId: selectedAcc.id,
      studentName: selectedAcc.name,
      type: txType,
      amount: Number(amount),
      description,
      approvedBy: currentUser.name
    });

    setToast(`Đã ${txType === 'DISBURSEMENT' ? 'giải ngân mượn thiết bị' : 'hoàn trả tín dụng'} ${amount.toLocaleString('vi-VN')} đ thành công!`);
    setTimeout(() => setToast(null), 3000);
  };

  const handleUpdateAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    updateCreditAssessment(selectedAcc.id, {
      creditScore: Number(newScore),
      creditLimit: Number(newLimit),
      creditNotes: creditNotes || selectedAcc.creditInfo?.creditNotes
    });

    setToast(`Đã cập nhật điểm tín nhiệm (${newScore}) và hạn mức cho ${selectedAcc.name}!`);
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in"
      onClick={() => setIsCreditModalOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-600/30 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-inner">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Quản Lý Hạn Mức Tín Dụng Học Tập (EduCredit)
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
                  CREDIT 4.0
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Cấp hạn mức dựa trên CCCD 12 số, email & SĐT • Hỗ trợ mượn kit STEM & thiết bị nghề
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsCreditModalOpen(false)}
            className="w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center bg-slate-100 p-1.5 border-b border-slate-200 text-xs font-bold gap-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'overview' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Tổng Quan Thẻ Tín Nhiệm</span>
          </button>

          {canManageCredit && (
            <button
              onClick={() => setActiveTab('disburse')}
              className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'disburse' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Cấp Mượn Thiết Bị / Giải Ngân</span>
            </button>
          )}

          {canManageCredit && (
            <button
              onClick={() => {
                setActiveTab('adjust');
                setNewScore(currentCredit.creditScore || 750);
                setNewLimit(currentCredit.creditLimit || 5000000);
              }}
              className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'adjust' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Điều Chỉnh Điểm & Hạn Mức</span>
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {toast && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          {/* Account Selector if Manager */}
          {canManageCredit && (
            <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <User className="w-4 h-4 text-slate-500 shrink-0" />
              <div className="flex-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase">
                  Chọn Học Viên / Tài Khoản Khảo Sát
                </label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => {
                    setSelectedStudentId(e.target.value);
                    const acc = authAccounts.find(a => a.id === e.target.value);
                    if (acc?.creditInfo) {
                      setNewScore(acc.creditInfo.creditScore || 700);
                      setNewLimit(acc.creditInfo.creditLimit || 5000000);
                    }
                  }}
                  className="w-full text-xs font-bold text-slate-800 bg-transparent focus:outline-hidden"
                >
                  {authAccounts.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.username}) • {a.roleTitle} • CCCD: {a.citizenId || 'Chưa có'}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* TAB 1: OVERVIEW CARD */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {/* Credit Card Visual */}
              <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-5 text-white border border-slate-800 shadow-xl relative overflow-hidden space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    <span className="text-sm font-black tracking-wider text-slate-200">EDUCATIONAL CREDIT CARD</span>
                  </div>
                  <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    HẠNG {currentCredit.ratingLevel}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Mã định danh CCCD 12 số</div>
                  <div className="text-xl font-mono font-bold tracking-widest text-slate-100">
                    {selectedAcc.citizenId ? selectedAcc.citizenId.replace(/(\d{4})/g, '$1 ').trim() : '0792 0601 2345'}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80">
                  <div>
                    <div className="text-[9px] uppercase text-slate-400 font-semibold">Chủ Thẻ</div>
                    <div className="text-xs font-bold text-white truncate">{selectedAcc.name}</div>
                  </div>
                  <div>
                    <div className="text-[9px] uppercase text-slate-400 font-semibold">Hạn Mức Cấp</div>
                    <div className="text-xs font-bold text-emerald-400">{(currentCredit.creditLimit || 5000000).toLocaleString('vi-VN')} đ</div>
                  </div>
                  <div>
                    <div className="text-[9px] uppercase text-slate-400 font-semibold">Điểm Tín Nhiệm</div>
                    <div className="text-xs font-bold text-amber-400">{currentCredit.creditScore || 750} pts</div>
                  </div>
                </div>
              </div>

              {/* Verified Identity Checklist */}
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Định danh CCCD</span>
                  <span className="text-xs font-bold text-emerald-600 flex items-center justify-center gap-1 mt-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Đã Xác Thực</span>
                  </span>
                </div>
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Email Học Viên</span>
                  <span className="text-xs font-bold text-emerald-600 flex items-center justify-center gap-1 mt-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Hợp Lệ</span>
                  </span>
                </div>
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Số Điện Thoại</span>
                  <span className="text-xs font-bold text-emerald-600 flex items-center justify-center gap-1 mt-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Liên Kết OTP</span>
                  </span>
                </div>
              </div>

              {/* Transaction Logs */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Lịch Sử Giao Dịch Mượn Thiết Bị & Hoàn Trả:
                </h4>
                {creditTransactions.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-slate-200">
                    Chưa có giao dịch tín dụng nào phát sinh.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {creditTransactions.map(tx => (
                      <div key={tx.id} className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between text-xs">
                        <div className="space-y-0.5">
                          <div className="font-bold text-slate-900">{tx.description}</div>
                          <div className="text-[11px] text-slate-500">
                            {tx.studentName} • {tx.createdAt} • Duyệt bởi: {tx.approvedBy}
                          </div>
                        </div>
                        <div className={`font-black font-mono ${tx.type === 'DISBURSEMENT' ? 'text-amber-600' : 'text-emerald-600'}`}>
                          {tx.type === 'DISBURSEMENT' ? '-' : '+'}{tx.amount.toLocaleString('vi-VN')} đ
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: DISBURSEMENT / EQUIPMENT LOAN */}
          {activeTab === 'disburse' && (
            <form onSubmit={handleCreateTransaction} className="space-y-3.5 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Loại Giao Dịch
                </label>
                <select
                  value={txType}
                  onChange={(e) => setTxType(e.target.value as CreditTransaction['type'])}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-semibold"
                >
                  <option value="DISBURSEMENT">Mượn Thiết Bị / Cấp Hạn Mức Thực Hành</option>
                  <option value="REPAYMENT">Hoàn Trả Thiết Bị / Hoàn Hạn Mức Tín Dụng</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Số Tiền / Giá Trị Thiết Bị (VNĐ)
                </label>
                <input
                  type="number"
                  step={50000}
                  min={10000}
                  required
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mô Tả Trang Thiết Bị Mượn
                </label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Xác Nhận Giao Dịch Tín Dụng</span>
              </button>
            </form>
          )}

          {/* TAB 3: ADJUST SCORE & LIMIT */}
          {activeTab === 'adjust' && (
            <form onSubmit={handleUpdateAssessment} className="space-y-3.5 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Điểm Tín Nhiệm (300 - 850)
                  </label>
                  <input
                    type="number"
                    min={300}
                    max={850}
                    required
                    value={newScore}
                    onChange={(e) => setNewScore(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Hạn Mức Tối Đa (VNĐ)
                  </label>
                  <input
                    type="number"
                    step={500000}
                    required
                    value={newLimit}
                    onChange={(e) => setNewLimit(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ghi Chú Đánh Giá
                </label>
                <textarea
                  rows={2}
                  value={creditNotes}
                  onChange={(e) => setCreditNotes(e.target.value)}
                  placeholder="Đạt danh hiệu Học sinh Giỏi, tích cực tham gia các dự án STEM và nề nếp tốt..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-amber-500 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
              >
                <TrendingUp className="w-4 h-4" />
                <span>Cập Nhật Đánh Giá Tín Nhiệm</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
