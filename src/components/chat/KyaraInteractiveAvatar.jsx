import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Volume2,
  VolumeX,
  Sparkles,
  Play,
  Square,
  MessageSquare,
  RefreshCw,
  Loader2
} from 'lucide-react';
import {
  isHindiOrHinglish,
  cleanForSpeech,
  splitIntoSentences,
  selectOptimalVoice,
  prepareTextForVoice
} from '../../utils/hinglishToHindiPhonetics';

export const KYARA_FRAMES = {
  default: '/kyara-bust.png',
  speak1: '/kyara-bust.png',
  speak2: '/kyara-bust.png',
  blink: '/kyara-bust.png'
};

export default function KyaraInteractiveAvatar({
  onOpenModal,
  isAiTyping = false,
  latestAiMessage = '',
  autoSpeakNew = false
}) {
  const [currentFrame, setCurrentFrame] = useState('default');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem('kyara_voice_enabled');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });
  const [spokenSnippet, setSpokenSnippet] = useState('');
  const [showSpeechBubble, setShowSpeechBubble] = useState(false);
  const [availableVoices, setAvailableVoices] = useState([]);

  const prevMessageRef = useRef('');
  const blinkTimerRef = useRef(null);
  const talkTimerRef = useRef(null);
  const speechQueueRef = useRef([]);
  const isPlayingQueueRef = useRef(false);
  const pauseTimerRef = useRef(null);

  // 1. Preload animation frames to guarantee zero flicker
  useEffect(() => {
    Object.values(KYARA_FRAMES).forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // 2. Discover available browser voices
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    const updateVoices = () => {
      const v = window.speechSynthesis.getVoices();
      if (v && v.length > 0) {
        setAvailableVoices(v);
      }
    };

    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;
  }, []);

  // 3. Complete Stop & Interruption Handler
  const stopSpeaking = useCallback(() => {
    speechQueueRef.current = [];
    isPlayingQueueRef.current = false;

    if (pauseTimerRef.current) {
      clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }

    if (talkTimerRef.current) {
      clearInterval(talkTimerRef.current);
      talkTimerRef.current = null;
    }

    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    setIsSpeaking(false);
    setCurrentFrame('default');
  }, []);

  // 4. Sequential Sentence-by-Sentence Queue Player with Native Phonetic Transliteration
  const playNextSentence = useCallback(() => {
    if (speechQueueRef.current.length === 0) {
      isPlayingQueueRef.current = false;
      setIsSpeaking(false);
      setCurrentFrame('default');
      if (talkTimerRef.current) {
        clearInterval(talkTimerRef.current);
        talkTimerRef.current = null;
      }
      setTimeout(() => setShowSpeechBubble(false), 2400);
      return;
    }

    isPlayingQueueRef.current = true;
    setIsSpeaking(true);

    const sentence = speechQueueRef.current.shift();
    const isHinglish = isHindiOrHinglish(sentence);
    const voiceMatch = selectOptimalVoice(availableVoices, isHinglish);

    // Prepare text tailored to the selected voice (Devanagari for Hindi voices, Phonetic for Western voices)
    const textToSpeak = prepareTextForVoice(sentence, voiceMatch, isHinglish);

    // Visible text preview in speech bubble
    const preview = sentence.length > 110 ? sentence.slice(0, 107) + '...' : sentence;
    setSpokenSnippet(preview);
    setShowSpeechBubble(true);

    // Build utterance
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    if (voiceMatch?.voice) {
      utterance.voice = voiceMatch.voice;
      utterance.lang = voiceMatch.lang || (isHinglish ? 'hi-IN' : 'en-US');
    } else if (isHinglish) {
      utterance.lang = 'hi-IN';
    } else {
      utterance.lang = 'en-US';
    }

    // Natural human cadence
    utterance.rate = isHinglish ? 0.94 : 0.98;
    utterance.pitch = 1.02;

    if (typeof window !== 'undefined') {
      window.__kyaraActiveUtterance = utterance;
    }

    utterance.onstart = () => {
      if (!talkTimerRef.current) {
        const frames = ['speak1', 'speak2', 'speak1', 'default'];
        let idx = 0;
        talkTimerRef.current = setInterval(() => {
          idx = (idx + 1) % frames.length;
          setCurrentFrame(frames[idx]);
        }, 170);
      }
    };

    utterance.onend = () => {
      // Natural human breathing pause between sentences (180ms)
      setCurrentFrame('default');
      pauseTimerRef.current = setTimeout(() => {
        playNextSentence();
      }, 180);
    };

    utterance.onerror = () => {
      setCurrentFrame('default');
      playNextSentence();
    };

    window.speechSynthesis.speak(utterance);
  }, [availableVoices]);

  // 5. Core speak function: Takes raw text, cleans it, and initiates sentence queue
  const speakText = useCallback(
    (rawText) => {
      if (!rawText || typeof window === 'undefined' || !window.speechSynthesis) return;

      stopSpeaking();

      const cleaned = cleanForSpeech(rawText);
      if (!cleaned) return;

      const sentences = splitIntoSentences(cleaned);
      if (sentences.length === 0) return;

      speechQueueRef.current = sentences;
      playNextSentence();
    },
    [stopSpeaking, playNextSentence]
  );

  // 6. Automatic speech trigger when new AI response arrives
  useEffect(() => {
    if (!latestAiMessage || latestAiMessage === prevMessageRef.current) return;
    prevMessageRef.current = latestAiMessage;

    if (isVoiceEnabled && autoSpeakNew) {
      speakText(latestAiMessage);
    }
  }, [latestAiMessage, isVoiceEnabled, autoSpeakNew, speakText]);

  // 7. Natural Idle Eye-Blinking (Every 3.8 to 5.4 seconds)
  useEffect(() => {
    if (isSpeaking || isAiTyping) return;

    const scheduleNextBlink = () => {
      const delay = Math.random() * 1600 + 3800; // 3.8s to 5.4s
      blinkTimerRef.current = setTimeout(() => {
        setCurrentFrame('blink');
        setTimeout(() => {
          setCurrentFrame('default');
          scheduleNextBlink();
        }, 150); // 150ms natural blink duration
      }, delay);
    };

    scheduleNextBlink();

    return () => {
      if (blinkTimerRef.current) {
        clearTimeout(blinkTimerRef.current);
      }
    };
  }, [isSpeaking, isAiTyping]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      if (blinkTimerRef.current) clearTimeout(blinkTimerRef.current);
    };
  }, [stopSpeaking]);

  // Toggle voice setting
  const handleToggleVoice = (e) => {
    e.stopPropagation();
    const nextState = !isVoiceEnabled;
    setIsVoiceEnabled(nextState);
    try {
      localStorage.setItem('kyara_voice_enabled', String(nextState));
    } catch {}

    if (nextState && latestAiMessage && !isSpeaking) {
      speakText(latestAiMessage);
    } else if (!nextState && isSpeaking) {
      stopSpeaking();
    }
  };

  // Replay / Manual Play button
  const handleManualPlay = (e) => {
    e.stopPropagation();
    if (isSpeaking) {
      stopSpeaking();
    } else {
      const toSay =
        latestAiMessage ||
        "Hello! I'm Kyara, your personal AI assistant. How can I help you manage your day and factory operations?";
      speakText(toSay);
    }
  };

  return (
    <div
      className="kyara-interactive-avatar-root"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        userSelect: 'none'
      }}
    >
      {/* ====================================================================
         HOLOGRAPHIC DYNAMIC SPEECH BUBBLE (POPS OUT WHEN KYARA SPEAKS)
         ==================================================================== */}
      {showSpeechBubble && (
        <div
          className="kyara-speech-bubble-pop"
          style={{
            position: 'absolute',
            bottom: '100%',
            right: '-10px',
            marginBottom: '12px',
            width: '240px',
            background: 'rgba(15, 23, 42, 0.92)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1.5px solid rgba(56, 189, 248, 0.7)',
            borderRadius: '16px',
            padding: '10px 14px',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35), 0 0 20px rgba(56, 189, 248, 0.3)',
            color: '#FFFFFF',
            zIndex: 30,
            animation: 'speechBubbleFade 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        >
          {/* Arrow pointing down to Kyara */}
          <div
            style={{
              position: 'absolute',
              bottom: '-8px',
              right: '48px',
              width: 0,
              height: 0,
              borderLeft: '7px solid transparent',
              borderRight: '7px solid transparent',
              borderTop: '8px solid rgba(56, 189, 248, 0.7)'
            }}
          />

          {/* Bubble Header with Sound Frequency Equalizer */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '5px',
              borderBottom: '1px solid rgba(56, 189, 248, 0.25)',
              paddingBottom: '4px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#38BDF8',
                  boxShadow: '0 0 8px #38BDF8'
                }}
              />
              <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#38BDF8', letterSpacing: '0.04em' }}>
                KYARA VOICE
              </span>
            </div>

            {/* Animated Audio Equalizer Bars */}
            <div className="kyara-audio-equalizer">
              <span className="eq-bar eq-1" />
              <span className="eq-bar eq-2" />
              <span className="eq-bar eq-3" />
              <span className="eq-bar eq-4" />
            </div>
          </div>

          <p
            style={{
              fontSize: '0.78rem',
              lineHeight: 1.4,
              color: 'rgba(240, 249, 255, 0.95)',
              margin: 0,
              fontWeight: 500
            }}
          >
            "{spokenSnippet}"
          </p>
        </div>
      )}

      {/* ====================================================================
         STANDALONE CUTOUT BUST PORTRAIT (NO CIRCLE, CUTOUT WITH DYNAMIC FRAMES)
         ==================================================================== */}
      <div
        onClick={onOpenModal}
        className={`kyara-bust-container ${isSpeaking ? 'is-speaking' : ''} ${isAiTyping ? 'is-thinking' : ''}`}
        style={{
          position: 'relative',
          width: '128px',
          height: '148px',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          cursor: 'pointer'
        }}
        title="Click to interact with 3D Holographic Kyara"
      >
        {/* Holographic Cybernetic Voice Wave Rings (Active when speaking) */}
        {isSpeaking && (
          <div className="kyara-voice-sound-waves">
            <span className="wave-ring wave-1" />
            <span className="wave-ring wave-2" />
            <span className="wave-ring wave-3" />
          </div>
        )}

        {/* Ambient Backlight Radial Glow */}
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            width: isSpeaking ? '125px' : '110px',
            height: isSpeaking ? '105px' : '90px',
            borderRadius: '50%',
            background: isSpeaking
              ? 'radial-gradient(circle, rgba(56, 189, 248, 0.45) 0%, rgba(99, 102, 241, 0.22) 55%, transparent 75%)'
              : 'radial-gradient(circle, rgba(56, 189, 248, 0.26) 0%, rgba(99, 102, 241, 0.1) 55%, transparent 75%)',
            filter: 'blur(12px)',
            pointerEvents: 'none',
            zIndex: 0,
            transition: 'all 0.3s ease'
          }}
        />

        {/* The Animated Cutout Image Frame (Cel Switcher) */}
        <img
          src={KYARA_FRAMES[currentFrame] || KYARA_FRAMES.default}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/kyara-model.png';
          }}
          alt="Kyara AI Speaking Avatar"
          className="kyara-animated-bust-img"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            objectPosition: 'bottom center',
            position: 'relative',
            zIndex: 2,
            filter: isSpeaking
              ? 'drop-shadow(0 12px 24px rgba(56, 189, 248, 0.55)) drop-shadow(0 2px 6px rgba(0, 0, 0, 0.12))'
              : 'drop-shadow(0 10px 20px rgba(56, 189, 248, 0.35)) drop-shadow(0 2px 6px rgba(0, 0, 0, 0.08))',
            transition: 'filter 0.25s ease'
          }}
        />

        {/* Status Pill on Kyara's Shoulder */}
        <div
          style={{
            position: 'absolute',
            top: '4px',
            right: '-6px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '3px 8px',
            borderRadius: '99px',
            background: isSpeaking
              ? 'rgba(14, 165, 233, 0.95)'
              : isAiTyping
              ? 'rgba(245, 158, 11, 0.95)'
              : 'rgba(255, 255, 255, 0.96)',
            backdropFilter: 'blur(8px)',
            border: isSpeaking ? '1px solid #38BDF8' : isAiTyping ? '1px solid #FCD34D' : '1px solid #E2E8F0',
            boxShadow: isSpeaking ? '0 0 12px rgba(56, 189, 248, 0.6)' : '0 2px 8px rgba(0, 0, 0, 0.06)',
            color: isSpeaking || isAiTyping ? '#FFFFFF' : '#059669',
            zIndex: 5,
            transition: 'all 0.2s ease'
          }}
        >
          {isAiTyping ? (
            <>
              <Loader2 style={{ width: '8px', height: '8px', animation: 'spin 1s linear infinite' }} />
              <span style={{ fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.02em' }}>Thinking</span>
            </>
          ) : isSpeaking ? (
            <>
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#FFFFFF',
                  boxShadow: '0 0 8px #FFFFFF',
                  animation: 'pulse 1s infinite'
                }}
              />
              <span style={{ fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.02em' }}>Speaking</span>
            </>
          ) : (
            <>
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#10B981',
                  boxShadow: '0 0 6px #10B981'
                }}
              />
              <span style={{ fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.02em' }}>Online</span>
            </>
          )}
        </div>
      </div>

      {/* ====================================================================
         NAME & TITLE (MATCHING THEME IMAGE: "Kyara / AI Assistant")
         ==================================================================== */}
      <div style={{ marginTop: '2px', textAlign: 'center', position: 'relative', zIndex: 2 }}>
        <div
          style={{
            fontSize: '1.02rem',
            fontWeight: 800,
            color: '#1E293B',
            letterSpacing: '-0.02em',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            justifyContent: 'center'
          }}
        >
          <span>Kyara</span>
          {isSpeaking && (
            <Sparkles style={{ width: '12px', height: '12px', color: '#0284C7', animation: 'pulse 1s infinite' }} />
          )}
        </div>
        <div style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>
          AI Assistant
        </div>
        <button
          type="button"
          onClick={onOpenModal}
          style={{
            background: 'none',
            border: 'none',
            color: '#0284C7',
            fontSize: '0.68rem',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            cursor: 'pointer',
            padding: '2px 6px',
            borderRadius: '99px',
            marginTop: '2px'
          }}
          title="Open Full 3D AI Assistant Virtual Stage"
        >
          <Sparkles style={{ width: '10px', height: '10px' }} />
          <span>Tap for 3D Assistant</span>
        </button>
      </div>

      {/* ====================================================================
         INTERACTIVE AUDIO CONTROLS (LISTEN, MUTE/UNMUTE, REPLAY)
         ==================================================================== */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          marginTop: '6px',
          padding: '3px 8px',
          borderRadius: '99px',
          background: 'rgba(255, 255, 255, 0.85)',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)'
        }}
      >
        {/* Speak / Pause Audio Button */}
        <button
          type="button"
          onClick={handleManualPlay}
          style={{
            background: isSpeaking ? '#EF4444' : '#0284C7',
            border: 'none',
            borderRadius: '50%',
            width: '20px',
            height: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            cursor: 'pointer',
            padding: 0,
            transition: 'transform 0.15s ease'
          }}
          title={isSpeaking ? 'Stop speaking' : 'Listen to Kyara'}
        >
          {isSpeaking ? (
            <Square style={{ width: '9px', height: '9px' }} />
          ) : (
            <Play style={{ width: '9px', height: '9px', marginLeft: '1px' }} />
          )}
        </button>

        {/* Voice On/Off Toggle Button */}
        <button
          type="button"
          onClick={handleToggleVoice}
          style={{
            background: 'none',
            border: 'none',
            color: isVoiceEnabled ? '#0284C7' : '#94A3B8',
            cursor: 'pointer',
            padding: '2px',
            display: 'flex',
            alignItems: 'center',
            gap: '3px',
            fontSize: '0.68rem',
            fontWeight: 700
          }}
          title={isVoiceEnabled ? 'Auto-Voice: Enabled (click to mute)' : 'Auto-Voice: Muted (click to enable)'}
        >
          {isVoiceEnabled ? (
            <>
              <Volume2 style={{ width: '12px', height: '12px' }} />
              <span>Voice</span>
            </>
          ) : (
            <>
              <VolumeX style={{ width: '12px', height: '12px' }} />
              <span>Muted</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
