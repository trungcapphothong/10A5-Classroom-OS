import React, { useState, useMemo } from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { Student } from '../types';
import { 
  Users, 
  Search, 
  Filter, 
  Phone, 
  Mail, 
  Award, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  UserCheck,
  ShieldCheck,
  Crown,
  School,
  LayoutGrid,
  Table as TableIcon,
  MessageSquare,
  Sparkles,
  CheckCircle2,
  Calendar,
  Layers
} from 'lucide-react';

export const StudentsView: React.FC = () => {
  const { students, currentClass, setCurrentTab } = useClassroom();

  const [selectedGroup, setSelectedGroup] = useState<number | 'ALL' | 'LEADERSHIP'>('ALL');
  const [selectedEthnicity, setSelectedEthnicity] = useState<string>('ALL');
  const [selectedGender, setSelectedGender] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const PAGE_SIZE = 20;

  const classStudents = useMemo(() => {
    return students.filter(s => s.classId === currentClass.id);
  }, [students, currentClass.id]);

  // Demographic statistics
  const stats = useMemo(() => {
    const total = classStudents.length;
    const maleCount = classStudents.filter(s => s.gender === 'MALE').length;
    const femaleCount = classStudents.filter(s => s.gender === 'FEMALE').length;
    const leadershipCount = classStudents.filter(s => s.role !== 'STUDENT').length;
    
    // Group ethnicity counts
    const ethnicityMap: Record<string, number> = {};
    classStudents.forEach(s => {
      const eth = s.ethnicity || 'Kinh';
      ethnicityMap[eth] = (ethnicityMap[eth] || 0) + 1;
    });

    return { total, maleCount, femaleCount, leadershipCount, ethnicityMap };
  }, [classStudents]);

  const filteredStudents = useMemo(() => {
    return classStudents.filter(s => {
      if (selectedGroup === 'LEADERSHIP') {
        if (s.role === 'STUDENT') return false;
      } else if (selectedGroup !== 'ALL' && s.groupId !== selectedGroup) {
        return false;
      }

      if (selectedGender !== 'ALL' && s.gender !== selectedGender) {
        return false;
      }

      if (selectedEthnicity !== 'ALL' && (s.ethnicity || 'Kinh') !== selectedEthnicity) {
        return false;
      }

      if (searchQuery) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = s.name.toLowerCase().includes(q);
        const matchCode = s.studentCode.toLowerCase().includes(q);
        const matchRole = s.roleTitle.toLowerCase().includes(q);
        const matchPhone = (s.phone || '').includes(q);
        const matchEth = (s.ethnicity || '').toLowerCase().includes(q);
        if (!matchName && !matchCode && !matchRole && !matchPhone && !matchEth) return false;
      }
      return true;
    });
  }, [classStudents, selectedGroup, selectedGender, selectedEthnicity, searchQuery]);

  const totalPages = Math.ceil(filteredStudents.length / PAGE_SIZE) || 1;
  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredStudents.slice(start, start + PAGE_SIZE);
  }, [filteredStudents, currentPage]);

  const exportCSV = () => {
    const headers = 'STT,Lớp,Mã Học Viên,Họ và Tên,Ngày Sinh,Giới Tính,Dân Tộc,SĐT Liên Hệ,Tổ,Chức Vụ,Điểm Thi Đua\n';
    const rows = classStudents.map((s, i) => 
      `${i + 1},${currentClass.name},${s.studentCode},"${s.name}","${s.birthDate || ''}",${s.gender === 'MALE' ? 'Nam' : 'Nữ'},"${s.ethnicity || 'Kinh'}",${s.phone || ''},Tổ ${s.groupId},"${s.roleTitle}",${s.points}`
    ).join('\n');
    const blob = new Blob(['\uFEFF' + headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Danh_sach_hoc_vien_10A5_${currentClass.academicYear.replace(/\s+/g, '')}.csv`;
    a.click();
  };

  return (
    <div className="space-y-4 pb-6">
      {/* 1. Header with School & Homeroom Info */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                {currentClass.schoolName || 'Trung tâm GDNN-GDTX Thủ Đức'}
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                Năm học: <strong className="text-slate-800">{currentClass.academicYear}</strong>
              </span>
            </div>
            <h1 className="text-base sm:text-xl font-bold text-slate-900 mt-1">
              📋 Danh Sách Học Viên Lớp {currentClass.name}
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              GVCN: <strong className="text-slate-800">{currentClass.homeroomTeacher}</strong> (SĐT: <a href={`tel:${currentClass.homeroomTeacherPhone || '0917889257'}`} className="text-blue-600 font-semibold hover:underline">{currentClass.homeroomTeacherPhone || '0917 889 257'}</a>) • Sĩ số: <strong className="text-blue-600 font-bold">{classStudents.length} học viên</strong>
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs">
              <button
                onClick={() => setViewMode('table')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all ${
                  viewMode === 'table' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>Bảng biểu</span>
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all ${
                  viewMode === 'grid' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Dạng thẻ</span>
              </button>
            </div>

            <button
              onClick={() => setCurrentTab('admin')}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition-colors"
            >
              <School className="w-3.5 h-3.5 text-indigo-600" />
              <span>Quản lý Ban Cán Sự</span>
            </button>

            <button
              onClick={exportCSV}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Xuất Excel/CSV</span>
            </button>
          </div>
        </div>

        {/* Demographics Overview Pill Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-3.5 border-t border-slate-100 text-xs">
          <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-100">
            <span className="text-slate-500 text-[11px] block">Tổng sĩ số:</span>
            <strong className="text-sm font-bold text-blue-700">{stats.total} học viên</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <span className="text-slate-500 text-[11px] block">Giới tính:</span>
            <strong className="text-xs font-semibold text-slate-800">
              {stats.maleCount} Nam • {stats.femaleCount} Nữ
            </strong>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-100">
            <span className="text-amber-700 text-[11px] block">Ban cán sự & Cán bộ:</span>
            <strong className="text-xs font-bold text-amber-800">{stats.leadershipCount} cán sự</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
            <span className="text-slate-500 text-[11px] block">Dân tộc:</span>
            <strong className="text-xs font-medium text-emerald-800">
              {Object.entries(stats.ethnicityMap).map(([k, v]) => `${k} (${v})`).join(', ')}
            </strong>
          </div>
        </div>
      </div>

      {/* 2. Filters & Search Controls */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 space-y-3 shadow-xs">
        {/* Tổ Switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          <button
            onClick={() => { setSelectedGroup('ALL'); setCurrentPage(1); }}
            className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors ${
              selectedGroup === 'ALL' ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Tất cả ({classStudents.length})
          </button>

          <button
            onClick={() => { setSelectedGroup('LEADERSHIP'); setCurrentPage(1); }}
            className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors flex items-center gap-1 ${
              selectedGroup === 'LEADERSHIP' ? 'bg-amber-600 text-white shadow-xs' : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Ban Cán Sự ({stats.leadershipCount})</span>
          </button>

          {[1, 2, 3, 4].map(g => (
            <button
              key={g}
              onClick={() => { setSelectedGroup(g); setCurrentPage(1); }}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors ${
                selectedGroup === g ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Tổ {g} ({classStudents.filter(s => s.groupId === g).length})
            </button>
          ))}
        </div>

        {/* Secondary Filters & Search Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              placeholder="Tìm theo tên học sinh, số điện thoại, chức vụ, dân tộc..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedGender}
              onChange={(e) => { setSelectedGender(e.target.value); setCurrentPage(1); }}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium"
            >
              <option value="ALL">Giới tính: Tất cả</option>
              <option value="MALE">Nam</option>
              <option value="FEMALE">Nữ</option>
            </select>

            <select
              value={selectedEthnicity}
              onChange={(e) => { setSelectedEthnicity(e.target.value); setCurrentPage(1); }}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium"
            >
              <option value="ALL">Dân tộc: Tất cả</option>
              {Object.keys(stats.ethnicityMap).map(eth => (
                <option key={eth} value={eth}>{eth} ({stats.ethnicityMap[eth]})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 3. TABLE VIEW (Match Document Exactly) */}
      {viewMode === 'table' ? (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-3 w-12 text-center">STT</th>
                  <th className="py-3 px-3">Họ và Tên</th>
                  <th className="py-3 px-3 text-center">Ngày sinh</th>
                  <th className="py-3 px-3 text-center">Giới tính</th>
                  <th className="py-3 px-3 text-center">Dân tộc</th>
                  <th className="py-3 px-3">SĐT Liên hệ</th>
                  <th className="py-3 px-3 text-center">Tổ</th>
                  <th className="py-3 px-3">Chức vụ / Vai trò</th>
                  <th className="py-3 px-3 text-right">Điểm thi đua</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedStudents.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-400">
                      Không tìm thấy học sinh nào phù hợp với bộ lọc.
                    </td>
                  </tr>
                ) : (
                  paginatedStudents.map((s, idx) => {
                    const stt = (currentPage - 1) * PAGE_SIZE + idx + 1;
                    const isLeadership = s.role !== 'STUDENT';
                    return (
                      <tr 
                        key={s.id} 
                        onClick={() => setSelectedStudent(s)}
                        className="hover:bg-blue-50/40 transition-colors cursor-pointer group"
                      >
                        <td className="py-2.5 px-3 text-center font-bold text-slate-500">
                          {stt}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-slate-900 flex items-center gap-2">
                          <img 
                            src={s.avatarUrl} 
                            alt={s.name} 
                            className="w-7 h-7 rounded-lg bg-slate-100 border border-slate-200 object-cover" 
                          />
                          <span className="group-hover:text-blue-600 transition-colors uppercase tracking-tight">
                            {s.name}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center font-medium text-slate-700">
                          {s.birthDate || 'Chưa cập nhật'}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded-md font-semibold text-[11px] ${
                            s.gender === 'MALE' ? 'bg-blue-50 text-blue-700' : 'bg-pink-50 text-pink-700'
                          }`}>
                            {s.gender === 'MALE' ? 'Nam' : 'Nữ'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center font-semibold text-slate-700">
                          {s.ethnicity || 'Kinh'}
                        </td>
                        <td className="py-2.5 px-3">
                          {s.phone ? (
                            <a 
                              href={`tel:${s.phone}`} 
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 text-blue-600 font-semibold hover:underline"
                            >
                              <Phone className="w-3 h-3" />
                              {s.phone}
                            </a>
                          ) : (
                            <span className="text-slate-400 italic">--</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-center font-bold text-slate-700">
                          <span className="px-2 py-0.5 rounded bg-slate-100">
                            Tổ {s.groupId}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          {isLeadership ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold text-[11px] bg-amber-50 text-amber-800 border border-amber-200">
                              <Crown className="w-3 h-3 text-amber-600" />
                              {s.roleTitle}
                            </span>
                          ) : (
                            <span className="text-slate-500 font-normal">Học sinh</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <span className="font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100">
                            {s.points} đ
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* 4. GRID CARDS VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {paginatedStudents.map((student, idx) => (
            <div
              key={student.id}
              onClick={() => setSelectedStudent(student)}
              className="bg-white p-3.5 rounded-2xl border border-slate-200/80 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer flex items-center justify-between gap-3 group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <img
                    src={student.avatarUrl}
                    alt={student.name}
                    className="w-11 h-11 rounded-xl bg-slate-100 object-cover border border-slate-200"
                    loading="lazy"
                  />
                  <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-slate-800 text-white text-[10px] font-extrabold flex items-center justify-center">
                    {(currentPage - 1) * PAGE_SIZE + idx + 1}
                  </span>
                </div>

                <div className="min-w-0">
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate group-hover:text-blue-600 uppercase">
                    {student.name}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <span className="text-[10px] font-medium text-slate-500">
                      {student.birthDate}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500">
                      • {student.ethnicity || 'Kinh'}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700">
                      Tổ {student.groupId}
                    </span>
                  </div>
                  {student.roleTitle !== 'Học sinh' && (
                    <span className="inline-block text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-200 mt-1">
                      {student.roleTitle}
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-[10px] text-slate-400 font-medium">Thi đua</div>
                <div className="text-xs sm:text-sm font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100">
                  {student.points} đ
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white p-3 rounded-2xl border border-slate-200/90 text-xs">
          <span className="text-slate-500 font-medium">
            Trang {currentPage} / {totalPages} (Hiển thị {paginatedStudents.length} / {filteredStudents.length} học viên)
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

      {/* 6. Student Detail Modal */}
      {selectedStudent && (
        <div 
          onClick={() => setSelectedStudent(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Hồ Sơ Học Viên Lớp 10A5</h3>
              <button
                onClick={() => setSelectedStudent(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 text-xs"
              >
                ✕
              </button>
            </div>

            <div className="flex items-center gap-3.5">
              <img
                src={selectedStudent.avatarUrl}
                alt={selectedStudent.name}
                className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 object-cover"
              />
              <div>
                <h2 className="text-base font-bold text-slate-900 uppercase">{selectedStudent.name}</h2>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-blue-100 text-blue-800">
                    {selectedStudent.roleTitle}
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">Tổ {selectedStudent.groupId}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                    {selectedStudent.gender === 'MALE' ? 'Nam' : 'Nữ'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px]">Ngày sinh:</span>
                <strong className="text-slate-800 text-xs">{selectedStudent.birthDate || 'Chưa cập nhật'}</strong>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px]">Dân tộc:</span>
                <strong className="text-slate-800 text-xs">{selectedStudent.ethnicity || 'Kinh'}</strong>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px]">Mã định danh:</span>
                <strong className="text-slate-800 text-xs">{selectedStudent.studentCode}</strong>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px]">Điểm thi đua:</span>
                <strong className="text-emerald-600 text-xs">{selectedStudent.points} điểm</strong>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-blue-600" />
                  <span>SĐT Liên hệ: <strong className="text-slate-800">{selectedStudent.phone || 'Chưa cập nhật'}</strong></span>
                </div>
                {selectedStudent.phone && (
                  <a
                    href={`tel:${selectedStudent.phone}`}
                    className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold text-[11px] hover:bg-blue-700 transition-colors"
                  >
                    Gọi ngay
                  </a>
                )}
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <Mail className="w-4 h-4 text-blue-600" />
                <span className="truncate">Email: <strong className="text-slate-800">{selectedStudent.email}</strong></span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => {
                  setSelectedStudent(null);
                  setCurrentTab('admin');
                }}
                className="flex-1 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <Crown className="w-3.5 h-3.5 text-indigo-600" />
                <span>Bổ nhiệm / Đổi chức vụ</span>
              </button>
              <button
                onClick={() => setSelectedStudent(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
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
