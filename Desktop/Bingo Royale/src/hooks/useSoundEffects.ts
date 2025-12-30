import { useCallback, useRef, useState } from 'react';

export const useSoundEffects = () => {
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const audioContextRef = useRef<AudioContext | null>(null);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  const playBallRoll = useCallback(() => {
    if (!isSoundEnabled) return;
    
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Create oscillator for rolling sound
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(200, now + 0.4);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.4);

    gainNode.gain.setValueAtTime(0.15, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.5);

    // Add a "landing" thud
    setTimeout(() => {
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      
      thud.type = 'sine';
      thud.frequency.setValueAtTime(80, ctx.currentTime);
      thud.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.1);
      
      thudGain.gain.setValueAtTime(0.3, ctx.currentTime);
      thudGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      
      thud.connect(thudGain);
      thudGain.connect(ctx.destination);
      
      thud.start(ctx.currentTime);
      thud.stop(ctx.currentTime + 0.15);
    }, 400);
  }, [isSoundEnabled, getAudioContext]);

  const playChipClick = useCallback(() => {
    if (!isSoundEnabled) return;
    
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Chip stack sound - multiple quick clicks
    [0, 0.03, 0.06].forEach((delay, i) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      filter.type = 'highpass';
      filter.frequency.value = 2000;

      osc.type = 'square';
      osc.frequency.setValueAtTime(3000 + i * 500, now + delay);

      gainNode.gain.setValueAtTime(0.08, now + delay);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.05);

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now + delay);
      osc.stop(now + delay + 0.05);
    });
  }, [isSoundEnabled, getAudioContext]);

  const playDaub = useCallback(() => {
    if (!isSoundEnabled) return;
    
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Stamp/daub sound
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.08);

    gainNode.gain.setValueAtTime(0.25, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.1);

    // Add a soft "pop"
    const pop = ctx.createOscillator();
    const popGain = ctx.createGain();
    
    pop.type = 'triangle';
    pop.frequency.setValueAtTime(800, now + 0.02);
    
    popGain.gain.setValueAtTime(0.1, now + 0.02);
    popGain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    
    pop.connect(popGain);
    popGain.connect(ctx.destination);
    
    pop.start(now + 0.02);
    pop.stop(now + 0.08);
  }, [isSoundEnabled, getAudioContext]);

  const playWinJingle = useCallback(() => {
    if (!isSoundEnabled) return;
    
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Triumphant ascending notes with harmonics
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]; // C5, E5, G5, C6, E6, G6
    
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const delay = i * 0.12;

      osc.type = 'triangle';
      osc.frequency.value = freq;

      gainNode.gain.setValueAtTime(0, now + delay);
      gainNode.gain.linearRampToValueAtTime(0.2, now + delay + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.4);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now + delay);
      osc.stop(now + delay + 0.5);
    });

    // Add sparkle sounds
    setTimeout(() => {
      for (let i = 0; i < 8; i++) {
        const sparkle = ctx.createOscillator();
        const sparkleGain = ctx.createGain();
        const delay = i * 0.08;
        
        sparkle.type = 'sine';
        sparkle.frequency.value = 2000 + Math.random() * 2000;
        
        sparkleGain.gain.setValueAtTime(0.05, ctx.currentTime + delay);
        sparkleGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.15);
        
        sparkle.connect(sparkleGain);
        sparkleGain.connect(ctx.destination);
        
        sparkle.start(ctx.currentTime + delay);
        sparkle.stop(ctx.currentTime + delay + 0.15);
      }
    }, 600);
  }, [isSoundEnabled, getAudioContext]);

  const playButtonClick = useCallback(() => {
    if (!isSoundEnabled) return;
    
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);

    gainNode.gain.setValueAtTime(0.1, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.08);
  }, [isSoundEnabled, getAudioContext]);

  const toggleSound = useCallback(() => {
    setIsSoundEnabled(prev => !prev);
  }, []);

  return {
    isSoundEnabled,
    toggleSound,
    playBallRoll,
    playChipClick,
    playDaub,
    playWinJingle,
    playButtonClick,
  };
};
