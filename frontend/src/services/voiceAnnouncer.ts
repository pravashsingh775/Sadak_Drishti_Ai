class VoiceAnnouncerService {
  private synth: SpeechSynthesis | null = null;
  private audioCtx: AudioContext | null = null;
  private lastSpokenText: string = '';
  private lastSpokenTime: number = 0;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
    }
  }

  // Play synthetic alert beep sound via Web Audio API
  playAlertBeep(isCritical: boolean = false) {
    try {
      if (!this.audioCtx) {
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.audioCtx = new AudioContextClass();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = isCritical ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(isCritical ? 880 : 587.33, this.audioCtx.currentTime); // A5 or D5
      if (isCritical) {
        osc.frequency.setValueAtTime(440, this.audioCtx.currentTime + 0.15);
      }

      gain.gain.setValueAtTime(0.3, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.4);
    } catch (e) {
      console.warn('Audio Context beep error', e);
    }
  }

  // Speak warning message using Web Speech API
  speak(text: string, lang: 'hi' | 'en' = 'hi', isCritical: boolean = false) {
    if (!this.synth || !text) return;

    // Avoid spamming the exact same message within 8 seconds
    const now = Date.now();
    if (this.lastSpokenText === text && now - this.lastSpokenTime < 8000) {
      return;
    }

    this.lastSpokenText = text;
    this.lastSpokenTime = now;

    // Play beep first
    this.playAlertBeep(isCritical);

    // Cancel any previous utterance to avoid queue buildup
    this.synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
    utterance.rate = 1.05; // Slightly faster for timely warnings
    utterance.pitch = isCritical ? 1.2 : 1.0;

    // Find Hindi or English voice if available
    const voices = this.synth.getVoices();
    const targetVoice = voices.find(v => v.lang.toLowerCase().includes(lang === 'hi' ? 'hi' : 'en'));
    if (targetVoice) {
      utterance.voice = targetVoice;
    }

    this.synth.speak(utterance);
  }
}

export const voiceAnnouncer = new VoiceAnnouncerService();

