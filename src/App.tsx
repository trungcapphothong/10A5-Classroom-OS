import React, { useState } from 'react';
import { ClassroomProvider, useClassroom } from './context/ClassroomContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { DashboardView } from './components/DashboardView';
import { AttendanceView } from './components/AttendanceView';
import { AssignmentsView } from './components/AssignmentsView';
import { DisciplineView } from './components/DisciplineView';
import { DutyView } from './components/DutyView';
import { ActivitiesView } from './components/ActivitiesView';
import { ScheduleView } from './components/ScheduleView';
import { AnnouncementsView } from './components/AnnouncementsView';
import { StudentsView } from './components/StudentsView';
import { AdminManagementView } from './components/AdminManagementView';
import { PwaInstallModal } from './components/PwaInstallModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { AuthModal } from './components/AuthModal';
import { ProfileModal } from './components/ProfileModal';
import { PermissionMatrixModal } from './components/PermissionMatrixModal';
import { RegistrationModal } from './components/RegistrationModal';
import { DigitalSignatureModal } from './components/DigitalSignatureModal';
import { CreditManagementModal } from './components/CreditManagementModal';
import { WifiOff, RefreshCw } from 'lucide-react';

const MainContent: React.FC = () => {
  const { currentTab, isOnline, syncQueue, triggerManualSync, isSyncing } = useClassroom();
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  const renderCurrentView = () => {
    switch (currentTab) {
      case 'dashboard':
        return <DashboardView onOpenInstall={() => setIsInstallModalOpen(true)} />;
      case 'students':
        return <StudentsView />;
      case 'admin':
        return <AdminManagementView />;
      case 'attendance':
        return <AttendanceView />;
      case 'assignments':
        return <AssignmentsView />;
      case 'discipline':
        return <DisciplineView />;
      case 'duties':
        return <DutyView />;
      case 'activities':
        return <ActivitiesView />;
      case 'schedule':
        return <ScheduleView />;
      case 'announcements':
        return <AnnouncementsView />;
      case 'home':
      default:
        return <HomeView onOpenInstall={() => setIsInstallModalOpen(true)} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navigation */}
      <Navbar 
        onOpenInstallModal={() => setIsInstallModalOpen(true)} 
        onOpenSearch={() => setIsSearchModalOpen(true)} 
      />

      {/* Offline Alert Strip */}
      {!isOnline && (
        <div className="bg-amber-600 text-white px-4 py-1.5 text-xs font-semibold flex items-center justify-between shadow-inner">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <WifiOff className="w-4 h-4 flex-shrink-0" />
            <span>
              Đang hoạt động ở <strong>Chế độ Ngoại tuyến (Offline Mode)</strong>. Mọi thay đổi điểm danh, nhiệm vụ được lưu an toàn trên máy và sẽ tự động đồng bộ khi có Internet.
            </span>
          </div>
        </div>
      )}

      {/* Pending Sync Floating Badge */}
      {syncQueue.length > 0 && isOnline && (
        <div className="bg-blue-600 text-white px-4 py-1.5 text-xs font-semibold flex items-center justify-between shadow-inner">
          <div className="flex items-center justify-between max-w-7xl mx-auto w-full">
            <div className="flex items-center gap-2">
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>Có <strong>{syncQueue.length}</strong> thay đổi chờ đồng bộ lên máy chủ đám mây.</span>
            </div>
            <button
              onClick={triggerManualSync}
              disabled={isSyncing}
              className="px-2.5 py-0.5 rounded bg-white text-blue-700 font-bold hover:bg-blue-50 text-[11px] transition-colors"
            >
              {isSyncing ? 'Đang đồng bộ...' : 'Đồng bộ ngay'}
            </button>
          </div>
        </div>
      )}

      {/* Main Layout Area */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Desktop / Tablet Sidebar */}
        <Sidebar />

        {/* Dynamic View Container */}
        <main className="flex-1 p-3 sm:p-5 lg:p-6 pb-20 md:pb-6 min-w-0 max-w-full overflow-x-hidden">
          {renderCurrentView()}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav />

      {/* Modals */}
      <PwaInstallModal 
        isOpen={isInstallModalOpen} 
        onClose={() => setIsInstallModalOpen(false)} 
      />
      <GlobalSearchModal 
        isOpen={isSearchModalOpen} 
        onClose={() => setIsSearchModalOpen(false)} 
      />
      <AuthModal />
      <ProfileModal />
      <PermissionMatrixModal />
      <RegistrationModal />
      <DigitalSignatureModal />
      <CreditManagementModal />
    </div>
  );
};

export default function App() {
  return (
    <ClassroomProvider>
      <MainContent />
    </ClassroomProvider>
  );
}
