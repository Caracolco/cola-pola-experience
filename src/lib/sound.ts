// Efectos de sonido sintetizados con Web Audio API (sin archivos, sin licencias).
// Apagados por defecto: solo suenan si el visitante los activa explícitamente.
import { load, save } from './storage';

let ctx: AudioContext | null = null;
let enabled = load<boolean>('cp:sound', false);
const listeners = new Set<(v: boolean) => void>();

export const soundEnabled = () => enabled;
export function setSound(v: boolean) {
  enabled = v;
  save('cp:sound', v);
  listeners.forEach((l) => l(v));
  if (v) ensure()?.resume().catch(() => undefined);
}
export function onSoundChange(l: (v: boolean) => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function ensure(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

function noiseBuffer(c: AudioContext, seconds: number) {
  const b = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

export type Sfx = 'stamp' | 'pop' | 'whoosh' | 'tick' | 'reveal';

export function play(kind: Sfx) {
  if (!enabled) return;
  const c = ensure();
  if (!c) return;
  const t = c.currentTime;
  const out = c.createGain();
  out.gain.value = 0.5;
  out.connect(c.destination);
  if (kind === 'stamp') {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    g.gain.setValueAtTime(1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.4);
    const n = c.createBufferSource();
    n.buffer = noiseBuffer(c, 0.12);
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1800;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.6, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    n.connect(f).connect(ng).connect(out);
    n.start(t);
  } else if (kind === 'pop' || kind === 'tick') {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'triangle';
    const f0 = kind === 'pop' ? 520 : 1200;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f0 * 1.9, t + 0.06);
    g.gain.setValueAtTime(kind === 'pop' ? 0.5 : 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.14);
  } else {
    const n = c.createBufferSource();
    n.buffer = noiseBuffer(c, 0.6);
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 0.8;
    f.frequency.setValueAtTime(kind === 'reveal' ? 600 : 300, t);
    f.frequency.exponentialRampToValueAtTime(kind === 'reveal' ? 5000 : 2400, t + 0.45);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    n.connect(f).connect(g).connect(out);
    n.start(t);
  }
}
