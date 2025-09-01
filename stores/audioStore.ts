
import { create } from 'zustand';
import {
  requestAudioPermissions,
  startRecording,
  stopRecording,
} from '../lib/audioService';

interface AudioState {
  recordingUri: string | null;
  isRecording: boolean;
  permissionGranted: boolean | null;
  error: string | null;
  start: () => Promise<void>;
  stop: () => Promise<void>;
  reset: () => void;
}

export const useAudioStore = create<AudioState>((set) => ({
  recordingUri: null,
  isRecording: false,
  permissionGranted: null,
  error: null,
  start: async () => {
    set({ isRecording: true, error: null });
    try {
      const granted = await requestAudioPermissions();
      set({ permissionGranted: granted });
      if (granted) {
        await startRecording();
      } else {
        set({ error: 'Microphone permission denied.' });
      }
    } catch (error: any) {
      set({ error: error.message, isRecording: false });
    }
  },
  stop: async () => {
    try {
      const uri = await stopRecording();
      set({ recordingUri: uri, isRecording: false });
    } catch (error: any) {
      set({ error: error.message, isRecording: false });
    }
  },
  reset: () => {
    set({ recordingUri: null, isRecording: false, error: null });
  },
}));
