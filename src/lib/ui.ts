// Estado de UI global mínimo (sin librerías): video, menú, modo presentación, emisora.
import { useSyncExternalStore } from 'react';
import type { StationId } from '../data/content';

export interface UIState {
  video: boolean;
  menu: boolean;
  presenting: boolean;
  station: StationId;
  qr: boolean;
}

let state: UIState = { video: false, menu: false, presenting: false, station: 'los40', qr: false };
const subs = new Set<() => void>();

export function setUI(patch: Partial<UIState>) {
  state = { ...state, ...patch };
  subs.forEach((s) => s());
}

export function getUI() {
  return state;
}

export function useUI<T>(sel: (s: UIState) => T): T {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => sel(state),
    () => sel(state),
  );
}
