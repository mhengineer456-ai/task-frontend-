/**
 * KyaraEmotionEngine
 * 
 * Production-ready Emotional Intelligence & Sentiment Analysis Engine for Kyara AI Digital Human.
 * Features:
 * 1. Analyzes user prompts and AI responses in English, Hindi, and Hinglish.
 * 2. Classifies emotional context into 5 distinct affective states:
 *    - EMPATHETIC: Compassionate, comforting, caring posture (hand-to-heart, warm gaze)
 *    - HAPPY: Radiant, celebratory, uplifting posture (welcoming open arms, bright smile)
 *    - THINKING: Deeply analytical, curious posture (hand-to-chin, head tilt)
 *    - EXPLAINING: Dynamic communicative gestures (active alternating hand movements)
 *    - CALM: Professional, poised, grounded posture (hands clasped, attentive presence)
 * 3. Modulates vocal pitch, speaking rate, facial blendshapes, and skeletal gestures.
 */

// Affective emotional classification dictionaries (English, Hinglish, Devanagari Hindi)
const EMPATHY_KEYWORDS = [
  'sad', 'unhappy', 'problem', 'issue', 'difficult', 'hard', 'stress', 'stressed', 'tired',
  'worried', 'worry', 'error', 'failed', 'failure', 'delay', 'delayed', 'loss', 'pain',
  'sorry', 'apologize', 'hurt', 'confused', 'stuck', 'help', 'bad', 'poor', 'sick',
  // Hinglish & Hindi
  'pareshan', 'mushkil', 'chinta', 'tension', 'dard', 'dukh', 'thak', 'kharab', 'ruk',
  'madad', 'bachao', 'takleef', 'problem', 'naraz', 'udaas', 'shant', 'afsos',
  'परेशान', 'मुश्किल', 'चिंता', 'दर्द', 'दुख', 'मदद', 'खराब', 'उदास'
];

const HAPPY_KEYWORDS = [
  'happy', 'great', 'awesome', 'good', 'love', 'perfect', 'congrats', 'congratulations',
  'win', 'won', 'achieved', 'completed', 'success', 'successful', 'thank', 'thanks',
  'amazing', 'wonderful', 'superb', 'best', 'excellent', 'glad', 'celebrate',
  // Hinglish & Hindi
  'shabash', 'badhai', 'khush', 'badiya', 'mast', 'zabardast', 'wah', 'kya baat hai',
  'dhanyawad', 'shukriya', 'khoob', 'shandar', 'super', 'sahi hai',
  'खुश', 'शानदार', 'बधाई', 'धन्यवाद', 'शुक्रिया', 'शाबाश', 'बढ़िया'
];

const THINKING_KEYWORDS = [
  'why', 'how', 'what', 'when', 'where', 'analyze', 'analysis', 'calculate', 'calculation',
  'compare', 'strategy', 'reason', 'details', 'deep', 'think', 'solve', 'solution',
  'explore', 'evaluate', 'measure', 'forecast',
  // Hinglish & Hindi
  'kaise', 'kyun', 'kab', 'kahan', 'kitna', 'batao', 'samjhao', 'socho', 'hisab',
  'योजना', 'कारण', 'समाधान', 'विश्लेषण', 'कैसे', 'क्यों', 'कितना'
];

export const EMOTION_PROFILES = {
  EMPATHETIC: {
    key: 'EMPATHETIC',
    state: 'CONCERNED',
    avatarState: 'CONCERNED',
    label: 'Empathetic & Caring',
    shortLabel: 'Empathetic',
    badgeColor: '#F59E0B',
    badgeBg: 'rgba(245, 158, 11, 0.12)',
    description: 'Gentle warm smile, caring brow, comforting hand-to-heart gesture',
    voice: {
      pitch: 1.05,
      rate: 0.92,
      style: 'warm-empathic'
    },
    gestures: {
      headTilt: 0.08,
      smile: 0.35,
      browUp: 0.25,
      handToHeart: true
    }
  },
  HAPPY: {
    key: 'HAPPY',
    state: 'HAPPY',
    avatarState: 'HAPPY',
    label: 'Radiant & Uplifting',
    shortLabel: 'Joyful',
    badgeColor: '#10B981',
    badgeBg: 'rgba(16, 185, 129, 0.12)',
    description: 'Radiant smile, bright open gaze, cheerful welcoming posture',
    voice: {
      pitch: 1.08,
      rate: 1.02,
      style: 'cheerful'
    },
    gestures: {
      headTilt: 0.02,
      smile: 0.90,
      browUp: 0.30,
      openArms: true
    }
  },
  THINKING: {
    key: 'THINKING',
    state: 'THINKING',
    avatarState: 'THINKING',
    label: 'Analytical & Thoughtful',
    shortLabel: 'Thinking',
    badgeColor: '#6366F1',
    badgeBg: 'rgba(99, 102, 241, 0.12)',
    description: 'Inquisitive head tilt, contemplative gaze, hand-to-chin pose',
    voice: {
      pitch: 0.98,
      rate: 0.96,
      style: 'analytical'
    },
    gestures: {
      headTilt: -0.12,
      smile: 0.05,
      browUp: 0.55,
      handToChin: true
    }
  },
  EXPLAINING: {
    key: 'EXPLAINING',
    state: 'EXPLAINING',
    avatarState: 'EXPLAINING',
    label: 'Engaged & Explaining',
    shortLabel: 'Explaining',
    badgeColor: '#00E5FF',
    badgeBg: 'rgba(0, 229, 255, 0.12)',
    description: 'Expressive communicative hand gestures, affirming nods, active lip-sync',
    voice: {
      pitch: 1.02,
      rate: 0.98,
      style: 'communicative'
    },
    gestures: {
      headTilt: 0.04,
      smile: 0.45,
      browUp: 0.20,
      activeHands: true
    }
  },
  CALM: {
    key: 'CALM',
    state: 'IDLE',
    avatarState: 'IDLE',
    label: 'Poised & Professional',
    shortLabel: 'Poised',
    badgeColor: '#38BDF8',
    badgeBg: 'rgba(56, 189, 248, 0.12)',
    description: 'Graceful standing posture, hands loosely clasped, attentive gaze',
    voice: {
      pitch: 1.0,
      rate: 0.98,
      style: 'balanced'
    },
    gestures: {
      headTilt: 0.0,
      smile: 0.20,
      browUp: 0.0,
      handsClasped: true
    }
  }
};

/**
 * Detect emotion from user prompt or AI response text
 */
export function detectEmotionFromText(text = '') {
  if (!text || typeof text !== 'string') {
    return EMOTION_PROFILES.CALM;
  }

  const lower = text.toLowerCase();
  const words = lower.split(/[\s,.;:!?()]+/).filter(Boolean);

  let empathyScore = 0;
  let happyScore = 0;
  let thinkingScore = 0;

  for (const word of words) {
    if (EMPATHY_KEYWORDS.some(k => word.includes(k))) empathyScore += 2;
    if (HAPPY_KEYWORDS.some(k => word.includes(k))) happyScore += 2;
    if (THINKING_KEYWORDS.some(k => word.includes(k))) thinkingScore += 1.5;
  }

  // Question marks boost thinking
  if (text.includes('?')) thinkingScore += 1.5;
  // Exclamations boost happy or empathy depending on words
  if (text.includes('!')) {
    if (happyScore > 0) happyScore += 1.5;
    if (empathyScore > 0) empathyScore += 1.0;
  }

  // Determine highest scoring emotion
  const maxScore = Math.max(empathyScore, happyScore, thinkingScore);
  if (maxScore < 1.5) {
    // If text is explanatory (longer than 12 words with bullet points or numbered steps)
    if (words.length > 15 || text.includes('•') || text.includes('1.') || text.includes('*')) {
      return EMOTION_PROFILES.EXPLAINING;
    }
    return EMOTION_PROFILES.CALM;
  }

  if (empathyScore === maxScore) return EMOTION_PROFILES.EMPATHETIC;
  if (happyScore === maxScore) return EMOTION_PROFILES.HAPPY;
  return EMOTION_PROFILES.THINKING;
}

export default {
  EMOTION_PROFILES,
  detectEmotionFromText
};

