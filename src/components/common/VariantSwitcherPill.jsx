import React from 'react';
import { useTaskContext } from '../../context/TaskContext';
import { Bot, CheckSquare, Sparkles, LayoutGrid } from 'lucide-react';

export default function VariantSwitcherPill({ size = 'md', showLauncher = true, className = '', style = {} }) {
  const {
    appVariant,
    switchToChatbot,
    switchToTaskManagement,
    setIsVariantModalOpen,
    tasks = [],
    activeUser,
    isMDLevel
  } = useTaskContext();

  if (!isMDLevel) {
    return null;
  }

  const isChatbot = appVariant === 'ai_chatbot';
  const isTaskMgmt = appVariant === 'task_management';

  const myPendingTasksCount = (tasks || []).filter(
    t => t.assigneeId === activeUser?.id && t.status !== 'Completed' && t.status !== 'Approved'
  ).length;

  return (
    <div
      className={`variant-switcher-pill-wrapper ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        ...style
      }}
    >
      {/* 9-Dots App Switcher Button (opens Variant Hub modal) */}
      {showLauncher && (
        <button
          type="button"
          onClick={() => setIsVariantModalOpen(true)}
          className="app-launcher-btn"
          title="App Launcher: View Software Variants (AI Chatbot vs Task Management)"
          aria-label="Open Variant Switcher Hub"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: size === 'sm' ? '30px' : '34px',
            height: size === 'sm' ? '30px' : '34px',
            borderRadius: '10px',
            border: '1px solid var(--border-color)',
            background: 'var(--bg-input)',
            color: 'var(--brand-primary)',
            cursor: 'pointer',
            transition: 'all 0.18s ease',
            padding: 0
          }}
        >
          <LayoutGrid style={{ width: size === 'sm' ? '15px' : '17px', height: size === 'sm' ? '15px' : '17px' }} />
        </button>
      )}

      {/* Segmented Switcher Controls */}
      <div
        className="variant-segmented-track"
        style={{
          display: 'flex',
          alignItems: 'center',
          background: 'var(--bg-input)',
          padding: '3px',
          borderRadius: '12px',
          border: '1px solid var(--border-color)',
          boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.04)',
          position: 'relative'
        }}
      >
        {/* Tab 1: Kyara AI */}
        <button
          type="button"
          onClick={switchToChatbot}
          className={`variant-pill-tab ${isChatbot ? 'active' : ''}`}
          title="Switch to Kyara AI Chatbot"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: size === 'sm' ? '4px 10px' : '6px 14px',
            borderRadius: '9px',
            border: 'none',
            fontSize: size === 'sm' ? '0.74rem' : '0.8rem',
            fontWeight: isChatbot ? 800 : 600,
            cursor: 'pointer',
            transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            background: isChatbot
              ? 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)'
              : 'transparent',
            color: isChatbot ? '#ffffff' : 'var(--text-secondary)',
            boxShadow: isChatbot ? '0 2px 8px rgba(124, 58, 237, 0.35)' : 'none',
            whiteSpace: 'nowrap'
          }}
        >
          <Bot style={{ width: size === 'sm' ? '13px' : '15px', height: size === 'sm' ? '13px' : '15px' }} />
          <span>Kyara AI</span>
          {isChatbot ? (
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: '#4ade80',
                boxShadow: '0 0 6px #4ade80',
                display: 'inline-block'
              }}
            />
          ) : (
            <span
              style={{
                fontSize: '0.62rem',
                fontWeight: 700,
                padding: '1px 5px',
                borderRadius: '6px',
                background: 'rgba(124, 58, 237, 0.1)',
                color: '#7c3aed'
              }}
            >
              AI
            </span>
          )}
        </button>

        {/* Tab 2: Task Management */}
        <button
          type="button"
          onClick={() => switchToTaskManagement()}
          className={`variant-pill-tab ${isTaskMgmt ? 'active' : ''}`}
          title="Switch to Complete Task Management Suite"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: size === 'sm' ? '4px 10px' : '6px 14px',
            borderRadius: '9px',
            border: 'none',
            fontSize: size === 'sm' ? '0.74rem' : '0.8rem',
            fontWeight: isTaskMgmt ? 800 : 600,
            cursor: 'pointer',
            transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            background: isTaskMgmt
              ? 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)'
              : 'transparent',
            color: isTaskMgmt ? '#ffffff' : 'var(--text-secondary)',
            boxShadow: isTaskMgmt ? '0 2px 8px rgba(37, 99, 235, 0.35)' : 'none',
            whiteSpace: 'nowrap'
          }}
        >
          <CheckSquare style={{ width: size === 'sm' ? '13px' : '15px', height: size === 'sm' ? '13px' : '15px' }} />
          <span>Task Management</span>
          {isTaskMgmt ? (
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: '#38bdf8',
                boxShadow: '0 0 6px #38bdf8',
                display: 'inline-block'
              }}
            />
          ) : myPendingTasksCount > 0 ? (
            <span
              style={{
                fontSize: '0.62rem',
                fontWeight: 800,
                padding: '1px 5px',
                borderRadius: '6px',
                background: 'rgba(37, 99, 235, 0.1)',
                color: '#2563eb'
              }}
            >
              {myPendingTasksCount}
            </span>
          ) : null}
        </button>
      </div>
    </div>
  );
}

