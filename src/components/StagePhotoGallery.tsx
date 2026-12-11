import React, { useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Maximize2,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  formatShortDate,
  PROJECT_LIFECYCLE_STEPS,
} from '../data/projectLifecycle';
import { StagePhoto } from '../types';

interface StagePhotoGalleryProps {
  photos: StagePhoto[];
  stepIndex: number;
  canUpload?: boolean;
  uploaderName?: string;
  onAddPhoto?: (photo: Omit<StagePhoto, 'id' | 'uploadedAt'>) => void;
  onDeletePhoto?: (photoId: string) => void;
}

function compressImageToDataUrl(file: File, maxWidth = 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => {
        if (typeof reader.result === 'string') resolve(reader.result);
        else reject(new Error('Invalid image'));
      };
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '');
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.readAsDataURL(file);
  });
}

export const StagePhotoGallery: React.FC<StagePhotoGalleryProps> = ({
  photos,
  stepIndex,
  canUpload = false,
  uploaderName = 'Site Engineer',
  onAddPhoto,
  onDeletePhoto,
}) => {
  const [viewMode, setViewMode] = useState<'stage' | 'all'>('stage');
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [caption, setCaption] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stepMeta = PROJECT_LIFECYCLE_STEPS[stepIndex];

  const stagePhotos = useMemo(
    () =>
      photos
        .filter((p) => p.stepIndex === stepIndex)
        .sort(
          (a, b) =>
            new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
        ),
    [photos, stepIndex]
  );

  const allPhotosSorted = useMemo(
    () =>
      [...photos].sort(
        (a, b) =>
          new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      ),
    [photos]
  );

  const visiblePhotos = viewMode === 'stage' ? stagePhotos : allPhotosSorted;

  const handleSelectFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessing(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      setPreviewUrl(compressed);
      if (!caption.trim() && stepMeta) {
        setCaption(`${stepMeta.title} — site progress inspection`);
      }
    } catch {
      setPreviewUrl(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewUrl || !onAddPhoto) return;
    onAddPhoto({
      stepIndex,
      caption:
        caption.trim() || `${stepMeta?.title ?? 'Site'} progress photo`,
      imageUrl: previewUrl,
      uploadedBy: uploaderName,
    });
    setCaption('');
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setShowUploadForm(false);
    setViewMode('stage');
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  const activeLightboxPhoto =
    lightboxIdx !== null ? visiblePhotos[lightboxIdx] ?? null : null;

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4 space-y-3.5 shadow-2xs">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#064E3B] text-amber-300">
            <Camera className="h-4 w-4" />
          </span>
          <div>
            <h4 className="text-xs sm:text-sm font-extrabold text-stone-900">
              Site Progress Photo Gallery
            </h4>
            <p className="text-[11px] text-stone-500">
              Timestamped on-site photos for{' '}
              <strong>{stepMeta?.title ?? 'Construction'}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {savedToast && (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-[10px] font-bold text-green-800">
              <CheckCircle2 className="h-3 w-3" />
              Photo Added!
            </span>
          )}

          {/* Stage vs All toggle */}
          <div className="inline-flex rounded-lg bg-stone-100 p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setViewMode('stage')}
              className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                viewMode === 'stage'
                  ? 'bg-white text-[#064E3B] shadow-2xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              This Stage ({stagePhotos.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('all')}
              className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                viewMode === 'all'
                  ? 'bg-white text-[#064E3B] shadow-2xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              All Stages ({photos.length})
            </button>
          </div>

          {canUpload && onAddPhoto && (
            <button
              type="button"
              onClick={() => setShowUploadForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#064E3B] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#053D2E] transition cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-amber-300" />
              <span>{showUploadForm ? 'Close' : 'Upload Photo'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Upload Photo Form (Builder / Site Engineer) */}
      {canUpload && showUploadForm && (
        <form
          onSubmit={handleUploadSubmit}
          className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 space-y-3"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Select Site Photo (JPG, PNG, WEBP) *
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleSelectFile}
                className="block w-full rounded-lg border border-dashed border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-700 file:mr-2.5 file:rounded-md file:border-0 file:bg-[#064E3B] file:px-2.5 file:py-1 file:text-[11px] file:font-bold file:text-white hover:file:bg-[#053D2E] cursor-pointer"
              />
              <p className="mt-1 text-[10px] text-stone-500">
                Auto-compressed for fast loading &amp; cloud sync.
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Photo Caption / Milestone Note *
              </label>
              <input
                type="text"
                required
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="e.g., Ground floor roof slab steel reinforcement checked"
                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-800 focus:border-[#064E3B] focus:outline-none"
              />
            </div>
          </div>

          {previewUrl && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-stone-200 bg-white p-2.5">
              <div className="flex items-center gap-3">
                <img
                  src={previewUrl}
                  alt="Site preview"
                  className="h-14 w-20 rounded-md object-cover border border-stone-200"
                />
                <div className="text-[11px] text-stone-600">
                  <div className="font-bold text-stone-900">Ready to publish</div>
                  <div>
                    Stage: <strong>Step 0{stepIndex + 1} · {stepMeta?.title}</strong>
                  </div>
                </div>
              </div>
              <button
                type="submit"
                disabled={isProcessing}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4E9F3D] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#3E8E2F] disabled:opacity-50 transition cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>{isProcessing ? 'Processing…' : 'Publish to Gallery'}</span>
              </button>
            </div>
          )}
        </form>
      )}

      {/* Photo Grid */}
      {visiblePhotos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-200 bg-stone-50/70 p-6 text-center">
          <ImageIcon className="mx-auto h-7 w-7 text-stone-300" />
          <p className="mt-2 text-xs font-semibold text-stone-600">
            No site photos uploaded for this stage yet.
          </p>
          <p className="mt-0.5 text-[11px] text-stone-400">
            {canUpload
              ? 'Click "Upload Photo" above to share live site progress with the homeowner.'
              : 'Your site engineer will upload timestamped progress photos here as work progresses.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePhotos.map((photo, idx) => {
            const pStep = PROJECT_LIFECYCLE_STEPS[photo.stepIndex];
            return (
              <div
                key={photo.id}
                className="group overflow-hidden rounded-xl border border-stone-200 bg-stone-50/50 transition hover:border-emerald-300 hover:shadow-sm"
              >
                <div
                  className="relative h-40 w-full overflow-hidden bg-stone-200 cursor-pointer"
                  onClick={() => setLightboxIdx(idx)}
                >
                  <img
                    src={photo.imageUrl}
                    alt={photo.caption}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-[#064E3B]/90 px-2 py-0.5 text-[10px] font-bold text-amber-200 backdrop-blur-xs">
                    Step {photo.stepIndex + 1} · {pStep?.shortStatus ?? 'Site'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxIdx(idx);
                    }}
                    title="View fullscreen"
                    className="absolute right-2.5 top-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition cursor-pointer"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </button>
                  <span className="absolute bottom-2 left-2.5 inline-flex items-center gap-1 text-[10px] font-mono-num font-semibold text-white/95">
                    <Calendar className="h-3 w-3 text-amber-300" />
                    {formatShortDate(photo.uploadedAt)}
                  </span>
                </div>

                <div className="p-2.5 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-stone-900 line-clamp-2 leading-snug">
                      {photo.caption}
                    </p>
                    <div className="mt-1 flex items-center gap-1 text-[10px] text-stone-500">
                      <User className="h-3 w-3 text-stone-400" />
                      <span className="truncate">{photo.uploadedBy}</span>
                    </div>
                  </div>
                  {canUpload && onDeletePhoto && (
                    <button
                      type="button"
                      onClick={() => onDeletePhoto(photo.id)}
                      title="Delete photo"
                      className="shrink-0 rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {activeLightboxPhoto && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-stone-950 border border-white/10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-white">
              <div className="flex items-center gap-2 text-xs">
                <span className="rounded-full bg-[#064E3B] px-2.5 py-0.5 font-bold text-amber-300">
                  Step {activeLightboxPhoto.stepIndex + 1} ·{' '}
                  {PROJECT_LIFECYCLE_STEPS[activeLightboxPhoto.stepIndex]?.title}
                </span>
                <span className="font-mono-num text-stone-400">
                  {lightboxIdx + 1} / {visiblePhotos.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="rounded-lg p-1.5 text-stone-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative flex items-center justify-center bg-black max-h-[65vh]">
              <img
                src={activeLightboxPhoto.imageUrl}
                alt={activeLightboxPhoto.caption}
                className="max-h-[65vh] w-auto object-contain"
              />
              {visiblePhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx(
                        (lightboxIdx - 1 + visiblePhotos.length) %
                          visiblePhotos.length
                      )
                    }
                    className="absolute left-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/85 cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((lightboxIdx + 1) % visiblePhotos.length)
                    }
                    className="absolute right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/85 cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-xs text-stone-200">
              <p className="font-semibold text-white">
                {activeLightboxPhoto.caption}
              </p>
              <div className="flex items-center gap-3 font-mono-num text-[11px] text-stone-400">
                <span>By {activeLightboxPhoto.uploadedBy}</span>
                <span>· {formatShortDate(activeLightboxPhoto.uploadedAt)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
