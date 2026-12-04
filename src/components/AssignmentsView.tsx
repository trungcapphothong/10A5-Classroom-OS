import React, { useState } from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { Assignment } from '../types';
import { 
  BookOpen, 
  Clock, 
  CheckCircle2, 
  Send, 
  FileText, 
  Upload, 
  Plus, 
  Calendar,
  AlertTriangle,
  UserCheck
} from 'lucide-react';

export const AssignmentsView: React.FC = () => {
  const { 
    assignments, 
    submitAssignmentWork, 
    currentUser, 
    students,
    hasPermission,
    setIsAuthModalOpen
  } = useClassroom();

  const canManageAssignments = hasPermission('MANAGE_ASSIGNMENTS');

  const [filterSubject, setFilterSubject] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<'ALL' | 'DUE_SOON' | 'ACTIVE' | 'CLOSED'>('ALL');
  const [submittingAssignment, setSubmittingAssignment] = useState<Assignment | null>(null);
  const [submissionContent, setSubmissionContent] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const subjects = ['Toán học', 'Ngữ văn', 'Tiếng Anh', 'Vật lý', 'Hóa học', 'Tin học'];

  const filteredAssignments = assignments.filter(a => {
    if (filterSubject !== 'ALL' && a.subject !== filterSubject) return false;
    if (activeTab !== 'ALL' && a.status !== activeTab) return false;
    return true;
  });

  const handleDoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submittingAssignment || !submissionContent.trim()) return;

    submitAssignmentWork(submittingAssignment.id, submissionContent);
    setSubmitSuccess(true);
    setTimeout(() => {
      setSubmitSuccess(false);
      setSubmittingAssignment(null);
      setSubmissionContent('');
    }, 1200);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-bold text-slate-900">📚 Bài tập & Nhiệm vụ Học tập</h1>
            {canManageAssignments ? (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Quyền Quản lý bài
              </span>
            ) : (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                Quyền Học viên (Nộp bài)
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi hạn nộp bài tập các môn, nộp bài trực tuyến và kiểm tra tiến độ của lớp.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {canManageAssignments ? (
            <button
              onClick={() => alert('Chức năng thêm đề bài tập mới dành cho Giáo viên bộ môn & Lớp phó Học tập')}
              className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Giao bài mới</span>
            </button>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
            >
              Đổi vai trò
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          onClick={() => setActiveTab('ALL')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
            activeTab === 'ALL' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Tất cả ({assignments.length})
        </button>
        <button
          onClick={() => setActiveTab('DUE_SOON')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
            activeTab === 'DUE_SOON' ? 'bg-rose-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          🔥 Gấp trong 24h
        </button>
        <button
          onClick={() => setActiveTab('ACTIVE')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
            activeTab === 'ACTIVE' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Đang giao
        </button>
        <button
          onClick={() => setActiveTab('CLOSED')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
            activeTab === 'CLOSED' ? 'bg-slate-700 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Đã đóng
        </button>
      </div>

      {/* Subject Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
        <button
          onClick={() => setFilterSubject('ALL')}
          className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
            filterSubject === 'ALL' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Mọi môn
        </button>
        {subjects.map(s => (
          <button
            key={s}
            onClick={() => setFilterSubject(s)}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
              filterSubject === s ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Assignments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
        {filteredAssignments.map(asg => {
          const submissionPercentage = Math.round((asg.totalSubmissions / students.length) * 100);

          return (
            <div
              key={asg.id}
              className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between space-y-3 hover:border-blue-300 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100">
                    {asg.subject}
                  </span>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    asg.status === 'DUE_SOON'
                      ? 'bg-rose-100 text-rose-700 border border-rose-200'
                      : asg.status === 'CLOSED'
                      ? 'bg-slate-100 text-slate-600'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {asg.status === 'DUE_SOON' ? 'Hạn chót 24h' : asg.status === 'CLOSED' ? 'Đã kết thúc' : 'Đang giao'}
                  </span>
                </div>

                <h2 className="text-sm sm:text-base font-bold text-slate-900 mt-2">
                  {asg.title}
                </h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed line-clamp-3">
                  {asg.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Giáo viên: <strong className="text-slate-800">{asg.teacherName}</strong></span>
                  <span className="flex items-center gap-1 font-semibold text-slate-700">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    {asg.dueDate}
                  </span>
                </div>

                {/* Progress bar of submissions */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Đã nộp bài:</span>
                    <span className="font-bold text-slate-800">{asg.totalSubmissions} / {students.length} HS ({submissionPercentage}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full"
                      style={{ width: `${submissionPercentage}%` }}
                    ></div>
                  </div>
                </div>

                {/* Submit button for student */}
                <button
                  onClick={() => setSubmittingAssignment(asg)}
                  className="w-full mt-2 py-2 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Nộp bài trực tuyến</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Submission Modal / Sheet */}
      {submittingAssignment && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white w-full max-w-lg rounded-2xl p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                  {submittingAssignment.subject}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-1">
                  Nộp bài: {submittingAssignment.title}
                </h3>
              </div>
              <button
                onClick={() => setSubmittingAssignment(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 text-xs"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">Học sinh nộp:</span> {currentUser.name} ({currentUser.roleTitle})
            </div>

            <form onSubmit={handleDoSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nội dung câu trả lời / Lời giải:
                </label>
                <textarea
                  required
                  rows={4}
                  value={submissionContent}
                  onChange={(e) => setSubmissionContent(e.target.value)}
                  placeholder="Gõ tóm tắt kết quả, câu trả lời hoặc link drive bài làm tại đây..."
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              {submitSuccess ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl text-center flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Đã nộp bài thành công!
                </div>
              ) : (
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmittingAssignment(null)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Xác nhận nộp
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
