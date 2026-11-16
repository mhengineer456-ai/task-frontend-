import React, { useState } from 'react';
import { useTaskContext } from '../../context/TaskContext';
import VariantSwitcherPill from '../common/VariantSwitcherPill';
import {
  Sparkles,
  Bot,
  CheckSquare,
  ArrowRight,
  Bell,
  Sun,
  Moon,
  Monitor,
  Smartphone,
  Layers,
  Database,
  LayoutGrid
} from 'lucide-react';

export default function ChatbotHeader({ onOpenNotifications }) {
  const {
    activeUser,
    switchToTaskManagement,
    setIsVariantModalOpen,
    theme,
    setTheme,
    notifications,
    isBackendConnected,
    isMobileView,
    toggleDeviceMode,
    setViewingUserProfile
  } = useTaskContext();

  const unreadCount = (notifications || []).filter(n => !n.read).length;

  return (
    <header
      className="chatbot-app-header"
      style={{
        height: '64px',
        borderBottom: '1px solid var(--border-color)',
        background: 'var(--bg-header)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1.25rem',
        zIndex: 50,
        flexShrink: 0
      }}
    >
      {/* ======================================================================
         MOBILE VIEW HEADER FOR AI CHATBOT
         ====================================================================== */}
      {isMobileView ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '8px' }}>
          {/* Left: User Avatar & Chatbot Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
            <button
              type="button"
              onClick={() => setViewingUserProfile(activeUser?.id)}
              style={{ position: 'relative', background: 'none', border: 'none', padding: 0, cursor: 'pointer', flexShrink: 0 }}
              title="View profile"
            >
              <img
                src={activeUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                alt={activeUser?.name}
                style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #7c3aed' }}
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
                  border: '2px solid var(--bg-card)'
                }}
              />
            </button>

            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Sparkles style={{ width: '14px', height: '14px', color: '#7c3aed', flexShrink: 0 }} />
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>PulseBot AI</span>
              </div>
              <div style={{ fontSize: '0.65rem', color: '#7c3aed', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                <span>AI Chatbot Variant</span>
              </div>
            </div>
          </div>

          {/* Right: Switch to Task Management + App Launcher + Notifications */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            {/* Quick 1-Tap Jump to Task Management */}
            <button
              type="button"
              onClick={() => switchToTaskManagement()}
              className="btn btn-secondary"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '5px 10px',
                borderRadius: '10px',
                fontSize: '0.72rem',
                fontWeight: 800,
                background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.1) 0%, rgba(2, 132, 199, 0.1) 100%)',
                border: '1px solid rgba(37, 99, 235, 0.3)',
                color: '#2563eb',
                cursor: 'pointer'
              }}
              title="Switch to Task Management Suite"
            >
              <CheckSquare style={{ width: '13px', height: '13px' }} />
              <span>Tasks</span>
              <ArrowRight style={{ width: '11px', height: '11px' }} />
            </button>

            {/* App Launcher (9 dots) */}
            <button
              type="button"
              onClick={() => setIsVariantModalOpen(true)}
              className="btn-icon"
              style={{ padding: '6px', borderRadius: '10px', background: 'var(--bg-input)' }}
              title="Open Variant Switcher Hub"
            >
              <LayoutGrid style={{ width: '15px', height: '15px', color: '#7c3aed' }} />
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
                    justifyContent: 'center'
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>
      ) : (
        /* ======================================================================
           DESKTOP VIEW HEADER FOR AI CHATBOT
           ====================================================================== */
        <>
          {/* Left: App Launcher & Chatbot Brand Identity */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            {/* 9-Dots App Switcher Button */}
            <button
              type="button"
              onClick={() => setIsVariantModalOpen(true)}
              className="app-launcher-btn"
              title="Open Variant Hub (AI Chatbot vs Task Management)"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-input)',
                color: '#7c3aed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <LayoutGrid style={{ width: '17px', height: '17px' }} />
            </button>

            {/* Brand Logo & Name */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  boxShadow: '0 4px 14px rgba(124, 58, 237, 0.35)'
                }}
              >
                <Bot style={{ width: '20px', height: '20px' }} />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <h1 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.02em' }}>
                    PulseBot AI<span style={{ color: '#7c3aed' }}>.Chatbot</span>
                  </h1>
                  <span
                    style={{
                      fontSize: '0.62rem',
                      fontWeight: 800,
                      padding: '2px 7px',
                      borderRadius: '99px',
                      background: 'rgba(124, 58, 237, 0.12)',
                      border: '1px solid rgba(124, 58, 237, 0.25)',
                      color: '#7c3aed'
                    }}
                  >
                    AI Variant
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                  <span>Enterprise Conversational AI & Messenger</span>
                </div>
              </div>
            </div>
          </div>

          {/* Center: Top Segmented Variant Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <VariantSwitcherPill showLauncher={false} />
          </div>

          {/* Right: Actions, Quick Task Management Launch Button & Profile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {/* Prominent "Open Task Management" Action Button */}
            <button
              type="button"
              onClick={() => switchToTaskManagement()}
              className="btn btn-primary"
              style={{
                background: 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)',
                color: '#ffffff',
                border: 'none',
                boxShadow: '0 4px 14px rgba(37, 99, 235, 0.28)',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                padding: '7px 14px',
                borderRadius: '12px',
                fontSize: '0.82rem',
                fontWeight: 800,
                cursor: 'pointer',
                transition: 'all 0.18s ease'
              }}
              title="Launch Task Management Suite (Kanban, Sprints, Approvals, Timeline)"
            >
              <CheckSquare style={{ width: '15px', height: '15px' }} />
              <span>Open Task Management</span>
              <ArrowRight style={{ width: '14px', height: '14px', opacity: 0.9 }} />
            </button>

            {/* Live DB Status Pill */}
            <div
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
              title={isBackendConnected ? 'Live MySQL Database Connected' : 'Local Fallback'}
            >
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: isBackendConnected ? '#10b981' : '#f59e0b',
                  boxShadow: isBackendConnected ? '0 0 6px #10b981' : 'none'
                }}
              />
              <Database style={{ width: '13px', height: '13px' }} />
              <span>{isBackendConnected ? 'Live DB' : 'Local'}</span>
            </div>

            {/* Device Mode Toggle */}
            <button
              type="button"
              onClick={toggleDeviceMode}
              className="btn-icon"
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
                padding: '7px',
                borderRadius: '10px'
              }}
              title={isMobileView ? 'Switch to Desktop Web Layout' : 'Switch to Mobile App Layout'}
            >
              {isMobileView ? (
                <Monitor style={{ width: '17px', height: '17px', color: 'var(--brand-primary)' }} />
              ) : (
                <Smartphone style={{ width: '17px', height: '17px', color: 'var(--brand-primary)' }} />
              )}
            </button>

            {/* Notifications Bell */}
            <button
              type="button"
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
              <Bell style={{ width: '17px', height: '17px' }} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-3px',
                    right: '-3px',
                    background: '#ef4444',
                    color: '#ffffff',
                    borderRadius: '99px',
                    width: '16px',
                    height: '16px',
                    fontSize: '0.62rem',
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

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : (theme === 'dark' ? 'system' : 'light'))}
              className="btn-icon"
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
                padding: '7px',
                borderRadius: '10px'
              }}
              title={`Theme: ${theme.toUpperCase()} (Click to toggle)`}
            >
              {theme === 'dark' ? (
                <Moon style={{ width: '17px', height: '17px', color: '#a78bfa' }} />
              ) : theme === 'light' ? (
                <Sun style={{ width: '17px', height: '17px', color: '#f59e0b' }} />
              ) : (
                <Monitor style={{ width: '17px', height: '17px', color: 'var(--brand-primary)' }} />
              )}
            </button>

            {/* User Avatar */}
            <div
              onClick={() => setViewingUserProfile(activeUser?.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 8px 4px 4px',
                borderRadius: '12px',
                background: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
                cursor: 'pointer'
              }}
              title={`${activeUser?.name} (${activeUser?.role})`}
            >
              <img
                src={activeUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                alt={activeUser?.name}
                style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-primary)', maxWidth: '100px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {activeUser?.name?.split(' ')[0] || 'User'}
              </span>
            </div>
          </div>
        </>
      )}
    </header>
  );
}

