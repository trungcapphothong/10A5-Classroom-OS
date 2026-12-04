import React, { useState } from 'react';
import { useClassroom } from '../context/ClassroomContext';
import { ActivityPhoto } from '../types';
import { compressAndThumbnailImage } from '../utils/imageCompressor';
import { 
  Camera, 
  Upload, 
  Heart, 
  Sparkles, 
  Image as ImageIcon, 
  Plus, 
  Calendar,
  CheckCircle2,
  HardDrive
} from 'lucide-react';

export const ActivitiesView: React.FC = () => {
  const { activities, addActivityPhoto, likeActivityPhoto, currentUser, currentClass } = useClassroom();

  const [selectedCategory, setSelectedCategory] = useState<'ALL' | ActivityPhoto['category']>('ALL');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<ActivityPhoto | null>(null);

  // Upload Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ActivityPhoto['category']>('CULTURE');
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionInfo, setCompressionInfo] = useState<{
    originalSizeKb: number;
    compressedSizeKb: number;
    thumbnailUrl: string;
    previewUrl: string;
  } | null>(null);

  const filteredPhotos = activities.filter(a => {
    if (selectedCategory !== 'ALL' && a.category !== selectedCategory) return false;
    return true;
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsCompressing(true);
      const result = await compressAndThumbnailImage(file, 1280, 240, 0.75);
      setCompressionInfo({
        originalSizeKb: result.originalSizeKb,
        compressedSizeKb: result.compressedSizeKb,
        thumbnailUrl: result.thumbnailUrl,
        previewUrl: result.previewUrl
      });
    } catch (err) {
      alert('Không thể xử lý ảnh. Vui lòng thử lại với file ảnh khác.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !compressionInfo) return;

    addActivityPhoto({
      classId: currentClass.id,
      title: title.trim(),
      description: description.trim(),
      category,
      date: new Date().toISOString().split('T')[0],
      thumbnailUrl: compressionInfo.thumbnailUrl,
      fullImageUrl: compressionInfo.previewUrl,
      fileSizeKb: compressionInfo.compressedSizeKb,
      uploadedBy: currentUser.name
    });

    setShowUploadModal(false);
    setTitle('');
    setDescription('');
    setCompressionInfo(null);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900">📸 Văn thể mỹ & Hoạt động phong trào</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Lưu giữ khoảnh khắc lớp 10A5. Tự động nén ảnh WebP trên thiết bị để tiết kiệm dữ liệu 3G/4G và RAM.
          </p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Đăng ảnh hoạt động</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
        <button
          onClick={() => setSelectedCategory('ALL')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
            selectedCategory === 'ALL' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          Tất cả ({activities.length})
        </button>
        <button
          onClick={() => setSelectedCategory('CULTURE')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
            selectedCategory === 'CULTURE' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          🎭 Văn nghệ - Ngoại khóa
        </button>
        <button
          onClick={() => setSelectedCategory('SPORTS')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
            selectedCategory === 'SPORTS' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          ⚽ Thể dục thể thao
        </button>
        <button
          onClick={() => setSelectedCategory('STUDY')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
            selectedCategory === 'STUDY' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          📚 Hoạt động Chi đoàn
        </button>
        <button
          onClick={() => setSelectedCategory('CHARITY')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
            selectedCategory === 'CHARITY' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          🌱 Ngày hội Xanh / Tình nguyện
        </button>
      </div>

      {/* Photos Grid (Thumbnails for fast rendering) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {filteredPhotos.map((photo) => (
          <div
            key={photo.id}
            className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
          >
            {/* Thumbnail Image with lazy load */}
            <div 
              onClick={() => setSelectedPhoto(photo)}
              className="relative aspect-video bg-slate-100 overflow-hidden cursor-pointer"
            >
              <img
                src={photo.thumbnailUrl}
                alt={photo.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-white text-[10px] font-semibold flex items-center gap-1">
                <HardDrive className="w-3 h-3 text-blue-300" />
                {photo.fileSizeKb} KB (WebP)
              </span>
            </div>

            {/* Content */}
            <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
              <div>
                <h3 
                  onClick={() => setSelectedPhoto(photo)}
                  className="text-xs sm:text-sm font-bold text-slate-900 hover:text-blue-600 cursor-pointer line-clamp-1"
                >
                  {photo.title}
                </h3>
                {photo.description && (
                  <p className="text-[11px] text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                    {photo.description}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                <span>{photo.uploadedBy} • {photo.date}</span>
                <button
                  onClick={() => likeActivityPhoto(photo.id)}
                  className="flex items-center gap-1 text-rose-600 hover:text-rose-700 font-bold bg-rose-50 hover:bg-rose-100 px-2 py-1 rounded-lg transition-colors"
                >
                  <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                  <span>{photo.likes}</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Upload Modal with Live Compression Feedback */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white w-full max-w-lg rounded-2xl p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Đăng ảnh hoạt động mới
                </h3>
                <p className="text-xs text-slate-500">
                  Tự động nén & tạo thumbnail WebP ngay trên trình duyệt.
                </p>
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-3.5">
              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Chủ đề:</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                >
                  <option value="CULTURE">🎭 Văn nghệ - Ngoại khóa</option>
                  <option value="SPORTS">⚽ Thể dục thể thao</option>
                  <option value="STUDY">📚 Hoạt động Chi đoàn</option>
                  <option value="CHARITY">🌱 Ngày hội Xanh / Tình nguyện</option>
                </select>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tiêu đề ảnh / Sự kiện:</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Vd: Giải vô địch Kéo co 26/3..."
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mô tả chi tiết:</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ghi chú các bạn tham gia, kỷ niệm đáng nhớ..."
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              {/* File upload input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Chọn ảnh từ máy / Camera:</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="w-full text-xs text-slate-600 file:mr-2 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>

              {/* Compressing Indicator */}
              {isCompressing && (
                <div className="p-3 bg-blue-50 text-blue-700 text-xs rounded-xl flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-600 animate-ping"></span>
                  Đang tối ưu & nén ảnh WebP...
                </div>
              )}

              {/* Compression stats preview */}
              {compressionInfo && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2 text-xs text-emerald-900">
                  <div className="flex items-center justify-between font-bold">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Đã tối ưu thành công!
                    </span>
                    <span className="text-emerald-700">
                      Tiết kiệm {Math.round((1 - compressionInfo.compressedSizeKb / compressionInfo.originalSizeKb) * 100)}% dung lượng
                    </span>
                  </div>
                  <div className="text-[11px] text-emerald-800">
                    Gốc: <strong>{compressionInfo.originalSizeKb} KB</strong> ➔ Nén còn: <strong>{compressionInfo.compressedSizeKb} KB</strong> (WebP)
                  </div>
                  <img
                    src={compressionInfo.thumbnailUrl}
                    alt="Preview"
                    className="w-24 h-16 object-cover rounded-lg border border-emerald-300"
                  />
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={!compressionInfo || !title.trim()}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs disabled:opacity-50"
                >
                  Đăng lên thư viện
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* High-Res Lightbox Modal (Only loads full-size image when clicked) */}
      {selectedPhoto && (
        <div 
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 text-white w-full max-w-3xl rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="relative max-h-[70vh] bg-black flex items-center justify-center">
              <img
                src={selectedPhoto.fullImageUrl}
                alt={selectedPhoto.title}
                className="max-h-[70vh] w-auto object-contain"
              />
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 text-xs"
              >
                ✕
              </button>
            </div>
            <div className="p-4 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold">{selectedPhoto.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{selectedPhoto.description}</p>
                <p className="text-[11px] text-slate-500 mt-1">Đăng bởi {selectedPhoto.uploadedBy} • {selectedPhoto.date}</p>
              </div>
              <button
                onClick={() => likeActivityPhoto(selectedPhoto.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                <Heart className="w-4 h-4 fill-white" />
                <span>{selectedPhoto.likes}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
