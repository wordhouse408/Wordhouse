// Read a word or sentence aloud in American or British English, using the voices on the device.
export function speak(text: string, accent: 'us' | 'uk', rate = 0.95): boolean {
  if (typeof speechSynthesis === 'undefined') return false;
  const u = new SpeechSynthesisUtterance(text);
  const lang = accent === 'uk' ? 'en-GB' : 'en-US';
  u.lang = lang;
  u.rate = rate;
  const v = speechSynthesis.getVoices().find((x) => x.lang.replace('_', '-') === lang);
  if (v) u.voice = v;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
  return true;
}

export const canSpeak = () => typeof speechSynthesis !== 'undefined';
