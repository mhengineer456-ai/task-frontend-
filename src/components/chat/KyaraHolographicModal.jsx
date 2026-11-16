import React, { useState, useEffect } from 'react';
import { useTaskContext } from '../../context/TaskContext';
import {
  X,
  MessageSquare,
  Zap,
  Lightbulb,
  Settings,
  Send,
  Sparkles,
  ArrowRight,
  Bot,
  CheckSquare,
  Cpu
} from 'lucide-react';

export const KYARA_IMAGE = '/kyara-avatar.jpg';

export default function KyaraHolographicModal({ isOpen, onClose, onSelectAction }) {
  const {
    activeUser,
    sendChatMessage,
    activeChannelId = 'chan-ai',
    switchToTaskManagement
  } = useTaskContext();

  const [customQuery, setCustomQuery] = useState('');
  const [activeSubMenu, setActiveSubMenu] = useState(null); // null | 'support' | 'info' | 'options'

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAction = (actionType, promptText = '') => {
    if (onSelectAction) {
      onSelectAction(actionType, promptText);
    }

    if (actionType === 'ask') {
      onClose();
    } else if (actionType === 'support') {
      if (typeof sendChatMessage === 'function') {
        sendChatMessage(activeChannelId || 'chan-ai', 'I need support with system operations and task workflows.', null, null, null, false);
      }
      onClose();
    } else if (actionType === 'info') {
      if (typeof sendChatMessage === 'function') {
        sendChatMessage(activeChannelId || 'chan-ai', 'Can you give me a summary of current production lots, fabric stock, and pending tasks?', null, null, null, false);
      }
      onClose();
    } else if (actionType === 'tasks') {
      switchToTaskManagement();
      onClose();
    }
  };

  const handleSendQuery = (e) => {
    e.preventDefault();
    const q = customQuery.trim();
    if (!q) return;

    if (typeof sendChatMessage === 'function') {
      sendChatMessage(activeChannelId || 'chan-ai', q, null, null, null, false);
    }
    setCustomQuery('');
    onClose();
  };

  return (
    <div
      className="kyara-modal-backdrop"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(2, 6, 23, 0.82)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10000,
        padding: '1.25rem',
        animation: 'fadeIn 0.22s ease-out'
      }}
    >
      {/* ======================================================================
         MAIN HOLOGRAPHIC MODAL CONTAINER (MATCHING EXACT UPLOADED IMAGE)
         ====================================================================== */}
      <div
        className="kyara-holographic-window"
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '780px',
          aspectRatio: '1 / 1',
          maxHeight: '92vh',
          borderRadius: '30px',
          overflow: 'hidden',
          backgroundImage: `url(${KYARA_IMAGE})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          boxShadow: '0 0 60px rgba(14, 165, 233, 0.4), 0 25px 60px rgba(0, 0, 0, 0.85)',
          border: '1.5px solid rgba(56, 189, 248, 0.65)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '24px 28px',
          boxSizing: 'border-box'
        }}
      >
        {/* Soft Vignette Overlay for Crisp Text Readability on Right Side */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 75% 45%, rgba(10, 25, 47, 0.35) 0%, rgba(2, 6, 23, 0.1) 60%, rgba(2, 6, 23, 0.3) 100%)',
            pointerEvents: 'none'
          }}
        />

        {/* ==============================================================
           TOP HEADER ROW: AI CHIP LOGO & CLOSE BUTTON
           ============================================================== */}
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%'
          }}
        >
          {/* Top-Left Glowing Cyan AI Microchip Badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '10px',
              background: 'rgba(10, 25, 47, 0.6)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(56, 189, 248, 0.7)',
              boxShadow: '0 0 15px rgba(56, 189, 248, 0.35)',
              color: '#38BDF8',
              fontSize: '0.78rem',
              fontWeight: 800,
              letterSpacing: '0.08em'
            }}
          >
            <Cpu style={{ width: '15px', height: '15px' }} />
            <span>AI</span>
          </div>

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              background: 'rgba(15, 23, 42, 0.65)',
              backdropFilter: 'blur(10px)',
              border: '1.5px solid rgba(56, 189, 248, 0.5)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 0 16px rgba(56, 189, 248, 0.3)',
              transition: 'all 0.18s ease'
            }}
            title="Close modal (Esc)"
          >
            <X style={{ width: '18px', height: '18px' }} />
          </button>
        </div>

        {/* ==============================================================
           RIGHT FLOATING HOLOGRAPHIC SPEECH BUBBLE & 4 ACTION PILLS
           ============================================================== */}
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            alignSelf: 'flex-end',
            width: '48%',
            maxWidth: '350px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            marginTop: 'auto',
            marginBottom: 'auto'
          }}
        >
          {/* Holographic Speech Bubble */}
          <div
            style={{
              position: 'relative',
              background: 'rgba(12, 28, 54, 0.62)',
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              border: '1.5px solid rgba(56, 189, 248, 0.65)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5), inset 0 0 20px rgba(56, 189, 248, 0.2)',
              borderRadius: '20px',
              padding: '16px 20px',
              color: '#FFFFFF'
            }}
          >
            {/* Bubble Tail pointing to Kyara on Left */}
            <div
              style={{
                position: 'absolute',
                left: '-10px',
                top: '28px',
                width: 0,
                height: 0,
                borderTop: '8px solid transparent',
                borderBottom: '8px solid transparent',
                borderRight: '10px solid rgba(56, 189, 248, 0.65)'
              }}
            />

            <h3
              style={{
                fontSize: '1.45rem',
                fontWeight: 800,
                color: '#FFFFFF',
                margin: '0 0 6px 0',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                letterSpacing: '-0.02em',
                textShadow: '0 2px 10px rgba(0,0,0,0.5)'
              }}
            >
              <span>Hello!</span>
              <span style={{ fontSize: '1.35rem' }}>👋</span>
            </h3>

            <p
              style={{
                fontSize: '0.94rem',
                fontWeight: 600,
                color: 'rgba(240, 249, 255, 0.95)',
                margin: '0 0 3px 0',
                lineHeight: 1.35,
                textShadow: '0 1px 4px rgba(0,0,0,0.4)'
              }}
            >
              I'm your AI Assistant.
            </p>
            <p
              style={{
                fontSize: '0.94rem',
                fontWeight: 600,
                color: 'rgba(240, 249, 255, 0.95)',
                margin: 0,
                lineHeight: 1.35,
                textShadow: '0 1px 4px rgba(0,0,0,0.4)'
              }}
            >
              How can I help you today?
            </p>
          </div>

          {/* 4 Interactive Glassmorphic Action Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {/* Action 1: Ask a Question */}
            <button
              type="button"
              onClick={() => handleAction('ask')}
              className="kyara-holo-btn"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '11px 18px',
                borderRadius: '99px',
                background: 'rgba(10, 25, 47, 0.65)',
                backdropFilter: 'blur(12px)',
                border: '1.5px solid rgba(56, 189, 248, 0.55)',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.25), inset 0 0 10px rgba(56, 189, 248, 0.1)',
                color: '#FFFFFF',
                fontSize: '0.88rem',
                fontWeight: 700,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              <MessageSquare style={{ width: '16px', height: '16px', color: '#38BDF8', flexShrink: 0 }} />
              <span style={{ flex: 1 }}>Ask a Question</span>
            </button>

            {/* Action 2: Get Support */}
            <button
              type="button"
              onClick={() => handleAction('support')}
              className="kyara-holo-btn"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '11px 18px',
                borderRadius: '99px',
                background: 'rgba(10, 25, 47, 0.65)',
                backdropFilter: 'blur(12px)',
                border: '1.5px solid rgba(56, 189, 248, 0.55)',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.25), inset 0 0 10px rgba(56, 189, 248, 0.1)',
                color: '#FFFFFF',
                fontSize: '0.88rem',
                fontWeight: 700,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              <Zap style={{ width: '16px', height: '16px', color: '#38BDF8', flexShrink: 0 }} />
              <span style={{ flex: 1 }}>Get Support</span>
            </button>

            {/* Action 3: Find Information */}
            <button
              type="button"
              onClick={() => handleAction('info')}
              className="kyara-holo-btn"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '11px 18px',
                borderRadius: '99px',
                background: 'rgba(10, 25, 47, 0.65)',
                backdropFilter: 'blur(12px)',
                border: '1.5px solid rgba(56, 189, 248, 0.55)',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.25), inset 0 0 10px rgba(56, 189, 248, 0.1)',
                color: '#FFFFFF',
                fontSize: '0.88rem',
                fontWeight: 700,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              <Lightbulb style={{ width: '16px', height: '16px', color: '#38BDF8', flexShrink: 0 }} />
              <span style={{ flex: 1 }}>Find Information</span>
            </button>

            {/* Action 4: More Options... */}
            <button
              type="button"
              onClick={() => setActiveSubMenu(activeSubMenu === 'options' ? null : 'options')}
              className="kyara-holo-btn"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '11px 18px',
                borderRadius: '99px',
                background: 'rgba(10, 25, 47, 0.65)',
                backdropFilter: 'blur(12px)',
                border: '1.5px solid rgba(56, 189, 248, 0.55)',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.25), inset 0 0 10px rgba(56, 189, 248, 0.1)',
                color: '#FFFFFF',
                fontSize: '0.88rem',
                fontWeight: 700,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              <Settings style={{ width: '16px', height: '16px', color: '#38BDF8', flexShrink: 0 }} />
              <span style={{ flex: 1 }}>More Options...</span>
            </button>
          </div>

          {/* Sub-menu if "More Options..." is clicked */}
          {activeSubMenu === 'options' && (
            <div
              style={{
                background: 'rgba(10, 25, 47, 0.85)',
                backdropFilter: 'blur(14px)',
                borderRadius: '16px',
                border: '1px solid rgba(56, 189, 248, 0.4)',
                padding: '8px',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                animation: 'scaleUp 0.15s ease'
              }}
            >
              <button
                type="button"
                onClick={() => handleAction('tasks')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'transparent',
                  color: '#FFFFFF',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
                className="kyara-sub-item"
              >
                <CheckSquare style={{ width: '14px', height: '14px', color: '#38BDF8' }} />
                <span>Open Task Management Suite</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction('info')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'transparent',
                  color: '#FFFFFF',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
                className="kyara-sub-item"
              >
                <Sparkles style={{ width: '14px', height: '14px', color: '#38BDF8' }} />
                <span>Production & Fabric Report</span>
              </button>
            </div>
          )}

          {/* Quick Holographic Input Field */}
          <form
            onSubmit={handleSendQuery}
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              background: 'rgba(10, 25, 47, 0.75)',
              backdropFilter: 'blur(12px)',
              borderRadius: '99px',
              border: '1.5px solid rgba(56, 189, 248, 0.55)',
              boxShadow: '0 0 15px rgba(56, 189, 248, 0.25)',
              padding: '4px 6px 4px 14px',
              marginTop: '4px'
            }}
          >
            <input
              type="text"
              placeholder="Ask Kyara anything..."
              value={customQuery}
              onChange={(e) => setCustomQuery(e.target.value)}
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                background: 'transparent',
                color: '#FFFFFF',
                fontSize: '0.82rem',
                fontWeight: 500
              }}
            />
            <button
              type="submit"
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)',
                border: 'none',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 0 8px rgba(56, 189, 248, 0.5)'
              }}
              title="Send"
            >
              <Send style={{ width: '13px', height: '13px', marginLeft: '1px' }} />
            </button>
          </form>
        </div>

        {/* ==============================================================
           BOTTOM ROW: "Online • Always here to help" STATUS BADGE
           ============================================================== */}
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start'
          }}
        >
          {/* Glassmorphic Status Pill */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: '99px',
              background: 'rgba(10, 25, 47, 0.6)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(56, 189, 248, 0.45)',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.25)'
            }}
          >
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: '#4ADE80',
                boxShadow: '0 0 8px #4ADE80',
                display: 'inline-block'
              }}
            />
            <span
              style={{
                fontSize: '0.74rem',
                fontWeight: 700,
                color: 'rgba(240, 249, 255, 0.95)',
                letterSpacing: '0.01em'
              }}
            >
              Online • Always here to help
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

