import React, { useState, useMemo } from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { AttendanceStatus } from '../types';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertCircle, 
  Search, 
  Filter, 
  CheckCheck, 
  Users, 
  Calendar,
  CloudOff,
  CloudCheck,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export const AttendanceView: React.FC = () => {
  const { 
    students, 
    attendance, 
    updateAttendance, 
    batchMarkPresent, 
    isOnline,
    currentClass,
    currentUser,
    hasPermission,
    setIsAuthModalOpen
  } = useClassroom();

  const canTakeAttendance = hasPermission('TAKE_ATTENDANCE');

  const [selectedGroup, setSelectedGroup] = useState<number | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<AttendanceStatus | 'ALL'>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 15; // Low-End optimization: keep DOM small

  const todayStr = new Date().toISOString().split('T')[0];

  // Map attendance records
  const attendanceMap = useMemo(() => {
    const map = new Map<string, typeof attendance[0]>();
    attendance.forEach(a => {
      if (a.date === todayStr) {
        map.set(a.studentId, a);
      }
    });
    return map;
  }, [attendance, todayStr]);

  // Filter students
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      // Group filter
      if (selectedGroup !== 'ALL' && student.groupId !== selectedGroup) return false;
      
      // Search
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchName = student.name.toLowerCase().includes(q);
        const matchCode = student.studentCode.toLowerCase().includes(q);
        if (!matchName && !matchCode) return false;
      }

      // Status filter
      if (statusFilter !== 'ALL') {
        const att = attendanceMap.get(student.id);
        const currentStatus = att ? att.status : 'PRESENT';
        if (currentStatus !== statusFilter) return false;
      }

      return true;
    });
  }, [students, selectedGroup, searchQuery, statusFilter, attendanceMap]);

  // Pagination for low-end device smoothness
  const totalPages = Math.ceil(filteredStudents.length / PAGE_SIZE) || 1;
  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredStudents.slice(start, start + PAGE_SIZE);
  }, [filteredStudents, currentPage]);

  // Attendance counts
  const stats = useMemo(() => {
    let present = 0;
    let absentPermitted = 0;
    let absentUnpermitted = 0;
    let late = 0;

    students.forEach(s => {
      const rec = attendanceMap.get(s.id);
      const st = rec ? rec.status : 'PRESENT';
      if (st === 'PRESENT') present++;
      else if (st === 'ABSENT_PERMITTED') absentPermitted++;
      else if (st === 'ABSENT_UNPERMITTED') absentUnpermitted++;
      else if (st === 'LATE') late++;
    });

    return { present, absentPermitted, absentUnpermitted, late, total: students.length };
  }, [students, attendanceMap]);

  return (
    <div className="space-y-4 pb-6">
      {/* Header & Quick stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-bold text-slate-900">Điểm danh Lớp {currentClass.name}</h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
              {todayStr}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Chạm 1 lần để chuyển trạng thái. Dữ liệu tự động lưu và đồng bộ ngầm.
          </p>
        </div>

        {/* 1-Tap Quick Action */}
        <div className="flex items-center gap-2">
          {canTakeAttendance ? (
            <button
              id="btn-mark-all-present"
              onClick={() => batchMarkPresent(selectedGroup === 'ALL' ? undefined : selectedGroup)}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Có mặt tất cả {selectedGroup !== 'ALL' ? `Tổ ${selectedGroup}` : 'Lớp'}</span>
            </button>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
            >
              <span>Chế độ Xem (Đăng nhập để điểm danh)</span>
            </button>
          )}
        </div>
      </div>

      {/* Permission alert if read only */}
      {!canTakeAttendance && (
        <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Bạn đang xem với vai trò <strong>{currentUser.roleTitle}</strong> (Chế độ chỉ xem). Để thực hiện điểm danh, vui lòng đăng nhập với quyền <strong>Lớp trưởng, Tổ trưởng hoặc GVCN</strong>.
            </span>
          </div>
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-bold text-[11px] hover:bg-amber-700 shrink-0 transition-colors"
          >
            Đổi vai trò
          </button>
        </div>
      )}

      {/* Stats Overview Pill Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button
          onClick={() => setStatusFilter(statusFilter === 'PRESENT' ? 'ALL' : 'PRESENT')}
          className={`p-2.5 rounded-xl border text-left transition-all ${
            statusFilter === 'PRESENT' ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-400' : 'bg-white border-slate-200'
          }`}
        >
          <div className="text-[11px] font-semibold text-slate-500">Có mặt</div>
          <div className="text-base font-bold text-emerald-600">{stats.present} / {stats.total}</div>
        </button>

        <button
          onClick={() => setStatusFilter(statusFilter === 'ABSENT_PERMITTED' ? 'ALL' : 'ABSENT_PERMITTED')}
          className={`p-2.5 rounded-xl border text-left transition-all ${
            statusFilter === 'ABSENT_PERMITTED' ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-400' : 'bg-white border-slate-200'
          }`}
        >
          <div className="text-[11px] font-semibold text-slate-500">Vắng có phép</div>
          <div className="text-base font-bold text-amber-600">{stats.absentPermitted}</div>
        </button>

        <button
          onClick={() => setStatusFilter(statusFilter === 'ABSENT_UNPERMITTED' ? 'ALL' : 'ABSENT_UNPERMITTED')}
          className={`p-2.5 rounded-xl border text-left transition-all ${
            statusFilter === 'ABSENT_UNPERMITTED' ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-400' : 'bg-white border-slate-200'
          }`}
        >
          <div className="text-[11px] font-semibold text-slate-500">Vắng không phép</div>
          <div className="text-base font-bold text-rose-600">{stats.absentUnpermitted}</div>
        </button>

        <button
          onClick={() => setStatusFilter(statusFilter === 'LATE' ? 'ALL' : 'LATE')}
          className={`p-2.5 rounded-xl border text-left transition-all ${
            statusFilter === 'LATE' ? 'bg-orange-50 border-orange-300 ring-2 ring-orange-400' : 'bg-white border-slate-200'
          }`}
        >
          <div className="text-[11px] font-semibold text-slate-500">Đi muộn</div>
          <div className="text-base font-bold text-orange-600">{stats.late}</div>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200/90 space-y-2.5 shadow-xs">
        {/* Tổ Switcher Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => { setSelectedGroup('ALL'); setCurrentPage(1); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
              selectedGroup === 'ALL' ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Tất cả ({students.length})
          </button>
          {[1, 2, 3, 4].map(g => (
            <button
              key={g}
              onClick={() => { setSelectedGroup(g); setCurrentPage(1); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                selectedGroup === g ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Tổ {g} ({students.filter(s => s.groupId === g).length})
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            placeholder="Tìm theo tên học sinh, mã 10A501..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Student List (Card list on Mobile, Table on Desktop) */}
      <div className="space-y-2">
        {paginatedStudents.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-xs">
            Không tìm thấy học sinh nào phù hợp bộ lọc.
          </div>
        ) : (
          paginatedStudents.map((student, idx) => {
            const att = attendanceMap.get(student.id);
            const status: AttendanceStatus = att ? att.status : 'PRESENT';
            const note = att?.note || '';

            return (
              <div 
                key={student.id}
                className="bg-white p-3 sm:p-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-300 transition-colors"
              >
                {/* Student Info */}
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 text-center text-xs font-bold text-slate-400 flex-shrink-0">
                    {(currentPage - 1) * PAGE_SIZE + idx + 1}
                  </span>
                  <img
                    src={student.avatarUrl}
                    alt={student.name}
                    className="w-9 h-9 rounded-full bg-slate-100 object-cover flex-shrink-0 border border-slate-200"
                    loading="lazy"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {student.name}
                      </span>
                      {student.roleTitle !== 'Học sinh' && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100 flex-shrink-0">
                          {student.roleTitle}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>Mã: <strong className="text-slate-700">{student.studentCode}</strong></span>
                      <span>•</span>
                      <span>Tổ {student.groupId}</span>
                      {note && (
                        <>
                          <span>•</span>
                          <span className="text-amber-700 italic truncate max-w-[140px] sm:max-w-xs">{note}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Status Toggle Buttons (Touch-friendly 44px targets) */}
                <div className="grid grid-cols-4 sm:flex items-center gap-1.5 flex-shrink-0">
                  {/* Có mặt */}
                  <button
                    onClick={() => updateAttendance(student.id, 'PRESENT')}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all min-h-[38px] ${
                      status === 'PRESENT'
                        ? 'bg-emerald-600 text-white shadow-xs scale-102'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    title="Có mặt"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Có mặt</span>
                  </button>

                  {/* Vắng có phép */}
                  <button
                    onClick={() => {
                      const reason = prompt('Nhập lý do xin nghỉ có phép (hoặc để trống):', note);
                      if (reason !== null) {
                        updateAttendance(student.id, 'ABSENT_PERMITTED', reason);
                      }
                    }}
                    className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all min-h-[38px] ${
                      status === 'ABSENT_PERMITTED'
                        ? 'bg-amber-500 text-white shadow-xs scale-102'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    title="Vắng có phép"
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Có phép</span>
                  </button>

                  {/* Vắng không phép */}
                  <button
                    onClick={() => {
                      const reason = prompt('Ghi chú vắng không phép:', note);
                      if (reason !== null) {
                        updateAttendance(student.id, 'ABSENT_UNPERMITTED', reason);
                      }
                    }}
                    className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all min-h-[38px] ${
                      status === 'ABSENT_UNPERMITTED'
                        ? 'bg-rose-600 text-white shadow-xs scale-102'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    title="Vắng không phép"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>K.Phép</span>
                  </button>

                  {/* Đi muộn */}
                  <button
                    onClick={() => {
                      const mins = prompt('Số phút đi muộn (vd: 10 phút):', note);
                      if (mins !== null) {
                        updateAttendance(student.id, 'LATE', mins);
                      }
                    }}
                    className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all min-h-[38px] ${
                      status === 'LATE'
                        ? 'bg-orange-500 text-white shadow-xs scale-102'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    title="Đi muộn"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Muộn</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white p-3 rounded-2xl border border-slate-200/90 text-xs">
          <span className="text-slate-500 font-medium">
            Trang {currentPage} / {totalPages} (Hiển thị {paginatedStudents.length} / {filteredStudents.length} học sinh)
          </span>
          <div className="flex items-center gap-1">
            <button
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
