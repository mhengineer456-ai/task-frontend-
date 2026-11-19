import React, { useState } from 'react';
import { useTaskContext } from '../../context/TaskContext';
import {
  LayoutDashboard,
  ListTodo,
  Sparkles,
  CheckCircle2,
  MoreHorizontal,
  Plus,
  Kanban,
  Calendar,
  GanttChartSquare,
  Users,
  CalendarDays,
  FileBarChart,
  Settings,
  ShieldCheck,
  User,
  LogOut,
  X,
  Monitor,
  Smartphone,
  Layers,
  Zap,
  Briefcase,
  Bot,
  CheckSquare,
  MessageSquare,
  CircleDot
} from 'lucide-react';

export default function MobileBottomNav() {
  const {
    activeView,
    setActiveView,
    activeUser,
    tasks,
    leaves,
    isCreateModalOpen,
    setIsCreateModalOpen,
    isCreateMenuOpen,
    setIsCreateMenuOpen,
    editingTask,
    selectedTaskId,
    viewingUserProfile,
    isRegisterModalOpen,
    logout,
    deviceMode,
    toggleDeviceMode,
    appVariant,
    switchToChatbot,
    switchToTaskManagement,
    setIsVariantModalOpen,
    isMDLevel
  } = useTaskContext();

  const [isMoreSheetOpen, setIsMoreSheetOpen] = useState(false);

  // Compute live badges
  const myTasksCount = (tasks || []).filter(
    t => t.assigneeId === activeUser?.id && t.status !== 'Completed' && t.status !== 'Approved'
  ).length;

  const pendingApprovalsCount = (tasks || []).filter(t => t.status === 'Review').length;
  const pendingLeavesCount = (leaves || []).filter(l => l.status === 'Pending').length;

  const isHomeActive = ['dashboard', 'managerPanel', 'eaPanel', 'employeePanel'].includes(activeView);
  const isTasksActive = ['mytasks', 'alltasks'].includes(activeView);
  const isChatActive = activeView === 'chat';
  const isActionsActive = ['approvals', 'eaPanel'].includes(activeView);

  const handleNavClick = (view) => {
    setActiveView(view);
    setIsMoreSheetOpen(false);
  };

  const isModalOrDrawerActive =
    isCreateModalOpen ||
    isCreateMenuOpen ||
    !!editingTask ||
    !!selectedTaskId ||
    isMoreSheetOpen ||
    !!viewingUserProfile ||
    isRegisterModalOpen;

  // FAB is only allowed on task boards / panels, NEVER on chat, leaves, settings, etc.
  const fabAllowedViews = [
    'dashboard',
    'managerPanel',
    'eaPanel',
    'employeePanel',
    'mytasks',
    'alltasks',
    'kanban',
    'calendar',
    'timeline',
    'workspace'
  ];

  const shouldShowFab = !isModalOrDrawerActive && fabAllowedViews.includes(activeView);

  return (
    <>
      {/* Floating Action Button for Create Action Hub */}
      {shouldShowFab && (
        <button
          onClick={() => setIsCreateMenuOpen(true)}
          className="mobile-fab"
          title="Create New Action (Task, Reminder, Time, Doc, Note, List)"
          aria-label="Create New Action"
        >
          <Plus style={{ width: '24px', height: '24px', color: '#ffffff' }} />
        </button>
      )}

      {/* Main Glassmorphic Bottom Navigation Bar */}
      <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
        {appVariant === 'ai_chatbot' ? (
          <>
            {/* Chatbot Variant: Tab 1 - Jump to Tasks */}
            <button
              onClick={() => {
                switchToTaskManagement();
                setIsMoreSheetOpen(false);
              }}
              className="mobile-nav-item"
              type="button"
            >
              <div className="mobile-nav-icon-wrapper">
                <CheckSquare className="mobile-nav-icon" style={{ color: '#2563eb' }} />
                {myTasksCount > 0 && (
                  <span className="mobile-nav-badge">{myTasksCount}</span>
                )}
              </div>
              <span className="mobile-nav-label" style={{ color: '#2563eb', fontWeight: 800 }}>Tasks</span>
            </button>

            {/* Chatbot Variant: Tab 2 - Messages */}
            <button
              onClick={() => handleNavClick('chat')}
              className={`mobile-nav-item ${activeView === 'chat' ? 'active' : ''}`}
              type="button"
            >
              <div className="mobile-nav-icon-wrapper">
                <MessageSquare className="mobile-nav-icon" />
              </div>
              <span className="mobile-nav-label">Chats</span>
              {activeView === 'chat' && <span className="mobile-nav-active-dot" style={{ background: '#7c3aed' }} />}
            </button>

            {/* Chatbot Variant: Tab 3 - Kyara AI Hero Centerpiece */}
            <button
              onClick={() => handleNavClick('chat')}
              className="mobile-nav-ai-center-item"
              type="button"
              aria-label="Kyara AI Chatbot"
            >
              <div
                className="mobile-nav-ai-center-orb"
                style={{
                  boxShadow: activeView === 'chat'
                    ? '0 6px 20px rgba(124, 58, 237, 0.55), 0 0 16px rgba(99, 102, 241, 0.4)'
                    : undefined
                }}
              >
                <div className="mobile-nav-ai-center-pulse" />
                <img
                  src="/kyara-avatar.png"
                  alt="Kyara AI"
                  className="mobile-nav-ai-avatar-img"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    if (e.currentTarget.nextSibling) {
                      e.currentTarget.nextSibling.style.display = 'flex';
                    }
                  }}
                />
                <div
                  style={{
                    display: 'none',
                    width: '100%',
                    height: '100%',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    zIndex: 2
                  }}
                >
                  <Sparkles style={{ width: '22px', height: '22px', color: '#ffffff' }} />
                </div>
                <div className="mobile-nav-ai-badge" title="Kyara AI Active">
                  <Sparkles style={{ width: '9px', height: '9px', color: '#ffffff' }} />
                </div>
              </div>
              <span className="mobile-nav-label" style={{ fontWeight: 800, color: '#7c3aed', marginTop: '3px' }}>
                Kyara AI
              </span>
              {activeView === 'chat' && <span className="mobile-nav-active-dot" style={{ background: '#7c3aed' }} />}
            </button>

            {/* Chatbot Variant: Tab 4 - Status Stories */}
            <button
              onClick={() => handleNavClick('status')}
              className={`mobile-nav-item ${activeView === 'status' ? 'active' : ''}`}
              type="button"
            >
              <div className="mobile-nav-icon-wrapper">
                <CircleDot className="mobile-nav-icon" />
              </div>
              <span className="mobile-nav-label">Stories</span>
              {activeView === 'status' && <span className="mobile-nav-active-dot" />}
            </button>

            {/* Chatbot Variant: Tab 5 - More Menu */}
            <button
              onClick={() => setIsMoreSheetOpen(true)}
              className={`mobile-nav-item ${isMoreSheetOpen ? 'active' : ''}`}
              type="button"
            >
              <div className="mobile-nav-icon-wrapper">
                <MoreHorizontal className="mobile-nav-icon" />
              </div>
              <span className="mobile-nav-label">More</span>
              {isMoreSheetOpen && <span className="mobile-nav-active-dot" />}
            </button>
          </>
        ) : (
          <>
            {/* Task Management Variant: Tab 1 - Home / Dashboard */}
            <button
              onClick={() => handleNavClick('dashboard')}
              className={`mobile-nav-item ${isHomeActive ? 'active' : ''}`}
              type="button"
            >
              <div className="mobile-nav-icon-wrapper">
                <LayoutDashboard className="mobile-nav-icon" />
              </div>
              <span className="mobile-nav-label">Home</span>
              {isHomeActive && <span className="mobile-nav-active-dot" />}
            </button>

            {/* Task Management Variant: Tab 2 - Tasks */}
            <button
              onClick={() => handleNavClick('mytasks')}
              className={`mobile-nav-item ${isTasksActive ? 'active' : ''}`}
              type="button"
            >
              <div className="mobile-nav-icon-wrapper">
                <ListTodo className="mobile-nav-icon" />
                {myTasksCount > 0 && (
                  <span className="mobile-nav-badge">{myTasksCount}</span>
                )}
              </div>
              <span className="mobile-nav-label">Tasks</span>
              {isTasksActive && <span className="mobile-nav-active-dot" />}
            </button>

            {/* Task Management Variant: Tab 3 - Kyara AI Hero Centerpiece Switcher (MD Level Only) */}
            {isMDLevel && (
              <button
                onClick={() => {
                  switchToChatbot();
                  setIsMoreSheetOpen(false);
                }}
                className="mobile-nav-ai-center-item"
                type="button"
                aria-label="Launch Kyara AI Chatbot"
              >
                <div className="mobile-nav-ai-center-orb">
                  <div className="mobile-nav-ai-center-pulse" />
                  <img
                    src="/kyara-avatar.png"
                    alt="Kyara AI"
                    className="mobile-nav-ai-avatar-img"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      if (e.currentTarget.nextSibling) {
                        e.currentTarget.nextSibling.style.display = 'flex';
                      }
                    }}
                  />
                  <div
                    style={{
                      display: 'none',
                      width: '100%',
                      height: '100%',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      zIndex: 2
                    }}
                  >
                    <Sparkles style={{ width: '22px', height: '22px', color: '#ffffff' }} />
                  </div>
                  <div className="mobile-nav-ai-badge" title="Kyara AI Online">
                    <Sparkles style={{ width: '9px', height: '9px', color: '#ffffff' }} />
                  </div>
                </div>
                <span className="mobile-nav-label" style={{ fontWeight: 800, color: '#7c3aed', marginTop: '3px' }}>
                  Kyara AI
                </span>
              </button>
            )}

            {/* Task Management Variant: Tab 4 - Actions & Approvals */}
            <button
              onClick={() => handleNavClick('approvals')}
              className={`mobile-nav-item ${isActionsActive ? 'active' : ''}`}
              type="button"
            >
              <div className="mobile-nav-icon-wrapper">
                <CheckCircle2 className="mobile-nav-icon" />
                {pendingApprovalsCount > 0 && (
                  <span className="mobile-nav-badge badge-warning">{pendingApprovalsCount}</span>
                )}
              </div>
              <span className="mobile-nav-label">Actions</span>
              {isActionsActive && <span className="mobile-nav-active-dot" />}
            </button>

            {/* Task Management Variant: Tab 5 - More Menu */}
            <button
              onClick={() => setIsMoreSheetOpen(true)}
              className={`mobile-nav-item ${isMoreSheetOpen ? 'active' : ''}`}
              type="button"
            >
              <div className="mobile-nav-icon-wrapper">
                <MoreHorizontal className="mobile-nav-icon" />
                {pendingLeavesCount > 0 && (
                  <span className="mobile-nav-badge" style={{ background: 'var(--color-purple)' }}>{pendingLeavesCount}</span>
                )}
              </div>
              <span className="mobile-nav-label">More</span>
              {isMoreSheetOpen && <span className="mobile-nav-active-dot" />}
            </button>
          </>
        )}
      </nav>

      {/* "More" Slide-Up Bottom Sheet */}
      {isMoreSheetOpen && (
        <div className="mobile-sheet-overlay" onClick={() => setIsMoreSheetOpen(false)}>
          <div className="mobile-sheet-container" onClick={(e) => e.stopPropagation()}>
            {/* Sheet Handle */}
            <div className="mobile-sheet-drag-handle" />

            {/* Sheet Header */}
            <div className="mobile-sheet-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img
                  src={activeUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                  alt={activeUser?.name}
                  style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--brand-primary)' }}
                />
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{activeUser?.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{activeUser?.role} • {activeUser?.department}</div>
                </div>
              </div>

              <button
                onClick={() => setIsMoreSheetOpen(false)}
                className="btn-icon"
                style={{ padding: '6px', borderRadius: '50%', background: 'var(--bg-input)' }}
              >
                <X style={{ width: '18px', height: '18px' }} />
              </button>
            </div>

            {/* Quick Switch Software Variant Banner (MD Level Only) */}
            {isMDLevel && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  borderRadius: '16px',
                  background: appVariant === 'ai_chatbot'
                    ? 'linear-gradient(135deg, rgba(37, 99, 235, 0.08) 0%, rgba(2, 132, 199, 0.08) 100%)'
                    : 'linear-gradient(135deg, rgba(124, 58, 237, 0.08) 0%, rgba(37, 99, 235, 0.08) 100%)',
                  border: `1.5px solid ${appVariant === 'ai_chatbot' ? '#2563eb' : '#7c3aed'}`,
                  marginBottom: '1rem',
                  cursor: 'pointer'
                }}
                onClick={() => {
                  if (appVariant === 'ai_chatbot') {
                    switchToTaskManagement();
                  } else {
                    switchToChatbot();
                  }
                  setIsMoreSheetOpen(false);
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: appVariant === 'ai_chatbot'
                        ? 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)'
                        : 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                    }}
                  >
                    {appVariant === 'ai_chatbot' ? <CheckSquare style={{ width: '18px', height: '18px' }} /> : <Bot style={{ width: '18px', height: '18px' }} />}
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                      {appVariant === 'ai_chatbot' ? 'Switch to Task Management' : 'Switch to AI Chatbot'}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {appVariant === 'ai_chatbot' ? 'Access Kanban, Timeline & Workflows' : 'Access Kyara AI & Team Messenger'}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 800, color: appVariant === 'ai_chatbot' ? '#2563eb' : '#7c3aed' }}>
                  <span>Switch</span>
                  <span>→</span>
                </div>
              </div>
            )}

            {/* Quick Switch View Mode Banner */}
            <div
              className="mobile-mode-switcher-banner"
              onClick={() => {
                toggleDeviceMode();
                setIsMoreSheetOpen(false);
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div className="mobile-mode-icon-box">
                  {deviceMode === 'mobile' ? <Monitor style={{ width: '18px', height: '18px' }} /> : <Smartphone style={{ width: '18px', height: '18px' }} />}
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>
                    {deviceMode === 'mobile' ? 'Switch to Desktop / Web App' : 'Switch to Mobile View'}
                  </div>
                  <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>
                    {deviceMode === 'mobile' ? 'Expand to wide dashboard with full sidebar' : 'Compact thumb-friendly layout'}
                  </div>
                </div>
              </div>
              <span className="mode-pill-badge">
                {deviceMode === 'mobile' ? 'Desktop' : 'Mobile'}
              </span>
            </div>

            {/* Sheet Grid Items */}
            <div className="mobile-sheet-grid">
              <button onClick={() => handleNavClick('kanban')} className="mobile-sheet-grid-item">
                <div className="grid-icon-circle" style={{ background: 'rgba(37, 99, 235, 0.12)', color: 'var(--brand-primary)' }}>
                  <Kanban style={{ width: '20px', height: '20px' }} />
                </div>
                <span>Kanban Board</span>
              </button>

              <button onClick={() => handleNavClick('calendar')} className="mobile-sheet-grid-item">
                <div className="grid-icon-circle" style={{ background: 'rgba(2, 132, 199, 0.12)', color: '#0284c7' }}>
                  <Calendar style={{ width: '20px', height: '20px' }} />
                </div>
                <span>Calendar</span>
              </button>

              <button onClick={() => handleNavClick('timeline')} className="mobile-sheet-grid-item">
                <div className="grid-icon-circle" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981' }}>
                  <GanttChartSquare style={{ width: '20px', height: '20px' }} />
                </div>
                <span>Timeline Gantt</span>
              </button>

              <button onClick={() => handleNavClick('leaves')} className="mobile-sheet-grid-item">
                <div className="grid-icon-circle" style={{ background: 'rgba(245, 158, 11, 0.12)', color: '#f59e0b' }}>
                  <CalendarDays style={{ width: '20px', height: '20px' }} />
                </div>
                <span>Leaves</span>
              </button>

              <button onClick={() => handleNavClick('teams')} className="mobile-sheet-grid-item">
                <div className="grid-icon-circle" style={{ background: 'rgba(139, 92, 246, 0.12)', color: '#8b5cf6' }}>
                  <Users style={{ width: '20px', height: '20px' }} />
                </div>
                <span>Org Directory</span>
              </button>

              <button onClick={() => handleNavClick('reports')} className="mobile-sheet-grid-item">
                <div className="grid-icon-circle" style={{ background: 'rgba(244, 63, 94, 0.12)', color: '#f43f5e' }}>
                  <FileBarChart style={{ width: '20px', height: '20px' }} />
                </div>
                <span>Reports & KPIs</span>
              </button>

              <button onClick={() => handleNavClick('automations')} className="mobile-sheet-grid-item">
                <div className="grid-icon-circle" style={{ background: 'rgba(234, 179, 8, 0.12)', color: '#eab308' }}>
                  <Zap style={{ width: '20px', height: '20px' }} />
                </div>
                <span>Automations</span>
              </button>

              <button onClick={() => handleNavClick('workspace')} className="mobile-sheet-grid-item">
                <div className="grid-icon-circle" style={{ background: 'rgba(99, 102, 241, 0.12)', color: '#6366f1' }}>
                  <Layers style={{ width: '20px', height: '20px' }} />
                </div>
                <span>Workspace Hub</span>
              </button>

              <button onClick={() => handleNavClick('settings')} className="mobile-sheet-grid-item">
                <div className="grid-icon-circle" style={{ background: 'rgba(100, 116, 139, 0.12)', color: '#64748b' }}>
                  <Settings style={{ width: '20px', height: '20px' }} />
                </div>
                <span>Settings</span>
              </button>
            </div>

            {/* Bottom Actions: Profile & Logout */}
            <div style={{ display: 'flex', gap: '10px', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
              <button
                onClick={() => {
                  setViewingUserProfile(activeUser?.id);
                  setIsMoreSheetOpen(false);
                }}
                className="btn btn-secondary"
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px' }}
              >
                <User style={{ width: '16px', height: '16px' }} />
                <span>My Profile</span>
              </button>

              <button
                onClick={logout}
                className="btn btn-secondary"
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', color: '#f43f5e' }}
              >
                <LogOut style={{ width: '16px', height: '16px' }} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
