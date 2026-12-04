import React, { useState } from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { 
  Award, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Users, 
  Calendar,
  Sparkles
} from 'lucide-react';

export const DisciplineView: React.FC = () => {
  const { 
    students, 
    discipline, 
    addDisciplineRecord, 
    currentUser, 
    currentClass,
    hasPermission,
    setIsAuthModalOpen
  } = useClassroom();

  const canRecordDiscipline = hasPermission('RECORD_DISCIPLINE');

  const [filterType, setFilterType] = useState<'ALL' | 'MERIT' | 'DEMERIT'>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [recordType, setRecordType] = useState<'MERIT' | 'DEMERIT'>('MERIT');
  const [title, setTitle] = useState('');
  const [pointsChange, setPointsChange] = useState<number>(5);

  const filteredDiscipline = discipline.filter(d => {
    if (filterType !== 'ALL' && d.type !== filterType) return false;
    return true;
  });

  // Calculate Group Scores
  const groupScores = [1, 2, 3, 4].map(gId => {
    const groupStudents = students.filter(s => s.groupId === gId);
    const avgScore = Math.round(groupStudents.reduce((sum, s) => sum + s.points, 0) / (groupStudents.length || 1));
    return {
      groupId: gId,
      name: `Tổ ${gId}`,
      score: avgScore,
      totalStudents: groupStudents.length
    };
  }).sort((a, b) => b.score - a.score);

  // Top students
  const topStudents = [...students].sort((a, b) => b.points - a.points).slice(0, 5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const student = students.find(s => s.id === selectedStudentId);
    if (!student) return;

    const finalPoints = recordType === 'MERIT' ? Math.abs(pointsChange) : -Math.abs(pointsChange);

    addDisciplineRecord({
      classId: currentClass.id,
      studentId: student.id,
      studentName: student.name,
      groupId: student.groupId,
      type: recordType,
      title: title.trim(),
      pointsChange: finalPoints,
      recordedBy: `${currentUser.name} (${currentUser.roleTitle})`
    });

    setShowAddModal(false);
    setTitle('');
    setPointsChange(5);
  };

  const presetReasons = {
    MERIT: [
      { text: 'Phát biểu đúng bài tập khó (+5đ)', points: 5 },
      { text: 'Đạt điểm 9-10 bài kiểm tra 15p (+10đ)', points: 10 },
      { text: 'Đạt giải phong trào / văn nghệ cấp trường (+15đ)', points: 15 },
      { text: 'Tự giác giúp đỡ bạn bè & trực nhật lớp (+5đ)', points: 5 }
    ],
    DEMERIT: [
      { text: 'Đi học muộn không phép (-3đ)', points: 3 },
      { text: 'Không làm bài tập về nhà (-5đ)', points: 5 },
      { text: 'Nói chuyện riêng trong giờ học (-3đ)', points: 3 },
      { text: 'Không mặc đúng đồng phục / thiếu phù hiệu (-5đ)', points: 5 }
    ]
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900">🏆 Thi đua & Nề nếp Lớp {currentClass.name}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Bảng xếp hạng điểm rèn luyện 4 Tổ và ghi nhận khen thưởng / vi phạm hằng tuần.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {canRecordDiscipline ? (
            <button
              id="btn-add-discipline"
              onClick={() => setShowAddModal(true)}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Ghi nhận Thi đua / Vi phạm</span>
            </button>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
            >
              <span>Chế độ Xem (Đổi quyền)</span>
            </button>
          )}
        </div>
      </div>

      {/* Group Ranking Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {groupScores.map((group, idx) => (
          <div
            key={group.groupId}
            className={`p-3.5 rounded-2xl border relative overflow-hidden transition-all ${
              idx === 0
                ? 'bg-gradient-to-br from-amber-50 to-orange-50/50 border-amber-200 shadow-xs'
                : 'bg-white border-slate-200'
            }`}
          >
            {idx === 0 && (
              <span className="absolute top-2 right-2 text-base">👑</span>
            )}
            <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-800 text-[10px] font-extrabold flex items-center justify-center">
                #{idx + 1}
              </span>
              {group.name}
            </div>
            <div className="text-xl font-extrabold text-slate-900 mt-1">
              {group.score} <span className="text-xs font-medium text-slate-500">điểm</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {group.totalStudents} thành viên
            </p>
          </div>
        ))}
      </div>

      {/* Top 5 Students & History Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Left: Top Individual Students */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            <h2 className="text-xs sm:text-sm font-bold text-slate-900">Top 5 Học sinh Thi đua cao nhất</h2>
          </div>

          <div className="space-y-2">
            {topStudents.map((s, index) => (
              <div key={s.id} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`w-5 h-5 rounded-full font-bold text-[10px] flex items-center justify-center ${
                    index === 0 ? 'bg-amber-400 text-white' : index === 1 ? 'bg-slate-300 text-slate-800' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {index + 1}
                  </span>
                  <img src={s.avatarUrl} alt="" className="w-7 h-7 rounded-full bg-white border border-slate-200" />
                  <div className="truncate">
                    <div className="font-bold text-slate-900 truncate">{s.name}</div>
                    <div className="text-[10px] text-slate-400">Tổ {s.groupId} • {s.studentCode}</div>
                  </div>
                </div>
                <span className="font-extrabold text-emerald-600 flex-shrink-0 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100">
                  {s.points} đ
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right 2 cols: History log of Merits / Demerits */}
        <div className="lg:col-span-2 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs sm:text-sm font-bold text-slate-900">Nhật ký Nề nếp & Khen thưởng</h2>

            {/* Filter pills */}
            <div className="flex items-center gap-1 text-xs">
              <button
                onClick={() => setFilterType('ALL')}
                className={`px-2.5 py-1 rounded-lg font-semibold ${
                  filterType === 'ALL' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                Tất cả
              </button>
              <button
                onClick={() => setFilterType('MERIT')}
                className={`px-2.5 py-1 rounded-lg font-semibold ${
                  filterType === 'MERIT' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                Khen thưởng
              </button>
              <button
                onClick={() => setFilterType('DEMERIT')}
                className={`px-2.5 py-1 rounded-lg font-semibold ${
                  filterType === 'DEMERIT' ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                Vi phạm
              </button>
            </div>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {filteredDiscipline.map(rec => (
              <div
                key={rec.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start justify-between gap-3 text-xs"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    rec.type === 'MERIT' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                  }`}>
                    {rec.type === 'MERIT' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{rec.studentName}</span>
                      <span className="text-[10px] text-slate-400 bg-slate-200/70 px-1.5 py-0.2 rounded">Tổ {rec.groupId}</span>
                    </div>
                    <p className="text-slate-700 mt-0.5 font-medium">{rec.title}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Ghi nhận bởi: {rec.recordedBy} • {rec.date}
                    </p>
                  </div>
                </div>

                <div className={`font-extrabold text-xs sm:text-sm px-2.5 py-1 rounded-lg flex-shrink-0 ${
                  rec.type === 'MERIT' 
                    ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' 
                    : 'bg-rose-100 text-rose-700 border border-rose-200'
                }`}>
                  {rec.pointsChange > 0 ? `+${rec.pointsChange}` : rec.pointsChange} đ
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Discipline Record Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white w-full max-w-lg rounded-2xl p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Ghi nhận Thi đua / Vi phạm
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Type Switch */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { setRecordType('MERIT'); setPointsChange(5); }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                    recordType === 'MERIT'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-2 ring-emerald-400'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <TrendingUp className="w-4 h-4" />
                  Khen thưởng (+)
                </button>
                <button
                  type="button"
                  onClick={() => { setRecordType('DEMERIT'); setPointsChange(3); }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                    recordType === 'DEMERIT'
                      ? 'bg-rose-50 border-rose-500 text-rose-700 ring-2 ring-rose-400'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <TrendingDown className="w-4 h-4" />
                  Vi phạm (-)
                </button>
              </div>

              {/* Student selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Chọn học sinh:
                </label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} (Tổ {s.groupId} - {s.studentCode})
                    </option>
                  ))}
                </select>
              </div>

              {/* Presets */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Gợi ý nhanh:
                </label>
                <div className="grid grid-cols-1 gap-1.5">
                  {presetReasons[recordType].map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setTitle(item.text.replace(/\(\+.*?\)/, '').replace(/\(-.*?\)/, '').trim());
                        setPointsChange(item.points);
                      }}
                      className="text-left p-2 rounded-lg bg-slate-100 hover:bg-blue-50 text-[11px] text-slate-700 hover:text-blue-800 transition-colors"
                    >
                      {item.text}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nội dung chi tiết:
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Vd: Phát biểu bài tập khó, Giúp tổ trực nhật..."
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              {/* Points change */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Số điểm thay đổi:
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 5, 10, 15, 20].map(pt => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => setPointsChange(pt)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                        pointsChange === pt
                          ? 'bg-slate-800 text-white border-slate-800'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {recordType === 'MERIT' ? `+${pt}` : `-${pt}`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs"
                >
                  Lưu bản ghi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
