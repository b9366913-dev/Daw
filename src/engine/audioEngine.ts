import { FILTER_TONES, REVERB_SPACES } from './scales';
import {
  FilterToneId,
  PatternEvent,
  PluginSlotId,
  ReverbSpaceId,
  StudioSession,
  VoicePatchId,
} from './types';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class GothicAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private analyser: AnalyserNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private currentSpace: ReverbSpaceId = 'cathedral';

  private isPlaying = false;
  private schedulerTimer: number | null = null;
  private currentStep = 0;
  private nextStepTime = 0;
  private sessionRef: StudioSession | null = null;
  private patternsRef: Record<PluginSlotId, PatternEvent[]> | null = null;
  private onStepCallback: ((step: number, playing: boolean) => void) | null = null;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.18;

      this.masterFilter = this.ctx.createBiquadFilter();
      this.masterFilter.type = 'lowpass';
      this.masterFilter.frequency.value = 2400;
      this.masterFilter.Q.value = 1.1;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.78;

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 0.85;

      this.wetGain = this.ctx.createGain();
      this.wetGain.gain.value = 0.45;

      this.convolver = this.ctx.createConvolver();
      this.convolver.buffer = this.buildImpulseResponse(this.ctx, 2.8);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.72;

      this.dryGain.connect(this.masterFilter);
      this.wetGain.connect(this.convolver);
      this.convolver.connect(this.masterFilter);
      this.masterFilter.connect(compressor);
      compressor.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.noiseBuffer = this.buildNoiseBuffer(this.ctx);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private buildNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 1.5;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private buildImpulseResponse(ctx: AudioContext, decaySeconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * decaySeconds);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const channelData = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, 2.6);
        const raw = (Math.random() * 2 - 1) * env;
        channelData[i] = i > 0 ? channelData[i - 1] * 0.38 + raw * 0.62 : raw;
      }
    }
    return impulse;
  }

  public updateMix(
    volume: number,
    reverbSpace: ReverbSpaceId,
    filterTone: FilterToneId = 'coffin',
  ): void {
    if (
      !this.ctx ||
      !this.masterGain ||
      !this.wetGain ||
      !this.dryGain ||
      !this.convolver ||
      !this.masterFilter
    ) {
      this.currentSpace = reverbSpace;
      return;
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)), now, 0.03);

    const spec = REVERB_SPACES.find((r) => r.id === reverbSpace) ?? REVERB_SPACES[3];
    this.wetGain.gain.setTargetAtTime(spec.mix, now, 0.05);
    this.dryGain.gain.setTargetAtTime(1 - spec.mix * 0.25, now, 0.05);

    const tone = FILTER_TONES.find((f) => f.id === filterTone) ?? FILTER_TONES[1];
    this.masterFilter.frequency.setTargetAtTime(tone.cutoff, now, 0.04);
    this.masterFilter.Q.setTargetAtTime(tone.q, now, 0.04);

    if (this.currentSpace !== reverbSpace) {
      this.currentSpace = reverbSpace;
      this.convolver.buffer = this.buildImpulseResponse(this.ctx, spec.decay);
    }
  }

  public syncSession(
    session: StudioSession,
    patterns: Record<PluginSlotId, PatternEvent[]>,
  ): void {
    this.sessionRef = session;
    this.patternsRef = patterns;
    this.updateMix(
      session.melody.masterVolume,
      session.melody.reverbSpace,
      session.melody.filterTone,
    );
  }

  public start(
    session: StudioSession,
    patterns: Record<PluginSlotId, PatternEvent[]>,
    onStep: (step: number, playing: boolean) => void,
  ): void {
    const ctx = this.ensureContext();
    this.sessionRef = session;
    this.patternsRef = patterns;
    this.onStepCallback = onStep;
    this.updateMix(
      session.melody.masterVolume,
      session.melody.reverbSpace,
      session.melody.filterTone,
    );

    if (this.isPlaying) {
      this.stop();
    }

    this.isPlaying = true;
    this.currentStep = 0;
    this.nextStepTime = ctx.currentTime + 0.04;
    this.onStepCallback(0, true);

    this.schedulerTimer = window.setInterval(() => {
      this.scheduleLookahead();
    }, 22);
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.currentStep = 0;
    if (this.onStepCallback) {
      this.onStepCallback(0, false);
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getAnalyserData(target: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this.isPlaying) return false;
    this.analyser.getByteFrequencyData(target);
    return true;
  }

  public auditionNote(
    midiNote: number,
    voice: VoicePatchId,
    reverbSpace: ReverbSpaceId,
    volume = 0.78,
    filterTone: FilterToneId = 'coffin',
  ): void {
    const ctx = this.ensureContext();
    this.updateMix(volume, reverbSpace, filterTone);
    this.triggerMelodicVoice(ctx, ctx.currentTime + 0.01, midiNote, 0.75, 0.75, voice, 1, 0, false);
  }

  private scheduleLookahead(): void {
    if (!this.isPlaying || !this.ctx || !this.sessionRef || !this.patternsRef) return;

    const scheduleAheadTime = 0.12;
    while (this.nextStepTime < this.ctx.currentTime + scheduleAheadTime) {
      const session = this.sessionRef;
      const totalSteps = session.clock.bars * 16;
      const stepDuration = 60 / session.clock.bpm / 4;

      if (this.currentStep >= totalSteps) {
        if (session.melody.loop) {
          this.currentStep = 0;
        } else {
          this.stop();
          return;
        }
      }

      const stepToSchedule = this.currentStep;
      const stepStartTime = this.nextStepTime;
      this.scheduleStepEvents(stepToSchedule, stepStartTime, stepDuration);

      const delayMs = Math.max(0, (stepStartTime - this.ctx.currentTime) * 1000);
      window.setTimeout(() => {
        if (this.isPlaying && this.onStepCallback) {
          this.onStepCallback(stepToSchedule, true);
        }
      }, delayMs);

      this.nextStepTime += stepDuration;
      this.currentStep++;
    }
  }

  private scheduleStepEvents(step: number, stepTime: number, stepDuration: number): void {
    if (!this.ctx || !this.sessionRef || !this.patternsRef) return;
    const { slots, melody } = this.sessionRef;
    const anySolo = (Object.values(slots)).some((s) => s.enabled && s.solo);

    (Object.keys(slots) as PluginSlotId[]).forEach((slotId) => {
      const slot = slots[slotId];
      if (!slot.enabled || slot.muted) return;
      if (anySolo && !slot.solo) return;

      const events = this.patternsRef![slotId] || [];
      const slotLevel = slot.level ?? 0.85;

      for (const ev of events) {
        if (ev.step !== step) continue;
        const t = Math.max(this.ctx!.currentTime, stepTime + ev.subOffset * stepDuration);
        const durSec = Math.max(0.06, ev.durationSteps * stepDuration);
        const velGain = (ev.velocity / 127) * 0.72 * slotLevel;

        if (slotId === 'melody') {
          this.triggerMelodicVoice(
            this.ctx!,
            t,
            ev.midiNote,
            velGain,
            durSec,
            melody.voice,
            1,
            ev.detuneCents ?? 0,
            melody.subShadow,
          );
        } else if (slotId === 'counterMelody') {
          this.triggerMelodicVoice(
            this.ctx!,
            t,
            ev.midiNote,
            velGain * 0.68,
            durSec,
            'hollow_bell',
            0.85,
            ev.detuneCents ?? 0,
            false,
          );
        } else if (slotId === 'bass808') {
          this.trigger808Bass(this.ctx!, t, ev.midiNote, velGain, durSec);
        } else if (slotId === 'kick') {
          this.triggerKick(this.ctx!, t, velGain);
        } else if (slotId === 'snare') {
          this.triggerSnare(this.ctx!, t, velGain, ev.midiNote === 37);
        } else if (slotId === 'hihats') {
          this.triggerHiHat(this.ctx!, t, velGain * 0.55, ev.midiNote === 46);
        }
      }
    });
  }

  private connectVoiceOutput(node: AudioNode, sendWetAmount: number): void {
    if (!this.dryGain || !this.wetGain) return;
    node.connect(this.dryGain);
    if (sendWetAmount > 0 && this.ctx) {
      const wetSend = this.ctx.createGain();
      wetSend.gain.value = sendWetAmount;
      node.connect(wetSend);
      wetSend.connect(this.wetGain);
    }
  }

  private triggerMelodicVoice(
    ctx: AudioContext,
    time: number,
    midiNote: number,
    gainLevel: number,
    durationSec: number,
    patch: VoicePatchId,
    wetScale: number,
    detuneCents: number,
    subShadow: boolean,
  ): void {
    const freq = midiToFreq(midiNote);
    const outGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';

    if (subShadow && midiNote >= 48) {
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq * 0.5, time);
      subGain.gain.setValueAtTime(0.0001, time);
      subGain.gain.linearRampToValueAtTime(gainLevel * 0.18, time + 0.02);
      subGain.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.35, durationSec));
      sub.connect(subGain);
      this.connectVoiceOutput(subGain, 0.25 * wetScale);
      sub.start(time);
      sub.stop(time + Math.max(0.4, durationSec + 0.05));
    }

    if (patch === 'music_box' || patch === 'glass_drone') {
      const isGlass = patch === 'glass_drone';
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const ping = ctx.createOscillator();
      const pingGain = ctx.createGain();

      oscA.type = isGlass ? 'sine' : 'triangle';
      oscB.type = 'sine';
      oscA.frequency.setValueAtTime(freq, time);
      oscB.frequency.setValueAtTime(isGlass ? freq * 2 : freq, time);
      oscA.detune.setValueAtTime(-9 + detuneCents, time);
      oscB.detune.setValueAtTime((isGlass ? 5 : 11) + detuneCents, time);

      ping.type = 'sine';
      ping.frequency.setValueAtTime(freq * 4, time);
      pingGain.gain.setValueAtTime(gainLevel * (isGlass ? 0.06 : 0.14), time);
      pingGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);

      filter.frequency.setValueAtTime(Math.min(5400, freq * 5.2), time);
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(480, freq * 1.4),
        time + Math.min(1.4, durationSec + 0.4),
      );

      outGain.gain.setValueAtTime(0.0001, time);
      outGain.gain.linearRampToValueAtTime(gainLevel * 0.52, time + (isGlass ? 0.09 : 0.008));
      outGain.gain.exponentialRampToValueAtTime(
        0.0001,
        time + Math.max(0.48, durationSec * (isGlass ? 1.55 : 1.25)),
      );

      oscA.connect(filter);
      oscB.connect(filter);
      ping.connect(pingGain);
      pingGain.connect(filter);
      filter.connect(outGain);
      this.connectVoiceOutput(outGain, 0.9 * wetScale);

      const stopTime = time + Math.max(0.6, durationSec * 1.6);
      oscA.start(time);
      oscB.start(time);
      ping.start(time);
      oscA.stop(stopTime);
      oscB.stop(stopTime);
      ping.stop(time + 0.11);
    } else if (patch === 'hollow_bell') {
      const carrier = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();

      carrier.type = 'sine';
      mod.type = 'sine';
      carrier.frequency.setValueAtTime(freq, time);
      carrier.detune.setValueAtTime(detuneCents, time);
      mod.frequency.setValueAtTime(freq * 2.756, time);
      modGain.gain.setValueAtTime(freq * 1.25, time);
      modGain.gain.exponentialRampToValueAtTime(Math.max(8, freq * 0.08), time + 0.48);

      filter.frequency.setValueAtTime(4200, time);
      outGain.gain.setValueAtTime(0.0001, time);
      outGain.gain.linearRampToValueAtTime(gainLevel * 0.48, time + 0.006);
      outGain.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.7, durationSec * 1.5));

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(filter);
      filter.connect(outGain);
      this.connectVoiceOutput(outGain, 0.95 * wetScale);

      const stopTime = time + Math.max(0.8, durationSec * 1.6);
      mod.start(time);
      carrier.start(time);
      mod.stop(stopTime);
      carrier.stop(stopTime);
    } else if (patch === 'ghost_choir' || patch === 'haunted_organ') {
      const isOrgan = patch === 'haunted_organ';
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const oscC = ctx.createOscillator();

      oscA.type = isOrgan ? 'square' : 'sawtooth';
      oscB.type = 'triangle';
      oscC.type = 'sawtooth';
      oscA.frequency.setValueAtTime(freq, time);
      oscB.frequency.setValueAtTime(freq * 0.5, time);
      oscC.frequency.setValueAtTime(isOrgan ? freq * 1.5 : freq, time);
      oscA.detune.setValueAtTime(-12 + detuneCents, time);
      oscC.detune.setValueAtTime(12 + detuneCents, time);

      filter.type = isOrgan ? 'lowpass' : 'bandpass';
      filter.frequency.setValueAtTime(Math.min(2000, freq * (isOrgan ? 2.8 : 2.1)), time);
      filter.Q.value = isOrgan ? 1.5 : 2.4;

      const attack = isOrgan ? 0.035 : Math.min(0.18, durationSec * 0.35);
      const release = Math.max(0.45, durationSec * 1.15);

      outGain.gain.setValueAtTime(0.0001, time);
      outGain.gain.linearRampToValueAtTime(gainLevel * (isOrgan ? 0.28 : 0.34), time + attack);
      outGain.gain.exponentialRampToValueAtTime(0.0001, time + attack + release);

      oscA.connect(filter);
      oscB.connect(filter);
      oscC.connect(filter);
      filter.connect(outGain);
      this.connectVoiceOutput(outGain, 1.0 * wetScale);

      const stopTime = time + attack + release + 0.05;
      oscA.start(time);
      oscB.start(time);
      oscC.start(time);
      oscA.stop(stopTime);
      oscB.stop(stopTime);
      oscC.stop(stopTime);
    } else if (patch === 'rusted_harpsichord' || patch === 'industrial_pluck') {
      const isPluck = patch === 'industrial_pluck';
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = 'sawtooth';
      oscB.type = isPluck ? 'square' : 'sawtooth';
      oscA.frequency.setValueAtTime(freq, time);
      oscB.frequency.setValueAtTime(freq, time);
      oscA.detune.setValueAtTime(-7 + detuneCents, time);
      oscB.detune.setValueAtTime(9 + detuneCents, time);

      filter.frequency.setValueAtTime(isPluck ? 3800 : 5200, time);
      filter.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.1), time + (isPluck ? 0.22 : 0.45));
      filter.Q.value = isPluck ? 4.2 : 1.6;

      outGain.gain.setValueAtTime(0.0001, time);
      outGain.gain.linearRampToValueAtTime(gainLevel * 0.4, time + 0.004);
      outGain.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.28, durationSec * 0.95));

      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(outGain);
      this.connectVoiceOutput(outGain, 0.8 * wetScale);

      const stopTime = time + Math.max(0.35, durationSec);
      oscA.start(time);
      oscB.start(time);
      oscA.stop(stopTime);
      oscB.stop(stopTime);
    } else {
      // reverse_piano
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = 'triangle';
      oscB.type = 'sine';
      oscA.frequency.setValueAtTime(freq, time);
      oscB.frequency.setValueAtTime(freq * 2, time);
      oscA.detune.setValueAtTime(detuneCents, time);
      oscB.detune.setValueAtTime(-7 + detuneCents, time);

      filter.frequency.setValueAtTime(600, time);
      filter.frequency.exponentialRampToValueAtTime(
        Math.min(4800, freq * 4.5),
        time + Math.max(0.14, durationSec * 0.72),
      );

      const swellTime = Math.max(0.16, durationSec * 0.75);
      outGain.gain.setValueAtTime(0.0001, time);
      outGain.gain.exponentialRampToValueAtTime(gainLevel * 0.52, time + swellTime);
      outGain.gain.exponentialRampToValueAtTime(0.0001, time + swellTime + 0.08);

      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(outGain);
      this.connectVoiceOutput(outGain, 0.92 * wetScale);

      const stopTime = time + swellTime + 0.12;
      oscA.start(time);
      oscB.start(time);
      oscA.stop(stopTime);
      oscB.stop(stopTime);
    }
  }

  private trigger808Bass(
    ctx: AudioContext,
    time: number,
    midiNote: number,
    gainLevel: number,
    durationSec: number,
  ): void {
    const freq = midiToFreq(midiNote);
    const osc = ctx.createOscillator();
    const subGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.4, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.032);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, time);

    subGain.gain.setValueAtTime(0.0001, time);
    subGain.gain.linearRampToValueAtTime(gainLevel * 0.78, time + 0.01);
    subGain.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.35, durationSec));

    osc.connect(filter);
    filter.connect(subGain);
    this.connectVoiceOutput(subGain, 0.08);

    osc.start(time);
    osc.stop(time + Math.max(0.4, durationSec + 0.05));
  }

  private triggerKick(ctx: AudioContext, time: number, gainLevel: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.075);

    gain.gain.setValueAtTime(gainLevel * 0.9, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);

    osc.connect(gain);
    this.connectVoiceOutput(gain, 0.05);
    osc.start(time);
    osc.stop(time + 0.26);
  }

  private triggerSnare(ctx: AudioContext, time: number, gainLevel: number, isRim: boolean): void {
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(isRim ? 2600 : 1750, time);
      filter.Q.value = isRim ? 3.5 : 1.1;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(gainLevel * (isRim ? 0.35 : 0.62), time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + (isRim ? 0.07 : 0.19));

      noise.connect(filter);
      filter.connect(gain);
      this.connectVoiceOutput(gain, isRim ? 0.45 : 0.65);
      noise.start(time);
      noise.stop(time + 0.22);
    }

    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(isRim ? 410 : 195, time);
    body.frequency.exponentialRampToValueAtTime(isRim ? 260 : 110, time + 0.05);
    bodyGain.gain.setValueAtTime(gainLevel * 0.4, time);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.08);
    body.connect(bodyGain);
    this.connectVoiceOutput(bodyGain, 0.25);
    body.start(time);
    body.stop(time + 0.09);
  }

  private triggerHiHat(ctx: AudioContext, time: number, gainLevel: number, isOpen: boolean): void {
    if (!this.noiseBuffer) return;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainLevel * 0.45, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + (isOpen ? 0.28 : 0.045));

    noise.connect(hp);
    hp.connect(gain);
    this.connectVoiceOutput(gain, 0.22);
    noise.start(time);
    noise.stop(time + (isOpen ? 0.32 : 0.06));
  }
}

export const audioEngine = new GothicAudioEngine();
