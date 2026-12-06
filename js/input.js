// Bus de entrada unificado: MIDI, micrófono y teclado/mástil en pantalla.
import { mic } from './audio.js';

const subs = new Set();
export const held = new Set(); // notas MIDI presionadas (teclado MIDI o pantalla)
export const midiState = { supported: !!navigator.requestMIDIAccess, inputs: [], error: null };

export const onInput = (fn) => { subs.add(fn); return () => subs.delete(fn); };
const emit = (ev) => subs.forEach((fn) => fn(ev));

export function noteOn(midi, src) { held.add(midi); emit({ type: 'on', midi, src }); }
export function noteOff(midi, src) { held.delete(midi); emit({ type: 'off', midi, src }); }

mic.on((ev) => {
  if (ev.type === 'note') emit({ type: 'on', midi: ev.midi, src: 'mic' });
  if (ev.type === 'silence') emit({ type: 'silence', src: 'mic' });
});

export async function initMidi() {
  if (!navigator.requestMIDIAccess) return midiState;
  try {
    const access = await navigator.requestMIDIAccess();
    const bind = () => {
      midiState.inputs = [];
      access.inputs.forEach((inp) => {
        midiState.inputs.push(inp.name || 'Teclado MIDI');
        inp.onmidimessage = (e) => {
          const [st, d1, d2] = e.data;
          const cmd = st & 0xf0;
          if (cmd === 0x90 && d2 > 0) noteOn(d1, 'midi');
          else if (cmd === 0x80 || (cmd === 0x90 && d2 === 0)) noteOff(d1, 'midi');
        };
      });
      emit({ type: 'midi-devices', inputs: midiState.inputs });
    };
    bind();
    access.onstatechange = bind;
  } catch (err) {
    midiState.error = err.message;
  }
  return midiState;
}
