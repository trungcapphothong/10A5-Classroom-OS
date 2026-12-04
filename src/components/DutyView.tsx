import React from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { 
  Sparkles, 
  CheckCircle2, 
  Circle, 
  Calendar, 
  Users, 
  AlertCircle, 
  Award,
  CheckCheck
} from 'lucide-react';

export const DutyView: React.FC = () => {
  const { duty, toggleDutyTask, currentUser, currentClass } = useClassroom();

  const completedCount = duty.tasks.filter(t => t.completed).length;
  const progressPercent = Math.round((completedCount / duty.tasks.length) * 100);

  const weeklyRota = [
    { day: 'Thứ Hai', group: 'Tổ 1', members: 'Vũ Quốc Bảo, Đặng Tiến Đạt, Phan Tuấn Anh, Ngô Thu Hà' },
    { day: 'Thứ Ba (Hôm nay)', group: 'Tổ 2', members: duty.assignedStudents.join(', '), isToday: true },
    { day: 'Thứ Tư', group: 'Tổ 3', members: 'Bùi Gia Huy, Quách Đức Thắng, Phùng Thế Hiển, Bạch Như Quỳnh' },
    { day: 'Thứ Năm', group: 'Tổ 4', members: 'Hoàng Mai Phương, Thân Yến Nhi, Tôn Thất Bách, Khổng Minh Trí' },
    { day: 'Thứ Sáu', group: 'Tổ 1 & Tổ 2', members: 'Tổng vệ sinh cuối tuần' },
    { day: 'Thứ Bảy', group: 'Tổ 3 & Tổ 4', members: 'Kê bàn ghế & khóa cửa phòng 204' }
  ];

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900">🧹 Phân công Trực nhật & Lao động Lớp {currentClass.name}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Lịch trực nhật luân phiên theo Tổ, danh mục kiểm tra vệ sinh và chấm điểm rèn luyện.
          </p>
        </div>
      </div>

      {/* Main Today's Checklist Card */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Hôm nay: Tổ {duty.groupId} phụ trách
              </span>
              <span className="text-xs text-slate-500">{duty.date}</span>
            </div>
            <p className="text-xs text-slate-700 font-medium mt-1">
              Thành viên thực hiện: <span className="font-bold text-slate-900">{duty.assignedStudents.join(', ')}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-xs text-slate-500">Điểm đánh giá</div>
              <div className="text-lg font-extrabold text-emerald-600">{duty.score} / 100 đ</div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Sparkles className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>Tiến độ hoàn thành công việc:</span>
            <span className="font-bold text-slate-900">{completedCount} / {duty.tasks.length} hạng mục ({progressPercent}%)</span>
          </div>
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                progressPercent === 100 ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Tasks Checklist */}
        <div className="space-y-2 pt-2">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Danh mục công việc (Chạm để đánh dấu hoàn thành)
          </div>
          {duty.tasks.map((task, idx) => (
            <button
              key={idx}
              onClick={() => toggleDutyTask(idx)}
              className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all ${
                task.completed
                  ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                  : 'bg-slate-50 border-slate-200/80 text-slate-800 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-3">
                {task.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-400 flex-shrink-0" />
                )}
                <span className={`text-xs sm:text-sm font-medium ${task.completed ? 'line-through text-slate-500' : ''}`}>
                  {task.name}
                </span>
              </div>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                task.completed ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
              }`}>
                {task.completed ? 'Đã xong' : 'Chưa xong'}
              </span>
            </button>
          ))}
        </div>

        {/* Inspector note */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
          <div className="flex items-center justify-between text-slate-600">
            <span>Người kiểm tra: <strong className="text-slate-800">{duty.checkedBy || 'Lê Hoàng Nam (Lớp phó Lao động)'}</strong></span>
            <span className="font-semibold text-amber-700">Trạng thái: {duty.status === 'COMPLETED' ? 'Đạt chuẩn vệ sinh' : 'Đang thực hiện'}</span>
          </div>
          {duty.note && (
            <p className="text-slate-500 italic">Nhận xét: "{duty.note}"</p>
          )}
        </div>
      </div>

      {/* Weekly Schedule Table */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-600" />
          <h2 className="text-xs sm:text-sm font-bold text-slate-900">Bảng phân công trực nhật tuần này</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {weeklyRota.map((r, i) => (
            <div
              key={i}
              className={`p-3 rounded-xl border transition-all ${
                r.isToday
                  ? 'bg-blue-50/70 border-blue-300 ring-2 ring-blue-400/40'
                  : 'bg-slate-50 border-slate-200/70'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">{r.day}</span>
                <span className="text-[11px] font-extrabold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                  {r.group}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                {r.members}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
