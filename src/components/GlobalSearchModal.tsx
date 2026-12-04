import React, { useState, useEffect, useRef } from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { 
  Search, 
  Users, 
  BookOpen, 
  Bell, 
  Sparkles, 
  Calendar,
  ArrowRight
} from 'lucide-react';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
  const { students, assignments, announcements, setCurrentTab } = useClassroom();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const q = query.toLowerCase().trim();

  const matchedStudents = q
    ? students.filter(s => s.name.toLowerCase().includes(q) || s.studentCode.toLowerCase().includes(q)).slice(0, 4)
    : [];

  const matchedAssignments = q
    ? assignments.filter(a => a.title.toLowerCase().includes(q) || a.subject.toLowerCase().includes(q)).slice(0, 3)
    : [];

  const matchedAnnouncements = q
    ? announcements.filter(a => a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q)).slice(0, 3)
    : [];

  const handleSelect = (tab: string) => {
    setCurrentTab(tab);
    onClose();
  };

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 p-3 animate-in fade-in"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200"
      >
        {/* Search Input Bar */}
        <div className="p-3.5 border-b border-slate-100 flex items-center gap-3">
          <Search className="w-5 h-5 text-blue-600 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm học sinh, bài tập, thông báo, thời khóa biểu..."
            className="w-full text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-hidden"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 text-xs font-mono bg-slate-100 px-1.5"
          >
            ESC
          </button>
        </div>

        {/* Results Area */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          {!q && (
            <div className="py-6 text-center text-xs text-slate-400">
              Gõ từ khóa (vd: "Toán", "Bích Ngọc", "Trực nhật", "10A501") để tìm nhanh
            </div>
          )}

          {/* Quick Shortcuts */}
          {!q && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
                Lối tắt nhanh
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleSelect('attendance')}
                  className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 text-left text-xs font-semibold text-slate-700 hover:text-blue-700 flex items-center gap-2"
                >
                  <Users className="w-4 h-4 text-blue-600" />
                  <span>Điểm danh hôm nay</span>
                </button>
                <button
                  onClick={() => handleSelect('assignments')}
                  className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 text-left text-xs font-semibold text-slate-700 hover:text-blue-700 flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4 text-blue-600" />
                  <span>Bài tập cần nộp</span>
                </button>
                <button
                  onClick={() => handleSelect('duties')}
                  className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 text-left text-xs font-semibold text-slate-700 hover:text-blue-700 flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Trực nhật Tổ 2</span>
                </button>
                <button
                  onClick={() => handleSelect('schedule')}
                  className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 text-left text-xs font-semibold text-slate-700 hover:text-blue-700 flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  <span>Thời khóa biểu</span>
                </button>
              </div>
            </div>
          )}

          {/* Matched Students */}
          {matchedStudents.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
                Học sinh ({matchedStudents.length})
              </div>
              {matchedStudents.map(s => (
                <div
                  key={s.id}
                  onClick={() => handleSelect('students')}
                  className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 flex items-center justify-between cursor-pointer text-xs"
                >
                  <div className="flex items-center gap-2">
                    <img src={s.avatarUrl} alt="" className="w-6 h-6 rounded-full bg-slate-200" />
                    <span className="font-bold text-slate-800">{s.name}</span>
                    <span className="text-slate-400">({s.studentCode} • Tổ {s.groupId})</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </div>
              ))}
            </div>
          )}

          {/* Matched Assignments */}
          {matchedAssignments.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
                Bài tập ({matchedAssignments.length})
              </div>
              {matchedAssignments.map(a => (
                <div
                  key={a.id}
                  onClick={() => handleSelect('assignments')}
                  className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 flex items-center justify-between cursor-pointer text-xs"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px]">
                      {a.subject}
                    </span>
                    <span className="font-semibold text-slate-800 truncate">{a.title}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                </div>
              ))}
            </div>
          )}

          {/* Matched Announcements */}
          {matchedAnnouncements.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
                Thông báo ({matchedAnnouncements.length})
              </div>
              {matchedAnnouncements.map(an => (
                <div
                  key={an.id}
                  onClick={() => handleSelect('announcements')}
                  className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 flex items-center justify-between cursor-pointer text-xs"
                >
                  <div className="flex items-center gap-2 truncate">
                    <Bell className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                    <span className="font-semibold text-slate-800 truncate">{an.title}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                </div>
              ))}
            </div>
          )}

          {q && matchedStudents.length === 0 && matchedAssignments.length === 0 && matchedAnnouncements.length === 0 && (
            <div className="py-6 text-center text-xs text-slate-500">
              Không tìm thấy kết quả nào cho "{query}"
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
