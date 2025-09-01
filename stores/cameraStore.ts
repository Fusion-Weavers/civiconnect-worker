import { create } from "zustand";

interface CameraStore {
  capturedImage: string | null;
  setCapturedImage: (uri: string | null) => void;
}

export const useCameraStore = create<CameraStore>((set) => ({
  capturedImage: null,
  setCapturedImage: (uri) => set({ capturedImage: uri }),
}));
