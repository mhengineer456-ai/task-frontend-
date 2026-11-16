import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Camera,
  MessageSquare,
  Sparkles,
  Square,
  Globe,
  Loader2,
  ChevronDown
} from 'lucide-react';
import Kyara3DCanvas from './Kyara3DCanvas';
import KyaraVoiceManager from './KyaraVoiceManager';

export default function Kyara3DStageModal({
  isOpen,
  onClose,
  chatMessages = [],
  onSendMessage,
  isAiTyping = false,
  isUserTyping: isUserTypingProp = false,
  userInput = '',
  activeUser = null
}) {
  const [cameraMode, setCameraMode] = useState('FULL_BODY'); // 'FULL_BODY' | 'MEDIUM' | 'CLOSE_UP'
  const [avatarState, setAvatarState] = useState('IDLE');
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [inputVal, setInputVal] = useState('');
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);
  const [language, setLanguage] = useState('en-US'); // 'en-US' | 'hi-IN'

  const canvasRef = useRef(null);
  const voiceManagerRef = useRef(null);
  const chatScrollRef = useRef(null);

  const isUserTyping = isUserTypingProp || Boolean(inputVal && inputVal.trim().length > 0);
  const currentTypingText = (inputVal && inputVal.trim().length > 0) ? inputVal : userInput;

  // Initialize Voice Manager
  useEffect(() => {
    if (!isOpen) return;

    const vm = new KyaraVoiceManager({
      onTranscript: ({ final, interim }) => {
        if (interim) {
          setInputVal(interim);
        }
        if (final) {
          setInputVal(final);
          if (onSendMessage) {
            onSendMessage(final);
            setInputVal('');
          }
        }
      },
      onSentenceStart: (sentence) => {
        const wordCount = sentence.split(/\s+/).length;
        const dur = Math.max(1.5, wordCount / 2.5);
        canvasRef.current?.scheduleSpeechText?.(sentence, dur);
      },
      onSpeechStart: () => {
        setIsSpeaking(true);
        setAvatarState('SPEAKING');
      },
      onSpeechEnd: () => {
        setIsSpeaking(false);
        setAvatarState('IDLE');
      },
      onStateChange: (st) => {
        setAvatarState(st);
        setIsListening(st === 'LISTENING');
      }
    });
    voiceManagerRef.current = vm;

    return () => {
      vm.interrupt();
    };
  }, [isOpen]);

  // Connect 3D Scene / Canvas to Voice Manager
  useEffect(() => {
    if (voiceManagerRef.current && canvasRef.current) {
      voiceManagerRef.current.setScene(canvasRef.current);
    }
  }, [isOpen]);

  const handleSceneReady = (scene) => {
    if (voiceManagerRef.current) {
      voiceManagerRef.current.setScene(scene || canvasRef.current);
    }
  };

  // Sync AI typing & user prompt composition state
  useEffect(() => {
    if (isAiTyping || isUserTyping) {
      setAvatarState('THINKING');
    } else if (!isSpeaking && !isListening) {
      setAvatarState('IDLE');
    }
  }, [isAiTyping, isUserTyping, isSpeaking, isListening]);

  // Scroll chat history drawer to bottom
  useEffect(() => {
    if (isHistoryDrawerOpen) {
      chatScrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isHistoryDrawerOpen]);

  // Speak incoming AI messages when open
  const prevMsgCountRef = useRef(chatMessages.length);
  useEffect(() => {
    if (!isOpen) return;
    if (chatMessages.length > prevMsgCountRef.current) {
      const lastMsg = chatMessages[chatMessages.length - 1];
      if (lastMsg && (lastMsg.isAi || lastMsg.senderId === 'pulse-bot') && lastMsg.text) {
        if (isVoiceEnabled && voiceManagerRef.current) {
          voiceManagerRef.current.speakText(lastMsg.text);
        }
      }
    }
    prevMsgCountRef.current = chatMessages.length;
  }, [chatMessages, isOpen, isVoiceEnabled]);

  if (!isOpen) return null;

  const handleSend = () => {
    const trimmed = inputVal.trim();
    if (!trimmed) return;
    setInputVal('');
    if (onSendMessage) {
      onSendMessage(trimmed);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleMic = () => {
    if (!voiceManagerRef.current) return;
    if (isListening) {
      voiceManagerRef.current.stopListening();
      setIsListening(false);
    } else {
      voiceManagerRef.current.startListening();
      setIsListening(true);
    }
  };

  const handleInterrupt = () => {
    if (voiceManagerRef.current) {
      voiceManagerRef.current.interrupt();
    }
    setIsSpeaking(false);
    setAvatarState('IDLE');
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'radial-gradient(circle at 50% 35%, #0B1528 0%, #040914 100%)',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        color: '#FFFFFF',
        overflow: 'hidden'
      }}
    >
      {/* Top Header Bar */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 24px',
          background: 'rgba(7, 13, 26, 0.65)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          zIndex: 20
        }}
      >
        {/* Brand & State */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '22px',
              height: '22px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #00E5FF 0%, #3B82F6 100%)',
              boxShadow: '0 0 14px rgba(0, 229, 255, 0.75)'
            }}
          />
          <div>
            <div style={{ fontSize: '1rem', fontWeight: 800, letterSpacing: '0.04em' }}>
              KYARA 3D VIRTUAL HUMAN
            </div>
            <div style={{ fontSize: '0.68rem', color: '#94A3B8', fontWeight: 600 }}>
              Production Enterprise AI Assistant • Real-Time WebGL Stage
            </div>
          </div>
        </div>

        {/* Center: Camera Preset Switcher & State Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              borderRadius: '99px',
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.12)'
            }}
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: avatarState === 'SPEAKING'
                  ? '#10B981'
                  : (avatarState === 'THINKING' ? '#38BDF8' : (avatarState === 'LISTENING' ? '#F59E0B' : '#00E5FF')),
                boxShadow: '0 0 10px currentColor'
              }}
            />
            <span style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.04em' }}>
              {avatarState}
            </span>
          </div>
        </div>

        {/* Right: Controls & Close */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: isVoiceEnabled ? '#38BDF8' : '#64748B',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
            title={isVoiceEnabled ? 'Mute Assistant Voice' : 'Unmute Assistant Voice'}
          >
            {isVoiceEnabled ? <Volume2 style={{ width: '16px', height: '16px' }} /> : <VolumeX style={{ width: '16px', height: '16px' }} />}
          </button>

          <button
            type="button"
            onClick={() => setIsHistoryDrawerOpen(!isHistoryDrawerOpen)}
            style={{
              background: isHistoryDrawerOpen ? 'rgba(0, 229, 255, 0.25)' : 'rgba(255, 255, 255, 0.08)',
              border: isHistoryDrawerOpen ? '1px solid #00E5FF' : '1px solid rgba(255, 255, 255, 0.15)',
              color: isHistoryDrawerOpen ? '#00E5FF' : '#FFFFFF',
              padding: '6px 14px',
              borderRadius: '99px',
              fontSize: '0.78rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            <MessageSquare style={{ width: '14px', height: '14px' }} />
            <span>Chat History</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#FFFFFF',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            title="Close Full-Screen 3D Stage"
          >
            <X style={{ width: '18px', height: '18px' }} />
          </button>
        </div>
      </header>

      {/* Main Stage: 3D Canvas + Overlay Controls */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <Kyara3DCanvas
          ref={canvasRef}
          cameraMode={cameraMode}
          avatarState={avatarState}
          isSpeaking={isSpeaking}
          onSceneReady={handleSceneReady}
        />

        {/* Floating Thinking Bubble on Top of Kyara (Active while typing or executing prompt command) */}
        {(isAiTyping || isUserTyping) && (
          <div
            className="kyara-top-thinking-bubble"
            style={{
              position: 'absolute',
              top: '68px',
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
                padding: '9px 18px',
                borderRadius: '24px',
                background: 'rgba(15, 23, 42, 0.92)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1.5px solid rgba(0, 229, 255, 0.6)',
                boxShadow: '0 8px 32px rgba(0, 229, 255, 0.22), 0 0 20px rgba(0, 229, 255, 0.28)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                maxWidth: '360px'
              }}
            >
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #00E5FF 0%, #3B82F6 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 10px rgba(0, 229, 255, 0.4)',
                  flexShrink: 0
                }}
              >
                <Sparkles style={{ width: '14px', height: '14px', color: '#FFFFFF', animation: 'spin 3s linear infinite' }} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '0.86rem', fontWeight: 800, color: '#F8FAFC', letterSpacing: '-0.01em' }}>
                    Thinking...
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#00E5FF', animation: 'aiThinkingPulse 1.2s infinite ease-in-out 0s' }} />
                    <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#00E5FF', animation: 'aiThinkingPulse 1.2s infinite ease-in-out 0.2s' }} />
                    <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#00E5FF', animation: 'aiThinkingPulse 1.2s infinite ease-in-out 0.4s' }} />
                  </div>
                </div>

                <span
                  style={{
                    fontSize: '0.72rem',
                    color: '#94A3B8',
                    fontWeight: 600,
                    marginTop: '2px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '240px'
                  }}
                >
                  {isAiTyping
                    ? 'Executing command & querying data...'
                    : (currentTypingText && currentTypingText.trim() ? `Processing: "${currentTypingText.trim().slice(0, 26)}${currentTypingText.trim().length > 26 ? '...' : ''}"` : 'Processing prompt...')}
                </span>
              </div>
            </div>

            {/* Thought bubble pointer dots trailing down towards Kyara */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', marginTop: '4px' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'rgba(15, 23, 42, 0.92)', border: '1px solid rgba(0, 229, 255, 0.5)', boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }} />
              <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'rgba(15, 23, 42, 0.92)', border: '1px solid rgba(0, 229, 255, 0.5)' }} />
            </div>
          </div>
        )}

        {/* Ambient Hologram Pedestal Light Flare */}
        <div
          style={{
            position: 'absolute',
            bottom: '15%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '420px',
            height: '120px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(0, 229, 255, 0.18) 0%, rgba(59, 130, 246, 0.05) 50%, transparent 80%)',
            pointerEvents: 'none',
            filter: 'blur(20px)'
          }}
        />

        {/* Floating Side Drawer: Conversation History (Toggleable) */}
        {isHistoryDrawerOpen && (
          <div
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              bottom: '100px',
              width: '360px',
              background: 'rgba(10, 18, 36, 0.88)',
              backdropFilter: 'blur(20px)',
              borderRadius: '20px',
              border: '1px solid rgba(0, 229, 255, 0.25)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
              display: 'flex',
              flexDirection: 'column',
              zIndex: 30,
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
              }}
            >
              <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#38BDF8' }}>
                Conversation Ledger
              </span>
              <button
                type="button"
                onClick={() => setIsHistoryDrawerOpen(false)}
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
              >
                <X style={{ width: '16px', height: '16px' }} />
              </button>
            </div>

            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}
            >
              {chatMessages.map((msg, idx) => {
                const isUser = msg.sender === 'user' || (msg.senderId && msg.senderId === activeUser?.id && !msg.isAi);
                return (
                  <div
                    key={msg.id || idx}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: isUser ? 'flex-end' : 'flex-start'
                    }}
                  >
                    <span style={{ fontSize: '0.66rem', color: '#64748B', marginBottom: '2px' }}>
                      {isUser ? 'You' : 'Kyara AI'}
                    </span>
                    <div
                      style={{
                        maxWidth: '85%',
                        padding: '8px 12px',
                        borderRadius: isUser ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                        background: isUser ? 'rgba(59, 130, 246, 0.25)' : 'rgba(255, 255, 255, 0.08)',
                        border: isUser ? '1px solid rgba(59, 130, 246, 0.4)' : '1px solid rgba(255, 255, 255, 0.1)',
                        fontSize: '0.8rem',
                        lineHeight: 1.45,
                        color: '#F1F5F9'
                      }}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}
              <div ref={chatScrollRef} />
            </div>
          </div>
        )}

        {/* Floating Bottom Holographic Composer */}
        <div
          style={{
            position: 'absolute',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '90%',
            maxWidth: '680px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            zIndex: 25
          }}
        >
          {/* Interrupt Banner when Speaking */}
          {isSpeaking && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                padding: '6px 16px',
                borderRadius: '99px',
                background: 'rgba(239, 68, 68, 0.18)',
                border: '1px solid rgba(239, 68, 68, 0.45)',
                color: '#F87171',
                fontSize: '0.76rem',
                fontWeight: 700,
                backdropFilter: 'blur(10px)',
                margin: '0 auto',
                cursor: 'pointer'
              }}
              onClick={handleInterrupt}
            >
              <Square style={{ width: '12px', height: '12px', fill: '#F87171' }} />
              <span>Kyara is speaking • Click here or speak to interrupt</span>
            </div>
          )}

          {/* Futuristic Glass Input Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: 'rgba(12, 22, 44, 0.85)',
              backdropFilter: 'blur(24px)',
              borderRadius: '99px',
              padding: '6px 8px 6px 18px',
              border: isListening
                ? '1.5px solid #00E5FF'
                : '1.5px solid rgba(255, 255, 255, 0.16)',
              boxShadow: isListening
                ? '0 0 25px rgba(0, 229, 255, 0.45)'
                : '0 8px 32px rgba(0, 0, 0, 0.45)',
              transition: 'all 0.2s ease'
            }}
          >
            {/* Microphone Button with Dynamic Glow */}
            <button
              type="button"
              onClick={toggleMic}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                background: isListening
                  ? 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)'
                  : 'linear-gradient(135deg, #00E5FF 0%, #3B82F6 100%)',
                border: 'none',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: isListening
                  ? '0 0 16px rgba(239, 68, 68, 0.7)'
                  : '0 0 16px rgba(0, 229, 255, 0.5)',
                marginRight: '12px',
                flexShrink: 0
              }}
              title={isListening ? 'Stop Listening' : 'Speak to Kyara'}
            >
              {isListening ? <MicOff style={{ width: '18px', height: '18px' }} /> : <Mic style={{ width: '18px', height: '18px' }} />}
            </button>

            {/* Input Field */}
            <input
              type="text"
              placeholder={isListening ? 'Listening to your voice...' : 'Ask Kyara anything (speech or text)...'}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                fontSize: '0.92rem',
                color: '#FFFFFF',
                background: 'transparent'
              }}
            />

            {/* Send Button */}
            <button
              type="button"
              onClick={handleSend}
              disabled={!inputVal.trim() || isAiTyping}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                background: inputVal.trim()
                  ? 'linear-gradient(135deg, #00E5FF 0%, #3B82F6 100%)'
                  : 'rgba(255, 255, 255, 0.1)',
                border: 'none',
                color: inputVal.trim() ? '#FFFFFF' : '#64748B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: inputVal.trim() ? 'pointer' : 'default',
                boxShadow: inputVal.trim() ? '0 0 16px rgba(0, 229, 255, 0.5)' : 'none',
                flexShrink: 0
              }}
              title="Send Message"
            >
              {isAiTyping ? (
                <Loader2 style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite' }} />
              ) : (
                <Send style={{ width: '16px', height: '16px', marginLeft: '2px' }} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

