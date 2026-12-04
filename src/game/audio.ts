// Procedural Web Audio synthesizer + Zone-Based BGM Scheduler for Budai Coast

import { HornStyle, RadioStationId } from '../types/game';

export type EngineSoundProfileId =
  | 'sports'
  | 'toyota_altis'
  | 'toyota_camry'
  | 'nissan_sentra'
  | 'nissan_teana'
  | 'nissan_tiida'
  | 'suv'
  | 'pickup'
  | 'police'
  | 'scooter'
  | 'boat'
  | 'sedan';

interface EngineSynthSpec {
  wave1: OscillatorType;
  wave2: OscillatorType;
  baseHz: number;
  maxHz: number;
  harmRatio: number;
  gears: number;
  filterBase: number;
  filterGain: number;
  q: number;
  vol: number;
  rumbleVol: number;
}

const ENGINE_PROFILES: Record<EngineSoundProfileId, EngineSynthSpec> = {
  sports: { wave1: 'sawtooth', wave2: 'triangle', baseHz: 48, maxHz: 158, harmRatio: 1.5, gears: 6, filterBase: 240, filterGain: 980, q: 1.25, vol: 0.115, rumbleVol: 0.055 },
  toyota_altis: { wave1: 'triangle', wave2: 'sine', baseHz: 38, maxHz: 102, harmRatio: 2.0, gears: 4, filterBase: 190, filterGain: 480, q: 0.85, vol: 0.09, rumbleVol: 0.032 },
  toyota_camry: { wave1: 'triangle', wave2: 'sawtooth', baseHz: 36, maxHz: 108, harmRatio: 1.5, gears: 5, filterBase: 195, filterGain: 520, q: 0.9, vol: 0.095, rumbleVol: 0.036 },
  nissan_sentra: { wave1: 'triangle', wave2: 'sine', baseHz: 40, maxHz: 106, harmRatio: 2.0, gears: 4, filterBase: 185, filterGain: 500, q: 0.9, vol: 0.09, rumbleVol: 0.032 },
  nissan_teana: { wave1: 'sawtooth', wave2: 'sine', baseHz: 34, maxHz: 104, harmRatio: 1.5, gears: 5, filterBase: 180, filterGain: 540, q: 0.95, vol: 0.1, rumbleVol: 0.04 },
  nissan_tiida: { wave1: 'triangle', wave2: 'triangle', baseHz: 42, maxHz: 112, harmRatio: 2.0, gears: 4, filterBase: 195, filterGain: 480, q: 0.85, vol: 0.088, rumbleVol: 0.03 },
  suv: { wave1: 'sawtooth', wave2: 'triangle', baseHz: 35, maxHz: 100, harmRatio: 1.5, gears: 5, filterBase: 170, filterGain: 560, q: 1.05, vol: 0.105, rumbleVol: 0.045 },
  pickup: { wave1: 'sawtooth', wave2: 'triangle', baseHz: 29, maxHz: 84, harmRatio: 1.333, gears: 5, filterBase: 155, filterGain: 460, q: 1.15, vol: 0.11, rumbleVol: 0.055 },
  police: { wave1: 'sawtooth', wave2: 'triangle', baseHz: 44, maxHz: 138, harmRatio: 1.5, gears: 5, filterBase: 220, filterGain: 820, q: 1.15, vol: 0.11, rumbleVol: 0.048 },
  scooter: { wave1: 'triangle', wave2: 'sine', baseHz: 56, maxHz: 134, harmRatio: 2.0, gears: 1, filterBase: 230, filterGain: 520, q: 0.95, vol: 0.088, rumbleVol: 0.035 },
  boat: { wave1: 'sawtooth', wave2: 'sine', baseHz: 32, maxHz: 88, harmRatio: 1.25, gears: 2, filterBase: 160, filterGain: 420, q: 0.85, vol: 0.1, rumbleVol: 0.05 },
  sedan: { wave1: 'triangle', wave2: 'sine', baseHz: 39, maxHz: 106, harmRatio: 1.5, gears: 4, filterBase: 185, filterGain: 510, q: 0.9, vol: 0.092, rumbleVol: 0.035 },
};

export type BgmZone = 'harbor' | 'scenic' | 'temple' | 'campus' | 'highway' | 'town' | 'pursuit';

interface BgmThemeSpec {
  label: string;
  tempoMs: number;
  chords: number[][];
  arp: number[];
  wave: OscillatorType;
  bassWave: OscillatorType;
}

const BGM_THEMES: Record<BgmZone, BgmThemeSpec> = {
  harbor: {
    label: '布袋漁港海風 Chill-Hop',
    tempoMs: 420,
    chords: [
      [130.81, 164.81, 196.0],
      [110.0, 130.81, 164.81],
      [174.61, 220.0, 261.63],
      [146.83, 174.61, 220.0],
    ],
    arp: [261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 261.63],
    wave: 'triangle',
    bassWave: 'sine',
  },
  scenic: {
    label: '高跟鞋 & 好美濕地夕陽海韻',
    tempoMs: 480,
    chords: [
      [146.83, 174.61, 220.0],
      [196.0, 246.94, 293.66],
      [130.81, 164.81, 196.0],
      [164.81, 196.0, 246.94],
    ],
    arp: [392.0, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0, 329.63],
    wave: 'sine',
    bassWave: 'triangle',
  },
  temple: {
    label: '嘉應廟 · 建德宮 民俗絲竹韻',
    tempoMs: 460,
    chords: [
      [146.83, 220.0, 293.66],
      [130.81, 196.0, 261.63],
      [164.81, 246.94, 329.63],
      [146.83, 220.0, 261.63],
    ],
    // Traditional Taiwanese Pentatonic D-E-G-A-B-D
    arp: [293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 440.0, 392.0],
    wave: 'sine',
    bassWave: 'sine',
  },
  campus: {
    label: '布袋校園 · 青春鐘聲輕奏',
    tempoMs: 390,
    chords: [
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
      [164.81, 196.0, 246.94],
      [130.81, 164.81, 220.0],
    ],
    arp: [523.25, 440.0, 392.0, 440.0, 523.25, 587.33, 523.25, 440.0],
    wave: 'sine',
    bassWave: 'triangle',
  },
  highway: {
    label: '台61西濱狂飆 Synthwave',
    tempoMs: 240,
    chords: [
      [110.0, 164.81, 220.0],
      [98.0, 146.83, 196.0],
      [87.31, 130.81, 174.61],
      [98.0, 146.83, 196.0],
    ],
    arp: [220.0, 261.63, 329.63, 440.0, 329.63, 261.63, 220.0, 329.63],
    wave: 'sawtooth',
    bassWave: 'sawtooth',
  },
  town: {
    label: '布袋小鎮夜市 Groove',
    tempoMs: 340,
    chords: [
      [130.81, 196.0, 246.94],
      [146.83, 220.0, 261.63],
      [110.0, 164.81, 220.0],
      [196.0, 246.94, 293.66],
    ],
    arp: [329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 261.63, 392.0],
    wave: 'triangle',
    bassWave: 'triangle',
  },
  pursuit: {
    label: '警匪追逐！布袋夜間警戒',
    tempoMs: 195,
    chords: [
      [110.0, 155.56, 220.0],
      [116.54, 164.81, 233.08],
      [98.0, 146.83, 196.0],
      [103.83, 155.56, 207.65],
    ],
    arp: [440.0, 466.16, 440.0, 392.0, 440.0, 523.25, 466.16, 440.0],
    wave: 'sawtooth',
    bassWave: 'sawtooth',
  },
};

export const RADIO_STATION_LABELS: Record<RadioStationId, string> = {
  auto: '自動區域音軌',
  chill: 'FM 98.7 夕陽海岸 Chill',
  synthwave: 'FM 102.5 西濱 Vice Synthwave',
  folk: 'AM 88.3 嘉南廟口五聲調',
  hiphop: 'FM 106.9 鹽海夜景 Hip-Hop',
  off: '電台關閉',
};

export class GameAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineBassOsc: OscillatorNode | null = null;
  private engineBassGain: GainNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineWarmth: BiquadFilterNode | null = null;
  private exhaustSource: AudioBufferSourceNode | null = null;
  private exhaustFilter: BiquadFilterNode | null = null;
  private exhaustGain: GainNode | null = null;
  private activeProfileId: EngineSoundProfileId | null = null;
  private smoothedRpmDrive = 0;

  private nitroSource: AudioBufferSourceNode | null = null;
  private nitroFilter: BiquadFilterNode | null = null;
  private nitroGain: GainNode | null = null;
  private nitroWhineOsc: OscillatorNode | null = null;
  private nitroWhineGain: GainNode | null = null;

  private driftSource: AudioBufferSourceNode | null = null;
  private driftGain: GainNode | null = null;
  private driftFilter: BiquadFilterNode | null = null;

  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private sirenLfo: OscillatorNode | null = null;

  // 預先配置的空間環境音匯流排（海浪、魚市人聲、雨聲）
  private oceanSource: AudioBufferSourceNode | null = null;
  private oceanGain: GainNode | null = null;
  private marketSource: AudioBufferSourceNode | null = null;
  private marketGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;

  // Zone BGM & GTA Radio Bus
  private bgmBus: GainNode | null = null;
  private bgmFilter: BiquadFilterNode | null = null;
  private bgmZone: BgmZone = 'harbor';
  private bgmEnabled = true;
  private radioStation: RadioStationId = 'auto';
  private bgmStep = 0;
  private bgmNextNoteTime = 0;

  private muted = false;
  private initialized = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.42, this.ctx.currentTime, 0.04);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public isBgmEnabled(): boolean {
    return this.bgmEnabled && this.radioStation !== 'off';
  }

  public setBgmEnabled(enabled: boolean): void {
    this.bgmEnabled = enabled;
    if (!enabled) {
      this.radioStation = 'off';
    } else if (this.radioStation === 'off') {
      this.radioStation = 'auto';
    }
    if (this.bgmBus && this.ctx) {
      this.bgmBus.gain.setTargetAtTime(this.isBgmEnabled() ? 0.34 : 0, this.ctx.currentTime, 0.12);
    }
  }

  public toggleBgm(): boolean {
    this.setBgmEnabled(!this.isBgmEnabled());
    return this.isBgmEnabled();
  }

  public getRadioStation(): RadioStationId {
    return this.radioStation;
  }

  public setRadioStation(station: RadioStationId): void {
    this.radioStation = station;
    this.bgmEnabled = station !== 'off';
    if (this.bgmBus && this.ctx) {
      this.bgmBus.gain.setTargetAtTime(this.isBgmEnabled() ? 0.34 : 0, this.ctx.currentTime, 0.1);
    }
  }

  public cycleRadioStation(): RadioStationId {
    const order: RadioStationId[] = ['auto', 'chill', 'synthwave', 'folk', 'hiphop', 'off'];
    const next = order[(order.indexOf(this.radioStation) + 1) % order.length];
    this.setRadioStation(next);
    return next;
  }

  public getRadioLabel(): string {
    return RADIO_STATION_LABELS[this.radioStation];
  }

  public getBgmLabel(): string {
    if (this.radioStation === 'off' || !this.bgmEnabled) return '電台已關閉';
    if (this.radioStation !== 'auto') return RADIO_STATION_LABELS[this.radioStation];
    return BGM_THEMES[this.bgmZone].label;
  }

  public unlock(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.42;
      master.connect(ctx.destination);
      this.masterGain = master;

      // BGM Soft Low-Pass Bus
      const bgmFilter = ctx.createBiquadFilter();
      bgmFilter.type = 'lowpass';
      bgmFilter.frequency.value = 1800;
      bgmFilter.Q.value = 0.8;

      const bgmBus = ctx.createGain();
      bgmBus.gain.value = this.bgmEnabled ? 0.34 : 0;
      bgmFilter.connect(bgmBus);
      bgmBus.connect(master);
      this.bgmFilter = bgmFilter;
      this.bgmBus = bgmBus;
      this.bgmNextNoteTime = ctx.currentTime + 0.1;

      // Continuous multi-layer warm vehicle engine synth (sub crank + body + harmonic + exhaust breath)
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 190;
      filter.Q.value = 0.95;

      const warmth = ctx.createBiquadFilter();
      warmth.type = 'lowshelf';
      warmth.frequency.value = 115;
      warmth.gain.value = 6.0;

      const engGain = ctx.createGain();
      engGain.gain.value = 0;

      const osc1 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.value = 42;

      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = 84;

      const bassOsc = ctx.createOscillator();
      bassOsc.type = 'sine';
      bassOsc.frequency.value = 42;

      const bassGain = ctx.createGain();
      bassGain.gain.value = 0.45;

      osc1.connect(filter);
      osc2.connect(filter);
      bassOsc.connect(bassGain);
      bassGain.connect(warmth);
      filter.connect(warmth);
      warmth.connect(engGain);
      engGain.connect(master);

      osc1.start();
      osc2.start();
      bassOsc.start();

      this.engineOsc = osc1;
      this.engineSubOsc = osc2;
      this.engineBassOsc = bassOsc;
      this.engineBassGain = bassGain;
      this.engineFilter = filter;
      this.engineWarmth = warmth;
      this.engineGain = engGain;

      // Shared warm pink-tinted noise buffer for exhaust breath, tire drift & nitro
      const bufferSize = ctx.sampleRate * 1.5;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        output[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.45));
      }

      const exSrc = ctx.createBufferSource();
      exSrc.buffer = noiseBuffer;
      exSrc.loop = true;
      const exLp = ctx.createBiquadFilter();
      exLp.type = 'bandpass';
      exLp.frequency.value = 180;
      exLp.Q.value = 0.8;
      const exGain = ctx.createGain();
      exGain.gain.value = 0;
      exSrc.connect(exLp);
      exLp.connect(exGain);
      exGain.connect(master);
      exSrc.start();
      this.exhaustSource = exSrc;
      this.exhaustFilter = exLp;
      this.exhaustGain = exGain;

      const driftSrc = ctx.createBufferSource();
      driftSrc.buffer = noiseBuffer;
      driftSrc.loop = true;

      const driftBand = ctx.createBiquadFilter();
      driftBand.type = 'bandpass';
      driftBand.frequency.value = 1050;
      driftBand.Q.value = 2.6;

      const dGain = ctx.createGain();
      dGain.gain.value = 0;

      driftSrc.connect(driftBand);
      driftBand.connect(dGain);
      dGain.connect(master);
      driftSrc.start();

      this.driftSource = driftSrc;
      this.driftFilter = driftBand;
      this.driftGain = dGain;

      // Nitro jet burst + turbine whine synth
      const nitroSrc = ctx.createBufferSource();
      nitroSrc.buffer = noiseBuffer;
      nitroSrc.loop = true;

      const nitroBp = ctx.createBiquadFilter();
      nitroBp.type = 'bandpass';
      nitroBp.frequency.value = 980;
      nitroBp.Q.value = 1.1;

      const nGain = ctx.createGain();
      nGain.gain.value = 0;

      nitroSrc.connect(nitroBp);
      nitroBp.connect(nGain);
      nGain.connect(master);
      nitroSrc.start();

      const nwOsc = ctx.createOscillator();
      nwOsc.type = 'sine';
      nwOsc.frequency.value = 520;
      const nwGain = ctx.createGain();
      nwGain.gain.value = 0;
      nwOsc.connect(nwGain);
      nwGain.connect(master);
      nwOsc.start();

      this.nitroSource = nitroSrc;
      this.nitroFilter = nitroBp;
      this.nitroGain = nGain;
      this.nitroWhineOsc = nwOsc;
      this.nitroWhineGain = nwGain;

      // Police siren LFO synth
      const sOsc = ctx.createOscillator();
      sOsc.type = 'triangle';
      sOsc.frequency.value = 740;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 1.6;

      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 220;

      const sGain = ctx.createGain();
      sGain.gain.value = 0;

      lfo.connect(lfoDepth);
      lfoDepth.connect(sOsc.frequency);
      sOsc.connect(sGain);
      sGain.connect(master);

      sOsc.start();
      lfo.start();

      this.sirenOsc = sOsc;
      this.sirenLfo = lfo;
      this.sirenGain = sGain;

      const oceanSrc = ctx.createBufferSource();
      oceanSrc.buffer = noiseBuffer;
      oceanSrc.loop = true;
      const oceanLp = ctx.createBiquadFilter();
      oceanLp.type = 'lowpass';
      oceanLp.frequency.value = 320;
      const oceanG = ctx.createGain();
      oceanG.gain.value = 0;
      oceanSrc.connect(oceanLp);
      oceanLp.connect(oceanG);
      oceanG.connect(master);
      oceanSrc.start();
      this.oceanSource = oceanSrc;
      this.oceanGain = oceanG;

      const marketSrc = ctx.createBufferSource();
      marketSrc.buffer = noiseBuffer;
      marketSrc.loop = true;
      const marketBp = ctx.createBiquadFilter();
      marketBp.type = 'bandpass';
      marketBp.frequency.value = 720;
      marketBp.Q.value = 1.4;
      const marketG = ctx.createGain();
      marketG.gain.value = 0;
      marketSrc.connect(marketBp);
      marketBp.connect(marketG);
      marketG.connect(master);
      marketSrc.start();
      this.marketSource = marketSrc;
      this.marketGain = marketG;

      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = noiseBuffer;
      rainSrc.loop = true;
      const rainBp = ctx.createBiquadFilter();
      rainBp.type = 'bandpass';
      rainBp.frequency.value = 2300;
      rainBp.Q.value = 0.7;
      const rainG = ctx.createGain();
      rainG.gain.value = 0;
      rainSrc.connect(rainBp);
      rainBp.connect(rainG);
      rainG.connect(master);
      rainSrc.start();
      this.rainSource = rainSrc;
      this.rainGain = rainG;

      this.initialized = true;
    } catch {
      // Audio unavailable
    }
  }

  public updateBgm(zone: BgmZone, wantedLevel: number, isPlaying: boolean): void {
    let resolvedZone: BgmZone = wantedLevel >= 1 && isPlaying ? 'pursuit' : zone;
    if (this.radioStation === 'chill') resolvedZone = 'scenic';
    else if (this.radioStation === 'synthwave') resolvedZone = 'highway';
    else if (this.radioStation === 'folk') resolvedZone = 'temple';
    else if (this.radioStation === 'hiphop') resolvedZone = 'town';

    if (resolvedZone !== this.bgmZone) {
      this.bgmZone = resolvedZone;
    }

    if (
      !this.initialized ||
      !this.ctx ||
      !this.bgmFilter ||
      !this.bgmBus ||
      this.muted ||
      !this.isBgmEnabled() ||
      !isPlaying
    ) {
      return;
    }

    const now = this.ctx.currentTime;
    if (this.bgmNextNoteTime < now - 0.5) {
      this.bgmNextNoteTime = now + 0.05;
    }

    const theme = BGM_THEMES[this.bgmZone];
    const stepSec = theme.tempoMs / 1000;
    this.bgmFilter.frequency.setTargetAtTime(
      this.bgmZone === 'highway' || this.bgmZone === 'pursuit' ? 2400 : 1450,
      now,
      0.2
    );

    while (this.bgmNextNoteTime < now + 0.16) {
      this.scheduleBgmStep(this.bgmNextNoteTime, theme, stepSec);
      this.bgmNextNoteTime += stepSec;
      this.bgmStep = (this.bgmStep + 1) % 32;
    }
  }

  private scheduleBgmStep(atTime: number, theme: BgmThemeSpec, stepSec: number): void {
    if (!this.ctx || !this.bgmFilter) return;

    const barIdx = Math.floor(this.bgmStep / 8) % theme.chords.length;
    const chord = theme.chords[barIdx];
    const beatInBar = this.bgmStep % 8;

    // Bass / Chord pulse on beat 0 & 4
    if (beatInBar === 0 || (this.bgmZone === 'highway' && beatInBar % 2 === 0)) {
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = theme.bassWave;
      bassOsc.frequency.setValueAtTime(chord[0] * 0.5, atTime);
      const dur = this.bgmZone === 'highway' ? stepSec * 1.4 : stepSec * 3.4;
      bassGain.gain.setValueAtTime(0.001, atTime);
      bassGain.gain.linearRampToValueAtTime(0.11, atTime + 0.025);
      bassGain.gain.exponentialRampToValueAtTime(0.001, atTime + dur);
      bassOsc.connect(bassGain);
      bassGain.connect(this.bgmFilter);
      bassOsc.start(atTime);
      bassOsc.stop(atTime + dur + 0.02);
    }

    // Warm pad chord on beat 0 of each bar
    if (beatInBar === 0) {
      chord.forEach((freq) => {
        if (!this.ctx || !this.bgmFilter) return;
        const padOsc = this.ctx.createOscillator();
        const padGain = this.ctx.createGain();
        padOsc.type = 'sine';
        padOsc.frequency.setValueAtTime(freq, atTime);
        const padDur = stepSec * 7.5;
        padGain.gain.setValueAtTime(0.001, atTime);
        padGain.gain.linearRampToValueAtTime(0.038, atTime + 0.14);
        padGain.gain.exponentialRampToValueAtTime(0.001, atTime + padDur);
        padOsc.connect(padGain);
        padGain.connect(this.bgmFilter);
        padOsc.start(atTime);
        padOsc.stop(atTime + padDur + 0.03);
      });
    }

    // Melodic arpeggio note
    if (beatInBar % 2 === 0 || this.bgmZone === 'highway' || this.bgmZone === 'pursuit') {
      const arpFreq = theme.arp[this.bgmStep % theme.arp.length];
      const leadOsc = this.ctx.createOscillator();
      const leadGain = this.ctx.createGain();
      leadOsc.type = theme.wave;
      leadOsc.frequency.setValueAtTime(arpFreq, atTime);
      const leadDur = stepSec * 1.25;
      leadGain.gain.setValueAtTime(0.001, atTime);
      leadGain.gain.linearRampToValueAtTime(0.055, atTime + 0.02);
      leadGain.gain.exponentialRampToValueAtTime(0.001, atTime + leadDur);
      leadOsc.connect(leadGain);
      leadGain.connect(this.bgmFilter);
      leadOsc.start(atTime);
      leadOsc.stop(atTime + leadDur + 0.02);
    }
  }

  public updateContinuous(
    inVehicle: boolean,
    speedRatio: number,
    profileOrScooter: boolean | EngineSoundProfileId,
    driftAmount: number,
    wantedLevel: number,
    isPlaying: boolean,
    throttleActive = false,
    nitroActive = false
  ): void {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;

    if (!isPlaying) {
      this.engineGain?.gain.setTargetAtTime(0, now, 0.08);
      this.driftGain?.gain.setTargetAtTime(0, now, 0.08);
      this.sirenGain?.gain.setTargetAtTime(0, now, 0.08);
      this.nitroGain?.gain.setTargetAtTime(0, now, 0.08);
      this.nitroWhineGain?.gain.setTargetAtTime(0, now, 0.08);
      return;
    }

    const profileId: EngineSoundProfileId =
      typeof profileOrScooter === 'boolean'
        ? profileOrScooter
          ? 'scooter'
          : 'sedan'
        : profileOrScooter;
    const spec = ENGINE_PROFILES[profileId] ?? ENGINE_PROFILES.sedan;

    if (inVehicle && this.engineOsc && this.engineSubOsc && this.engineFilter && this.engineGain) {
      if (this.activeProfileId !== profileId) {
        this.activeProfileId = profileId;
        this.engineOsc.type = spec.wave1;
        this.engineSubOsc.type = spec.wave2;
        this.engineFilter.Q.setTargetAtTime(spec.q, now, 0.06);
      }

      const clamped = Math.max(0, Math.min(1.45, speedRatio));
      // Smooth multi-gear RPM curve (rounded shift transitions without harsh sawtooth jumps)
      let gearRpm = clamped * 0.92;
      if (spec.gears > 1) {
        const gearProgress = clamped * (spec.gears - 0.25);
        const gearIdx = Math.floor(gearProgress);
        const frac = gearProgress - gearIdx;
        // Soft shift-dip near upshift point (frac > 0.88) so shifts sound organic and mechanical
        const shiftSoftKnee = frac > 0.88 ? 1 - ((frac - 0.88) / 0.12) * 0.32 : frac * 0.92;
        const gearBandFloor = Math.min(0.65, gearIdx * 0.11);
        gearRpm = gearBandFloor + shiftSoftKnee * (0.48 + clamped * 0.28);
      }
      const throttleLift = throttleActive ? 0.16 : 0;
      const nitroLift = nitroActive ? 0.22 : 0;
      const targetDrive = Math.min(1.45, gearRpm + throttleLift + nitroLift);
      this.smoothedRpmDrive += (targetDrive - this.smoothedRpmDrive) * 0.22;

      const idlePulse = clamped < 0.08 ? Math.sin(now * 26) * 0.85 : 0;
      const baseHz = spec.baseHz + this.smoothedRpmDrive * (spec.maxHz - spec.baseHz) + idlePulse;
      this.engineOsc.frequency.setTargetAtTime(baseHz, now, 0.055);
      this.engineSubOsc.frequency.setTargetAtTime(baseHz * spec.harmRatio, now, 0.055);
      this.engineBassOsc?.frequency.setTargetAtTime(baseHz * 0.5, now, 0.055);

      const cutoff =
        spec.filterBase +
        this.smoothedRpmDrive * spec.filterGain +
        (throttleActive ? 260 : 0) +
        (nitroActive ? 420 : 0);
      this.engineFilter.frequency.setTargetAtTime(cutoff, now, 0.06);
      this.engineWarmth?.gain.setTargetAtTime(throttleActive ? 7.5 : 5.5, now, 0.08);

      const targetVol =
        spec.vol *
        (0.66 + clamped * 0.52 + (throttleActive ? 0.28 : 0) + (nitroActive ? 0.18 : 0));
      this.engineGain.gain.setTargetAtTime(Math.min(0.24, targetVol), now, 0.06);

      if (this.exhaustGain && this.exhaustFilter) {
        const exVol = spec.rumbleVol * (0.35 + clamped * 0.75 + (throttleActive ? 0.45 : 0));
        this.exhaustGain.gain.setTargetAtTime(Math.min(0.11, exVol), now, 0.07);
        this.exhaustFilter.frequency.setTargetAtTime(140 + this.smoothedRpmDrive * 380, now, 0.07);
      }

      if (this.nitroGain && this.nitroFilter && this.nitroWhineOsc && this.nitroWhineGain) {
        const activeBoost = nitroActive && throttleActive;
        this.nitroGain.gain.setTargetAtTime(activeBoost ? 0.14 : 0, now, 0.06);
        this.nitroFilter.frequency.setTargetAtTime(activeBoost ? 950 + clamped * 1100 : 700, now, 0.08);
        this.nitroWhineOsc.frequency.setTargetAtTime(activeBoost ? 520 + clamped * 400 : 380, now, 0.08);
        this.nitroWhineGain.gain.setTargetAtTime(activeBoost ? 0.042 : 0, now, 0.06);
      }
    } else {
      this.smoothedRpmDrive = 0;
      this.engineGain?.gain.setTargetAtTime(0, now, 0.07);
      this.exhaustGain?.gain.setTargetAtTime(0, now, 0.07);
      this.nitroGain?.gain.setTargetAtTime(0, now, 0.06);
      this.nitroWhineGain?.gain.setTargetAtTime(0, now, 0.06);
    }

    if (this.driftGain && this.driftFilter) {
      const screech = inVehicle ? Math.max(0, Math.min(1, driftAmount)) : 0;
      this.driftGain.gain.setTargetAtTime(screech * 0.1, now, 0.05);
      this.driftFilter.frequency.setTargetAtTime(920 + screech * 340, now, 0.06);
    }

    if (this.sirenGain) {
      const sirenVol = wantedLevel > 0 ? Math.min(0.09, 0.03 + wantedLevel * 0.014) : 0;
      this.sirenGain.gain.setTargetAtTime(sirenVol, now, 0.12);
    }
  }

  public setSirenDoppler(
    dopplerRatio: number,
    closestDist: number,
    wantedLevel: number,
    isPlaying: boolean
  ): void {
    if (!this.initialized || !this.ctx || !this.sirenOsc || !this.sirenGain) return;
    const now = this.ctx.currentTime;
    if (!isPlaying || this.muted || wantedLevel <= 0) {
      this.sirenGain.gain.setTargetAtTime(0, now, 0.12);
      return;
    }
    const baseCenterHz = 740 * Math.max(0.75, Math.min(1.3, dopplerRatio));
    this.sirenOsc.frequency.setTargetAtTime(baseCenterHz, now, 0.06);
    const distAtten = closestDist < 999 ? Math.max(0.18, 1 - closestDist / 240) : 0.25;
    const targetGain = Math.min(0.11, (0.032 + wantedLevel * 0.015) * distAtten);
    this.sirenGain.gain.setTargetAtTime(targetGain, now, 0.1);
  }

  public updateAmbientMix(
    levels: { oceanWaves: number; marketChatter: number; rainPatter: number },
    isPlaying: boolean
  ): void {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const active = isPlaying && !this.muted;
    this.oceanGain?.gain.setTargetAtTime(active ? levels.oceanWaves * 0.065 : 0, now, 0.2);
    this.marketGain?.gain.setTargetAtTime(active ? levels.marketChatter * 0.028 : 0, now, 0.22);
    this.rainGain?.gain.setTargetAtTime(active ? levels.rainPatter * 0.075 : 0, now, 0.16);
  }

  public playImpact(strength = 0.6): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const clampedStrength = Math.max(0.15, Math.min(1.4, strength));

    // Deep chassis thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(98 + clampedStrength * 36, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.2);

    gain.gain.setValueAtTime(Math.min(0.48, 0.14 + clampedStrength * 0.26), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.25);

    // Metallic crunch burst for heavy collisions
    if (clampedStrength > 0.38) {
      const len = Math.floor(this.ctx.sampleRate * 0.16);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.1);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(620 + clampedStrength * 340, now);
      bp.Q.value = 1.2;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(Math.min(0.28, clampedStrength * 0.22), now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      src.connect(bp);
      bp.connect(nGain);
      nGain.connect(this.masterGain);
      src.start(now);
    }
  }

  public playExplosion(distance = 0): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const atten = Math.max(0.18, Math.min(1, 1 - distance / 140));

    // 1. Sub-bass shockwave boom
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(140, now);
    subOsc.frequency.exponentialRampToValueAtTime(22, now + 0.85);
    subGain.gain.setValueAtTime(0.62 * atten, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now);
    subOsc.stop(now + 0.95);

    // 2. Fireball pressure roar
    const roarLen = Math.floor(this.ctx.sampleRate * 1.25);
    const roarBuf = this.ctx.createBuffer(1, roarLen, this.ctx.sampleRate);
    const roarCh = roarBuf.getChannelData(0);
    for (let i = 0; i < roarLen; i++) {
      roarCh[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / roarLen, 1.35);
    }
    const roarSrc = this.ctx.createBufferSource();
    roarSrc.buffer = roarBuf;
    const roarLp = this.ctx.createBiquadFilter();
    roarLp.type = 'lowpass';
    roarLp.frequency.setValueAtTime(1350, now);
    roarLp.frequency.exponentialRampToValueAtTime(140, now + 1.15);
    const roarGain = this.ctx.createGain();
    roarGain.gain.setValueAtTime(0.55 * atten, now);
    roarGain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
    roarSrc.connect(roarLp);
    roarLp.connect(roarGain);
    roarGain.connect(this.masterGain);
    roarSrc.start(now);

    // 3. Sharp shrapnel/metal crackle transient
    const crackLen = Math.floor(this.ctx.sampleRate * 0.36);
    const crackBuf = this.ctx.createBuffer(1, crackLen, this.ctx.sampleRate);
    const crackCh = crackBuf.getChannelData(0);
    for (let i = 0; i < crackLen; i++) {
      crackCh[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / crackLen, 2.4);
    }
    const crackSrc = this.ctx.createBufferSource();
    crackSrc.buffer = crackBuf;
    const crackBp = this.ctx.createBiquadFilter();
    crackBp.type = 'bandpass';
    crackBp.frequency.value = 2100;
    crackBp.Q.value = 0.9;
    const crackGain = this.ctx.createGain();
    crackGain.gain.setValueAtTime(0.32 * atten, now);
    crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    crackSrc.connect(crackBp);
    crackBp.connect(crackGain);
    crackGain.connect(this.masterGain);
    crackSrc.start(now);
  }

  public playPickup(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [587.33, 880];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.18, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.24);
    });
  }

  public playMissionComplete(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.2, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.45);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.48);
    });
  }

  public playHorn(style: HornStyle = 'standard'): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const cfg: Record<HornStyle, { freqs: number[]; dur: number; wave: OscillatorType; gain: number }> = {
      standard: { freqs: [340, 425], dur: 0.22, wave: 'sawtooth', gain: 0.09 },
      dual_tone: { freqs: [265, 335], dur: 0.26, wave: 'sawtooth', gain: 0.1 },
      sport: { freqs: [465, 585], dur: 0.19, wave: 'triangle', gain: 0.1 },
      air_horn: { freqs: [185, 232, 278], dur: 0.42, wave: 'sawtooth', gain: 0.085 },
    };
    const c = cfg[style] ?? cfg.standard;
    c.freqs.forEach((freq) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = c.wave;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(c.gain, now);
      gain.gain.setValueAtTime(c.gain, now + c.dur * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.001, now + c.dur);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + c.dur + 0.02);
    });
  }

  public playIntroStinger(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const chord = [130.81, 196.0, 261.63, 329.63, 392.0];
    chord.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(idx < 2 ? 0.08 : 0.06, now + 0.35 + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 2.9);
    });
  }

  public playRadioChirp(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1420, now);
    osc.frequency.setValueAtTime(1780, now + 0.05);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playLockClick(success: boolean): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = success ? 'triangle' : 'square';
    osc.frequency.setValueAtTime(success ? 1380 : 320, now);
    osc.frequency.exponentialRampToValueAtTime(success ? 1860 : 140, now + 0.07);
    gain.gain.setValueAtTime(success ? 0.16 : 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playLockUnlock(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [987.77, 1318.51].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);
      gain.gain.setValueAtTime(0.18, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.18);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.2);
    });
  }

  public playGlassShatter(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.34);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, 1.8);
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2600;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);

    // Metallic crunch impact underneath glass
    this.playImpact(0.75);
  }

  public playCarAlarm(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const t0 = now + i * 0.24;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(920, t0);
      osc.frequency.setValueAtTime(1180, t0 + 0.09);
      gain.gain.setValueAtTime(0.07, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.19);
    }
  }

  public playWastedStinger(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [196.0, 146.83, 110.0, 73.42];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.18);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + idx * 0.18 + 0.55);
      gain.gain.setValueAtTime(0.18, now + idx * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.18 + 0.65);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.18);
      osc.stop(now + idx * 0.18 + 0.68);
    });
  }

  public playSkyZoomWhoosh(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.35);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.75);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  public playCameraShutter(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(2100, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.045);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playGunshot(distance = 0): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const atten = Math.max(0.18, 1 - distance / 75);

    // Sharp supersonic crack burst
    const len = Math.floor(this.ctx.sampleRate * 0.14);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450, now);
    bp.Q.value = 0.85;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.38 * atten, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);

    // Low punchy barrel kick
    const kick = this.ctx.createOscillator();
    const kickGain = this.ctx.createGain();
    kick.type = 'triangle';
    kick.frequency.setValueAtTime(210, now);
    kick.frequency.exponentialRampToValueAtTime(48, now + 0.09);
    kickGain.gain.setValueAtTime(0.26 * atten, now);
    kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    kick.connect(kickGain);
    kickGain.connect(this.masterGain);
    kick.start(now);
    kick.stop(now + 0.11);
  }

  public playBodyHit(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public dispose(): void {
    try {
      this.engineOsc?.stop();
      this.engineSubOsc?.stop();
      this.engineBassOsc?.stop();
      this.exhaustSource?.stop();
      this.nitroSource?.stop();
      this.nitroWhineOsc?.stop();
      this.driftSource?.stop();
      this.sirenOsc?.stop();
      this.sirenLfo?.stop();
      this.oceanSource?.stop();
      this.marketSource?.stop();
      this.rainSource?.stop();
      void this.ctx?.close();
    } catch {
      // ignore
    }
    this.initialized = false;
  }
}
