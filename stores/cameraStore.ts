import { create } from "zustand";

interface CapturedPhoto {
  uri: string;
  type: 'before' | 'during' | 'after' | 'evidence';
  timestamp: number;
  caption?: string;
}

interface CameraStore {
  capturedPhotos: CapturedPhoto[];
  currentPhotoType: CapturedPhoto['type'];
  setCapturedPhotos: (photos: CapturedPhoto[]) => void;
  addCapturedPhoto: (photo: Omit<CapturedPhoto, 'timestamp'>) => void;
  removeCapturedPhoto: (index: number) => void;
  clearCapturedPhotos: () => void;
  setCurrentPhotoType: (type: CapturedPhoto['type']) => void;
  // Legacy single photo support
  capturedImage: string | null;
  setCapturedImage: (uri: string | null) => void;
}

export const useCameraStore = create<CameraStore>((set, get) => ({
  capturedPhotos: [],
  currentPhotoType: 'evidence',
  capturedImage: null,
  setCapturedPhotos: (photos) => set({ capturedPhotos: photos }),
  addCapturedPhoto: (photo) => set((state) => ({
    capturedPhotos: [...state.capturedPhotos, { ...photo, timestamp: Date.now() }]
  })),
  removeCapturedPhoto: (index) => set((state) => ({
    capturedPhotos: state.capturedPhotos.filter((_, i) => i !== index)
  })),
  clearCapturedPhotos: () => set({ capturedPhotos: [] }),
  setCurrentPhotoType: (type) => set({ currentPhotoType: type }),
  setCapturedImage: (uri) => set({ capturedImage: uri }),
}));
