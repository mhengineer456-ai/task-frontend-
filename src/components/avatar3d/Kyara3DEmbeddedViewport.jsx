import React, { useState, useEffect, useRef } from 'react';
import {
  Maximize2,
  Volume2,
  VolumeX,
  Sparkles,
  Play,
  Square,
  Camera,
  RefreshCw,
  Cpu,
  Zap,
  Mic,
  MessageSquare
} from 'lucide-react';
import Kyara3DCanvas from './Kyara3DCanvas';
import KyaraVoiceManager from './KyaraVoiceManager';
import { detectEmotionFromText, EMOTION_PROFILES } from '../../utils/kyaraEmotionEngine';

export default function Kyara3DEmbeddedViewport({
  onOpenFullScreen,
  isAiTyping = false,
  isUserTyping = false,
  userInput = '',
  latestAiMessage = '',
  autoSpeakNew = true,
  height = '100%',
  minHeight = '380px',
  onVoiceInput = null,
  onSelectPrompt = null,
  style = {}
}) {
  const [cameraMode, setCameraMode] = useState('FULL_BODY'); // 'FULL_BODY' | 'MEDIUM' | 'CLOSE_UP'
  const [avatarState, setAvatarState] = useState('IDLE');
  const [currentEmotion, setCurrentEmotion] = useState(EMOTION_PROFILES.CALM);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [spokenSnippet, setSpokenSnippet] = useState('');
  const [isListeningMic, setIsListeningMic] = useState(false);

  const canvasRef = useRef(null);
  const voiceManagerRef = useRef(null);
  const prevAiMsgRef = useRef('');

  // 1. Initialize Voice Manager
  useEffect(() => {
    const vm = new KyaraVoiceManager({
      onSpeechStart: () => {
        setIsSpeaking(true);
        const emotionState = currentEmotion?.avatarState || 'SPEAKING';
        setAvatarState(emotionState);
        canvasRef.current?.setAvatarState?.(emotionState);
      },
      onSpeechEnd: () => {
        setIsSpeaking(false);
        setAvatarState('IDLE');
        canvasRef.current?.setAvatarState?.('IDLE');
      },
      onSentenceStart: (sentence) => {
        const preview = sentence.length > 95 ? sentence.slice(0, 92) + '...' : sentence;
        setSpokenSnippet(preview);
        const wordCount = sentence.split(/\s+/).length;
        const dur = Math.max(1.5, wordCount / 2.5);
        canvasRef.current?.scheduleSpeechText?.(sentence, dur);
      },
      onStateChange: (st) => setAvatarState(st),
      onTranscript: ({ final }) => {
        if (final && onVoiceInput) {
          onVoiceInput(final);
          setIsListeningMic(false);
        }
      }
    });
    voiceManagerRef.current = vm;

    return () => {
      vm.interrupt();
    };
  }, [onVoiceInput, currentEmotion]);

  // 2. Connect 3D Scene & Canvas to Voice Manager
  useEffect(() => {
    if (voiceManagerRef.current && canvasRef.current) {
      voiceManagerRef.current.setScene(canvasRef.current);
    }
  }, []);

  const handleSceneReady = (scene) => {
    if (voiceManagerRef.current) {
      voiceManagerRef.current.setScene(scene || canvasRef.current);
    }
  };

  // 3. Sync Avatar State with AI Typing / Thinking
  useEffect(() => {
    if (isAiTyping || isUserTyping) {
      setAvatarState('THINKING');
    } else if (!isSpeaking && !isListeningMic) {
      setAvatarState('IDLE');
    }
  }, [isAiTyping, isUserTyping, isSpeaking, isListeningMic]);

  // 4. Automatically trigger natural speech, emotion & lip-sync when new AI message arrives
  useEffect(() => {
    if (!latestAiMessage || latestAiMessage === prevAiMsgRef.current) return;
    prevAiMsgRef.current = latestAiMessage;

    const detectedEmotion = detectEmotionFromText(latestAiMessage);
    setCurrentEmotion(detectedEmotion);

    const emotionState = detectedEmotion?.avatarState || 'SPEAKING';
    setAvatarState(emotionState);
    canvasRef.current?.setAvatarState?.(emotionState);

    const preview = latestAiMessage.length > 95 ? latestAiMessage.slice(0, 92) + '...' : latestAiMessage;
    setSpokenSnippet(preview);

    if (autoSpeakNew && isVoiceEnabled && voiceManagerRef.current) {
      voiceManagerRef.current.speakText(latestAiMessage, detectedEmotion);
    }
  }, [latestAiMessage, autoSpeakNew, isVoiceEnabled]);

  // Toggle voice mute
  const toggleVoice = () => {
    const next = !isVoiceEnabled;
    setIsVoiceEnabled(next);
    if (voiceManagerRef.current) {
      voiceManagerRef.current.setVoiceEnabled(next);
    }
  };

  // Interrupt speech
  const handleInterrupt = () => {
    if (voiceManagerRef.current) {
      voiceManagerRef.current.interrupt();
    }
    setIsSpeaking(false);
    setAvatarState('IDLE');
  };

  // Replay speech
  const handleReplay = () => {
    if (voiceManagerRef.current && latestAiMessage) {
      voiceManagerRef.current.speakText(latestAiMessage);
    }
  };

  // Toggle Voice Input from Stage
  const handleToggleMic = () => {
    if (!voiceManagerRef.current) return;
    if (isListeningMic) {
      voiceManagerRef.current.stopListening();
      setIsListeningMic(false);
      setAvatarState('IDLE');
    } else {
      voiceManagerRef.current.startListening();
      setIsListeningMic(true);
      setAvatarState('LISTENING');
    }
  };

  return (
    <div
      className="kyara-3d-embedded-stage"
      style={{
        position: 'relative',
        width: '100%',
        height: height,
        minHeight: minHeight,
        borderRadius: '24px',
        background: 'radial-gradient(ellipse at 50% 30%, #F8FAFC 0%, #EFF4FA 70%, #E2E8F0 100%)',
        border: '1px solid rgba(0, 229, 255, 0.25)',
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.04), 0 0 20px rgba(0, 229, 255, 0.08)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        userSelect: 'none',
        ...style
      }}
    >
      {/* 1. Top HUD Control Bar */}
      <div
        style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          right: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 20,
          pointerEvents: 'auto'
        }}
      >
        {/* Status Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '5px 12px',
            borderRadius: '99px',
            background: 'rgba(255, 255, 255, 0.92)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.95)',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)'
          }}
        >
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: isSpeaking ? '#10B981' : ((isAiTyping || isUserTyping || avatarState === 'THINKING') ? '#7C3AED' : '#00E5FF'),
              boxShadow: '0 0 10px currentColor',
              animation: (isSpeaking || isAiTyping || isUserTyping) ? 'pulse 1s infinite' : 'none'
            }}
          />
          <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#1E293B', letterSpacing: '0.02em' }}>
            KYARA 3D
          </span>
        </div>

        {/* Fullscreen Expand Button */}
        {onOpenFullScreen && (
          <button
            type="button"
            onClick={onOpenFullScreen}
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.92)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.95)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#0284C7',
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
              transition: 'all 0.15s ease'
            }}
            title="Open Fullscreen 3D Stage"
          >
            <Maximize2 style={{ width: '13px', height: '13px' }} />
          </button>
        )}
      </div>

      {/* Floating Thinking Bubble on Top of Kyara (Active while typing or executing prompt command) */}
      {(isAiTyping || isUserTyping) && (
        <div
          className="kyara-top-thinking-bubble"
          style={{
            position: 'absolute',
            top: '54px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 35,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            pointerEvents: 'none',
            animation: 'aiBubbleFloat 2.2s ease-in-out infinite'
          }}
        >
          <div
            style={{
              padding: '8px 16px',
              borderRadius: '22px',
              background: 'rgba(255, 255, 255, 0.96)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              border: '1.5px solid rgba(0, 229, 255, 0.6)',
              boxShadow: '0 8px 24px rgba(2, 132, 199, 0.18), 0 0 16px rgba(0, 229, 255, 0.28)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              maxWidth: '320px'
            }}
          >
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #0284C7 0%, #7C3AED 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(124, 58, 237, 0.35)',
                flexShrink: 0
              }}
            >
              <Sparkles style={{ width: '14px', height: '14px', color: '#FFFFFF', animation: 'spin 3s linear infinite' }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.01em' }}>
                  Thinking...
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#0284C7', animation: 'aiThinkingPulse 1.2s infinite ease-in-out 0s' }} />
                  <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#0284C7', animation: 'aiThinkingPulse 1.2s infinite ease-in-out 0.2s' }} />
                  <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#0284C7', animation: 'aiThinkingPulse 1.2s infinite ease-in-out 0.4s' }} />
                </div>
              </div>

              <span
                style={{
                  fontSize: '0.68rem',
                  color: '#64748B',
                  fontWeight: 600,
                  marginTop: '1px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '220px'
                }}
              >
                {isAiTyping
                  ? 'Executing command & querying data...'
                  : (userInput && userInput.trim() ? `Processing: "${userInput.trim().slice(0, 24)}${userInput.trim().length > 24 ? '...' : ''}"` : 'Processing prompt...')}
              </span>
            </div>
          </div>

          {/* Thought bubble pointer dots trailing down towards Kyara */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', marginTop: '3px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.96)', border: '1px solid rgba(0, 229, 255, 0.45)', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' }} />
            <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.96)', border: '1px solid rgba(0, 229, 255, 0.45)' }} />
          </div>
        </div>
      )}

      {/* 2. Three.js Real-time Full-Body 3D Canvas */}
      <div style={{ flex: 1, minHeight: 0, position: 'relative', width: '100%', height: '100%' }}>
        <Kyara3DCanvas
          ref={canvasRef}
          cameraMode={cameraMode}
          avatarState={avatarState}
          isSpeaking={isSpeaking}
          currentEmotion={currentEmotion}
          onSceneReady={handleSceneReady}
        />
      </div>

      {/* 3. Bottom Overlay: Live Speech Subtitle + Quick Actions */}
      <div
        style={{
          position: 'absolute',
          bottom: '12px',
          left: '12px',
          right: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          zIndex: 20,
          pointerEvents: 'auto'
        }}
      >
        {/* Live Speech Subtitle Bubble */}
        {spokenSnippet && (
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.85)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(0, 229, 255, 0.35)',
              borderRadius: '16px',
              padding: '8px 12px',
              color: '#FFFFFF',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <div
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: '#00E5FF',
                boxShadow: '0 0 8px #00E5FF',
                flexShrink: 0
              }}
            />
            <span
              style={{
                fontSize: '0.74rem',
                fontWeight: 500,
                lineHeight: 1.35,
                color: '#F1F5F9',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}
            >
              {spokenSnippet}
            </span>
          </div>
        )}

        {/* Action Controls Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(255, 255, 255, 0.92)',
            backdropFilter: 'blur(10px)',
            borderRadius: '99px',
            padding: '5px 10px',
            border: '1px solid rgba(255, 255, 255, 0.95)',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)'
          }}
        >
          {/* Left: Audio Toggle & Replay */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              onClick={toggleVoice}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: '99px',
                background: isVoiceEnabled ? '#E0F2FE' : '#F1F5F9',
                border: 'none',
                fontSize: '0.7rem',
                fontWeight: 700,
                color: isVoiceEnabled ? '#0284C7' : '#94A3B8',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {isVoiceEnabled ? <Volume2 style={{ width: '13px', height: '13px' }} /> : <VolumeX style={{ width: '13px', height: '13px' }} />}
              <span>{isVoiceEnabled ? 'Voice' : 'Mute'}</span>
            </button>

            {isSpeaking ? (
              <button
                type="button"
                onClick={handleInterrupt}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 10px',
                  borderRadius: '99px',
                  background: '#FEE2E2',
                  border: 'none',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: '#DC2626',
                  cursor: 'pointer'
                }}
                title="Stop speech"
              >
                <Square style={{ width: '10px', height: '10px', fill: '#DC2626' }} />
                <span>Stop</span>
              </button>
            ) : latestAiMessage ? (
              <button
                type="button"
                onClick={handleReplay}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 10px',
                  borderRadius: '99px',
                  background: 'transparent',
                  border: '1px solid #E2E8F0',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  color: '#475569',
                  cursor: 'pointer'
                }}
                title="Re-read response"
              >
                <Play style={{ width: '10px', height: '10px' }} />
                <span>Read</span>
              </button>
            ) : null}
          </div>

          {/* Right: Mic Voice Input & Engine Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={handleToggleMic}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 12px',
                borderRadius: '99px',
                background: isListeningMic ? '#FEE2E2' : 'linear-gradient(135deg, #0284C7 0%, #00E5FF 100%)',
                color: isListeningMic ? '#EF4444' : '#FFFFFF',
                border: 'none',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: isListeningMic ? '0 0 10px rgba(239, 68, 68, 0.4)' : '0 2px 8px rgba(2, 132, 199, 0.35)',
                animation: isListeningMic ? 'pulse 1s infinite' : 'none'
              }}
              title="Talk to Kyara"
            >
              <Mic style={{ width: '12px', height: '12px' }} />
              <span>{isListeningMic ? 'Listening...' : 'Talk'}</span>
            </button>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '3px',
                fontSize: '0.64rem',
                fontWeight: 700,
                color: '#64748B'
              }}
              title="Three.js WebGL GPU Acceleration"
            >
              <Cpu style={{ width: '11px', height: '11px', color: '#0284C7' }} />
              <span>3D</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
