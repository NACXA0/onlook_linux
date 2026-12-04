import { create } from 'zustand';
import type { OpenCodeApiConfig, OpenCodeApiState } from '@studio/events';
import { studio } from '../bridge.js';
import { ignoreRefusal } from '../refusal.js';

interface OpenCodeApiStore {
  config: OpenCodeApiConfig;
  ready: boolean;
  isPrimed: boolean;
  isSaving: boolean;
  saveFailed: boolean;
  apply: (state: OpenCodeApiState) => void;
  set: (config: OpenCodeApiConfig) => Promise<void>;
  clear: () => Promise<void>;
  refresh: () => Promise<void>;
}

const EMPTY_CONFIG: OpenCodeApiConfig = { baseURL: '', apiKey: '', model: '' };

export const useOpenCodeApiStore = create<OpenCodeApiStore>()((set) => ({
  config: EMPTY_CONFIG,
  ready: false,
  isPrimed: false,
  isSaving: false,
  saveFailed: false,
  apply: (state) => {
    set({ config: state.config, ready: state.ready, isPrimed: true, saveFailed: false });
  },
  set: async (config) => {
    set({ isSaving: true, saveFailed: false });
    try {
      const answer = await studio().opencodeApiSet(config);
      useOpenCodeApiStore.getState().apply(answer);
    } catch {
      set({ saveFailed: true });
    } finally {
      set({ isSaving: false });
    }
  },
  clear: async () => {
    set({ isSaving: true, saveFailed: false });
    try {
      const answer = await studio().opencodeApiClear();
      useOpenCodeApiStore.getState().apply(answer);
    } catch {
      set({ saveFailed: true });
    } finally {
      set({ isSaving: false });
    }
  },
  refresh: async () => {
    const answer = await studio().opencodeApiState().catch(ignoreRefusal('opencode', 'api state read'));
    if (answer !== undefined) useOpenCodeApiStore.getState().apply(answer);
  },
}));

let priming: Promise<void> | undefined;

export function primeOpenCodeApi(): Promise<void> {
  priming ??= useOpenCodeApiStore.getState().refresh();
  return priming;
}

export function resetOpenCodeApiForTests(): void {
  priming = undefined;
  useOpenCodeApiStore.setState({ config: EMPTY_CONFIG, ready: false, isPrimed: false, isSaving: false, saveFailed: false });
}
