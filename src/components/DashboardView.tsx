import React from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { 
  BookOpen, 
  CalendarDays, 
  CheckSquare, 
  Bell, 
  Users, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Award, 
  Sparkles, 
  ArrowRight, 
  TrendingUp, 
  Download, 
  Calendar,
  Database,
  ShieldCheck,
  Heart,
  MessageSquare,
  Shield,
  Laptop,
  Leaf,
  Target,
  FileCheck
} from 'lucide-react';
import { WEEKLY_SCHEDULE, CLASSROOM_CODE_RULES } from '../data/seedData';

interface DashboardViewProps {
  onOpenInstall: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onOpenInstall }) => {
  const { 
    currentUser, 
    currentClass, 
    setCurrentTab, 
    dashboardStats, 
    assignments, 
    announcements, 
    duty, 
    discipline,
    students,
    isIndexedDBReady,
    isOnline
  } = useClassroom();

  // Get current day of week (2 = Thứ 2, 7 = Thứ 7)
  const currentDay = new Date().getDay() === 0 ? 2 : new Date().getDay() + 1;
  const todaySchedule = WEEKLY_SCHEDULE.find(s => s.dayOfWeek === currentDay) || WEEKLY_SCHEDULE[0];

  // Calculate Group points for competition chart
  const groupScores = [1, 2, 3, 4].map(gId => {
    const groupStudents = students.filter(s => s.groupId === gId);
    const avgScore = Math.round(groupStudents.reduce((sum, s) => sum + s.points, 0) / (groupStudents.length || 1));
    return {
      groupId: gId,
      name: `Tổ ${gId}`,
      score: avgScore,
      members: groupStudents.length
    };
  });

  const maxScore = Math.max(...groupScores.map(g => g.score), 100);

  return (
    <div className="space-y-4 sm:space-y-6 pb-6">
      {/* 1. Greeting & Quick Context */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-4 sm:p-6 text-white shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/20 text-white backdrop-blur-xs">
                Lớp {currentClass.name} • {todaySchedule.dayName}
              </span>
              <span className="text-xs text-blue-100">
                {new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold mt-1.5 tracking-tight">
              Xin chào, {currentUser.name}! 👋
            </h1>
            <p className="text-xs sm:text-sm text-blue-100 mt-1">
              Vai trò: <span className="font-semibold text-white">{currentUser.roleTitle}</span> • Phòng {currentClass.room}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentTab('attendance')}
              className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-white text-blue-700 hover:bg-blue-50 text-xs font-bold shadow-xs transition-colors text-center"
            >
              📋 Điểm danh hôm nay
            </button>
            <button
              onClick={onOpenInstall}
              className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold backdrop-blur-xs transition-colors hidden sm:flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Cài PWA
            </button>
          </div>
        </div>
      </div>

      {/* 2. Mobile 4 Big Tiles (As requested in user architecture specs) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4">
        {/* Tile 1: Bài tập */}
        <button
          id="tile-assignments"
          onClick={() => setCurrentTab('assignments')}
          className="p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-blue-300 hover:shadow-md transition-all text-left flex flex-col justify-between group active:scale-[0.98]"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-800">📚 Bài tập</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              <span className="font-bold text-blue-600">{dashboardStats.activeAssignmentsCount} bài</span> cần làm
            </div>
          </div>
        </button>

        {/* Tile 2: Thời khóa biểu */}
        <button
          id="tile-schedule"
          onClick={() => setCurrentTab('schedule')}
          className="p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-emerald-300 hover:shadow-md transition-all text-left flex flex-col justify-between group active:scale-[0.98]"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-800">📅 Lịch học</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Hôm nay có <span className="font-bold text-emerald-600">{todaySchedule.periods.length} tiết</span>
            </div>
          </div>
        </button>

        {/* Tile 3: Trực nhật & Nhiệm vụ */}
        <button
          id="tile-duties"
          onClick={() => setCurrentTab('duties')}
          className="p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-amber-300 hover:shadow-md transition-all text-left flex flex-col justify-between group active:scale-[0.98]"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-800">✅ Trực nhật</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Tổ {duty.groupId} phụ trách
            </div>
          </div>
        </button>

        {/* Tile 4: Thông báo */}
        <button
          id="tile-announcements"
          onClick={() => setCurrentTab('announcements')}
          className="p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-purple-300 hover:shadow-md transition-all text-left flex flex-col justify-between group active:scale-[0.98]"
        >
          <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-800">📢 Thông báo</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              <span className="font-bold text-purple-600">{announcements.length} tin mới</span>
            </div>
          </div>
        </button>
      </div>

      {/* 3. Key High-level Metrics (Low-end lightweight queries) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
        {/* Sĩ số */}
        <div className="p-3.5 rounded-xl bg-white border border-slate-200/90 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-medium">Sĩ số lớp</div>
            <div className="text-base sm:text-lg font-bold text-slate-900">{dashboardStats.totalStudents} HS</div>
          </div>
        </div>

        {/* Có mặt */}
        <div className="p-3.5 rounded-xl bg-white border border-slate-200/90 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-medium">Có mặt hôm nay</div>
            <div className="text-base sm:text-lg font-bold text-emerald-600">{dashboardStats.presentToday} HS</div>
          </div>
        </div>

        {/* Vắng / Nghỉ */}
        <div className="p-3.5 rounded-xl bg-white border border-slate-200/90 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-medium">Vắng mặt</div>
            <div className="text-base sm:text-lg font-bold text-rose-600">{dashboardStats.absentToday} HS</div>
          </div>
        </div>

        {/* Điểm thi đua */}
        <div className="p-3.5 rounded-xl bg-white border border-slate-200/90 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-500 font-medium">Điểm thi đua tuần</div>
            <div className="text-base sm:text-lg font-bold text-amber-600">
              {dashboardStats.totalMeritPoints >= 0 ? `+${dashboardStats.totalMeritPoints}` : dashboardStats.totalMeritPoints} đ
            </div>
          </div>
        </div>
      </div>

      {/* 4. Two-Column Dashboard Layout (Desktop / Tablet) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Left 2 Cols: Thi đua theo tổ & Bài tập sắp đến hạn */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          {/* Biểu đồ thi đua 4 Tổ */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm sm:text-base font-bold text-slate-900">Bảng xếp hạng thi đua 4 Tổ</h2>
              </div>
              <button
                onClick={() => setCurrentTab('discipline')}
                className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
              >
                Chi tiết <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Horizontal Bar Chart (Lightweight CSS, Zero heavy canvas overhead) */}
            <div className="space-y-3">
              {groupScores.map((group, idx) => {
                const percentage = Math.min(100, Math.max(20, Math.round((group.score / maxScore) * 100)));
                const colors = [
                  'bg-blue-600',
                  'bg-emerald-600',
                  'bg-amber-600',
                  'bg-purple-600'
                ];
                return (
                  <div key={group.groupId} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        {group.name} ({group.members} học sinh)
                      </span>
                      <span className="font-bold text-slate-900">{group.score} điểm</span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${colors[idx % colors.length]} rounded-full transition-all duration-500`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bài tập cần hoàn thành */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm sm:text-base font-bold text-slate-900">Bài tập cần nộp sắp tới</h2>
              </div>
              <button
                onClick={() => setCurrentTab('assignments')}
                className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
              >
                Xem tất cả ({assignments.length}) <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {assignments.slice(0, 3).map((asg) => (
                <div 
                  key={asg.id}
                  onClick={() => setCurrentTab('assignments')}
                  className="p-3 rounded-xl bg-slate-50 hover:bg-blue-50/50 border border-slate-200/70 hover:border-blue-200 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                          {asg.subject}
                        </span>
                        <span className="text-[11px] text-slate-500">{asg.teacherName}</span>
                      </div>
                      <h3 className="text-xs sm:text-sm font-semibold text-slate-900 mt-1 line-clamp-1">
                        {asg.title}
                      </h3>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        asg.status === 'DUE_SOON' 
                          ? 'bg-rose-100 text-rose-700 border border-rose-200' 
                          : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {asg.status === 'DUE_SOON' ? 'Hạn chót 24h' : 'Đang giao'}
                      </span>
                      <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1 justify-end">
                        <Clock className="w-3 h-3" />
                        {asg.dueDate.split(' ')[0]}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Hôm nay học gì & Phân công trực nhật */}
        <div className="space-y-4 sm:space-y-6">
          {/* Lịch học hôm nay */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <h2 className="text-sm sm:text-base font-bold text-slate-900">Lịch học {todaySchedule.dayName}</h2>
              </div>
              <button
                onClick={() => setCurrentTab('schedule')}
                className="text-xs text-blue-600 hover:text-blue-700 font-semibold"
              >
                Cả tuần
              </button>
            </div>

            <div className="space-y-2">
              {todaySchedule.periods.map((p) => (
                <div key={p.period} className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 border border-slate-200/60 text-xs">
                  <span className="w-6 h-6 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center flex-shrink-0 text-[11px]">
                    T{p.period}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-slate-800 truncate">{p.subject}</div>
                    <div className="text-[10px] text-slate-500">{p.teacher} {p.room ? `• ${p.room}` : ''}</div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono flex-shrink-0">{p.time}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Trực nhật hôm nay */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <h2 className="text-sm sm:text-base font-bold text-slate-900">Trực nhật hôm nay</h2>
              </div>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Tổ {duty.groupId}
              </span>
            </div>

            <p className="text-xs text-slate-600 mb-2.5">
              Phân công: <span className="font-semibold text-slate-800">{duty.assignedStudents.join(', ')}</span>
            </p>

            <div className="space-y-1.5">
              {duty.tasks.slice(0, 3).map((task, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-slate-700">
                  <CheckCircle2 className={`w-4 h-4 ${task.completed ? 'text-emerald-500' : 'text-slate-300'}`} />
                  <span className={task.completed ? 'line-through text-slate-400' : ''}>{task.name}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setCurrentTab('duties')}
              className="w-full mt-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors text-center"
            >
              Chấm điểm & kiểm tra trực nhật
            </button>
          </div>
        </div>
      </div>

      {/* 5. Classroom Code - Nội quy Lớp học 10A5 (Image 1 Compliance) */}
      <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 rounded-2xl p-5 sm:p-6 text-white border border-indigo-500/30 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-indigo-800/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 font-bold text-[11px] border border-amber-400/30">
                CLASSROOM CODE
              </span>
              <span className="text-xs text-indigo-200">
                Lớp {currentClass.name} • {currentClass.schoolName || 'Trung tâm GDNN-GDTX Thủ Đức'}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-white mt-1 tracking-tight">
              🌟 NỘI QUY LỚP HỌC 10A5
            </h2>
            <p className="text-xs text-indigo-200 mt-0.5">
              Khẩu hiệu hành động: <strong className="text-amber-300">TÔN TRỌNG – KỶ LUẬT – CHỦ ĐỘNG – TRÁCH NHIỆM</strong>
            </p>
          </div>

          <div className="text-left sm:text-right shrink-0">
            <span className="text-[11px] text-indigo-300 block">GVCN: {currentClass.homeroomTeacher}</span>
            <span className="text-xs font-bold text-amber-300">Hotline: {currentClass.homeroomTeacherPhone || '0917 889 257'}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {CLASSROOM_CODE_RULES.map((rule) => {
            const renderIcon = () => {
              switch (rule.iconType) {
                case 'clock': return <Clock className="w-4 h-4 text-sky-300" />;
                case 'book': return <BookOpen className="w-4 h-4 text-emerald-300" />;
                case 'heart': return <Heart className="w-4 h-4 text-rose-300" />;
                case 'message': return <MessageSquare className="w-4 h-4 text-amber-300" />;
                case 'shield': return <Shield className="w-4 h-4 text-indigo-300" />;
                case 'laptop': return <Laptop className="w-4 h-4 text-purple-300" />;
                case 'leaf': return <Leaf className="w-4 h-4 text-teal-300" />;
                case 'target': return <Target className="w-4 h-4 text-yellow-300" />;
                default: return <CheckCircle2 className="w-4 h-4 text-blue-300" />;
              }
            };

            return (
              <div 
                key={rule.id}
                className="p-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all flex flex-col justify-between space-y-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center">
                      {renderIcon()}
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-indigo-200">
                      {rule.tag}
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-white tracking-tight">
                    {rule.id}. {rule.title}
                  </h3>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    {rule.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. IndexedDB Offline Resilience Banner */}
      <div className="rounded-xl bg-slate-900 text-slate-300 p-3.5 sm:p-4 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-950 border border-blue-800 text-blue-400 flex items-center justify-center shrink-0">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <div className="font-semibold text-slate-100 flex items-center gap-1.5">
              <span>Bộ nhớ đệm cục bộ IndexedDB</span>
              {isIndexedDBReady ? (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800 font-medium">
                  <ShieldCheck className="w-3 h-3" /> Đã đồng bộ & Sẵn sàng Offline
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400 font-medium">
                  Đang khởi tạo...
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Dữ liệu {students.length} học sinh, {assignments.length} bài tập & điểm danh được lưu trực tiếp trên thiết bị (0ms latency, chạy mượt trên máy yếu & mất mạng).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-400 w-full sm:w-auto justify-end">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>{isOnline ? 'Đồng bộ tự động bật' : 'Chế độ ngoại tuyến tự lưu'}</span>
        </div>
      </div>
    </div>
  );
};
