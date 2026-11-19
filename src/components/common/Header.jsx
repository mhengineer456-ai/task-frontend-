import React, { useState, useEffect } from 'react';
import { useTaskContext } from '../../context/TaskContext';
import CommandPalette from './CommandPalette';
import {
  Menu,
  Search,
  Plus,
  Bell,
  Sun,
  Moon,
  Clock,
  Pause,
  Square,
  UserPlus,
  Database,
  X,
  ListTodo,
  Sparkles,
  Palette,
  ChevronRight,
  MessageSquare,
  CheckCircle2,
  Kanban,
  Calendar,
  Layers,
  Smartphone,
  Monitor,
  Bot,
  LayoutGrid
} from 'lucide-react';
import VariantSwitcherPill from './VariantSwitcherPill';

export default function Header({ onOpenNotifications }) {
  const {
    tasks,
    users,
    activeUser,
    activeUserId,
    setActiveUserId,
    panelMode,
    setPanelMode,
    activeView,
    setActiveView,
    setIsRegisterModalOpen,
    theme,
    setTheme,
    accentTheme,
    setAccentTheme,
    setIsCreateModalOpen,
    setIsCreateMenuOpen,
    setSelectedTaskId,
    activeTimer,
    pauseTimer,
    stopTimer,
    notifications,
    setViewingUserProfile,
    isBackendConnected,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    deviceMode,
    setDeviceMode,
    toggleDeviceMode,
    isMobileView,
    appVariant,
    switchToChatbot,
    switchToTaskManagement,
    setIsVariantModalOpen,
    isMDLevel
  } = useTaskContext();

  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);

  // Global Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const formatTimerSeconds = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const timerTask = activeTimer ? tasks.find(t => t.id === activeTimer.taskId) : null;

  const getViewTitle = () => {
    switch (activeView) {
      case 'dashboard': return 'Executive Overview';
      case 'managerPanel': return 'Manager Workspace';
      case 'eaPanel': return 'EA Operations & Follow-Ups';
      case 'employeePanel': return 'Personal Workstation';
      case 'mytasks': return 'My Assigned Tasks';
      case 'alltasks': return 'All Tasks Directory';
      case 'kanban': return 'Workflow Kanban Board';
      case 'calendar': return 'Monthly Schedule Calendar';
      case 'timeline': return 'Gantt Chart & Deadlines';
      case 'approvals': return 'Approvals Queue';
      case 'teams': return 'Org Directory & KPIs';
      case 'leaves': return 'Leave Management';
      case 'chat': return 'Kyara AI Assistant';
      case 'automations': return 'Workflow Automations';
      case 'reports': return 'Analytics & Reports';
      case 'audit': return 'Audit Logs & Trash';
      case 'settings': return 'System Settings';
      default: return 'TaskPulse Pro';
    }
  };

  const accents = [
    { id: 'sapphire', name: 'Royal Sapphire', color: '#2563eb' },
    { id: 'indigo', name: 'Electric Indigo', color: '#4f46e5' },
    { id: 'cyan', name: 'Cyan Ocean', color: '#0284c7' },
    { id: 'emerald', name: 'Emerald Mint', color: '#10b981' },
    { id: 'violet', name: 'Royal Violet', color: '#8b5cf6' }
  ];

  // Do not render the global app header on mobile when inside the chat view (WhatsApp has its own header)
  if ((isMobileView || (typeof window !== 'undefined' && window.innerWidth <= 768)) && activeView === 'chat') {
    return null;
  }

  return (
    <>
      <header className="app-header">
        {isMobileView ? (
          /* ==========================================================================
             DEDICATED SLEEK MOBILE APP BAR (Ultra-clean, native phone aesthetics)
             ========================================================================== */
          <div className="mobile-header-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '6px' }}>
            {/* Left: Avatar & View Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="mobile-avatar-btn"
                title="Toggle Navigation Menu"
                aria-label="Toggle navigation menu"
                style={{ position: 'relative', background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', flexShrink: 0 }}
              >
                <img
                  src={activeUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                  alt={activeUser?.name}
                  style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--brand-primary)', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    bottom: '-1px',
                    right: '-1px',
                    width: '9px',
                    height: '9px',
                    borderRadius: '50%',
                    background: '#10b981',
                    border: '2px solid var(--bg-header)'
                  }}
                  title="Online"
                />
              </button>

              <div style={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
                <div style={{ fontSize: '0.94rem', fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', letterSpacing: '-0.02em' }}>
                  {getViewTitle()}
                </div>
                <div style={{ fontSize: '0.64rem', color: 'var(--text-muted)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  <span>{activeUser?.name || 'User'}</span>
                  <span>•</span>
                  <span>{activeUser?.role || 'Team'}</span>
                  <span style={{ color: isBackendConnected ? '#10b981' : '#f59e0b', fontWeight: 700 }}>
                    ({isBackendConnected ? 'Online' : 'Local'})
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Switch to Web + Search + Notifications + Theme + Menu */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
              {/* Quick 1-Tap Switch to AI Chatbot Variant (MD Level Only) */}
              {isMDLevel && (
                <button
                  type="button"
                  onClick={switchToChatbot}
                  className="btn btn-secondary"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '5px 9px',
                    borderRadius: '10px',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.1) 0%, rgba(37, 99, 235, 0.1) 100%)',
                    border: '1px solid rgba(124, 58, 237, 0.3)',
                    color: '#7c3aed',
                    cursor: 'pointer'
                  }}
                  title="Switch to Complete Kyara AI Chatbot Variant"
                >
                  <img
                    src="/kyara-avatar.png"
                    alt="Kyara"
                    style={{ width: '16px', height: '16px', borderRadius: '50%', objectFit: 'cover' }}
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                  <span>Kyara AI</span>
                </button>
              )}

              {/* App Launcher (9 dots - MD Level Only) */}
              {isMDLevel && (
                <button
                  type="button"
                  onClick={() => setIsVariantModalOpen(true)}
                  className="btn-icon"
                  style={{ padding: '6px', borderRadius: '10px', background: 'var(--bg-input)' }}
                  title="Open Variant Switcher Hub"
                >
                  <LayoutGrid style={{ width: '15px', height: '15px', color: 'var(--brand-primary)' }} />
                </button>
              )}

              {/* Desktop Mode Quick Icon Switcher */}
              <button
                type="button"
                onClick={toggleDeviceMode}
                className="btn-icon"
                style={{ padding: '6px', borderRadius: '10px', background: 'var(--bg-input)' }}
                title="Switch layout: Mobile vs Desktop view"
              >
                <Layers style={{ width: '15px', height: '15px', color: 'var(--brand-primary)' }} />
              </button>

              {/* Fast Search Trigger (Cmd+K) */}
              <button
                type="button"
                onClick={() => setIsCommandPaletteOpen(true)}
                className="btn-icon"
                style={{ padding: '6px', borderRadius: '10px', background: 'var(--bg-input)' }}
                title="Search tasks & commands (Ctrl+K)"
              >
                <Search style={{ width: '15px', height: '15px', color: 'var(--text-primary)' }} />
              </button>

              {/* Notifications */}
              <button
                type="button"
                onClick={onOpenNotifications}
                className="btn-icon"
                style={{ position: 'relative', padding: '6px', borderRadius: '10px', background: 'var(--bg-input)' }}
                title="Notifications"
              >
                <Bell style={{ width: '15px', height: '15px', color: 'var(--text-primary)' }} />
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-2px',
                      right: '-2px',
                      background: '#ef4444',
                      color: '#ffffff',
                      borderRadius: '99px',
                      minWidth: '14px',
                      height: '14px',
                      fontSize: '0.58rem',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 4px rgba(239, 68, 68, 0.4)'
                    }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* 3-Way Mode (Light / Dark / System) */}
              <button
                type="button"
                onClick={() => setTheme(theme === 'light' ? 'dark' : (theme === 'dark' ? 'system' : 'light'))}
                className="btn-icon"
                style={{ padding: '6px', borderRadius: '10px', background: 'var(--bg-input)' }}
                title={`Current Theme: ${theme.toUpperCase()} (Click to toggle Light / Dark / System)`}
              >
                {theme === 'dark' ? (
                  <Moon style={{ width: '15px', height: '15px', color: '#0A84FF' }} />
                ) : theme === 'light' ? (
                  <Sun style={{ width: '15px', height: '15px', color: '#FF9500' }} />
                ) : (
                  <Monitor style={{ width: '15px', height: '15px', color: 'var(--brand-primary)' }} />
                )}
              </button>

              {/* Hamburger drawer button */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="btn-icon"
                style={{ padding: '6px', borderRadius: '10px', background: 'var(--bg-input)' }}
                title="Open Sidebar Navigation"
              >
                <Menu style={{ width: '16px', height: '16px', color: 'var(--brand-primary)' }} />
              </button>
            </div>
          </div>
        ) : (
          /* ==========================================================================
             DESKTOP WEB APP HEADER BAR
             ========================================================================== */
          <>
            {/* Left Section: Mobile Toggle & Command Search Bar */}
            <div className="header-left-group" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flex: 1, minWidth: 0, maxWidth: '540px' }}>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="mobile-menu-toggle"
                title="Toggle Navigation Menu"
                aria-label="Toggle navigation menu"
              >
                <Menu style={{ width: '22px', height: '22px', color: 'var(--brand-primary)' }} />
              </button>

              {/* 9-Dots App Switcher Button (opens Variant Hub modal - MD Level Only) */}
              {isMDLevel && (
                <button
                  type="button"
                  onClick={() => setIsVariantModalOpen(true)}
                  className="app-launcher-btn header-label-desktop"
                  title="App Launcher: View Software Variants (Task Management vs AI Chatbot)"
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-input)',
                    color: 'var(--brand-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    flexShrink: 0
                  }}
                >
                  <LayoutGrid style={{ width: '16px', height: '16px' }} />
                </button>
              )}

              {/* Breadcrumb Navigation on Desktop */}
              <div className="header-breadcrumb header-label-desktop" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                <span style={{ cursor: 'pointer', color: 'var(--text-secondary)', fontWeight: 600 }} onClick={() => setActiveView('dashboard')}>
                  Workspace
                </span>
                <ChevronRight style={{ width: '13px', height: '13px', opacity: 0.5 }} />
                <span style={{ color: 'var(--brand-primary)', fontWeight: 800, background: 'rgba(37, 99, 235, 0.08)', padding: '2px 8px', borderRadius: '6px' }}>
                  {getViewTitle()}
                </span>
              </div>

              {/* Global Command Palette Trigger Bar */}
              <div
                onClick={() => setIsCommandPaletteOpen(true)}
                className="search-container"
                style={{
                  flex: 1,
                  minWidth: 0,
                  cursor: 'pointer'
                }}
                title="Click or press Ctrl+K to open Command Palette"
              >
                <div
                  className="header-search-bar"
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    background: 'var(--bg-input)',
                    borderRadius: '99px',
                    border: '1px solid var(--border-color)',
                    padding: '0.5rem 0.85rem 0.5rem 2.4rem',
                    boxShadow: '0 1px 3px rgba(15, 23, 42, 0.03)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <Search style={{ position: 'absolute', left: '12px', width: '15px', height: '15px', color: 'var(--brand-primary)' }} />
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', userSelect: 'none', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    Search tasks, team members, commands...
                  </span>
                  <span
                    className="header-label-desktop header-search-shortcut"
                    style={{
                      position: 'absolute',
                      right: '10px',
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      padding: '2px 7px',
                      borderRadius: '6px',
                      background: 'var(--bg-hover)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-muted)'
                    }}
                  >
                    ⌘K
                  </span>
                </div>
              </div>
            </div>

            {/* Center Section: App Variant Switcher Tabs (MD Level Only) */}
            {isMDLevel && (
              <div className="header-center-group header-label-desktop" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <VariantSwitcherPill showLauncher={false} />
              </div>
            )}

        {/* Right Section: Actions & Badges */}
        <div className="header-actions-group" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          {/* Active Timer Pill */}
          {activeTimer ? (
            <div
              className="badge badge-brand header-timer-pill"
              style={{
                padding: '4px 10px',
                gap: '6px',
                fontSize: '0.75rem',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid #fecaca',
                color: '#dc2626',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                animation: 'pulse 1.8s infinite'
              }}
            >
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />
              <Clock style={{ width: '13px', height: '13px', color: '#dc2626', flexShrink: 0 }} />
              <span className="header-label-desktop" style={{ fontWeight: 800 }}>{timerTask?.id || activeTimer.taskId}</span>
              <span style={{ fontFamily: 'monospace', fontWeight: 800, background: '#ef4444', color: '#ffffff', padding: '1px 6px', borderRadius: '4px' }}>
                {formatTimerSeconds(activeTimer.elapsedSeconds)}
              </span>
              <button onClick={pauseTimer} title="Pause timer" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}><Pause style={{ width: '13px', height: '13px', color: '#dc2626' }} /></button>
              <button onClick={stopTimer} title="Stop timer" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}><Square style={{ width: '13px', height: '13px', color: '#dc2626' }} /></button>
            </div>
          ) : null}

          {/* Database Live Status Badge */}
          <div
            className="header-db-badge"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '99px',
              background: isBackendConnected ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.08)',
              border: `1px solid ${isBackendConnected ? 'rgba(16, 185, 129, 0.25)' : 'rgba(245, 158, 11, 0.25)'}`,
              fontSize: '0.75rem',
              fontWeight: 700,
              color: isBackendConnected ? '#10b981' : '#f59e0b'
            }}
            title={isBackendConnected ? 'Connected to live MySQL database "taskpulse_db"' : 'Backend offline - Local storage fallback'}
          >
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: isBackendConnected ? '#10b981' : '#f59e0b',
                boxShadow: isBackendConnected ? '0 0 8px #10b981' : 'none',
                flexShrink: 0
              }}
            />
            <Database style={{ width: '13px', height: '13px', flexShrink: 0 }} />
            <span className="header-label-desktop">{isBackendConnected ? 'Live DB' : 'Local'}</span>
          </div>

          {/* Primary Switch to Mobile / Switch to Web App Button */}
          <div className="header-device-mode-switch" title={isMobileView ? "Convert to Desktop Web App" : "Convert to Mobile App"}>
            <button
              type="button"
              onClick={toggleDeviceMode}
              className={`btn-device-mode-toggle ${isMobileView ? 'mobile-active' : 'web-active'}`}
              aria-label={isMobileView ? "Convert to Desktop Web App" : "Convert to Mobile App"}
            >
              <div className="toggle-icon-wrap">
                {isMobileView ? (
                  <Monitor style={{ width: '15px', height: '15px' }} />
                ) : (
                  <Smartphone style={{ width: '15px', height: '15px' }} />
                )}
              </div>
              <span className="toggle-label-text">
                {isMobileView ? 'Convert to Web App' : 'Convert to Mobile App'}
              </span>
              <span className="toggle-current-badge">
                {isMobileView ? '📱 Mobile' : '💻 Web'}
              </span>
            </button>
          </div>

          {/* Complete AI Chatbot Variant Switcher Button (MD Level Only) */}
          {isMDLevel && (
            <button
              type="button"
              onClick={switchToChatbot}
              className="btn btn-secondary header-btn-responsive"
              style={{
                background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.08) 0%, rgba(37, 99, 235, 0.08) 100%)',
                color: '#7c3aed',
                border: '1.5px solid rgba(124, 58, 237, 0.3)',
                boxShadow: '0 1px 3px rgba(124, 58, 237, 0.1)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '12px',
                fontSize: '0.8rem',
                fontWeight: 800,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              title="Launch Complete Kyara AI Chatbot Variant"
            >
              <img
                src="/kyara-avatar.png"
                alt="Kyara AI"
                style={{ width: '20px', height: '20px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #c4b5fd' }}
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
              <span className="header-label-tablet">Kyara AI Chatbot</span>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
            </button>
          )}

          {/* Add Member Button (Admin & Manager) */}
          {(activeUser?.role === 'Admin' || activeUser?.role === 'MD' || activeUser?.role === 'Manager') && (
            <button
              onClick={() => setIsRegisterModalOpen(true)}
              className="btn btn-secondary header-btn-responsive"
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
                boxShadow: '0 1px 3px rgba(15, 23, 42, 0.03)',
                color: 'var(--text-primary)',
                padding: '6px 11px',
                borderRadius: '12px'
              }}
              title="Register new team member or employee"
            >
              <UserPlus style={{ width: '15px', height: '15px', color: 'var(--brand-primary)' }} />
              <span className="header-label-tablet">Add User</span>
            </button>
          )}

          {/* "+ Create" Action Hub Button */}
          <button
            onClick={() => setIsCreateMenuOpen(true)}
            className="btn btn-primary header-btn-responsive"
            style={{
              padding: '6px 14px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.28)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 800
            }}
            title="Create Task, Reminder, Track Time, Doc, Note, or List (Hotkey: C)"
          >
            <Plus style={{ width: '16px', height: '16px', color: '#ffffff' }} />
            <span className="header-label-tablet">Create</span>
          </button>

          {/* Accent Color Palette Customizer */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
              className="btn-icon"
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
                padding: '7px',
                borderRadius: '10px',
                color: 'var(--brand-primary)'
              }}
              title="Customize workspace theme accent"
            >
              <Palette style={{ width: '17px', height: '17px' }} />
            </button>

            {isThemeMenuOpen && (
              <div
                className="glass-panel"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '110%',
                  marginTop: '6px',
                  padding: '10px',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '14px',
                  boxShadow: '0 12px 30px rgba(0, 0, 0, 0.2)',
                  zIndex: 80,
                  minWidth: '160px'
                }}
              >
                <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Theme Accents
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {accents.map(acc => (
                    <button
                      key={acc.id}
                      onClick={() => {
                        setAccentTheme(acc.id);
                        setIsThemeMenuOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '6px 8px',
                        borderRadius: '8px',
                        background: accentTheme === acc.id ? 'var(--bg-hover)' : 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: 'var(--text-primary)'
                      }}
                    >
                      <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: acc.color, border: '2px solid rgba(255,255,255,0.4)', flexShrink: 0 }} />
                      <span style={{ flex: 1 }}>{acc.name}</span>
                      {accentTheme === acc.id && <span style={{ color: acc.color }}>✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Notifications Bell */}
          <button
            onClick={onOpenNotifications}
            className="btn-icon"
            style={{
              position: 'relative',
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-primary)',
              padding: '7px',
              borderRadius: '10px'
            }}
            title="Notifications"
          >
            <Bell style={{ width: '18px', height: '18px' }} />
            {unreadCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  background: '#ef4444',
                  color: '#ffffff',
                  borderRadius: '99px',
                  width: '17px',
                  height: '17px',
                  fontSize: '0.65rem',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 6px rgba(239, 68, 68, 0.4)'
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {/* 3-Way Mode Toggle (Light -> Dark -> System) */}
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : (theme === 'dark' ? 'system' : 'light'))}
            className="btn-icon"
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              padding: '7px',
              borderRadius: '10px'
            }}
            title={`Current Theme: ${theme.toUpperCase()} (Click to toggle Light / Dark / System)`}
          >
            {theme === 'dark' ? (
              <Moon style={{ width: '18px', height: '18px', color: '#0A84FF' }} />
            ) : theme === 'light' ? (
              <Sun style={{ width: '18px', height: '18px', color: '#FF9500' }} />
            ) : (
              <Monitor style={{ width: '18px', height: '18px', color: 'var(--brand-primary)' }} />
            )}
          </button>
        </div>
          </>
        )}
      </header>

      {/* Global Command Palette (Ctrl+K Modal) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
      />
    </>
  );
}
