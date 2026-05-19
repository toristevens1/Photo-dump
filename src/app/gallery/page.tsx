'use client'

import { useState, useRef } from 'react'
import { PageShell } from '@/components/layout/PageShell'
import { GlassCard } from '@/components/shared/GlassCard'
import { GradientButton } from '@/components/shared/GradientButton'
import { AestheticLoader, SkeletonCard } from '@/components/shared/AestheticLoader'
import { EmptyState } from '@/components/shared/EmptyState'
import { CopyButton } from '@/components/shared/CopyButton'
import { useGalleryStore } from '@/stores/useGalleryStore'
import { compressImage, generateThumbnail } from '@/lib/image-utils'
import { vibeLabel, cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase'
import { v4 as uuidv4 } from 'uuid'
import type { UploadedPhoto } from '@/types'

const vibeColors: Record<string, string> = {
  soft_girl: 'bg-blush-100 text-pink-600',
  clean_girl: 'bg-sky-blue-100 text-sky-blue-300',
  baddie: 'bg-purple-100 text-purple-600',
  dark_academia: 'bg-stone-100 text-stone-600',
  cottage_core: 'bg-green-100 text-green-700',
  y2k: 'bg-yellow-100 text-yellow-700',
  minimalist: 'bg-cream-100 text-tan-400',
  boho: 'bg-amber-100 text-amber-700',
  sporty: 'bg-blue-100 text-blue-600',
  maximalist: 'bg-rose-100 text-rose-600',
}

export default function GalleryPage() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [selectedPhoto, setSelectedPhoto] = useState<UploadedPhoto | null>(null)

  const { photos, addPhotos, updateAnalysis, setAnalysisStatus } = useGalleryStore()

  const handleUpload = async (files: FileList | null) => {
    if (!files?.length) return
    setUploading(true)

    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { setUploading(false); return }

    const newPhotos: UploadedPhoto[] = []

    for (const file of Array.from(files)) {
      const id = uuidv4()
      const thumbnail = await generateThumbnail(file)
      const compressed = await compressImage(file, 1024)

      const { data: storageData } = await supabase.storage
        .from('photos')
        .upload(`${session.user.id}/${id}`, compressed)

      const photo: UploadedPhoto = {
        id,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        thumbnailDataUrl: thumbnail,
        supabaseStoragePath: storageData?.path ?? '',
        uploadedAt: new Date().toISOString(),
        analysis: null,
        analysisStatus: 'analyzing',
      }
      newPhotos.push(photo)
    }

    addPhotos(newPhotos)

    for (const photo of newPhotos) {
      try {
        const file = Array.from(files).find(f => f.name === photo.fileName)
        if (!file) continue
        const compressed = await compressImage(file, 1024)
        const fd = new FormData()
        fd.append('file', compressed)
        fd.append('photoId', photo.id)
        const res = await fetch('/api/analyze-photo', {
          method: 'POST',
          headers: { Authorization: `Bearer ${session.access_token}` },
          body: fd,
        })
        if (res.ok) {
          const data = await res.json()
          updateAnalysis(photo.id, data.analysis)
        } else {
          setAnalysisStatus(photo.id, 'error')
        }
      } catch {
        setAnalysisStatus(photo.id, 'error')
      }
    }

    setUploading(false)
  }

  const analyzed = photos.filter(p => p.analysisStatus === 'done')
  const avgScore = analyzed.length
    ? (analyzed.reduce((s, p) => s + (p.analysis?.instagramScore ?? 0), 0) / analyzed.length).toFixed(1)
    : null

  return (
    <PageShell title="My Gallery">
      <div className="space-y-4 py-4">
        {/* Upload area */}
        <div
          onClick={() => fileRef.current?.click()}
          className="border-2 border-dashed border-sky-blue-100 rounded-3xl p-6 text-center cursor-pointer hover:border-coral-400 transition-colors bg-white/20"
        >
          <div className="text-3xl mb-2">📷</div>
          <p className="text-sky-blue-300 font-medium text-sm">Tap to add photos</p>
          <p className="text-sky-blue-200 text-xs mt-0.5">AI will analyze each one instantly</p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleUpload(e.target.files)}
          />
        </div>

        {uploading && (
          <GlassCard variant="coastal" className="text-center">
            <AestheticLoader message="Uploading & analyzing photos..." size="sm" />
          </GlassCard>
        )}

        {photos.length > 0 && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            <GlassCard variant="tan" padding="sm" className="flex-shrink-0 text-center min-w-[80px]">
              <p className="font-serif text-lg font-bold text-sky-blue-300">{photos.length}</p>
              <p className="text-xs text-sky-blue-200">Total</p>
            </GlassCard>
            <GlassCard variant="tan" padding="sm" className="flex-shrink-0 text-center min-w-[80px]">
              <p className="font-serif text-lg font-bold text-sky-blue-300">{analyzed.length}</p>
              <p className="text-xs text-sky-blue-200">Analyzed</p>
            </GlassCard>
            {avgScore && (
              <GlassCard variant="tan" padding="sm" className="flex-shrink-0 text-center min-w-[80px]">
                <p className="font-serif text-lg font-bold text-coral-400">{avgScore}</p>
                <p className="text-xs text-sky-blue-200">Avg Score</p>
              </GlassCard>
            )}
          </div>
        )}

        {photos.length === 0 ? (
          <EmptyState
            emoji="🖼️"
            title="No photos yet"
            description="Upload photos from your gallery and let AI analyze the vibe, lighting, and Instagram potential of each one."
          />
        ) : (
          <div className="photo-grid">
            {photos.map((photo) => (
              <button
                key={photo.id}
                onClick={() => setSelectedPhoto(photo)}
                className="w-full text-left"
              >
                <div className="relative rounded-2xl overflow-hidden bg-cream-100 shadow-card">
                  <img
                    src={photo.thumbnailDataUrl}
                    alt={photo.fileName}
                    className="w-full object-cover"
                  />
                  {photo.analysisStatus === 'analyzing' && (
                    <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-coral-400 border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                  {photo.analysisStatus === 'done' && photo.analysis && (
                    <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/40 to-transparent">
                      <div className="flex items-center gap-1 flex-wrap">
                        <span className="text-xs font-bold text-white">{photo.analysis.instagramScore}/10</span>
                        <span className={cn('text-xs px-1.5 py-0.5 rounded-full font-medium', vibeColors[photo.analysis.aestheticVibe[0]] ?? 'bg-white/80 text-sky-blue-300')}>
                          {vibeLabel(photo.analysis.aestheticVibe[0])}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Analysis Detail Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-end"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="w-full max-h-[85dvh] overflow-y-auto bg-cream-50 rounded-t-3xl p-5 space-y-4 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-cream-200 mx-auto" />
            <img
              src={selectedPhoto.thumbnailDataUrl}
              alt=""
              className="w-full max-h-64 object-cover rounded-2xl"
            />

            {selectedPhoto.analysis ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg font-bold text-sky-blue-300">
                    Instagram Score
                  </h3>
                  <span className="text-2xl font-bold text-coral-400">
                    {selectedPhoto.analysis.instagramScore}/10
                  </span>
                </div>

                <p className="text-sm text-sky-blue-200">{selectedPhoto.analysis.reasoning}</p>

                <div className="flex flex-wrap gap-2">
                  {selectedPhoto.analysis.aestheticVibe.map((v) => (
                    <span key={v} className={cn('px-3 py-1 rounded-full text-xs font-medium', vibeColors[v] ?? 'bg-cream-100 text-sky-blue-300')}>
                      {vibeLabel(v)}
                    </span>
                  ))}
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-cream-100 text-tan-400">
                    {selectedPhoto.analysis.lighting.replace(/_/g, ' ')}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-cream-100 text-sky-blue-200">
                    {vibeLabel(selectedPhoto.analysis.eventType)}
                  </span>
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-sky-blue-300">Caption Ideas</h4>
                  {selectedPhoto.analysis.suggestedCaptions.map((c, i) => (
                    <div key={i} className="flex items-start justify-between gap-2 bg-cream-100 rounded-2xl p-3">
                      <p className="text-sm text-sky-blue-300 flex-1">{c}</p>
                      <CopyButton text={c} label="" />
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-sky-blue-300">Hashtags</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPhoto.analysis.hashtags.map((h) => (
                      <span key={h} className="px-2 py-1 rounded-full text-xs bg-sky-blue-100/60 text-sky-blue-300">
                        {h}
                      </span>
                    ))}
                  </div>
                  <CopyButton text={selectedPhoto.analysis.hashtags.join(' ')} label="Copy all hashtags" />
                </div>
              </div>
            ) : (
              <AestheticLoader message="Analyzing..." size="sm" />
            )}

            <GradientButton variant="ghost" size="md" onClick={() => setSelectedPhoto(null)} className="w-full">
              Close
            </GradientButton>
          </div>
        </div>
      )}
    </PageShell>
  )
}
