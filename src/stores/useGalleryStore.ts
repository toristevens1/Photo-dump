import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UploadedPhoto, PhotoAnalysis } from '@/types'

interface GalleryState {
  photos: UploadedPhoto[]
  addPhotos: (photos: UploadedPhoto[]) => void
  updateAnalysis: (photoId: string, analysis: PhotoAnalysis) => void
  setAnalysisStatus: (photoId: string, status: UploadedPhoto['analysisStatus']) => void
  removePhoto: (photoId: string) => void
  clearGallery: () => void
  getAnalyzedPhotos: () => UploadedPhoto[]
  getPhotoById: (id: string) => UploadedPhoto | undefined
}

export const useGalleryStore = create<GalleryState>()(
  persist(
    (set, get) => ({
      photos: [],
      addPhotos: (photos) =>
        set((state) => ({ photos: [...state.photos, ...photos] })),
      updateAnalysis: (photoId, analysis) =>
        set((state) => ({
          photos: state.photos.map((p) =>
            p.id === photoId ? { ...p, analysis, analysisStatus: 'done' } : p
          ),
        })),
      setAnalysisStatus: (photoId, status) =>
        set((state) => ({
          photos: state.photos.map((p) =>
            p.id === photoId ? { ...p, analysisStatus: status } : p
          ),
        })),
      removePhoto: (photoId) =>
        set((state) => ({ photos: state.photos.filter((p) => p.id !== photoId) })),
      clearGallery: () => set({ photos: [] }),
      getAnalyzedPhotos: () => get().photos.filter((p) => p.analysisStatus === 'done'),
      getPhotoById: (id) => get().photos.find((p) => p.id === id),
    }),
    {
      name: 'photodump-gallery',
      partialize: (state) => ({ photos: state.photos }),
    }
  )
)
