import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { chunk } from './chunk';

export type Accent = 'en-US' | 'en-GB';
export interface TTSProvider {
  speak(text: string, rate: number, lang: Accent, voice?: number): Promise<void>;
  stop(): Promise<void>;
}

const native: TTSProvider = {
  stop: () => TextToSpeech.stop().catch(() => undefined),
  speak: async (text, rate, lang, voice) => {
    await native.stop();
    await TextToSpeech.speak({ text, lang, rate, ...(voice !== undefined && voice >= 0 ? { voice } : {}) });
  },
};

function voices(): Promise<SpeechSynthesisVoice[]> {
  const now = speechSynthesis.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => resolve(speechSynthesis.getVoices());
    speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 1500); // algunos navegadores nunca emiten el evento
  });
}

const web: TTSProvider = {
  stop: async () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
  speak: async (text, rate, lang) => {
    if (!('speechSynthesis' in window)) throw new Error('Sin síntesis de voz');
    const match = (await voices()).filter((v) => v.lang.replace('_', '-') === lang);
    const voice = match.find((v) => v.localService) ?? match[0];
    speechSynthesis.cancel();
    for (const part of chunk(text)) {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = lang;
      u.rate = rate;
      if (voice) u.voice = voice;
      speechSynthesis.speak(u); // el navegador los reproduce en cola
    }
  },
};

export const tts: TTSProvider = Capacitor.isNativePlatform() ? native : web;
