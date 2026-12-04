import React, { useState } from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { Announcement } from '../types';
import { 
  Bell, 
  Pin, 
  Plus, 
  AlertTriangle, 
  BookOpen, 
  Sparkles, 
  Eye, 
  Send,
  Calendar
} from 'lucide-react';

export const AnnouncementsView: React.FC = () => {
  const { announcements, addAnnouncement, currentUser, currentClass } = useClassroom();

  const [filterType, setFilterType] = useState<string>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);

  // Add form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<Announcement['type']>('GENERAL');
  const [pinned, setPinned] = useState(false);

  const filteredAnnouncements = announcements.filter(a => {
    if (filterType !== 'ALL' && a.type !== filterType) return false;
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    addAnnouncement(title.trim(), content.trim(), type, pinned);
    setShowAddModal(false);
    setTitle('');
    setContent('');
    setPinned(false);
  };

  const getTypeBadge = (annType: Announcement['type']) => {
    switch (annType) {
      case 'URGENT':
        return { label: '🔥 Khẩn cấp', bg: 'bg-rose-100 text-rose-700 border-rose-200' };
      case 'ACADEMIC':
        return { label: '📚 Học tập', bg: 'bg-blue-100 text-blue-700 border-blue-200' };
      case 'ACTIVITY':
        return { label: '🎭 Phong trào', bg: 'bg-purple-100 text-purple-700 border-purple-200' };
      default:
        return { label: '📢 Thông báo chung', bg: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900">📢 Bảng tin & Thông báo Lớp {currentClass.name}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Các chỉ đạo từ Giáo viên chủ nhiệm, Đoàn trường và Ban cán sự lớp.
          </p>
        </div>

        <button
          id="btn-add-announcement"
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Tạo thông báo mới</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
        <button
          onClick={() => setFilterType('ALL')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
            filterType === 'ALL' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          Tất cả ({announcements.length})
        </button>
        <button
          onClick={() => setFilterType('URGENT')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
            filterType === 'URGENT' ? 'bg-rose-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          🔥 Khẩn cấp
        </button>
        <button
          onClick={() => setFilterType('ACADEMIC')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
            filterType === 'ACADEMIC' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          📚 Học tập
        </button>
        <button
          onClick={() => setFilterType('ACTIVITY')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
            filterType === 'ACTIVITY' ? 'bg-purple-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          🎭 Phong trào
        </button>
      </div>

      {/* Announcements List */}
      <div className="space-y-3">
        {filteredAnnouncements.map((ann) => {
          const badge = getTypeBadge(ann.type);
          return (
            <div
              key={ann.id}
              className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                ann.pinned
                  ? 'bg-amber-50/40 border-amber-200/90 shadow-xs'
                  : 'bg-white border-slate-200/80'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${badge.bg}`}>
                      {badge.label}
                    </span>
                    {ann.pinned && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 flex items-center gap-1 border border-amber-200">
                        <Pin className="w-3 h-3 rotate-45" /> Ghim đầu trang
                      </span>
                    )}
                  </div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                    {ann.title}
                  </h2>
                </div>
                <span className="text-[11px] text-slate-400 whitespace-nowrap flex-shrink-0 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {ann.date}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 mt-2.5 leading-relaxed whitespace-pre-line">
                {ann.content}
              </p>

              <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100 text-xs text-slate-500">
                <span>
                  Đăng bởi: <strong className="text-slate-800">{ann.authorName}</strong> ({ann.authorRole})
                </span>
                <span className="flex items-center gap-1 text-[11px]">
                  <Eye className="w-3.5 h-3.5 text-slate-400" />
                  {ann.readCount} lượt xem
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Announcement Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white w-full max-w-lg rounded-2xl p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Tạo thông báo mới cho Lớp 10A5
                </h3>
                <p className="text-xs text-slate-500">
                  Người đăng: {currentUser.name} ({currentUser.roleTitle})
                </p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Type */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Loại thông báo:</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                >
                  <option value="GENERAL">📢 Thông báo chung</option>
                  <option value="URGENT">🔥 Khẩn cấp / Quan trọng</option>
                  <option value="ACADEMIC">📚 Học tập & Thi cử</option>
                  <option value="ACTIVITY">🎭 Phong trào & Sự kiện</option>
                </select>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tiêu đề thông báo:</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Vd: Nhắc nhở nộp bài tập Toán & Chuẩn bị sơ duyệt 20/11..."
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              {/* Content */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nội dung chi tiết:</label>
                <textarea
                  required
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Nhập đầy đủ thông tin để cả lớp nắm rõ..."
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              {/* Pinned Checkbox */}
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300"
                />
                <span>Ghim thông báo này lên đầu trang bảng tin</span>
              </label>

              <div className="flex items-center gap-2 pt-2">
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
                  Đăng thông báo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
