import React, { useState } from 'react';
import { WEEKLY_SCHEDULE } from '../data/seedData';
import { useClassroom } from '../context/ClassroomContext';
import { Calendar, Clock, MapPin, UserCheck, BookOpen } from 'lucide-react';

export const ScheduleView: React.FC = () => {
  const { currentClass } = useClassroom();
  
  // Today day of week
  const todayDay = new Date().getDay() === 0 ? 2 : new Date().getDay() + 1;
  const [selectedDay, setSelectedDay] = useState<number>(todayDay);

  const activeDaySchedule = WEEKLY_SCHEDULE.find(s => s.dayOfWeek === selectedDay) || WEEKLY_SCHEDULE[0];

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900">📅 Thời khóa biểu Lớp {currentClass.name}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Áp dụng cho Học kỳ I ({currentClass.academicYear}) • Phòng học chính: {currentClass.room}
          </p>
        </div>
      </div>

      {/* Day Selector Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {WEEKLY_SCHEDULE.map(day => {
          const isSelected = selectedDay === day.dayOfWeek;
          const isToday = todayDay === day.dayOfWeek;

          return (
            <button
              key={day.dayOfWeek}
              onClick={() => setSelectedDay(day.dayOfWeek)}
              className={`flex-1 min-w-[75px] py-2.5 px-2 rounded-xl text-center transition-all ${
                isSelected
                  ? 'bg-blue-600 text-white font-bold shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <div className="text-xs font-bold">{day.dayName}</div>
              <div className={`text-[10px] mt-0.5 ${isSelected ? 'text-blue-100' : isToday ? 'text-blue-600 font-bold' : 'text-slate-400'}`}>
                {isToday ? 'Hôm nay' : `${day.periods.length} tiết`}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Timetable List */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Lịch học {activeDaySchedule.dayName}
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-500">
            Tổng cộng: {activeDaySchedule.periods.length} tiết buổi sáng
          </span>
        </div>

        <div className="space-y-2.5">
          {activeDaySchedule.periods.map((p) => (
            <div
              key={p.period}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:border-blue-200 hover:bg-blue-50/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-xl bg-blue-600 text-white font-extrabold flex items-center justify-center text-xs flex-shrink-0 shadow-xs">
                  T{p.period}
                </span>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                    {p.subject}
                  </h3>
                  <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                    <span>Giáo viên: <strong className="text-slate-700">{p.teacher}</strong></span>
                    {p.room && (
                      <>
                        <span>•</span>
                        <span className="text-blue-700 font-semibold">{p.room}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 text-xs text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200 self-start sm:self-auto font-mono">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>{p.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Full Weekly Matrix (Desktop view) */}
      <div className="hidden lg:block bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
        <h2 className="text-sm font-bold text-slate-900">Toàn bộ Thời khóa biểu trong tuần</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                <th className="py-2.5 px-3">Tiết</th>
                <th className="py-2.5 px-3">Thời gian</th>
                {WEEKLY_SCHEDULE.map(d => (
                  <th key={d.dayOfWeek} className="py-2.5 px-3">{d.dayName}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[1, 2, 3, 4, 5].map(periodNum => {
                const samplePeriod = WEEKLY_SCHEDULE[0].periods[periodNum - 1];
                return (
                  <tr key={periodNum} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-3 font-bold text-blue-600">Tiết {periodNum}</td>
                    <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">{samplePeriod?.time}</td>
                    {WEEKLY_SCHEDULE.map(d => {
                      const curP = d.periods.find(p => p.period === periodNum);
                      return (
                        <td key={d.dayOfWeek} className="py-2.5 px-3">
                          <div className="font-semibold text-slate-800">{curP?.subject || '-'}</div>
                          <div className="text-[10px] text-slate-400 truncate max-w-[120px]">{curP?.teacher}</div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
