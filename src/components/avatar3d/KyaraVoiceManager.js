/**
 * KyaraVoiceManager
 * 
 * Production-ready Voice Input & Natural Human Voice Output for Kyara 3D Virtual Human.
 * Features:
 * 1. Web Speech Recognition (Speech-to-Text) with auto-restart & silence detection
 * 2. High-Fidelity Natural Human Voice Selection (Neural/Natural female voices)
 * 3. Multi-Tier Language Adaptation (Devanagari for Hindi voices, Roman for Indian English, Phonetic for Western English)
 * 4. Conversational sentence chunking queue with organic human breath pauses
 * 5. Chrome Windows garbage collection watchdog to prevent midway speech drops
 * 6. Instant conversational interruption
 */

import {
  isHindiOrHinglish,
  cleanForSpeech,
  splitIntoSentences,
  selectOptimalVoice,
  prepareTextForVoice
} from '../../utils/hinglishToHindiPhonetics';

export class KyaraVoiceManager {
  constructor(options = {}) {
    this.options = options;
    this.scene = null;

    this.recognition = null;
    this.isListening = false;
    this.availableVoices = [];
    this.isVoiceEnabled = true;

    // Sentence chunking audio queue
    this.speechQueue = [];
    this.isPlayingQueue = false;
    this.currentUtterance = null;
    this.pauseTimer = null;
    this.watchdogTimer = null;

    // Callbacks
    this.onTranscript = options.onTranscript || null;
    this.onSpeechStart = options.onSpeechStart || null;
    this.onSpeechEnd = options.onSpeechEnd || null;
    this.onSentenceStart = options.onSentenceStart || null;
    this.onStateChange = options.onStateChange || null;

    this.initVoices();
    this.initRecognition();
  }

  setScene(sceneInstance) {
    this.scene = sceneInstance;
  }

  initVoices() {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    const loadVoices = () => {
      try {
        const voices = window.speechSynthesis.getVoices();
        if (voices && voices.length > 0) {
          this.availableVoices = voices;
        }
      } catch (e) {
        console.warn('[KyaraVoiceManager] Voice load error:', e);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    // Polling retry for browsers where onvoiceschanged doesn't trigger immediately
    let retries = 0;
    const pollInterval = setInterval(() => {
      retries++;
      if (this.availableVoices.length > 0 || retries > 10) {
        clearInterval(pollInterval);
      } else {
        loadVoices();
      }
    }, 150);
  }

  initRecognition() {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    try {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onstart = () => {
        this.isListening = true;
        if (this.onStateChange) this.onStateChange('LISTENING');
        if (this.scene) this.scene.setAvatarState('LISTENING');
      };

      this.recognition.onresult = (event) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }

        if (this.onTranscript) {
          this.onTranscript({ final, interim });
        }
      };

      this.recognition.onerror = () => {
        this.isListening = false;
        if (this.onStateChange) this.onStateChange('IDLE');
        if (this.scene) this.scene.setAvatarState('IDLE');
      };

      this.recognition.onend = () => {
        this.isListening = false;
        if (this.onStateChange) this.onStateChange('IDLE');
        if (this.scene) this.scene.setAvatarState('IDLE');
      };
    } catch (e) {
      console.warn('[KyaraVoiceManager] SpeechRecognition initialization error:', e);
    }
  }

  startListening() {
    if (this.recognition && !this.isListening) {
      try {
        this.interrupt();
        this.recognition.start();
      } catch (err) {
        console.warn('Microphone start error:', err);
      }
    }
  }

  stopListening() {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (err) {}
    }
  }

  speakText(text, emotionOrCallback = null, finalCallback = null) {
    if (!this.isVoiceEnabled || !text || typeof window === 'undefined' || !window.speechSynthesis) {
      if (typeof emotionOrCallback === 'function') emotionOrCallback();
      if (finalCallback) finalCallback();
      return;
    }

    if (typeof emotionOrCallback === 'object' && emotionOrCallback !== null) {
      this.currentEmotion = emotionOrCallback;
    } else if (typeof emotionOrCallback === 'function') {
      finalCallback = emotionOrCallback;
      this.currentEmotion = null;
    }

    this.interrupt();

    const cleaned = cleanForSpeech(text);
    if (!cleaned) {
      if (finalCallback) finalCallback();
      return;
    }

    const sentences = splitIntoSentences(cleaned);
    if (sentences.length === 0) {
      if (finalCallback) finalCallback();
      return;
    }

    this.speechQueue = sentences;
    this.playNextInQueue(finalCallback);
  }

  playNextInQueue(finalCallback = null) {
    if (this.speechQueue.length === 0) {
      this.isPlayingQueue = false;
      this.clearWatchdog();
      if (this.scene) this.scene.setAvatarState('IDLE');
      if (this.onSpeechEnd) this.onSpeechEnd();
      if (finalCallback) finalCallback();
      return;
    }

    this.isPlayingQueue = true;
    const currentSentence = this.speechQueue.shift();
    const isHinglish = isHindiOrHinglish(currentSentence);
    const voiceMatch = selectOptimalVoice(this.availableVoices, isHinglish);

    // Prepare text tailored to the selected voice (Devanagari for Hindi voices, Phonetic for Western voices)
    const textToSpeak = prepareTextForVoice(currentSentence, voiceMatch, isHinglish);

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    if (voiceMatch?.voice) {
      utterance.voice = voiceMatch.voice;
      utterance.lang = voiceMatch.lang || (isHinglish ? 'hi-IN' : 'en-US');
    } else if (isHinglish) {
      utterance.lang = 'hi-IN';
    } else {
      utterance.lang = 'en-US';
    }

    // Natural human conversational cadence modulated by emotional affective state
    const baseRate = isHinglish ? 0.94 : 0.98;
    const emotionRate = this.currentEmotion?.voice?.rate || 1.0;
    utterance.rate = Math.max(0.7, Math.min(1.2, baseRate * emotionRate));

    const basePitch = 1.02;
    const emotionPitch = this.currentEmotion?.voice?.pitch || 1.0;
    utterance.pitch = Math.max(0.8, Math.min(1.3, basePitch * emotionPitch));

    // Prevent Chrome garbage collection bug on Windows by storing on global window
    if (typeof window !== 'undefined') {
      window.__kyaraActiveUtterance = utterance;
    }

    utterance.onstart = () => {
      this.currentUtterance = utterance;
      if (this.scene) {
        const wordCount = currentSentence.split(/\s+/).length;
        const durationSec = Math.max(1.2, wordCount / 2.6);
        this.scene.scheduleSpeechText(currentSentence, durationSec);
      }
      if (this.onSentenceStart) {
        this.onSentenceStart(currentSentence);
      }
      if (this.onSpeechStart) {
        this.onSpeechStart();
      }

      // Start watchdog timer: if utterance hangs for >15s, advance queue
      this.resetWatchdog(finalCallback);
    };

    utterance.onend = () => {
      this.clearWatchdog();
      this.currentUtterance = null;
      if (typeof window !== 'undefined') {
        window.__kyaraActiveUtterance = null;
      }

      // 160ms organic human breath pause before next sentence
      this.pauseTimer = setTimeout(() => {
        this.playNextInQueue(finalCallback);
      }, 160);
    };

    utterance.onerror = (e) => {
      this.clearWatchdog();
      this.currentUtterance = null;
      if (typeof window !== 'undefined') {
        window.__kyaraActiveUtterance = null;
      }
      this.playNextInQueue(finalCallback);
    };

    window.speechSynthesis.speak(utterance);
  }

  resetWatchdog(finalCallback) {
    this.clearWatchdog();
    this.watchdogTimer = setTimeout(() => {
      if (this.currentUtterance && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        this.playNextInQueue(finalCallback);
      }
    }, 15000);
  }

  clearWatchdog() {
    if (this.watchdogTimer) {
      clearTimeout(this.watchdogTimer);
      this.watchdogTimer = null;
    }
  }

  interrupt() {
    this.speechQueue = [];
    this.isPlayingQueue = false;
    this.clearWatchdog();

    if (this.pauseTimer) {
      clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }

    if (typeof window !== 'undefined') {
      window.__kyaraActiveUtterance = null;
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    }

    if (this.scene) {
      this.scene.setAvatarState('INTERRUPTED');
      if (this.scene.lipSync) {
        this.scene.lipSync.resetToRest();
      }
    }
  }

  setVoiceEnabled(enabled) {
    this.isVoiceEnabled = Boolean(enabled);
    if (!enabled) this.interrupt();
  }
}

export default KyaraVoiceManager;
