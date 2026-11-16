/**
 * KyaraLipSyncEngine
 * 
 * Production-ready phoneme/viseme-based lip synchronization engine for Kyara 3D avatar.
 * Supports:
 * 1. Standard visemes: AA, EE, IH, OH, OO, FV, MBP, L, WQ, TH, CH, SS, REST
 * 2. Morph target / blendshape mapping to standard ReadyPlayerMe, VRM, and procedural rigs
 * 3. Real-time Web Audio API frequency bin analysis (RMS volume, formant analysis)
 * 4. Smooth interpolation (lerp) between mouth targets for natural articulation
 */

// Viseme definition map with mouth opening, width, and lip pinch parameters
export const VISEME_MAP = {
  REST: { open: 0.0, width: 0.0, pucker: 0.0, teeth: 0.0, jaw: 0.0 },
  AA:   { open: 0.85, width: 0.35, pucker: 0.0, teeth: 0.2, jaw: 0.8 },  // "father", "car"
  EE:   { open: 0.3,  width: 0.9,  pucker: 0.0, teeth: 0.7, jaw: 0.3 },  // "see", "meet"
  IH:   { open: 0.45, width: 0.5,  pucker: 0.0, teeth: 0.4, jaw: 0.4 },  // "bit", "is"
  OH:   { open: 0.7,  width: -0.2, pucker: 0.6, teeth: 0.1, jaw: 0.65 }, // "go", "boat"
  OO:   { open: 0.35, width: -0.6, pucker: 0.95,teeth: 0.0, jaw: 0.35 }, // "too", "food"
  FV:   { open: 0.15, width: 0.2,  pucker: 0.1, teeth: 0.85, jaw: 0.2 }, // "five", "voice"
  MBP:  { open: 0.0,  width: 0.0,  pucker: 0.15,teeth: 0.0, jaw: 0.0 },  // "my", "best", "pen" (closed lips)
  L:    { open: 0.4,  width: 0.4,  pucker: 0.0, teeth: 0.5, jaw: 0.35 }, // "light", "look"
  WQ:   { open: 0.3,  width: -0.4, pucker: 0.8, teeth: 0.0, jaw: 0.25 }, // "we", "quick"
  TH:   { open: 0.25, width: 0.3,  pucker: 0.0, teeth: 0.6, jaw: 0.25 }, // "think", "the"
  CH:   { open: 0.35, width: 0.1,  pucker: 0.5, teeth: 0.9, jaw: 0.35 }, // "check", "judge"
  SS:   { open: 0.15, width: 0.6,  pucker: 0.0, teeth: 0.95, jaw: 0.15 }  // "sun", "yes"
};

// Character to Viseme approximation dictionary for text-to-viseme timing
const CHAR_TO_VISEME = {
  a: 'AA', e: 'EE', i: 'IH', o: 'OH', u: 'OO',
  b: 'MBP', p: 'MBP', m: 'MBP',
  f: 'FV', v: 'FV',
  w: 'WQ',
  l: 'L',
  t: 'TH', d: 'TH',
  s: 'SS', z: 'SS', c: 'SS',
  j: 'CH', g: 'CH',
  r: 'REST', ' ': 'REST', ',': 'REST', '.': 'REST', '!': 'REST', '?': 'REST'
};

export class KyaraLipSyncEngine {
  constructor() {
    this.audioContext = null;
    this.analyser = null;
    this.dataArray = null;
    this.sourceNode = null;
    this.isAudioListening = false;

    // Current blended values
    this.currentValues = {
      open: 0,
      width: 0,
      pucker: 0,
      teeth: 0,
      jaw: 0
    };

    // Target values
    this.targetValues = { ...VISEME_MAP.REST };

    // Text viseme timeline
    this.visemeTimeline = [];
    this.timelineStartTime = 0;
    this.isTimelineActive = false;

    // Smoothing factor (higher = faster mouth snap, lower = smoother transition)
    this.smoothingSpeed = 16.0;
  }

  /**
   * Connect an HTMLAudioElement or MediaStream to the Web Audio Analyser
   */
  connectAudioSource(audioElementOrStream) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.audioContext) {
        this.audioContext = new AudioCtx();
      }

      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }

      if (!this.analyser) {
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 512;
        this.analyser.smoothingTimeConstant = 0.5;
        this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      }

      if (audioElementOrStream instanceof HTMLAudioElement) {
        if (!audioElementOrStream._webaudio_connected) {
          const source = this.audioContext.createMediaElementSource(audioElementOrStream);
          source.connect(this.analyser);
          this.analyser.connect(this.audioContext.destination);
          audioElementOrStream._webaudio_connected = true;
          this.sourceNode = source;
        }
      } else if (audioElementOrStream instanceof MediaStream) {
        const source = this.audioContext.createMediaStreamSource(audioElementOrStream);
        source.connect(this.analyser);
        this.sourceNode = source;
      }

      this.isAudioListening = true;
    } catch (err) {
      console.warn('[KyaraLipSyncEngine] Audio analysis connect warning:', err);
    }
  }

  /**
   * Schedule viseme timeline from spoken text string with duration (supports English, Hindi, Hinglish)
   */
  scheduleVisemesFromText(text, totalDurationSeconds = 3.0) {
    if (!text || typeof text !== 'string') return;
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return;

    const timeline = [];
    const wordDuration = Math.max(0.18, totalDurationSeconds / words.length);
    let currentTime = 0;

    for (let w = 0; w < words.length; w++) {
      const word = words[w].toLowerCase();
      // Syllables per word
      const syllableCount = Math.max(1, Math.min(5, Math.ceil(word.length / 2.2)));
      const syllableDuration = wordDuration / syllableCount;

      for (let s = 0; s < syllableCount; s++) {
        const visemePalette = ['AA', 'OH', 'EE', 'IH', 'MBP', 'FV', 'SS'];
        const chosen = s === 0 ? (['m', 'b', 'p', 'म', 'ब', 'प'].some(c => word.startsWith(c)) ? 'MBP' : 'AA') : visemePalette[(w * 3 + s) % visemePalette.length];

        timeline.push({
          time: currentTime,
          duration: syllableDuration * 0.85,
          viseme: chosen
        });
        currentTime += syllableDuration;
      }
    }

    this.visemeTimeline = timeline;
    this.timelineStartTime = performance.now() / 1000;
    this.isTimelineActive = true;
  }

  /**
   * Immediately reset mouth to neutral resting position
   */
  resetToRest() {
    this.targetValues = { ...VISEME_MAP.REST };
    this.isTimelineActive = false;
    this.visemeTimeline = [];
  }

  /**
   * Set target viseme directly
   */
  setTargetViseme(visemeName, intensity = 1.0) {
    const template = VISEME_MAP[visemeName] || VISEME_MAP.REST;
    this.targetValues = {
      open: template.open * intensity,
      width: template.width * intensity,
      pucker: template.pucker * intensity,
      teeth: template.teeth * intensity,
      jaw: template.jaw * intensity
    };
  }

  /**
   * Update frame called inside Three.js requestAnimationFrame loop
   * @param {number} delta - delta time in seconds
   * @param {boolean} isSpeaking - whether avatar is actively speaking
   * @param {Object} morphTargets - morph target map from character mesh
   */
  update(delta, isSpeaking, morphTargets = null) {
    const dt = Math.min(0.05, Math.max(0.001, delta));

    if (!isSpeaking) {
      this.resetToRest();
    } else if (this.isAudioListening && this.analyser) {
      // Analyze live audio frequencies to compute dynamic mouth shape
      this.analyser.getByteFrequencyData(this.dataArray);
      let sum = 0;
      let lowFreqSum = 0; // Vowel depth (100Hz - 600Hz)
      let highFreqSum = 0; // Consonants / sibilants (2kHz - 8kHz)

      const totalBins = this.dataArray.length;
      const lowCutoff = Math.floor(totalBins * 0.15);
      const highCutoff = Math.floor(totalBins * 0.6);

      for (let i = 0; i < totalBins; i++) {
        const val = this.dataArray[i];
        sum += val;
        if (i < lowCutoff) lowFreqSum += val;
        if (i > highCutoff) highFreqSum += val;
      }

      const rmsVolume = sum / totalBins / 255;
      const lowEnergy = lowFreqSum / lowCutoff / 255;
      const highEnergy = highFreqSum / (totalBins - highCutoff) / 255;

      if (rmsVolume > 0.04) {
        // Active sound: calculate targets
        const openTarget = Math.min(1.0, lowEnergy * 1.8 + rmsVolume * 0.6);
        const widthTarget = Math.min(0.8, highEnergy * 1.5 - lowEnergy * 0.4);
        const puckerTarget = Math.max(0.0, (1.0 - highEnergy * 2.0) * lowEnergy * 0.8);
        const jawTarget = openTarget * 0.9;

        this.targetValues = {
          open: openTarget,
          width: widthTarget,
          pucker: puckerTarget,
          teeth: highEnergy * 0.8,
          jaw: jawTarget
        };
      } else {
        this.targetValues = { ...VISEME_MAP.REST };
      }
    } else if (this.isTimelineActive && this.visemeTimeline.length > 0) {
      // Follow timed viseme schedule
      const elapsed = (performance.now() / 1000) - this.timelineStartTime;
      const currentItem = this.visemeTimeline.find(
        (item) => elapsed >= item.time && elapsed < (item.time + item.duration)
      );

      if (currentItem) {
        this.setTargetViseme(currentItem.viseme, 0.95);
      } else if (elapsed > this.visemeTimeline[this.visemeTimeline.length - 1].time + 0.2) {
        if (isSpeaking) {
          // Continue natural cadence if still speaking
          const t = performance.now() * 0.001;
          const speechOsc = Math.sin(t * 13) * 0.5 + 0.5;
          this.targetValues = {
            open: Math.pow(speechOsc, 1.4) * 0.8,
            width: Math.cos(t * 8) * 0.25,
            pucker: Math.sin(t * 6) > 0.4 ? 0.3 : 0.0,
            teeth: speechOsc * 0.35,
            jaw: speechOsc * 0.75
          };
        } else {
          this.resetToRest();
        }
      }
    } else if (isSpeaking) {
      // Universal procedural speech oscillation for any speech stream
      const t = performance.now() * 0.001;
      const speechOsc = Math.sin(t * 13) * 0.5 + 0.5;
      this.targetValues = {
        open: Math.pow(speechOsc, 1.4) * 0.8,
        width: Math.cos(t * 8) * 0.25,
        pucker: Math.sin(t * 6) > 0.4 ? 0.3 : 0.0,
        teeth: speechOsc * 0.35,
        jaw: speechOsc * 0.75
      };
    }

    // Interpolate current values toward target values (smooth dampening)
    const blendRate = 1.0 - Math.exp(-this.smoothingSpeed * dt);
    this.currentValues.open += (this.targetValues.open - this.currentValues.open) * blendRate;
    this.currentValues.width += (this.targetValues.width - this.currentValues.width) * blendRate;
    this.currentValues.pucker += (this.targetValues.pucker - this.currentValues.pucker) * blendRate;
    this.currentValues.teeth += (this.targetValues.teeth - this.currentValues.teeth) * blendRate;
    this.currentValues.jaw += (this.targetValues.jaw - this.currentValues.jaw) * blendRate;

    // Apply values to 3D mesh morph targets if available
    if (morphTargets) {
      this.applyToMorphTargets(morphTargets);
    }

    return this.currentValues;
  }

  /**
   * Apply calculated viseme weights to character morph targets / blendshapes
   */
  applyToMorphTargets(morphTargetDictionary) {
    if (!morphTargetDictionary) return;

    const setMorph = (name, val) => {
      if (typeof morphTargetDictionary[name] === 'number') {
        morphTargetDictionary[name] = Math.max(0, Math.min(1, val));
      }
    };

    const { open, width, pucker, jaw } = this.currentValues;

    // Standard ReadyPlayerMe / ARKit / Oculus blendshape mappings
    setMorph('mouthOpen', open);
    setMorph('jawOpen', jaw);
    setMorph('viseme_aa', open * (1.0 - pucker));
    setMorph('viseme_ee', Math.max(0, width) * open);
    setMorph('viseme_oh', open * pucker);
    setMorph('viseme_oo', pucker);
    setMorph('mouthSmile', Math.max(0, width * 0.6));
    setMorph('mouthPucker', pucker);
    setMorph('mouthFunnel', pucker * 0.7);
    setMorph('mouthRollLower', open * 0.2);
  }
}

export default KyaraLipSyncEngine;

