/**
 * HinglishToHindiPhonetics
 * 
 * Production-grade Phonetic Synthesis & Language Adapter for Kyara AI Virtual Assistant.
 * 
 * Supports 3 Audio Execution Modes:
 * 1. DEVANAGARI: Used when native Hindi TTS voices ('Google हिन्दी', 'Microsoft Swara') are present.
 *    Transliterates Romanized Hinglish to authentic Devanagari script for 100% native Hindi pronunciation.
 * 2. INDIAN_ENGLISH: Used when Indian English voices ('Microsoft Neerja', 'Google English India') are present.
 *    Delivers standard Romanized Hinglish so Indian accented phonemes articulate words with authentic cadence.
 * 3. PHONETIC_ENGLISH: Used as universal fallback when only Western English voices ('Google US English', 'Microsoft Zira') are installed.
 *    Adapts Hinglish syllables into phonetic English equivalents ('nuh-mus-tay', 'aap-kaa', 'muh-dud')
 *    so Western voices speak Hindi phrases smoothly without skipping or choking!
 */

export const HINGLISH_DICT = {
  // Greetings & Courtesies
  'namaste': 'नमस्ते',
  'namaskar': 'नमस्कार',
  'namastey': 'नमस्ते',
  'hello': 'हेलो',
  'hlo': 'हेलो',
  'helo': 'हेलो',
  'hi': 'हाय',
  'hey': 'हे',
  'shukriya': 'शुक्रिया',
  'dhanyawad': 'धन्यवाद',
  'dhanyavad': 'धन्यवाद',
  'alvida': 'अलविदा',
  'salam': 'सलाम',
  'adaab': 'आदाब',
  'kripya': 'कृपया',
  'kripyaa': 'कृपया',
  'please': 'प्लीज',
  'plz': 'प्लीज',
  'swagat': 'स्वागत',

  // Pronouns & Possessives
  'main': 'मैं',
  'mein': 'में',
  'me': 'में',
  'hum': 'हम',
  'aap': 'आप',
  'tum': 'तुम',
  'tu': 'तू',
  'yeh': 'यह',
  'ye': 'ये',
  'woh': 'वह',
  'wo': 'वो',
  'mera': 'मेरा',
  'meri': 'मेरी',
  'mere': 'मेरे',
  'aapka': 'आपका',
  'aapke': 'आपके',
  'aapki': 'आपकी',
  'apka': 'आपका',
  'apke': 'आपके',
  'apki': 'आपकी',
  'hamara': 'हमारा',
  'hamare': 'हमारे',
  'hamari': 'हमारी',
  'uska': 'उसका',
  'uski': 'उसकी',
  'uske': 'उसके',
  'iska': 'इसका',
  'iski': 'इसकी',
  'iske': 'इसके',
  'unka': 'उनका',
  'unki': 'उनकी',
  'unke': 'उनके',
  'inhe': 'इन्हें',
  'unhe': 'उन्हें',
  'kisko': 'किसको',
  'kiski': 'किसकी',
  'kiska': 'किसका',
  'kiske': 'किसके',
  'kisi': 'किसी',
  'kuch': 'कुछ',
  'kuchh': 'कुछ',
  'sab': 'सब',
  'sabhi': 'सभी',
  'koi': 'कोई',
  'apne': 'अपने',
  'apna': 'अपना',
  'apni': 'अपनी',

  // Auxiliaries & State Verbs
  'hoon': 'हूँ',
  'hu': 'हूँ',
  'hun': 'हूँ',
  'hai': 'है',
  'hain': 'हैं',
  'h': 'है',
  'ho': 'हो',
  'tha': 'था',
  'thi': 'थी',
  'the': 'थे',
  'hoga': 'होगा',
  'hogi': 'होगी',
  'honge': 'होंगे',
  'raha': 'रहा',
  'rahi': 'रही',
  'rahe': 'रहे',
  'hua': 'हुआ',
  'hui': 'हुई',
  'hue': 'हुए',

  // Action Verbs & Helpers
  'madad': 'मदद',
  'madadgaar': 'मददगार',
  'sahayata': 'सहायता',
  'kar': 'कर',
  'kare': 'करें',
  'karein': 'करें',
  'karna': 'करना',
  'karni': 'करनी',
  'karne': 'करने',
  'karta': 'करता',
  'karti': 'करती',
  'karte': 'करते',
  'kiya': 'किया',
  'kiye': 'किए',
  'ki': 'की',
  'sakta': 'सकता',
  'sakti': 'सकती',
  'sakte': 'सकते',
  'ja': 'जा',
  'jaa': 'जा',
  'jana': 'जाना',
  'jane': 'जाने',
  'jani': 'जानी',
  'jata': 'जाता',
  'jati': 'जाती',
  'jate': 'जाते',
  'gaya': 'गया',
  'gayi': 'गई',
  'gaye': 'गए',
  'aana': 'आना',
  'aata': 'आता',
  'aati': 'आती',
  'aate': 'आते',
  'aaye': 'आए',
  'aayi': 'आई',
  'aaya': 'आया',
  'aa': 'आ',
  'dekhna': 'देखना',
  'dekhiye': 'देखिए',
  'dekho': 'देखो',
  'dekhein': 'देखें',
  'dikhao': 'दिखाओ',
  'dikha': 'दिखा',
  'dikhaiye': 'दिखाइए',
  'bataiye': 'बताइए',
  'batao': 'बताओ',
  'boliye': 'बोलिए',
  'bolo': 'बोलो',
  'bataye': 'बताएं',
  'poochna': 'पूछना',
  'poocho': 'पूछो',
  'pooch': 'पूछ',
  'poochiye': 'पूछिए',
  'samajh': 'समझ',
  'samjhao': 'समझाओ',
  'samajhna': 'समझना',
  'samjhaiye': 'समझाइए',
  'chahiye': 'चाहिए',
  'chahie': 'चाहिए',
  'padega': 'पड़ेगा',
  'padegi': 'पड़ेगी',
  'padenge': 'पड़ेंगे',
  'lagta': 'लगता',
  'lagti': 'लगती',
  'lagte': 'लगते',
  'socho': 'सोचो',
  'rakho': 'रखो',
  'rakhna': 'रखना',
  'chal': 'चल',
  'chalo': 'चलो',
  'shuru': 'शुरू',
  'khatam': 'खत्म',
  'taiyar': 'तैयार',
  'taiari': 'तैयारी',
  'koshish': 'कोशिश',

  // Descriptors, Modifiers & Questions
  'kya': 'क्या',
  'kaise': 'कैसे',
  'kaisa': 'कैसा',
  'kaisi': 'कैसी',
  'kyun': 'क्यों',
  'kyu': 'क्यों',
  'kab': 'कब',
  'kahan': 'कहाँ',
  'kaha': 'कहाँ',
  'kaun': 'कौन',
  'kitna': 'कितना',
  'kitni': 'कितनी',
  'kitne': 'कितने',
  'achha': 'अच्छा',
  'achhi': 'अच्छी',
  'achhe': 'अच्छे',
  'accha': 'अच्छा',
  'acchi': 'अच्छी',
  'acche': 'अच्छे',
  'theek': 'ठीक',
  'thik': 'ठीक',
  'badhiya': 'बढ़िया',
  'badiya': 'बढ़िया',
  'sahi': 'सही',
  'galat': 'गलत',
  'bahut': 'बहुत',
  'bohot': 'बहुत',
  'thoda': 'थोड़ा',
  'thodi': 'थोड़ी',
  'thode': 'थोड़े',
  'jyada': 'ज़्यादा',
  'zyada': 'ज़्यादा',
  'kam': 'कम',
  'poora': 'पूरा',
  'poori': 'पूरी',
  'poore': 'पूरे',
  'zaroor': 'ज़रूर',
  'jaroor': 'ज़रूर',
  'bilkul': 'बिल्कुल',
  'pakka': 'पक्का',
  'umeed': 'उम्मीद',
  'gadbad': 'गड़बड़',
  'chinta': 'चिंता',
  'aasani': 'आसानी',
  'aasan': 'आसान',
  'mushkil': 'मुश्किल',
  'zaroorat': 'ज़रूरत',
  'jarurat': 'ज़रूरत',
  'dhyan': 'ध्यान',
  'khayal': 'ख्याल',
  'khushi': 'खुशी',
  'dost': 'दोस्त',
  'baat': 'बात',
  'baatein': 'बातें',
  'sawal': 'सवाल',
  'jawab': 'जवाब',

  // Conjunctions & Prepositions
  'aur': 'और',
  'ya': 'या',
  'lekin': 'लेकिन',
  'magar': 'मगर',
  'par': 'पर',
  'pe': 'पे',
  'se': 'से',
  'ko': 'को',
  'ka': 'का',
  'ke': 'के',
  'ki': 'की',
  'liye': 'लिए',
  'saath': 'साथ',
  'bhi': 'भी',
  'toh': 'तो',
  'to': 'तो',
  'agar': 'अगर',
  'sirf': 'सिर्फ',
  'keval': 'केवल',
  'kyunki': 'क्योंकि',
  'kyuki': 'क्योंकि',
  'isliye': 'इसलिए',
  'tabhi': 'तभी',
  'phir': 'फिर',
  'fir': 'फिर',
  'bas': 'बस',
  'nahi': 'नहीं',
  'nahin': 'नहीं',
  'mat': 'मत',

  // Time & Locations
  'aaj': 'आज',
  'kal': 'कल',
  'parso': 'परसों',
  'abhi': 'अभी',
  'pehle': 'पहले',
  'baad': 'बाद',
  'hamesha': 'हमेशा',
  'kabhi': 'कभी',
  'din': 'दिन',
  'raat': 'रात',
  'subah': 'सुबह',
  'shaam': 'शाम',
  'dopahar': 'दोपहर',
  'samay': 'समय',
  'waqt': 'वक्त',
  'yahan': 'यहाँ',
  'yaha': 'यहाँ',
  'wahan': 'वहाँ',
  'waha': 'वहाँ',
  'andar': 'अंदर',
  'bahar': 'बाहर',
  'upar': 'ऊपर',
  'neeche': 'नीचे',
  'aage': 'आगे',
  'peeche': 'पीछे',
  'piche': 'पीछे',
  'jaldi': 'जल्दी',
  'fatafat': 'फटाफट',

  // Operations & Tech
  'lot': 'लॉट',
  'lots': 'लॉट्स',
  'cutting': 'कटिंग',
  'cut': 'कट',
  'stitching': 'स्टिचिंग',
  'packing': 'पैकिंग',
  'trims': 'ट्रिम्स',
  'fabric': 'फैब्रिक',
  'kapda': 'कपड़ा',
  'order': 'ऑर्डर',
  'orders': 'ऑर्डर्स',
  'party': 'पार्टी',
  'parties': 'पार्टीज़',
  'karigar': 'कारीगर',
  'master': 'मास्टर',
  'status': 'स्टेटस',
  'complete': 'कम्प्लीट',
  'pending': 'पेंडिंग',
  'task': 'टास्क',
  'tasks': 'टास्क',
  'report': 'रिपोर्ट',
  'summary': 'समरी',
  'data': 'डेटा',
  'inventory': 'इन्वेंट्री',
  'stock': 'स्टॉक',
  'floor': 'फ़्लोर',
  'factory': 'फैक्टरी',
  'suite': 'सूट',
  'copilot': 'कोपायलट',
  'pro': 'प्रो',
  'system': 'सिस्टम',
  'systems': 'सिस्टम्स',
  'plan': 'प्लान',
  'handle': 'हैंडल',
  'check': 'चेक',
  'update': 'अपडेट',
  'kyara': 'क्यारा',
  'ai': 'एआई',
  'assistant': 'असिस्टेंट',
  'cheez': 'चीज़',
  'kaam': 'काम'
};

/**
 * Phonetic mappings for Western English TTS voices (en-US, en-GB)
 * Translates Romanized Hindi words into clear, phonetic English syllables
 * so Western voices pronounce them naturally!
 */
export const WESTERN_PHONETICS_DICT = {
  'namaste': 'nuh-mus-tay',
  'namaskar': 'nuh-mus-kaar',
  'main': 'mehn',
  'mein': 'mehn',
  'hoon': 'hoon',
  'hu': 'hoon',
  'hun': 'hoon',
  'aapka': 'aap-kaa',
  'aapki': 'aap-kee',
  'aapke': 'aap-kay',
  'apka': 'aap-kaa',
  'apki': 'aap-kee',
  'apke': 'aap-kay',
  'madad': 'muh-dud',
  'madadgaar': 'muh-dud-gaar',
  'kar': 'kur',
  'karna': 'kur-naa',
  'karni': 'kur-nee',
  'karne': 'kur-nay',
  'karta': 'kur-taa',
  'karti': 'kur-tee',
  'karte': 'kur-tay',
  'sakta': 'suk-taa',
  'sakti': 'suk-tee',
  'sakte': 'suk-tay',
  'kaise': 'kay-say',
  'kaisa': 'kay-saa',
  'kaisi': 'kay-see',
  'kyun': 'kyoon',
  'umeed': 'oo-meed',
  'achha': 'uch-haa',
  'achhi': 'uch-hee',
  'achhe': 'uch-hay',
  'accha': 'uch-haa',
  'acchi': 'uch-hee',
  'acche': 'uch-hay',
  'bataiye': 'buh-taa-eeyay',
  'batao': 'buh-taa-oh',
  'boliye': 'boh-lee-yay',
  'poocho': 'poo-choh',
  'poochiye': 'poo-chee-yay',
  'dikhao': 'dik-haa-oh',
  'dikhaiye': 'dik-haa-ee-yay',
  'samajh': 'suh-mujh',
  'samjhao': 'suh-muj-haao',
  'shukriya': 'shook-ree-yah',
  'dhanyawad': 'dhun-yuh-vaad',
  'kripya': 'krip-yaa',
  'swagat': 'swaa-gut',
  'theek': 'theek',
  'badhiya': 'bud-hee-yaa',
  'bahut': 'buh-hoot',
  'bohot': 'buh-hoot',
  'thoda': 'thoh-daa',
  'thodi': 'thoh-dee',
  'zyada': 'zyaa-daa',
  'jyada': 'zyaa-daa',
  'zaroor': 'zuh-roor',
  'bilkul': 'bil-kool',
  'aasan': 'aa-saan',
  'mushkil': 'moosh-kil',
  'aur': 'owr',
  'lekin': 'lay-kin',
  'kyunki': 'kyoon-kee',
  'isliye': 'is-lee-ay',
  'saath': 'saath',
  'aaj': 'aaj',
  'kal': 'kul',
  'abhi': 'ub-hee',
  'yahan': 'yuh-haan',
  'wahan': 'vuh-haan',
  'cheez': 'cheez',
  'kaam': 'kaam',
  'dost': 'dohst',
  'khushi': 'khoo-shee',
  'taiyar': 'tuh-yaar',
  'taiari': 'tuh-yaa-ree',
  'chahiye': 'chaa-hee-ay',
  'nahi': 'nuh-hee',
  'nahin': 'nuh-heen',
  'hain': 'hehn',
  'hai': 'heh',
  'bhi': 'bhee',
  'kya': 'kyaa',
  'yeh': 'yay',
  'woh': 'voh',
  'gadbad': 'gud-bud'
};

/**
 * Check if a text contains Hindi or Hinglish
 */
export const isHindiOrHinglish = (text) => {
  if (!text) return false;
  // Has Devanagari Unicode characters
  if (/[\u0900-\u097F]/.test(text)) return true;

  // Has at least two common Hinglish marker words
  const words = text.toLowerCase().match(/\b[a-z]+\b/g) || [];
  let hindiWordCount = 0;
  for (const w of words) {
    if (HINGLISH_DICT[w] && !['hello', 'hi', 'hey', 'pro', 'order', 'task', 'status', 'check'].includes(w)) {
      hindiWordCount++;
      if (hindiWordCount >= 2) return true;
    }
  }
  return false;
};

/**
 * Transliterates Romanized Hinglish text to Devanagari script for the Hindi TTS engine
 */
export const transliterateHinglishForTts = (text) => {
  if (!text) return '';

  return text.replace(/\b[a-zA-Z]+\b/g, (match) => {
    const lower = match.toLowerCase();
    const devanagari = HINGLISH_DICT[lower];
    if (devanagari) {
      return devanagari;
    }
    return match;
  });
};

/**
 * Adapts Hinglish text into Western-friendly phonetic syllables
 */
export const phoneticHinglishForWesternTts = (text) => {
  if (!text) return '';

  return text.replace(/\b[a-zA-Z]+\b/g, (match) => {
    const lower = match.toLowerCase();
    const phonetic = WESTERN_PHONETICS_DICT[lower];
    if (phonetic) {
      // Preserve first character capitalization
      if (match.charAt(0) === match.charAt(0).toUpperCase()) {
        return phonetic.charAt(0).toUpperCase() + phonetic.slice(1);
      }
      return phonetic;
    }
    return match;
  });
};

/**
 * Cleans text of markdown, URLs, technical blocks, and emojis
 */
export const cleanForSpeech = (raw) => {
  if (!raw) return '';
  return raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*#_~>]/g, '')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, ' ')
    // Strip emojis so voice synthesizer doesn't speak emoji descriptions
    .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}]/gu, '')
    .replace(/^[•\-\*]\s+/gm, '')
    .replace(/[•\-\*]\s+/g, ', ')
    .replace(/\bPulseBot\b/gi, 'Kyara')
    .replace(/\bPulsebot\b/gi, 'Kyara')
    .replace(/&/g, ' and ')
    .replace(/%/g, ' percent ')
    .replace(/\+/g, ' plus ')
    .replace(/#/g, ' number ')
    .replace(/\bw\//gi, 'with ')
    .replace(/\bapprox\./gi, 'approximately ')
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Split into conversational sentence chunks
 */
export const splitIntoSentences = (text) => {
  if (!text) return [];
  return text
    .split(/(?<=[.!?।])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
};

/**
 * Selects the optimal natural human voice and determines script mode:
 * 1. DEVANAGARI: Native Hindi voices ('Google हिन्दी', 'Microsoft Swara')
 * 2. INDIAN_ENGLISH: Indian English voices ('Microsoft Neerja', 'Google English India')
 * 3. PHONETIC_ENGLISH: Western English female voices ('Microsoft Jenny', 'Google UK English Female')
 */
export const selectOptimalVoice = (voices, isHinglish) => {
  if (!voices || voices.length === 0) return { voice: null, scriptType: 'RAW_ENGLISH' };

  if (isHinglish) {
    // 1. Google हिन्दी (Built into Chrome on Windows/Android)
    const googleHindi = voices.find(
      (v) => (v.lang === 'hi-IN' || v.lang.startsWith('hi')) && v.name.includes('Google')
    );
    if (googleHindi) {
      return { voice: googleHindi, scriptType: 'DEVANAGARI', lang: 'hi-IN' };
    }

    // 2. Microsoft Natural Hindi voices (Windows 11 / Edge)
    const naturalHindi = voices.find(
      (v) => (v.lang.startsWith('hi') || v.lang === 'hi-IN') && (v.name.includes('Natural') || v.name.includes('Online') || v.name.includes('Swara'))
    );
    if (naturalHindi) {
      return { voice: naturalHindi, scriptType: 'DEVANAGARI', lang: 'hi-IN' };
    }

    // 3. Any available Hindi voice
    const anyHindi = voices.find((v) => v.lang.startsWith('hi') || v.lang === 'hi-IN');
    if (anyHindi) {
      return { voice: anyHindi, scriptType: 'DEVANAGARI', lang: 'hi-IN' };
    }

    // 4. Indian English Natural voices (Microsoft Neerja, Google English India, etc.)
    // These speak Romanized Hinglish natively with authentic Indian accent & phonology!
    const indianEnglish = voices.find(
      (v) => (v.lang === 'en-IN' || v.lang.includes('IN') || v.name.includes('India') || v.name.includes('Neerja') || v.name.includes('Heera'))
    );
    if (indianEnglish) {
      return { voice: indianEnglish, scriptType: 'INDIAN_ENGLISH', lang: 'en-IN' };
    }

    // 5. Western English voice with phonetic syllable adaptation
    const westernFemale = voices.find(
      (v) =>
        v.lang.startsWith('en') &&
        !v.name.toLowerCase().includes('desktop') &&
        (v.name.includes('Jenny') ||
          v.name.includes('Sonia') ||
          v.name.includes('Google UK English Female') ||
          v.name.includes('Aria') ||
          v.name.includes('Samantha') ||
          v.name.includes('Natural'))
    ) || voices.find((v) => v.lang.startsWith('en') && !v.name.toLowerCase().includes('desktop'))
      || voices[0];

    return { voice: westernFemale, scriptType: 'PHONETIC_ENGLISH', lang: westernFemale?.lang || 'en-US' };
  }

  // English: Priority to natural human female voices
  const naturalFemale = voices.find(
    (v) =>
      v.lang.startsWith('en') &&
      !v.name.toLowerCase().includes('desktop') &&
      (v.name.includes('Jenny') ||
        v.name.includes('Sonia') ||
        v.name.includes('Google UK English Female') ||
        v.name.includes('Aria') ||
        v.name.includes('Samantha') ||
        v.name.includes('Natural'))
  );
  if (naturalFemale) return { voice: naturalFemale, scriptType: 'RAW_ENGLISH', lang: naturalFemale.lang };

  const fallbackEn = voices.find(
    (v) => v.lang.startsWith('en') && !v.name.toLowerCase().includes('desktop')
  ) || voices.find((v) => v.lang.startsWith('en')) || voices[0];

  return { voice: fallbackEn, scriptType: 'RAW_ENGLISH', lang: fallbackEn?.lang || 'en-US' };
};

/**
 * Prepares the sentence text for speech synthesis according to the selected voice and language
 */
export const prepareTextForVoice = (sentence, voiceMatch, isHinglish) => {
  const cleaned = cleanForSpeech(sentence);
  if (!cleaned) return '';

  if (!isHinglish) {
    return cleaned;
  }

  if (voiceMatch?.scriptType === 'DEVANAGARI') {
    return transliterateHinglishForTts(cleaned);
  }

  if (voiceMatch?.scriptType === 'INDIAN_ENGLISH') {
    // Keep Romanized Hinglish script for Indian English voices
    return cleaned;
  }

  if (voiceMatch?.scriptType === 'PHONETIC_ENGLISH') {
    // Adapt Romanized Hinglish for Western English voices
    return phoneticHinglishForWesternTts(cleaned);
  }

  return cleaned;
};
