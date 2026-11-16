import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Volume2,
  VolumeX,
  Copy,
  Check,
  X,
  Cpu,
  Clock,
  ExternalLink,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

/**
 * Synthetic Cybernetic HUD Sound Chime (Futuristic Sci-Fi notification sound)
 */
export const playCyberHudChime = () => {
  try {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';

    osc1.frequency.setValueAtTime(880, now);
    osc1.frequency.exponentialRampToValueAtTime(1320, now + 0.1);

    osc2.frequency.setValueAtTime(520, now);
    osc2.frequency.exponentialRampToValueAtTime(1040, now + 0.15);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.32);
    osc2.stop(now + 0.32);
  } catch {
    // Autoplay fallback
  }
};

/**
 * Clean text for natural speech synthesis
 */
const cleanForSpeech = (raw) => {
  if (!raw) return '';
  return raw
    .replace(/```[\s\S]*?```/g, 'Code snippet omitted.')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*#_~>]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, 'link')
    .replace(/•\s*/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
};

export default function KyaraHudNotification({
  notification,
  onDismiss,
  onOpenNotificationsDrawer
}) {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const [progress, setProgress] = useState(100);

  const durationMs = 16000; // 16 seconds auto-dismiss
  const progressIntervalRef = useRef(null);

  // Play cyber chime once upon mounting
  useEffect(() => {
    if (notification) {
      playCyberHudChime();
    }
  }, [notification?.id]);

  // Auto-dismiss countdown bar (pauses on hover)
  useEffect(() => {
    if (!notification) return;
    const startTime = Date.now();

    progressIntervalRef.current = setInterval(() => {
      if (isPaused || isSpeaking) return;
      const elapsed = Date.now() - startTime;
      const remainingPct = Math.max(0, 100 - (elapsed / durationMs) * 100);
      setProgress(remainingPct);

      if (remainingPct <= 0) {
        clearInterval(progressIntervalRef.current);
        onDismiss?.();
      }
    }, 100);

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, [notification?.id, isPaused, isSpeaking, onDismiss]);

  if (!notification) return null;

  const {
    query = 'System Query',
    response = '',
    latency = '94ms',
    confidence = '99.6%',
    timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  } = notification;

  // Copy to clipboard
  const handleCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Text-To-Speech
  const handleToggleSpeech = (e) => {
    e.stopPropagation();
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel();
      const cleaned = cleanForSpeech(response);
      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.pitch = 1.05;
      utterance.rate = 1.03;

      const voices = window.speechSynthesis.getVoices();
      const femaleVoice = voices.find(
        (v) =>
          v.lang.startsWith('en') &&
          (v.name.includes('Female') ||
            v.name.includes('Zira') ||
            v.name.includes('Samantha') ||
            v.name.includes('UK English Female') ||
            v.name.includes('Victoria'))
      );
      if (femaleVoice) utterance.voice = femaleVoice;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div
      className="kyara-hud-notification-banner"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      style={{
        position: 'fixed',
        top: '20px',
        right: '24px',
        width: '420px',
        maxWidth: 'calc(100vw - 40px)',
        zIndex: 99999,
        background: 'rgba(10, 25, 47, 0.94)',
        backdropFilter: 'blur(22px)',
        WebkitBackdropFilter: 'blur(22px)',
        borderRadius: '20px',
        border: '1.5px solid rgba(56, 189, 248, 0.7)',
        boxShadow:
          '0 20px 50px rgba(0, 0, 0, 0.7), 0 0 30px rgba(56, 189, 248, 0.35), inset 0 0 15px rgba(56, 189, 248, 0.15)',
        color: '#FFFFFF',
        overflow: 'hidden',
        animation: 'hudSlideIn 0.32s cubic-bezier(0.16, 1, 0.3, 1)',
        fontFamily: 'Inter, -apple-system, sans-serif'
      }}
    >
      {/* Top Futuristic Scanline Glow Strip */}
      <div
        style={{
          height: '3px',
          background: 'linear-gradient(90deg, #38BDF8, #818CF8, #0284C7, #38BDF8)',
          backgroundSize: '200% 100%',
          animation: 'shimmerBorder 3s linear infinite'
        }}
      />

      {/* ====================================================================
         HUD TELEMETRY HEADER
         ==================================================================== */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px 8px 16px',
          borderBottom: '1px solid rgba(56, 189, 248, 0.25)',
          background: 'rgba(15, 23, 42, 0.5)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Cyber Chip Icon */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '26px',
              height: '26px',
              borderRadius: '7px',
              background: 'rgba(56, 189, 248, 0.15)',
              border: '1px solid rgba(56, 189, 248, 0.6)',
              color: '#38BDF8'
            }}
          >
            <Cpu style={{ width: '15px', height: '15px' }} />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 900,
                  letterSpacing: '0.08em',
                  color: '#38BDF8',
                  textTransform: 'uppercase'
                }}
              >
                Kyara Neural HUD
              </span>
              <span
                style={{
                  fontSize: '0.62rem',
                  padding: '1px 5px',
                  borderRadius: '99px',
                  background: 'rgba(16, 185, 129, 0.2)',
                  border: '1px solid rgba(16, 185, 129, 0.6)',
                  color: '#34D399',
                  fontWeight: 700
                }}
              >
                LIVE
              </span>
            </div>
            <div
              style={{
                fontSize: '0.66rem',
                color: '#94A3B8',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span>⚡ {latency}</span>
              <span>•</span>
              <span>{confidence} accuracy</span>
              <span>•</span>
              <span>{timestamp}</span>
            </div>
          </div>
        </div>

        {/* Top Right Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {/* Collapse/Expand Toggle */}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              background: 'none',
              border: 'none',
              color: '#94A3B8',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '6px',
              transition: 'color 0.15s ease'
            }}
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? (
              <ChevronUp style={{ width: '16px', height: '16px' }} />
            ) : (
              <ChevronDown style={{ width: '16px', height: '16px' }} />
            )}
          </button>

          {/* Close / Dismiss */}
          <button
            type="button"
            onClick={onDismiss}
            style={{
              background: 'none',
              border: 'none',
              color: '#94A3B8',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '6px',
              transition: 'color 0.15s ease'
            }}
            title="Dismiss HUD Notification"
          >
            <X style={{ width: '16px', height: '16px' }} />
          </button>
        </div>
      </div>

      {/* ====================================================================
         HUD BODY: QUERY & HIGH-TECH FORMATTED INTEL
         ==================================================================== */}
      {isExpanded && (
        <div style={{ padding: '14px 16px', maxHeight: '52vh', overflowY: 'auto' }}>
          {/* Question Tag */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              background: 'rgba(2, 6, 23, 0.45)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              borderRadius: '10px',
              padding: '8px 12px',
              marginBottom: '12px'
            }}
          >
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 800,
                color: '#38BDF8',
                background: 'rgba(56, 189, 248, 0.15)',
                padding: '2px 6px',
                borderRadius: '6px'
              }}
            >
              QUERY
            </span>
            <span
              style={{
                fontSize: '0.82rem',
                fontWeight: 600,
                color: '#F1F5F9',
                lineHeight: 1.35
              }}
            >
              "{query}"
            </span>
          </div>

          {/* Response Text with High-Tech Formatting */}
          <div
            style={{
              fontSize: '0.86rem',
              lineHeight: 1.55,
              color: '#E0F2FE',
              fontWeight: 500,
              whiteSpace: 'pre-line'
            }}
          >
            {response}
          </div>
        </div>
      )}

      {/* ====================================================================
         HUD FOOTER ACTIONS & AUTO-DISMISS PROGRESS
         ==================================================================== */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 16px 10px 16px',
          background: 'rgba(15, 23, 42, 0.65)',
          borderTop: '1px solid rgba(56, 189, 248, 0.2)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Listen Button */}
          <button
            type="button"
            onClick={handleToggleSpeech}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              padding: '5px 10px',
              borderRadius: '99px',
              background: isSpeaking ? 'rgba(239, 68, 68, 0.25)' : 'rgba(56, 189, 248, 0.18)',
              border: isSpeaking ? '1px solid #EF4444' : '1px solid rgba(56, 189, 248, 0.5)',
              color: isSpeaking ? '#F87171' : '#38BDF8',
              fontSize: '0.74rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            title={isSpeaking ? 'Stop voice readout' : 'Speak response aloud'}
          >
            {isSpeaking ? (
              <>
                <VolumeX style={{ width: '13px', height: '13px' }} />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Volume2 style={{ width: '13px', height: '13px' }} />
                <span>Listen</span>
              </>
            )}
          </button>

          {/* Copy Button */}
          <button
            type="button"
            onClick={handleCopy}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              padding: '5px 10px',
              borderRadius: '99px',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#F1F5F9',
              fontSize: '0.74rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            title="Copy response text"
          >
            {copied ? (
              <>
                <Check style={{ width: '13px', height: '13px', color: '#34D399' }} />
                <span style={{ color: '#34D399' }}>Copied</span>
              </>
            ) : (
              <>
                <Copy style={{ width: '13px', height: '13px' }} />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {/* View in Drawer Shortcut */}
        {onOpenNotificationsDrawer && (
          <button
            type="button"
            onClick={() => {
              onDismiss?.();
              onOpenNotificationsDrawer?.();
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              background: 'none',
              border: 'none',
              color: '#94A3B8',
              fontSize: '0.72rem',
              fontWeight: 600,
              cursor: 'pointer',
              padding: '4px'
            }}
            title="Open Notification Center"
          >
            <span>All Intel</span>
            <ExternalLink style={{ width: '11px', height: '11px' }} />
          </button>
        )}
      </div>

      {/* Auto-Dismiss Linear Progress Bar */}
      <div
        style={{
          width: '100%',
          height: '2.5px',
          background: 'rgba(56, 189, 248, 0.15)'
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #38BDF8, #0284C7)',
            transition: 'width 0.1s linear'
          }}
        />
      </div>
    </div>
  );
}

