import React, { useState, useEffect } from 'react';
import { TaskProvider, useTaskContext } from './context/TaskContext';
import { syncExistingPushSubscription } from './utils/pushNotifications';
import Sidebar from './components/common/Sidebar';
import Header from './components/common/Header';
import DashboardView from './components/dashboard/DashboardView';
import MyTasksView from './components/mytasks/MyTasksView';
import TaskListView from './components/tasks/TaskListView';
import TaskKanbanView from './components/tasks/TaskKanbanView';
import TaskCalendarView from './components/tasks/TaskCalendarView';
import TaskGanttView from './components/tasks/TaskGanttView';
import ApprovalsView from './components/approvals/ApprovalsView';
import TeamsWorkloadView from './components/teams/TeamsWorkloadView';
import AutomationsView from './components/automations/AutomationsView';
import ReportsView from './components/reports/ReportsView';
import SettingsView from './components/settings/SettingsView';
import ManagerPanelView from './components/manager/ManagerPanelView';
import EmployeePanelView from './components/employee/EmployeePanelView';
import ChatView from './components/chat/ChatView';
import StatusPage from './components/status/StatusPage';
import ChatFloatingWidget from './components/chat/ChatFloatingWidget';
import UserRegistrationModal from './components/auth/UserRegistrationModal';
import NotificationsDrawer from './components/notifications/NotificationsDrawer';
import TaskFormModal from './components/tasks/TaskFormModal';
import TaskDetailDrawer from './components/tasks/TaskDetailDrawer';
import AuditLogsView from './components/audit/AuditLogsView';
import AuthPage from './components/auth/AuthPage';
import LeaveManagementView from './components/leaves/LeaveManagementView';
import UserProfileModal from './components/profile/UserProfileModal';
import EaDashboardView from './components/ea/EaDashboardView';
import RealtimeToastContainer from './components/common/RealtimeToastContainer';
import MobileBottomNav from './components/common/MobileBottomNav';
import { Monitor } from 'lucide-react';
import { useMobileBackNavigation } from './hooks/useMobileBackNavigation';
import { CallProvider } from './context/CallContext';
import CallOverlayModal from './components/call/CallOverlayModal';
import CreateActionMenuModal from './components/workspace/CreateActionMenuModal';
import ReminderModal from './components/workspace/ReminderModal';
import TrackTimeModal from './components/workspace/TrackTimeModal';
import DocModal from './components/workspace/DocModal';
import NoteModal from './components/workspace/NoteModal';
import ListModal from './components/workspace/ListModal';
import WorkspaceHubView from './components/workspace/WorkspaceHubView';
import ErrorBoundary from './components/common/ErrorBoundary';
import ChatbotHeader from './components/chat/ChatbotHeader';
import KyaraAiChatbotView from './components/chat/KyaraAiChatbotView';
import KyaraHolographicModal from './components/chat/KyaraHolographicModal';
import DigitalHumanDesktopView from './components/desktop/DigitalHumanDesktopView';
import VariantSwitcherModal from './components/common/VariantSwitcherModal';

function MainLayout() {
  const {
    appVariant,
    switchToChatbot,
    isVariantModalOpen,
    setIsVariantModalOpen,
    isKyaraModalOpen,
    setIsKyaraModalOpen,
    activeView,
    setActiveView,
    setActiveChannelId,
    switchToTaskManagement,
    panelMode,
    activeUser,
    selectedTaskId,
    setSelectedTaskId,
    isCreateModalOpen,
    setIsCreateModalOpen,
    isRegisterModalOpen,
    setIsRegisterModalOpen,
    editingTask,
    setEditingTask,
    viewingUserProfile,
    setViewingUserProfile,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    deviceMode,
    setDeviceMode,
    isMobileView,
    isCreateMenuOpen,
    setIsCreateMenuOpen,
    isReminderModalOpen,
    setIsReminderModalOpen,
    isTrackTimeModalOpen,
    setIsTrackTimeModalOpen,
    isDocModalOpen,
    setIsDocModalOpen,
    isNoteModalOpen,
    setIsNoteModalOpen,
    isListModalOpen,
    setIsListModalOpen,
    isMDLevel
  } = useTaskContext();

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  useEffect(() => {
    if (activeUser?.id) {
      syncExistingPushSubscription(activeUser);
    }
    if (typeof navigator !== 'undefined' && typeof navigator.clearAppBadge === 'function') {
      navigator.clearAppBadge().catch(() => {});
    }
  }, [activeUser?.id]);

  // Deep-link navigation when user taps an OS Push Notification
  useEffect(() => {
    const applyDeepLink = (payload = {}) => {
      const openView = payload.openView || '';
      const channelId = payload.channelId || '';
      const taskId = payload.taskId || '';
      if (!openView && !channelId && !taskId) return;

      if (channelId) {
        if (typeof setActiveChannelId === 'function') setActiveChannelId(channelId);
        if (appVariant === 'chatbot') {
          window.dispatchEvent(new CustomEvent('kyara:open-channel', { detail: { channelId } }));
        } else if (typeof setActiveView === 'function') {
          setActiveView('chat');
        }
      } else if (taskId) {
        if (typeof setSelectedTaskId === 'function') setSelectedTaskId(taskId);
        if (appVariant === 'chatbot' && typeof switchToTaskManagement === 'function') {
          switchToTaskManagement(openView || 'alltasks');
        } else if (typeof setActiveView === 'function') {
          setActiveView(openView || 'alltasks');
        }
      } else if (openView) {
        if (appVariant === 'chatbot' && openView !== 'chat' && typeof switchToTaskManagement === 'function') {
          switchToTaskManagement(openView);
        } else if (typeof setActiveView === 'function') {
          setActiveView(openView);
        }
      }
    };

    try {
      const params = new URLSearchParams(window.location.search);
      const openView = params.get('openView') || '';
      const channelId = params.get('channelId') || '';
      const taskId = params.get('taskId') || '';
      if (openView || channelId || taskId) {
        applyDeepLink({ openView, channelId, taskId });
        window.history.replaceState({}, '', window.location.pathname + (window.location.hash || ''));
      }
    } catch (_) {}

    const onSwMessage = (event) => {
      if (event.data?.type === 'NOTIFICATION_NAVIGATE' && event.data?.data) {
        applyDeepLink(event.data.data);
      }
    };
    if (typeof navigator !== 'undefined' && navigator.serviceWorker) {
      navigator.serviceWorker.addEventListener('message', onSwMessage);
      return () => navigator.serviceWorker.removeEventListener('message', onSwMessage);
    }
  }, [appVariant, setActiveChannelId, setActiveView, setSelectedTaskId, switchToTaskManagement]);

  // Universal Mobile Navigation: handles back gesture & hardware back button
  useMobileBackNavigation({
    appVariant,
    activeView,
    setActiveView,
    viewingUserProfile,
    setViewingUserProfile,
    selectedTaskId,
    setSelectedTaskId,
    isCreateModalOpen,
    setIsCreateModalOpen,
    editingTask,
    setEditingTask,
    isNotificationsOpen,
    setIsNotificationsOpen,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    isRegisterModalOpen,
    setIsRegisterModalOpen,
    isCreateMenuOpen,
    setIsCreateMenuOpen,
    isReminderModalOpen,
    setIsReminderModalOpen,
    isTrackTimeModalOpen,
    setIsTrackTimeModalOpen,
    isDocModalOpen,
    setIsDocModalOpen,
    isNoteModalOpen,
    setIsNoteModalOpen,
    isListModalOpen,
    setIsListModalOpen
  });

  // Automatically close slide-over drawers when navigating between views,
  // but preserve selectedTaskId when transitioning to kanban, alltasks, or mytasks
  const prevViewRef = React.useRef(activeView);
  useEffect(() => {
    if (prevViewRef.current !== activeView) {
      if (activeView !== 'kanban' && activeView !== 'alltasks' && activeView !== 'mytasks' && activeView !== 'tasks') {
        setSelectedTaskId(null);
      }
      setViewingUserProfile(null);
      setIsNotificationsOpen(false);
      setIsMobileMenuOpen(false);
      prevViewRef.current = activeView;
    }
  }, [activeView]);

  const isDesktopAssistantVariant = isMDLevel && (appVariant === 'desktop_assistant' || (typeof window !== 'undefined' && window.location.hash.toLowerCase().includes('assistant')));
  const isChatbotVariant = isMDLevel && (appVariant === 'ai_chatbot');

  if (isDesktopAssistantVariant) {
    return (
      <div className={`app-container ${isMobileView ? 'device-mode-mobile' : 'device-mode-web'} variant-desktop-assistant-active`}>
        <DigitalHumanDesktopView onExitToWeb={() => switchToChatbot && switchToChatbot()} />

        {/* Global Real-time Event Toasts */}
        <RealtimeToastContainer />

        {/* Variant Switcher Modal (App Launcher) */}
        <VariantSwitcherModal
          isOpen={isVariantModalOpen}
          onClose={() => setIsVariantModalOpen(false)}
        />

        {/* User Registration Modal */}
        <UserRegistrationModal
          isOpen={isRegisterModalOpen}
          onClose={() => setIsRegisterModalOpen(false)}
        />

        {/* Notifications Drawer */}
        <NotificationsDrawer
          isOpen={isNotificationsOpen}
          onClose={() => setIsNotificationsOpen(false)}
        />

        {/* User Profile Modal */}
        {viewingUserProfile && (
          <UserProfileModal
            userId={viewingUserProfile}
            onClose={() => setViewingUserProfile(null)}
          />
        )}
      </div>
    );
  }

  if (isChatbotVariant) {
    return (
      <div className={`app-container ${isMobileView ? 'device-mode-mobile' : 'device-mode-web'} variant-chatbot-active`}>
        <KyaraAiChatbotView onOpenNotifications={() => setIsNotificationsOpen(true)} />

        {/* Global Real-time Event Toasts */}
        <RealtimeToastContainer />

        {/* Variant Switcher Modal (App Launcher) */}
        <VariantSwitcherModal
          isOpen={isVariantModalOpen}
          onClose={() => setIsVariantModalOpen(false)}
        />

        {/* User Registration Modal */}
        <UserRegistrationModal
          isOpen={isRegisterModalOpen}
          onClose={() => setIsRegisterModalOpen(false)}
        />

        {/* Notifications Drawer */}
        <NotificationsDrawer
          isOpen={isNotificationsOpen}
          onClose={() => setIsNotificationsOpen(false)}
        />

        {/* User Profile Modal */}
        {viewingUserProfile && (
          <UserProfileModal
            userId={viewingUserProfile}
            onClose={() => setViewingUserProfile(null)}
          />
        )}

        {/* Task Form Modal & Detail Drawer */}
        <TaskFormModal
          isOpen={isCreateModalOpen || !!editingTask}
          onClose={() => {
            setIsCreateModalOpen(false);
            setEditingTask(null);
          }}
          taskToEdit={editingTask}
        />
        <TaskDetailDrawer
          taskId={selectedTaskId}
          onClose={() => setSelectedTaskId(null)}
        />
      </div>
    );
  }

  return (
    <div className={`app-container ${isMobileView ? 'device-mode-mobile' : 'device-mode-web'} variant-taskmgmt-active`}>
      {/* Sidebar: Only rendered in Task Management mode */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="main-content-wrapper">
        {(!isMobileView || activeView !== 'chat') && (
          <Header onOpenNotifications={() => setIsNotificationsOpen(true)} />
        )}

        <main
          className={`main-viewport-content ${activeView === 'chat' ? 'chat-viewport overflow-hidden' : 'overflow-y-auto'}`}
          style={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            overflowY: activeView === 'chat' ? 'hidden' : 'auto',
            overflowX: 'hidden',
            height: isMobileView
              ? (activeView === 'chat'
                  ? 'calc(100dvh - 64px - env(safe-area-inset-bottom, 0px))'
                  : 'calc(100dvh - 60px)')
              : 'calc(100dvh - 68px)',
            maxHeight: isMobileView
              ? (activeView === 'chat'
                  ? 'calc(100dvh - 64px - env(safe-area-inset-bottom, 0px))'
                  : 'calc(100dvh - 60px)')
                : 'calc(100dvh - 68px)',
            paddingBottom: (isMobileView && activeView !== 'chat')
              ? 'calc(100px + env(safe-area-inset-bottom, 0px))'
              : 0
          }}
        >
          <ErrorBoundary key={activeView}>
            {activeView === 'dashboard' && (
              (panelMode === 'manager' || activeUser?.role === 'Manager') ? <ManagerPanelView /> :
              (panelMode === 'employee' || activeUser?.role === 'Employee') ? <EmployeePanelView /> :
              (panelMode === 'ea' || activeUser?.role === 'EA') ? <EaDashboardView /> :
              <DashboardView />
            )}
            {activeView === 'eaPanel' && (panelMode === 'ea' || activeUser?.role === 'EA') && <EaDashboardView />}
            {activeView === 'eaPanel' && (panelMode === 'manager' || activeUser?.role === 'Manager') && <ManagerPanelView />}
            {activeView === 'eaPanel' && (panelMode === 'employee' || activeUser?.role === 'Employee') && <EmployeePanelView />}
            {activeView === 'chat' && <ChatView />}
            {activeView === 'status' && <StatusPage />}
            {activeView === 'managerPanel' && <ManagerPanelView />}
            {activeView === 'employeePanel' && <EmployeePanelView />}
            {activeView === 'mytasks' && <MyTasksView />}
            {activeView === 'alltasks' && <TaskListView />}
            {(activeView === 'kanban' || activeView === 'tasks') && <TaskKanbanView />}
            {activeView === 'calendar' && <TaskCalendarView />}
            {activeView === 'timeline' && <TaskGanttView />}
            {activeView === 'approvals' && <ApprovalsView />}
            {activeView === 'teams' && <TeamsWorkloadView />}
            {activeView === 'leaves' && <LeaveManagementView />}
            {activeView === 'automations' && <AutomationsView />}
            {activeView === 'reports' && <ReportsView />}
            {activeView === 'audit' && <AuditLogsView />}
            {activeView === 'settings' && <SettingsView />}
            {activeView === 'workspace' && <WorkspaceHubView />}

            {/* Fallback for any unexpected or unmapped view state */}
            {![
              'dashboard', 'eaPanel', 'managerPanel', 'employeePanel', 'chat', 'status',
              'mytasks', 'alltasks', 'kanban', 'tasks', 'calendar', 'timeline',
              'approvals', 'teams', 'leaves', 'automations', 'reports', 'audit', 'settings', 'workspace'
            ].includes(activeView) && (
              (panelMode === 'manager' || activeUser?.role === 'Manager') ? <ManagerPanelView /> :
              (panelMode === 'employee' || activeUser?.role === 'Employee') ? <EmployeePanelView /> :
              (panelMode === 'ea' || activeUser?.role === 'EA') ? <EaDashboardView /> :
              <DashboardView />
            )}
          </ErrorBoundary>

          {/* Guaranteed Safe Clearance Spacer on Mobile (only for scrollable pages, NOT fixed-dock chat) */}
          {isMobileView && activeView !== 'chat' && (
            <div style={{ height: '70px', width: '100%', flexShrink: 0, pointerEvents: 'none' }} aria-hidden="true" />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (Active in Mobile View) */}
      {isMobileView && <MobileBottomNav />}

      {/* Floating Messenger Widget (hidden on mobile, or when inside full chat view, or for non-MD personnel) */}
      {!isMobileView && !isChatbotVariant && isMDLevel && <ChatFloatingWidget />}

      {/* Global Real-time Event Toasts */}
      <RealtimeToastContainer />

      {/* Variant Switcher Modal (App Launcher - MD Level Only) */}
      {isMDLevel && (
        <VariantSwitcherModal
          isOpen={isVariantModalOpen}
          onClose={() => setIsVariantModalOpen(false)}
        />
      )}

      {/* Slide-over Drawers & Modals */}
      <UserRegistrationModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
      />
      <NotificationsDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />

      {viewingUserProfile && (
        <UserProfileModal
          userId={viewingUserProfile}
          onClose={() => setViewingUserProfile(null)}
        />
      )}

      <TaskFormModal
        isOpen={isCreateModalOpen || !!editingTask}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditingTask(null);
        }}
        taskToEdit={editingTask}
      />

      <TaskDetailDrawer
        taskId={selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
      />

      {/* Universal Create Action Hub & Workspace Modals */}
      <CreateActionMenuModal
        isOpen={isCreateMenuOpen}
        onClose={() => setIsCreateMenuOpen(false)}
      />

      <ReminderModal
        isOpen={isReminderModalOpen}
        onClose={() => setIsReminderModalOpen(false)}
      />

      <TrackTimeModal
        isOpen={isTrackTimeModalOpen}
        onClose={() => setIsTrackTimeModalOpen(false)}
      />

      <DocModal
        isOpen={isDocModalOpen}
        onClose={() => setIsDocModalOpen(false)}
      />

      <NoteModal
        isOpen={isNoteModalOpen}
        onClose={() => setIsNoteModalOpen(false)}
      />

      <ListModal
        isOpen={isListModalOpen}
        onClose={() => setIsListModalOpen(false)}
      />

      {/* Holographic 3D Kyara Assistant Modal (MD Level Only) */}
      {isMDLevel && (
        <KyaraHolographicModal
          isOpen={isKyaraModalOpen}
          onClose={() => setIsKyaraModalOpen(false)}
        />
      )}
    </div>
  );
}

function AppContent() {
  const { isAuthenticated, activeUser } = useTaskContext();

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  return (
    <CallProvider activeUser={activeUser}>
      <MainLayout />
      <CallOverlayModal />
    </CallProvider>
  );
}

export default function App() {
  return (
    <TaskProvider>
      <AppContent />
    </TaskProvider>
  );
}
