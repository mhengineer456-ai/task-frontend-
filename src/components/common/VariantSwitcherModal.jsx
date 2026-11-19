import React, { useState, useEffect } from 'react';
import { useTaskContext } from '../../context/TaskContext';
import {
  Bot,
  CheckSquare,
  Sparkles,
  Layers,
  ArrowRight,
  Check,
  X,
  Zap,
  MessageSquare,
  PhoneCall,
  Clock,
  Calendar,
  Users,
  ShieldCheck,
  FileSpreadsheet,
  Kanban
} from 'lucide-react';

export default function VariantSwitcherModal({ isOpen, onClose }) {
  const {
    appVariant,
    switchToDesktopAssistant,
    switchToChatbot,
    switchToTaskManagement,
    tasks = [],
    activeUser,
    isMDLevel
  } = useTaskContext();

  const [defaultVariant, setDefaultVariant] = useState(() => {
    try {
      return localStorage.getItem('taskpulse_default_variant') || 'task_management';
    } catch (e) {
      return 'task_management';
    }
  });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !isMDLevel) return null;

  const handleSelectDesktopAssistant = () => {
    if (typeof switchToDesktopAssistant === 'function') {
      switchToDesktopAssistant();
    }
    onClose();
  };

  const handleSelectChatbot = () => {
    switchToChatbot();
    onClose();
  };

  const handleSelectTaskManagement = () => {
    switchToTaskManagement();
    onClose();
  };

  const handleSetDefault = (variant) => {
    setDefaultVariant(variant);
    try {
      localStorage.setItem('taskpulse_default_variant', variant);
      localStorage.setItem('taskpulse_app_variant', variant);
    } catch (e) {}
  };

  const isDesktopActive = appVariant === 'desktop_assistant';
  const isChatbotActive = appVariant === 'ai_chatbot';
  const isTaskMgmtActive = appVariant === 'task_management';

  const pendingTasks = (tasks || []).filter(
    t => t.assigneeId === activeUser?.id && t.status !== 'Completed' && t.status !== 'Approved'
  ).length;

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10000,
        padding: '1rem',
        animation: 'fadeIn 0.2s ease-out'
      }}
    >
      <div
        className="modal-content glass-panel"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '860px',
          maxHeight: '92vh',
          overflowY: 'auto',
          borderRadius: '24px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          padding: '2rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
          position: 'relative'
        }}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            border: '1px solid var(--border-color)',
            background: 'var(--bg-input)',
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          title="Close modal (Esc)"
          aria-label="Close"
        >
          <X style={{ width: '18px', height: '18px' }} />
        </button>

        {/* Modal Header */}
        <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '99px',
              background: 'rgba(37, 99, 235, 0.08)',
              border: '1px solid rgba(37, 99, 235, 0.2)',
              color: 'var(--brand-primary)',
              fontSize: '0.75rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              marginBottom: '0.75rem'
            }}
          >
            <Layers style={{ width: '13px', height: '13px' }} />
            Application Variants
          </div>
          <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.025em', margin: '0 0 0.5rem 0' }}>
            Choose Your Workspace Variant
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
            TaskPulse is divided into two specialized standalone environments. Switch instantly between your Complete AI Chatbot and Task Management suite.
          </p>
        </div>

        {/* Cards Grid: 2 Separate Variants */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '1.25rem',
            marginTop: '0.5rem'
          }}
        >
          {/* ==============================================================
             VARIANT 1: COMPLETE AI CHATBOT
             ============================================================== */}
          <div
            onClick={handleSelectChatbot}
            style={{
              borderRadius: '20px',
              border: isChatbotActive ? '2.5px solid #7c3aed' : '1px solid var(--border-color)',
              background: isChatbotActive
                ? 'linear-gradient(180deg, rgba(124, 58, 237, 0.06) 0%, var(--bg-card) 100%)'
                : 'var(--bg-input)',
              boxShadow: isChatbotActive
                ? '0 12px 30px -4px rgba(124, 58, 237, 0.2)'
                : 'var(--shadow-card)',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
              position: 'relative'
            }}
            className="variant-card"
          >
            {/* Top Badge */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.1rem' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '14px',
                  background: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  boxShadow: '0 6px 16px rgba(124, 58, 237, 0.35)'
                }}
              >
                <Bot style={{ width: '24px', height: '24px' }} />
              </div>

              {isChatbotActive ? (
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '4px 10px',
                    borderRadius: '99px',
                    background: 'rgba(124, 58, 237, 0.15)',
                    border: '1px solid rgba(124, 58, 237, 0.3)',
                    color: '#7c3aed',
                    fontSize: '0.72rem',
                    fontWeight: 800
                  }}
                >
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#7c3aed' }} />
                  Currently Active
                </span>
              ) : (
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: '99px',
                    background: 'rgba(124, 58, 237, 0.1)',
                    color: '#7c3aed',
                    fontSize: '0.72rem',
                    fontWeight: 700
                  }}
                >
                  Live AI Engine
                </span>
              )}
            </div>

            {/* Title & Tagline */}
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.4rem 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Kyara AI Chatbot</span>
              <Sparkles style={{ width: '16px', height: '16px', color: '#7c3aed' }} />
            </h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.45, margin: '0 0 1.25rem 0' }}>
              Your dedicated conversational AI copilot and team messenger with live business intelligence.
            </p>

            {/* Feature List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.5rem', flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                <Check style={{ width: '15px', height: '15px', color: '#7c3aed', marginTop: '2px', flexShrink: 0 }} />
                <span><strong>Kyara AI:</strong> Instant natural answers & task automation</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                <Check style={{ width: '15px', height: '15px', color: '#7c3aed', marginTop: '2px', flexShrink: 0 }} />
                <span><strong>Omnichannel Chat:</strong> Department channels & direct 1-on-1s</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                <Check style={{ width: '15px', height: '15px', color: '#7c3aed', marginTop: '2px', flexShrink: 0 }} />
                <span><strong>Voice & Audio Calling:</strong> Voice notes with waveforms & WebRTC calls</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                <Check style={{ width: '15px', height: '15px', color: '#7c3aed', marginTop: '2px', flexShrink: 0 }} />
                <span><strong>Live Stock & PDF Reports:</strong> Fabric & accessory lookups</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                <Check style={{ width: '15px', height: '15px', color: '#7c3aed', marginTop: '2px', flexShrink: 0 }} />
                <span><strong>Status Stories:</strong> 24h photo & text team broadcast updates</span>
              </div>
            </div>

            {/* CTA Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSelectChatbot();
              }}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                border: isChatbotActive ? 'none' : '1.5px solid #7c3aed',
                background: isChatbotActive
                  ? 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)'
                  : 'var(--bg-card)',
                color: isChatbotActive ? '#ffffff' : '#7c3aed',
                boxShadow: isChatbotActive
                  ? '0 4px 14px rgba(124, 58, 237, 0.35)'
                  : '0 2px 6px rgba(0,0,0,0.06)',
                fontSize: '0.85rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.18s ease'
              }}
            >
              <span>{isChatbotActive ? 'Currently In AI Chatbot' : 'Open Complete AI Chatbot'}</span>
              <ArrowRight style={{ width: '16px', height: '16px' }} />
            </button>
          </div>

          {/* ==============================================================
             VARIANT 2: TASK MANAGEMENT SUITE
             ============================================================== */}
          <div
            onClick={handleSelectTaskManagement}
            style={{
              borderRadius: '20px',
              border: isTaskMgmtActive ? '2.5px solid #2563eb' : '1px solid var(--border-color)',
              background: isTaskMgmtActive
                ? 'linear-gradient(180deg, rgba(37, 99, 235, 0.06) 0%, var(--bg-card) 100%)'
                : 'var(--bg-input)',
              boxShadow: isTaskMgmtActive
                ? '0 12px 30px -4px rgba(37, 99, 235, 0.2)'
                : 'var(--shadow-card)',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
              position: 'relative'
            }}
            className="variant-card"
          >
            {/* Top Badge */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.1rem' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '14px',
                  background: 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  boxShadow: '0 6px 16px rgba(37, 99, 235, 0.35)'
                }}
              >
                <CheckSquare style={{ width: '24px', height: '24px' }} />
              </div>

              {isTaskMgmtActive ? (
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '4px 10px',
                    borderRadius: '99px',
                    background: 'rgba(37, 99, 235, 0.15)',
                    border: '1px solid rgba(37, 99, 235, 0.3)',
                    color: '#2563eb',
                    fontSize: '0.72rem',
                    fontWeight: 800
                  }}
                >
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#2563eb' }} />
                  Currently Active
                </span>
              ) : (
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: '99px',
                    background: 'rgba(37, 99, 235, 0.1)',
                    color: '#2563eb',
                    fontSize: '0.72rem',
                    fontWeight: 700
                  }}
                >
                  {pendingTasks > 0 ? `${pendingTasks} Tasks Pending` : 'Full Operations Suite'}
                </span>
              )}
            </div>

            {/* Title & Tagline */}
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.4rem 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Task Management Suite</span>
              <Kanban style={{ width: '16px', height: '16px', color: '#2563eb' }} />
            </h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.45, margin: '0 0 1.25rem 0' }}>
              Comprehensive project management, Kanban workflows, Gantt timelines, approvals and team workloads.
            </p>

            {/* Feature List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.5rem', flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                <Check style={{ width: '15px', height: '15px', color: '#2563eb', marginTop: '2px', flexShrink: 0 }} />
                <span><strong>Role Dashboards:</strong> Admin, MD, Manager, EA & Employee</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                <Check style={{ width: '15px', height: '15px', color: '#2563eb', marginTop: '2px', flexShrink: 0 }} />
                <span><strong>Multi-View Tracking:</strong> Kanban, Gantt, Calendar & Directory</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                <Check style={{ width: '15px', height: '15px', color: '#2563eb', marginTop: '2px', flexShrink: 0 }} />
                <span><strong>Timers & Time Tracking:</strong> Live stopwatches & billable hours</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                <Check style={{ width: '15px', height: '15px', color: '#2563eb', marginTop: '2px', flexShrink: 0 }} />
                <span><strong>Approvals & Teams:</strong> Workload KPIs & leave management</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                <Check style={{ width: '15px', height: '15px', color: '#2563eb', marginTop: '2px', flexShrink: 0 }} />
                <span><strong>Workspace Hub:</strong> Docs, Notes, Lists & Reminders</span>
              </div>
            </div>

            {/* CTA Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSelectTaskManagement();
              }}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                border: isTaskMgmtActive ? 'none' : '1.5px solid #2563eb',
                background: isTaskMgmtActive
                  ? 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)'
                  : 'var(--bg-card)',
                color: isTaskMgmtActive ? '#ffffff' : '#2563eb',
                boxShadow: isTaskMgmtActive
                  ? '0 4px 14px rgba(37, 99, 235, 0.35)'
                  : '0 2px 6px rgba(0,0,0,0.06)',
                fontSize: '0.85rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.18s ease'
              }}
            >
              <span>{isTaskMgmtActive ? 'Currently In Task Management' : 'Open Task Management Suite'}</span>
              <ArrowRight style={{ width: '16px', height: '16px' }} />
            </button>
          </div>

          {/* ==============================================================
             VARIANT 3: ULTRA-REALISTIC 3D DIGITAL HUMAN (DESKTOP MODE)
             ============================================================== */}
          <div
            onClick={handleSelectDesktopAssistant}
            style={{
              borderRadius: '20px',
              border: isDesktopActive ? '2.5px solid #00E5FF' : '1px solid var(--border-color)',
              background: isDesktopActive
                ? 'linear-gradient(180deg, rgba(0, 229, 255, 0.08) 0%, var(--bg-card) 100%)'
                : 'var(--bg-input)',
              boxShadow: isDesktopActive
                ? '0 12px 30px -4px rgba(0, 229, 255, 0.25)'
                : 'var(--shadow-card)',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
              position: 'relative'
            }}
            className="variant-card"
          >
            {/* Top Badge */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.1rem' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '14px',
                  background: 'linear-gradient(135deg, #0284c7 0%, #00E5FF 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  boxShadow: '0 6px 16px rgba(0, 229, 255, 0.35)'
                }}
              >
                <Sparkles style={{ width: '24px', height: '24px' }} />
              </div>

              {isDesktopActive ? (
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '4px 10px',
                    borderRadius: '99px',
                    background: 'rgba(0, 229, 255, 0.15)',
                    border: '1px solid rgba(0, 229, 255, 0.3)',
                    color: '#0284c7',
                    fontSize: '0.72rem',
                    fontWeight: 800
                  }}
                >
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#00E5FF' }} />
                  Currently Active
                </span>
              ) : (
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: '99px',
                    background: 'rgba(0, 229, 255, 0.1)',
                    color: '#0284c7',
                    fontSize: '0.72rem',
                    fontWeight: 700
                  }}
                >
                  3D Digital Human
                </span>
              )}
            </div>

            {/* Title & Description */}
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.4rem 0' }}>
              3D Digital Human Assistant
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: '0 0 1.25rem 0', flex: 1 }}>
              Full-body 3D female avatar (Kyara) with real-time speech synthesis (English + Hindi/Hinglish), 13-viseme lip-sync, gestures, and integrated GPU acceleration.
            </p>

            {/* Feature Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '1.25rem' }}>
              <span style={{ fontSize: '0.72rem', padding: '3px 8px', borderRadius: '6px', background: 'rgba(0, 229, 255, 0.08)', color: '#0284c7', fontWeight: 600 }}>
                • 3D Full-Body Mesh
              </span>
              <span style={{ fontSize: '0.72rem', padding: '3px 8px', borderRadius: '6px', background: 'rgba(0, 229, 255, 0.08)', color: '#0284c7', fontWeight: 600 }}>
                • English + Hindi/Hinglish Voice
              </span>
              <span style={{ fontSize: '0.72rem', padding: '3px 8px', borderRadius: '6px', background: 'rgba(0, 229, 255, 0.08)', color: '#0284c7', fontWeight: 600 }}>
                • Dynamic Lip-Sync & Eye Gaze
              </span>
              <span style={{ fontSize: '0.72rem', padding: '3px 8px', borderRadius: '6px', background: 'rgba(0, 229, 255, 0.08)', color: '#0284c7', fontWeight: 600 }}>
                • Integrated GPU (60 FPS)
              </span>
            </div>

            {/* Action Launch Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSelectDesktopAssistant();
              }}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                border: isDesktopActive ? 'none' : '1.5px solid #00E5FF',
                background: isDesktopActive
                  ? 'linear-gradient(135deg, #0284c7 0%, #00E5FF 100%)'
                  : 'var(--bg-card)',
                color: isDesktopActive ? '#ffffff' : '#0284c7',
                boxShadow: isDesktopActive
                  ? '0 4px 14px rgba(0, 229, 255, 0.35)'
                  : '0 2px 6px rgba(0,0,0,0.06)',
                fontSize: '0.85rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.18s ease'
              }}
            >
              <span>{isDesktopActive ? 'Currently In 3D Desktop Mode' : 'Open 3D Digital Human Assistant'}</span>
              <ArrowRight style={{ width: '16px', height: '16px' }} />
            </button>
          </div>
        </div>

        {/* Modal Footer: Default Variant Preference */}
        <div
          style={{
            paddingTop: '1rem',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '0.8rem',
            color: 'var(--text-muted)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontWeight: 600 }}>Default startup variant:</span>
            <div style={{ display: 'inline-flex', background: 'var(--bg-input)', padding: '2px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <button
                type="button"
                onClick={() => handleSetDefault('desktop_assistant')}
                style={{
                  padding: '3px 8px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '0.72rem',
                  fontWeight: defaultVariant === 'desktop_assistant' ? 800 : 600,
                  background: defaultVariant === 'desktop_assistant' ? '#0284c7' : 'transparent',
                  color: defaultVariant === 'desktop_assistant' ? '#ffffff' : 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                3D Digital Human
              </button>
              <button
                type="button"
                onClick={() => handleSetDefault('ai_chatbot')}
                style={{
                  padding: '3px 8px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '0.72rem',
                  fontWeight: defaultVariant === 'ai_chatbot' ? 800 : 600,
                  background: defaultVariant === 'ai_chatbot' ? '#7c3aed' : 'transparent',
                  color: defaultVariant === 'ai_chatbot' ? '#ffffff' : 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                AI Chatbot
              </button>
              <button
                type="button"
                onClick={() => handleSetDefault('task_management')}
                style={{
                  padding: '3px 8px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '0.72rem',
                  fontWeight: defaultVariant === 'task_management' ? 800 : 600,
                  background: defaultVariant === 'task_management' ? '#2563eb' : 'transparent',
                  color: defaultVariant === 'task_management' ? '#ffffff' : 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                Task Management
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem' }}>
            <span>Tip: Switch anytime using top bar or</span>
            <kbd style={{ background: 'var(--bg-input)', padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--border-color)', fontFamily: 'monospace', fontWeight: 800 }}>Ctrl+K</kbd>
          </div>
        </div>
      </div>
    </div>
  );
}
