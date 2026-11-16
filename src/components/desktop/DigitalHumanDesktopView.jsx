import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Play,
  Square,
  Sparkles,
  Maximize2,
  Minimize2,
  X,
  Minus,
  Square as SquareIcon,
  Sliders,
  Settings,
  Globe,
  Radio,
  History,
  Bot,
  Cpu,
  Layers,
  HelpCircle,
  Briefcase,
  Headphones,
  CheckCircle2,
  Flame,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import Kyara3DCanvas from '../avatar3d/Kyara3DCanvas';
import KyaraVoiceManager from '../avatar3d/KyaraVoiceManager';
import { detectEmotionFromText, EMOTION_PROFILES } from '../../utils/kyaraEmotionEngine';
import { useTaskContext } from '../../context/TaskContext';

export default function DigitalHumanDesktopView({ onExitToWeb = null }) {
  const {
    activeUser,
    sendChatMessage,
    chatMessages = {},
    activeChannelId = 'chan-ai',
    isAiTyping,
    tasks = []
  } = useTaskContext();

  // Avatar & State
  const [cameraMode, setCameraMode] = useState('FULL_BODY'); // 'FULL_BODY' | 'MEDIUM' | 'CLOSE_UP'
  const [avatarState, setAvatarState] = useState('IDLE');
  const [currentEmotion, setCurrentEmotion] = useState(EMOTION_PROFILES.CALM);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [spokenSnippet, setSpokenSnippet] = useState('');

  // UI Panels
  const [activePanel, setActivePanel] = useState(null); // 'history' | 'voice' | 'avatar' | 'language' | null
  const [inputMessage, setInputMessage] = useState('');
  const [gpuTier, setGpuTier] = useState('HIGH'); // 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA'
  const [selectedLanguage, setSelectedLanguage] = useState('en-US'); // 'en-US' | 'hi-IN' | 'hinglish'
  const [isWindowMaximized, setIsWindowMaximized] = useState(false);

  // References
  const canvasRef = useRef(null);
  const voiceManagerRef = useRef(null);
  const prevAiMsgRef = useRef('');
  const messagesEndRef = useRef(null);

  // Resolve target channel
  const targetChannelId = (activeChannelId && (activeChannelId === 'chan-ai' || activeChannelId.startsWith('chan-ai-')))
    ? activeChannelId
    : (activeUser?.id ? `chan-ai-${activeUser.id}` : 'chan-ai');

  // Messages list
  const currentMessages = useMemo(() => {
    return chatMessages[targetChannelId] || chatMessages['chan-ai'] || [];
  }, [chatMessages, targetChannelId]);

  // Extract latest AI message
  const latestAiMsg = useMemo(() => {
    for (let i = currentMessages.length - 1; i >= 0; i--) {
      const m = currentMessages[i];
      const isUser = m.sender === 'user' || (m.senderId && m.senderId === activeUser?.id && !m.isAi);
      if (!isUser && m.text) {
        return m.text;
      }
    }
    return 'Hello! I am Kyara, your ultra-realistic 3D AI Digital Human assistant. How can I assist you with your business, factory operations, or tasks today?';
  }, [currentMessages, activeUser]);

  // 1. Initialize Voice Manager
  useEffect(() => {
    const vm = new KyaraVoiceManager({
      onSpeechStart: () => {
        setIsSpeaking(true);
        setAvatarState('SPEAKING');
      },
      onSpeechEnd: () => {
        setIsSpeaking(false);
        setAvatarState('IDLE');
      },
      onSentenceStart: (sentence) => {
        const preview = sentence.length > 100 ? sentence.slice(0, 97) + '...' : sentence;
        setSpokenSnippet(preview);
        const wordCount = sentence.split(/\s+/).length;
        const dur = Math.max(1.5, wordCount / 2.5);
        canvasRef.current?.scheduleSpeechText?.(sentence, dur);
      },
      onStateChange: (st) => setAvatarState(st),
      onTranscript: ({ final }) => {
        if (final) {
          handleSendMessage(final);
          setIsListeningMic(false);
        }
      }
    });
    voiceManagerRef.current = vm;

    return () => {
      vm.interrupt();
    };
  }, []);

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

  // 3. Sync Avatar State with AI Typing
  useEffect(() => {
    if (isAiTyping) {
      setAvatarState('THINKING');
    } else if (!isSpeaking && !isListeningMic) {
      setAvatarState('IDLE');
    }
  }, [isAiTyping, isSpeaking, isListeningMic]);

  // 4. Automatically trigger natural speech, emotion & lip-sync when new AI message arrives
  useEffect(() => {
    if (!latestAiMsg || latestAiMsg === prevAiMsgRef.current) return;
    prevAiMsgRef.current = latestAiMsg;

    const detectedEmotion = detectEmotionFromText(latestAiMsg);
    setCurrentEmotion(detectedEmotion);

    const emotionState = detectedEmotion?.avatarState || 'SPEAKING';
    setAvatarState(emotionState);
    canvasRef.current?.setAvatarState?.(emotionState);

    const preview = latestAiMsg.length > 100 ? latestAiMsg.slice(0, 97) + '...' : latestAiMsg;
    setSpokenSnippet(preview);

    if (isVoiceEnabled && voiceManagerRef.current) {
      voiceManagerRef.current.speakText(latestAiMsg, detectedEmotion);
    }
  }, [latestAiMsg, isVoiceEnabled]);

  // 5. Electron Window State Listeners
  useEffect(() => {
    if (typeof window !== 'undefined' && window.electronAPI) {
      window.electronAPI.isMaximized().then(setIsWindowMaximized);
      const unsubscribe = window.electronAPI.onWindowStateChange(({ isMaximized }) => {
        setIsWindowMaximized(isMaximized);
      });
      return unsubscribe;
    }
  }, []);

  // Send message
  const handleSendMessage = (textToSend = inputMessage) => {
    const trimmed = (textToSend || '').trim();
    if (!trimmed) return;
    setInputMessage('');

    if (typeof sendChatMessage === 'function') {
      sendChatMessage(targetChannelId, trimmed);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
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

  // Toggle Voice Mute
  const toggleVoice = () => {
    const next = !isVoiceEnabled;
    setIsVoiceEnabled(next);
    if (voiceManagerRef.current) {
      voiceManagerRef.current.setVoiceEnabled(next);
    }
  };

  // Interrupt Speech
  const handleInterrupt = () => {
    if (voiceManagerRef.current) {
      voiceManagerRef.current.interrupt();
    }
    setIsSpeaking(false);
    setAvatarState('IDLE');
  };

  // Replay Speech
  const handleReplay = () => {
    if (voiceManagerRef.current && latestAiMsg) {
      voiceManagerRef.current.speakText(latestAiMsg);
    }
  };

  // Electron Window Controls
  const handleMinimizeWindow = () => {
    window.electronAPI?.minimizeWindow();
  };

  const handleMaximizeWindow = () => {
    window.electronAPI?.maximizeWindow();
  };

  const handleCloseWindow = () => {
    if (window.electronAPI) {
      window.electronAPI.closeWindow();
    } else if (onExitToWeb) {
      onExitToWeb();
    }
  };

  return (
    <div
      className="digital-human-desktop-root"
      style={{
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        background: 'radial-gradient(ellipse at 50% 20%, #0F172A 0%, #080D1A 60%, #020617 100%)',
        color: '#F8FAFC',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        userSelect: 'none',
        position: 'relative'
      }}
    >
      {/* ==============================================================
         1. CUSTOM FUTURISTIC WINDOW TITLEBAR (DRAGGABLE REGION)
         ============================================================== */}
      <header
        style={{
          height: '42px',
          background: 'rgba(11, 15, 23, 0.95)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(0, 229, 255, 0.15)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 1rem',
          zIndex: 100,
          WebkitAppRegion: 'drag', // Electron drag window
          flexShrink: 0
        }}
      >
        {/* Brand & Telemetry Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '14px',
              height: '14px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #00E5FF 0%, #6366F1 100%)',
              boxShadow: '0 0 10px #00E5FF',
              animation: 'pulse 2s infinite'
            }}
          />
          <span style={{ fontSize: '0.82rem', fontWeight: 800, letterSpacing: '0.06em', color: '#E2E8F0' }}>
            KYARA AI <span style={{ color: '#00E5FF', fontWeight: 400 }}>| DIGITAL HUMAN DESKTOP</span>
          </span>
          <span
            style={{
              fontSize: '0.62rem',
              fontWeight: 800,
              padding: '2px 8px',
              borderRadius: '99px',
              background: 'rgba(0, 229, 255, 0.12)',
              color: '#00E5FF',
              border: '1px solid rgba(0, 229, 255, 0.3)',
              letterSpacing: '0.04em'
            }}
          >
            NEURAL RIG v2.5
          </span>
        </div>

        {/* Center: Live Status & Emotional Intelligence Indicator */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '0.72rem',
            color: '#94A3B8',
            WebkitAppRegion: 'no-drag'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: isSpeaking ? '#10B981' : (isAiTyping ? '#3B82F6' : '#00E5FF'),
                boxShadow: '0 0 8px currentColor'
              }}
            />
            <span style={{ fontWeight: 600 }}>{isSpeaking ? 'Speaking' : (isAiTyping ? 'Thinking...' : 'Active & Listening')}</span>
          </div>

          {currentEmotion && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '2px 8px',
                borderRadius: '99px',
                background: currentEmotion.badgeBg,
                border: `1px solid ${currentEmotion.badgeColor}40`
              }}
              title={currentEmotion.description}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: currentEmotion.badgeColor,
                  boxShadow: `0 0 6px ${currentEmotion.badgeColor}`,
                  animation: 'pulse 1.2s infinite'
                }}
              />
              <span style={{ fontSize: '0.64rem', fontWeight: 800, color: currentEmotion.badgeColor }}>
                {currentEmotion.label}
              </span>
            </div>
          )}
        </div>

        {/* Right: Window Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', WebkitAppRegion: 'no-drag' }}>
          {onExitToWeb && (
            <button
              type="button"
              onClick={onExitToWeb}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#94A3B8',
                borderRadius: '6px',
                padding: '3px 8px',
                fontSize: '0.68rem',
                fontWeight: 600,
                cursor: 'pointer',
                marginRight: '8px'
              }}
              title="Switch to Web Dashboard"
            >
              Web Suite
            </button>
          )}

          <button
            type="button"
            onClick={handleMinimizeWindow}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94A3B8',
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title="Minimize"
          >
            <Minus style={{ width: '13px', height: '13px' }} />
          </button>

          <button
            type="button"
            onClick={handleMaximizeWindow}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94A3B8',
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title="Maximize"
          >
            <SquareIcon style={{ width: '11px', height: '11px' }} />
          </button>

          <button
            type="button"
            onClick={handleCloseWindow}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94A3B8',
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title="Close"
          >
            <X style={{ width: '14px', height: '14px' }} />
          </button>
        </div>
      </header>

      {/* ==============================================================
         2. MAIN STAGE VIEWPORT (FULL-BODY 3D DIGITAL HUMAN)
         ============================================================== */}
      <main
        style={{
          flex: 1,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden'
        }}
      >
        {/* Three.js Real-time 3D Canvas */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
          <Kyara3DCanvas
            ref={canvasRef}
            cameraMode={cameraMode}
            avatarState={avatarState}
            isSpeaking={isSpeaking}
            currentEmotion={currentEmotion}
            onSceneReady={handleSceneReady}
          />
        </div>

        {/* Ambient Hologram Grid Background */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'linear-gradient(rgba(0, 229, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 229, 255, 0.03) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            pointerEvents: 'none',
            zIndex: 2
          }}
        />

        {/* Left Side: Floating Control Dock */}
        <div
          style={{
            position: 'absolute',
            left: '24px',
            top: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            zIndex: 30
          }}
        >
          {/* Camera Preset Switcher */}
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.8)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(0, 229, 255, 0.25)',
              borderRadius: '16px',
              padding: '6px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
            }}
          >
            {[
              { id: 'FULL_BODY', label: 'Full Body' },
              { id: 'MEDIUM', label: 'Torso' },
              { id: 'CLOSE_UP', label: 'Face' }
            ].map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setCameraMode(preset.id)}
                style={{
                  background: cameraMode === preset.id ? 'linear-gradient(135deg, #0284C7 0%, #00E5FF 100%)' : 'transparent',
                  color: cameraMode === preset.id ? '#FFFFFF' : '#94A3B8',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '6px 12px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Quick Settings Action Buttons */}
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.8)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(0, 229, 255, 0.25)',
              borderRadius: '16px',
              padding: '6px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
            }}
          >
            <button
              type="button"
              onClick={() => setActivePanel(activePanel === 'history' ? null : 'history')}
              style={{
                background: activePanel === 'history' ? 'rgba(0, 229, 255, 0.2)' : 'transparent',
                color: activePanel === 'history' ? '#00E5FF' : '#94A3B8',
                border: 'none',
                borderRadius: '10px',
                padding: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title="Conversation History"
            >
              <History style={{ width: '16px', height: '16px' }} />
            </button>

            <button
              type="button"
              onClick={() => setActivePanel(activePanel === 'voice' ? null : 'voice')}
              style={{
                background: activePanel === 'voice' ? 'rgba(0, 229, 255, 0.2)' : 'transparent',
                color: activePanel === 'voice' ? '#00E5FF' : '#94A3B8',
                border: 'none',
                borderRadius: '10px',
                padding: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title="Voice & Language Settings"
            >
              <Globe style={{ width: '16px', height: '16px' }} />
            </button>

            <button
              type="button"
              onClick={() => setActivePanel(activePanel === 'avatar' ? null : 'avatar')}
              style={{
                background: activePanel === 'avatar' ? 'rgba(0, 229, 255, 0.2)' : 'transparent',
                color: activePanel === 'avatar' ? '#00E5FF' : '#94A3B8',
                border: 'none',
                borderRadius: '10px',
                padding: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title="Avatar & GPU Performance Settings"
            >
              <Sliders style={{ width: '16px', height: '16px' }} />
            </button>
          </div>
        </div>

        {/* Right Side: Futuristic Hologram Assistance Card (Matching Reference Image 2) */}
        <div
          style={{
            position: 'absolute',
            right: '32px',
            top: '32px',
            width: '280px',
            background: 'linear-gradient(145deg, rgba(15, 23, 42, 0.75) 0%, rgba(30, 58, 138, 0.45) 100%)',
            backdropFilter: 'blur(20px)',
            borderRadius: '24px',
            border: '1px solid rgba(0, 229, 255, 0.4)',
            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.5), inset 0 0 20px rgba(0, 229, 255, 0.1)',
            padding: '20px',
            zIndex: 30,
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}
        >
          {/* Hologram Avatar Icon */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '14px',
                background: 'rgba(0, 229, 255, 0.15)',
                border: '1px solid rgba(0, 229, 255, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#00E5FF'
              }}
            >
              <Bot style={{ width: '22px', height: '22px' }} />
            </div>
            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#F1F5F9' }}>
                AI Virtual Assistant
              </div>
              <div style={{ fontSize: '0.7rem', color: '#38BDF8', fontWeight: 600 }}>
                Enterprise Digital Human
              </div>
            </div>
          </div>

          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#E2E8F0', lineHeight: 1.3 }}>
            How can I help you today?
          </div>

          {/* Quick Action Navigation Chips */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { label: 'Business Support', icon: Briefcase, query: 'Give me an executive summary of factory operations and business KPIs' },
              { label: 'General Inquiry', icon: HelpCircle, query: 'Tell me about yourself, your capabilities and knowledge' },
              { label: 'Technical Help', icon: Cpu, query: 'How does your 3D digital human rig and OpenAI Realtime speech engine work?' },
              { label: 'Talk to Me', icon: Headphones, query: 'Hello Kyara, lets have a voice conversation in Hindi or English' }
            ].map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(chip.query)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '9px 12px',
                  borderRadius: '12px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  color: '#CBD5E1',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
                className="hover:border-cyan-400 hover:text-white"
              >
                <chip.icon style={{ width: '14px', height: '14px', color: '#00E5FF' }} />
                <span>{chip.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Slide-out Panels (History / Voice / Avatar Settings) */}
        {activePanel && (
          <div
            style={{
              position: 'absolute',
              left: '90px',
              top: '24px',
              bottom: '100px',
              width: '340px',
              background: 'rgba(15, 23, 42, 0.92)',
              backdropFilter: 'blur(20px)',
              borderRadius: '24px',
              border: '1px solid rgba(0, 229, 255, 0.3)',
              boxShadow: '0 16px 48px rgba(0, 0, 0, 0.6)',
              padding: '18px',
              zIndex: 40,
              display: 'flex',
              flexDirection: 'column',
              gap: '14px'
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '10px' }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#00E5FF', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {activePanel === 'history' ? 'Conversation History' : (activePanel === 'voice' ? 'Voice & Speech Engine' : 'Avatar & GPU Optimization')}
              </div>
              <button
                type="button"
                onClick={() => setActivePanel(null)}
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: 0 }}
              >
                <X style={{ width: '16px', height: '16px' }} />
              </button>
            </div>

            {/* Panel: History */}
            {activePanel === 'history' && (
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {currentMessages.length === 0 ? (
                  <div style={{ color: '#64748B', fontSize: '0.78rem', textAlign: 'center', marginTop: '20px' }}>
                    No recent conversations. Ask Kyara a question below!
                  </div>
                ) : (
                  currentMessages.map((m, idx) => {
                    const isUser = m.sender === 'user' || (m.senderId && m.senderId === activeUser?.id && !m.isAi);
                    return (
                      <div
                        key={idx}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '14px',
                          background: isUser ? 'rgba(2, 132, 199, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                          border: isUser ? '1px solid rgba(2, 132, 199, 0.4)' : '1px solid rgba(255, 255, 255, 0.08)',
                          fontSize: '0.78rem',
                          color: '#E2E8F0',
                          lineHeight: 1.4
                        }}
                      >
                        <div style={{ fontSize: '0.66rem', fontWeight: 800, color: isUser ? '#38BDF8' : '#00E5FF', marginBottom: '4px' }}>
                          {isUser ? 'You' : 'Kyara Digital Human'}
                        </div>
                        {m.text}
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>
            )}

            {/* Panel: Voice Settings */}
            {activePanel === 'voice' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.78rem' }}>
                <div>
                  <label style={{ display: 'block', color: '#94A3B8', marginBottom: '6px', fontWeight: 700 }}>Language Mode</label>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    style={{
                      width: '100%',
                      background: 'rgba(30, 41, 59, 0.8)',
                      border: '1px solid rgba(0, 229, 255, 0.3)',
                      color: '#F8FAFC',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      outline: 'none'
                    }}
                  >
                    <option value="en-US">English (Natural Human)</option>
                    <option value="hi-IN">Hindi (हिंदी - Google / Microsoft Swara)</option>
                    <option value="hinglish">Hinglish (Multi-Script Phonetic)</option>
                  </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '8px' }}>
                  <span style={{ color: '#E2E8F0', fontWeight: 600 }}>Audio Voice Output</span>
                  <button
                    type="button"
                    onClick={toggleVoice}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '99px',
                      border: 'none',
                      background: isVoiceEnabled ? '#0284C7' : '#334155',
                      color: '#FFFFFF',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {isVoiceEnabled ? 'Enabled' : 'Muted'}
                  </button>
                </div>
              </div>
            )}

            {/* Panel: Avatar & GPU */}
            {activePanel === 'avatar' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.78rem' }}>
                <div>
                  <label style={{ display: 'block', color: '#94A3B8', marginBottom: '6px', fontWeight: 700 }}>Graphics Quality Tier (iGPU Optimized)</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                    {['LOW', 'MEDIUM', 'HIGH', 'ULTRA'].map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setGpuTier(tier)}
                        style={{
                          background: gpuTier === tier ? '#00E5FF' : 'rgba(255, 255, 255, 0.06)',
                          color: gpuTier === tier ? '#0F172A' : '#CBD5E1',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '6px 0',
                          fontWeight: 800,
                          cursor: 'pointer'
                        }}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                  <div style={{ fontSize: '0.68rem', color: '#64748B', marginTop: '6px' }}>
                    {gpuTier === 'HIGH' ? 'Studio 3-Point Cinematic Lighting with Cyber Rim Backlight (Recommended)' : (gpuTier === 'ULTRA' ? 'Full Post-Processing (Requires Discrete GPU)' : 'Optimized for Intel/AMD Integrated Graphics')}
                  </div>
                </div>

                {/* State Machine Tester */}
                <div>
                  <label style={{ display: 'block', color: '#94A3B8', marginBottom: '6px', fontWeight: 700 }}>Test Avatar Emotion State</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                    {['IDLE', 'LISTENING', 'THINKING', 'SPEAKING', 'HAPPY', 'EXPLAINING'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          setAvatarState(st);
                          canvasRef.current?.setAvatarState(st);
                        }}
                        style={{
                          background: avatarState === st ? '#6366F1' : 'rgba(255, 255, 255, 0.06)',
                          color: '#FFFFFF',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '6px',
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Live Speech Subtitle Floating Hologram */}
        {spokenSnippet && (
          <div
            style={{
              position: 'absolute',
              bottom: '100px',
              left: '50%',
              transform: 'translateX(-50%)',
              maxWidth: '640px',
              background: 'rgba(11, 15, 23, 0.88)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(0, 229, 255, 0.4)',
              borderRadius: '20px',
              padding: '12px 20px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6), 0 0 20px rgba(0, 229, 255, 0.15)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              zIndex: 30
            }}
          >
            <div
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: '#00E5FF',
                boxShadow: '0 0 10px #00E5FF',
                flexShrink: 0
              }}
            />
            <div style={{ fontSize: '0.84rem', color: '#F1F5F9', fontWeight: 500, lineHeight: 1.4 }}>
              {spokenSnippet}
            </div>
          </div>
        )}
      </main>

      {/* ==============================================================
         3. BOTTOM INTERACTION CONSOLE (MIC, TEXT INPUT, CONVERSATION)
         ============================================================== */}
      <footer
        style={{
          height: '76px',
          background: 'rgba(11, 15, 23, 0.95)',
          backdropFilter: 'blur(20px)',
          borderTop: '1px solid rgba(0, 229, 255, 0.15)',
          padding: '0 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
          zIndex: 50,
          flexShrink: 0
        }}
      >
        {/* Left Action Buttons: Mic, Replay, Stop */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={handleToggleMic}
            style={{
              height: '46px',
              padding: '0 18px',
              borderRadius: '99px',
              background: isListeningMic ? '#EF4444' : 'linear-gradient(135deg, #0284C7 0%, #00E5FF 100%)',
              color: '#FFFFFF',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.82rem',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: isListeningMic ? '0 0 20px rgba(239, 68, 68, 0.6)' : '0 4px 16px rgba(0, 229, 255, 0.35)',
              animation: isListeningMic ? 'pulse 1s infinite' : 'none',
              transition: 'all 0.18s ease'
            }}
          >
            {isListeningMic ? <MicOff style={{ width: '18px', height: '18px' }} /> : <Mic style={{ width: '18px', height: '18px' }} />}
            <span>{isListeningMic ? 'Stop Listening' : 'Start Voice'}</span>
          </button>

          {isSpeaking ? (
            <button
              type="button"
              onClick={handleInterrupt}
              style={{
                height: '42px',
                padding: '0 14px',
                borderRadius: '99px',
                background: 'rgba(239, 68, 68, 0.2)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                color: '#EF4444',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
              title="Stop Speech"
            >
              <Square style={{ width: '12px', height: '12px', fill: '#EF4444' }} />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReplay}
              style={{
                height: '42px',
                padding: '0 14px',
                borderRadius: '99px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#CBD5E1',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
              title="Re-read last response"
            >
              <Play style={{ width: '12px', height: '12px' }} />
              <span>Read</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleVoice}
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: isVoiceEnabled ? '#00E5FF' : '#64748B',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title={isVoiceEnabled ? 'Voice Output Active' : 'Voice Output Muted'}
          >
            {isVoiceEnabled ? <Volume2 style={{ width: '16px', height: '16px' }} /> : <VolumeX style={{ width: '16px', height: '16px' }} />}
          </button>
        </div>

        {/* Center: Cyber Text Input Box */}
        <div
          style={{
            flex: 1,
            maxWidth: '680px',
            position: 'relative',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <input
            type="text"
            placeholder="Ask Kyara anything in English, Hindi, or Hinglish..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{
              width: '100%',
              height: '46px',
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(0, 229, 255, 0.3)',
              borderRadius: '99px',
              padding: '0 52px 0 20px',
              color: '#F8FAFC',
              fontSize: '0.86rem',
              outline: 'none',
              boxShadow: '0 0 16px rgba(0, 229, 255, 0.1)',
              transition: 'all 0.2s ease'
            }}
          />
          <button
            type="button"
            onClick={() => handleSendMessage()}
            style={{
              position: 'absolute',
              right: '6px',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #0284C7 0%, #00E5FF 100%)',
              border: 'none',
              color: '#FFFFFF',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 10px rgba(0, 229, 255, 0.4)'
            }}
            title="Send Message"
          >
            <Send style={{ width: '15px', height: '15px', marginLeft: '2px' }} />
          </button>
        </div>

        {/* Right: Technical Telemetry Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.72rem', color: '#64748B' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10B981' }} />
            <span>Socket.IO Live</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#3B82F6' }} />
            <span>WebGL 60 FPS</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

