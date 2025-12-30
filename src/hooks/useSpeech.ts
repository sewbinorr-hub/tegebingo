import { useCallback, useState, useEffect } from 'react';

// Amharic number words
const amharicNumbers: { [key: number]: string } = {
  1: 'አንድ', 2: 'ሁለት', 3: 'ሶስት', 4: 'አራት', 5: 'አምስት',
  6: 'ስድስት', 7: 'ሰባት', 8: 'ስምንት', 9: 'ዘጠኝ', 10: 'አስር',
  11: 'አስራ አንድ', 12: 'አስራ ሁለት', 13: 'አስራ ሶስት', 14: 'አስራ አራት', 15: 'አስራ አምስት',
  16: 'አስራ ስድስት', 17: 'አስራ ሰባት', 18: 'አስራ ስምንት', 19: 'አስራ ዘጠኝ', 20: 'ሃያ',
  21: 'ሃያ አንድ', 22: 'ሃያ ሁለት', 23: 'ሃያ ሶስት', 24: 'ሃያ አራት', 25: 'ሃያ አምስት',
  26: 'ሃያ ስድስት', 27: 'ሃያ ሰባት', 28: 'ሃያ ስምንት', 29: 'ሃያ ዘጠኝ', 30: 'ሰላሳ',
  31: 'ሰላሳ አንድ', 32: 'ሰላሳ ሁለት', 33: 'ሰላሳ ሶስት', 34: 'ሰላሳ አራት', 35: 'ሰላሳ አምስት',
  36: 'ሰላሳ ስድስት', 37: 'ሰላሳ ሰባት', 38: 'ሰላሳ ስምንት', 39: 'ሰላሳ ዘጠኝ', 40: 'አርባ',
  41: 'አርባ አንድ', 42: 'አርባ ሁለት', 43: 'አርባ ሶስት', 44: 'አርባ አራት', 45: 'አርባ አምስት',
  46: 'አርባ ስድስት', 47: 'አርባ ሰባት', 48: 'አርባ ስምንት', 49: 'አርባ ዘጠኝ', 50: 'ሃምሳ',
  51: 'ሃምሳ አንድ', 52: 'ሃምሳ ሁለት', 53: 'ሃምሳ ሶስት', 54: 'ሃምሳ አራት', 55: 'ሃምሳ አምስት',
  56: 'ሃምሳ ስድስት', 57: 'ሃምሳ ሰባት', 58: 'ሃምሳ ስምንት', 59: 'ሃምሳ ዘጠኝ', 60: 'ስልሳ',
  61: 'ስልሳ አንድ', 62: 'ስልሳ ሁለት', 63: 'ስልሳ ሶስት', 64: 'ስልሳ አራት', 65: 'ስልሳ አምስት',
  66: 'ስልሳ ስድስት', 67: 'ስልሳ ሰባት', 68: 'ስልሳ ስምንት', 69: 'ስልሳ ዘጠኝ', 70: 'ሰባ',
  71: 'ሰባ አንድ', 72: 'ሰባ ሁለት', 73: 'ሰባ ሶስት', 74: 'ሰባ አራት', 75: 'ሰባ አምስት',
};

// English letters written in Amharic phonetics for correct pronunciation
const amharicLetters: { [key: string]: string } = {
  'B': 'ቢ',
  'I': 'አይ', 
  'N': 'ኤን',
  'G': 'ጂ',
  'O': 'ኦ',
};

export const useSpeech = () => {
  const [isSpeechEnabled, setIsSpeechEnabled] = useState(true);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = speechSynthesis.getVoices();
      setVoices(availableVoices);
    };

    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const speak = useCallback((text: string, lang: string = 'en-US') => {
    if (!isSpeechEnabled || !('speechSynthesis' in window)) return;

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Find appropriate voice for the language
    const voice = voices.find(v => v.lang.startsWith(lang.split('-')[0]));
    if (voice) {
      utterance.voice = voice;
    }
    
    utterance.lang = lang;
    utterance.rate = 0.85;
    utterance.pitch = 1.0;
    utterance.volume = 1;

    speechSynthesis.speak(utterance);
  }, [isSpeechEnabled, voices]);

  const announceNumber = useCallback((letter: string, number: number) => {
    if (!isSpeechEnabled || !('speechSynthesis' in window)) return;

    const amharicLetter = amharicLetters[letter] || letter;
    const amharicNumber = amharicNumbers[number] || number.toString();
    
    // Combine Amharic letter and number in one utterance
    const utterance = new SpeechSynthesisUtterance(`${amharicLetter}, ${amharicNumber}`);
    
    const amharicVoice = voices.find(v => v.lang.startsWith('am'));
    if (amharicVoice) {
      utterance.voice = amharicVoice;
    }
    utterance.lang = 'am-ET';
    utterance.rate = 1.1; // Slightly faster for better sync
    utterance.volume = 1;
    
    speechSynthesis.speak(utterance);
  }, [isSpeechEnabled, voices]);

  const announceBingo = useCallback(() => {
    // "BINGO! Congratulations, you won!" in Amharic
    speak('ቢንጎ! እንኳን ደስ አለዎት፣ አሸነፉ!');
  }, [speak]);

  const toggleSpeech = useCallback(() => {
    setIsSpeechEnabled(prev => {
      if (prev) {
        // If currently enabled, cancel any ongoing speech
        speechSynthesis.cancel();
      }
      return !prev;
    });
  }, []);

  return {
    isSpeechEnabled,
    toggleSpeech,
    speak,
    announceNumber,
    announceBingo,
  };
};
