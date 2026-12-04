import React, { useState, useEffect } from 'react';
import { 
  Download, 
  Smartphone, 
  Monitor, 
  Share, 
  PlusSquare, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  Zap,
  HardDrive
} from 'lucide-react';

interface PwaInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PwaInstallModal: React.FC<PwaInstallModalProps> = ({ isOpen, onClose }) => {
  const [activePlatform, setActivePlatform] = useState<'ios' | 'android' | 'desktop'>('ios');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Detect iOS / Android / Desktop
    const ua = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) {
      setActivePlatform('ios');
    } else if (/android/.test(ua)) {
      setActivePlatform('android');
    } else {
      setActivePlatform('desktop');
    }

    // Capture install prompt on supporting browsers
    const handleBeforeInstall = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
    } else {
      alert('Để cài đặt: Hãy làm theo hướng dẫn từng bước bên dưới dành cho thiết bị của bạn!');
    }
  };

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-lg rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-md shadow-blue-500/20">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Cài đặt 10A5 Classroom OS
              </h2>
              <p className="text-xs text-slate-500">
                Chạy mượt mà, khởi động tức thì, hoạt động khi mất mạng
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 text-xs"
          >
            ✕
          </button>
        </div>

        {/* Benefits Pill Row */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-2 rounded-xl bg-blue-50 text-blue-800 border border-blue-100">
            <Zap className="w-4 h-4 mx-auto mb-1 text-blue-600" />
            <span className="font-bold block text-[11px]">Siêu nhẹ</span>
            <span className="text-[10px] text-blue-600">Dưới 1MB RAM</span>
          </div>
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100">
            <HardDrive className="w-4 h-4 mx-auto mb-1 text-emerald-600" />
            <span className="font-bold block text-[11px]">Offline</span>
            <span className="text-[10px] text-emerald-600">Lưu đệm tức thì</span>
          </div>
          <div className="p-2 rounded-xl bg-purple-50 text-purple-800 border border-purple-100">
            <Sparkles className="w-4 h-4 mx-auto mb-1 text-purple-600" />
            <span className="font-bold block text-[11px]">Như App thật</span>
            <span className="text-[10px] text-purple-600">Màn hình chính</span>
          </div>
        </div>

        {/* Native Install Trigger Button (if Chrome/Edge) */}
        {deferredPrompt && (
          <button
            onClick={handleInstallClick}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 hover:scale-[1.01] transition-transform"
          >
            <Download className="w-4 h-4" />
            <span>Cài đặt trực tiếp lên thiết bị ngay</span>
          </button>
        )}

        {/* Platform Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs font-bold">
          <button
            onClick={() => setActivePlatform('ios')}
            className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              activePlatform === 'ios' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>🍎</span>
            <span>iPhone / iPad</span>
          </button>
          <button
            onClick={() => setActivePlatform('android')}
            className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              activePlatform === 'android' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>🤖</span>
            <span>Android</span>
          </button>
          <button
            onClick={() => setActivePlatform('desktop')}
            className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              activePlatform === 'desktop' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>💻</span>
            <span>Máy tính (PC)</span>
          </button>
        </div>

        {/* Platform Step-by-Step Instructions */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-3">
          {activePlatform === 'ios' && (
            <>
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <span>Cách cài trên Safari iPhone / iPad:</span>
              </div>
              <ol className="space-y-2 text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
                  <span>Mở trang web bằng trình duyệt <strong>Safari</strong> trên iPhone/iPad.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
                  <span>Chạm vào nút <strong>Chia sẻ (Share <Share className="w-3.5 h-3.5 inline text-blue-600" />)</strong> ở thanh công cụ dưới màn hình.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
                  <span>Cuộn danh sách xuống và chọn <strong>"Thêm vào Màn hình chính" (Add to Home Screen <PlusSquare className="w-3.5 h-3.5 inline text-blue-600" />)</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">4</span>
                  <span>Bấm <strong>"Thêm" (Add)</strong> ở góc trên bên phải để hoàn tất. Biểu tượng 10A5 OS sẽ xuất hiện ngoài màn hình!</span>
                </li>
              </ol>
            </>
          )}

          {activePlatform === 'android' && (
            <>
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <span>Cách cài trên Chrome Android:</span>
              </div>
              <ol className="space-y-2 text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
                  <span>Mở trình duyệt <strong>Google Chrome</strong> trên điện thoại Android.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
                  <span>Chạm vào biểu tượng <strong>Menu 3 chấm (⋮)</strong> ở góc trên bên phải.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
                  <span>Chọn <strong>"Cài đặt ứng dụng"</strong> hoặc <strong>"Thêm vào Màn hình chính"</strong>.</span>
                </li>
              </ol>
            </>
          )}

          {activePlatform === 'desktop' && (
            <>
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <span>Cách cài trên Windows / Mac / Linux:</span>
              </div>
              <ol className="space-y-2 text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
                  <span>Mở ứng dụng trên trình duyệt Chrome, Edge hoặc Brave.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
                  <span>Nhấp vào biểu tượng <strong>Cài đặt (<Download className="w-3.5 h-3.5 inline text-blue-600" />)</strong> ở góc phải thanh địa chỉ URL.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
                  <span>Xác nhận <strong>"Cài đặt"</strong> để mở ứng dụng trong cửa sổ riêng biệt.</span>
                </li>
              </ol>
            </>
          )}
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
        >
          Đã hiểu, đóng hướng dẫn
        </button>
      </div>
    </div>
  );
};
