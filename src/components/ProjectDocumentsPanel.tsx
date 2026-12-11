import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileCheck2,
  FileText,
  FolderOpen,
  Paperclip,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CORE_DOCUMENT_CHECKLIST,
  formatShortDate,
  PROJECT_DOCUMENT_CATEGORIES,
} from '../data/projectLifecycle';
import { ProjectDocument, ProjectDocumentCategory } from '../types';

interface ProjectDocumentsPanelProps {
  documents: ProjectDocument[];
  role: 'customer' | 'builder';
  uploaderName: string;
  readOnly?: boolean;
  onAddDocument: (doc: Omit<ProjectDocument, 'id' | 'uploadedAt'>) => void;
  onDeleteDocument?: (docId: string) => void;
}

function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const MAX_INLINE_DATAURL_BYTES = 1.5 * 1024 * 1024; // 1.5 MB

export const ProjectDocumentsPanel: React.FC<ProjectDocumentsPanelProps> = ({
  documents,
  role,
  uploaderName,
  readOnly = false,
  onAddDocument,
  onDeleteDocument,
}) => {
  const [category, setCategory] =
    useState<ProjectDocumentCategory>('Sale Deed');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const uploadedCategories = new Set(documents.map((d) => d.category));
  const completedCoreCount = CORE_DOCUMENT_CHECKLIST.filter((c) =>
    uploadedCategories.has(c)
  ).length;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
    if (file && !title.trim()) {
      const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
      setTitle(baseName);
    }
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    const finalTitle = title.trim() || `${category} Document`;

    const finishUpload = (dataUrl?: string) => {
      onAddDocument({
        category,
        title: finalTitle,
        fileName: selectedFile.name,
        fileType: selectedFile.type || 'application/octet-stream',
        fileSizeBytes: selectedFile.size,
        dataUrl,
        uploadedBy: role,
        uploaderName:
          uploaderName ||
          (role === 'builder' ? 'Space Designers Team' : 'Customer'),
        note: note.trim() || undefined,
      });

      setTitle('');
      setNote('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setIsReading(false);
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
    };

    if (selectedFile.size <= MAX_INLINE_DATAURL_BYTES) {
      setIsReading(true);
      const reader = new FileReader();
      reader.onload = () => {
        finishUpload(typeof reader.result === 'string' ? reader.result : undefined);
      };
      reader.onerror = () => finishUpload(undefined);
      reader.readAsDataURL(selectedFile);
    } else {
      finishUpload(undefined);
    }
  };

  const handleDownload = (doc: ProjectDocument) => {
    if (!doc.dataUrl) return;
    const link = document.createElement('a');
    link.href = doc.dataUrl;
    link.download = doc.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#064E3B] text-amber-300">
            <FolderOpen className="h-4 w-4" />
          </span>
          <div>
            <h4 className="text-xs sm:text-sm font-extrabold text-stone-900">
              Project Document Collection ({documents.length} Uploaded)
            </h4>
            <p className="text-[11px] text-stone-500">
              Both customer and builder can upload Sale Deed, Patta, Floor Plan,
              Panchayat/Online Approval & Fee Receipts here.
            </p>
          </div>
        </div>
        <span className="rounded-full bg-white border border-emerald-200 px-3 py-1 font-mono-num text-[11px] font-bold text-[#064E3B]">
          Checklist: {completedCoreCount}/{CORE_DOCUMENT_CHECKLIST.length} Core Docs
        </span>
      </div>

      {/* 5 Core Documents Checklist Strip */}
      <div className="flex flex-wrap gap-1.5">
        {CORE_DOCUMENT_CHECKLIST.map((item) => {
          const done = uploadedCategories.has(item);
          return (
            <button
              key={item}
              type="button"
              onClick={() => !readOnly && setCategory(item)}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold border transition ${
                done
                  ? 'border-green-200 bg-green-50 text-green-800'
                  : 'border-amber-200 bg-amber-50/80 text-amber-800 hover:bg-amber-100'
              } ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
            >
              {done ? (
                <CheckCircle2 className="h-3 w-3 text-green-600 shrink-0" />
              ) : (
                <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
              )}
              <span>{item}</span>
            </button>
          );
        })}
      </div>

      {/* Upload Form (Customer or Builder) */}
      {!readOnly && (
        <form
          onSubmit={handleUpload}
          className="rounded-xl border border-stone-200 bg-white p-3.5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#064E3B] flex items-center gap-1.5">
              <Upload className="h-3.5 w-3.5" />
              Upload Project Document (as{' '}
              {role === 'builder' ? 'Builder' : 'Customer'})
            </span>
            {uploadSuccess && (
              <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-[10px] font-bold text-green-800">
                <FileCheck2 className="h-3 w-3" />
                Document saved!
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                Document Category *
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ProjectDocumentCategory)
                }
                className="w-full rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs font-semibold text-stone-800 focus:border-[#064E3B] focus:bg-white focus:outline-none"
              >
                {PROJECT_DOCUMENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                Document Title / Reference
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Panchayat Plan Permit #2026-441"
                className="w-full rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs text-stone-800 focus:border-[#064E3B] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                Choose File (PDF, JPG, PNG, DOC) *
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
                onChange={handleFileChange}
                className="block w-full rounded-lg border border-dashed border-stone-300 bg-stone-50 px-2.5 py-1.5 text-xs text-stone-700 file:mr-2.5 file:rounded-md file:border-0 file:bg-[#064E3B] file:px-2.5 file:py-1 file:text-[11px] file:font-bold file:text-white hover:file:bg-[#053D2E] cursor-pointer"
              />
              {selectedFile && (
                <p className="mt-1 text-[10px] text-stone-500">
                  Selected: <strong>{selectedFile.name}</strong> (
                  {formatFileSize(selectedFile.size)})
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                Notes (Optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Paid ₹14,500 scrutiny fee online"
                className="w-full rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs text-stone-800 focus:border-[#064E3B] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end">
            <button
              type="submit"
              disabled={!selectedFile || isReading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#064E3B] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#053D2E] disabled:opacity-45 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-amber-300" />
              <span>{isReading ? 'Uploading…' : 'Upload Document'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Uploaded Documents List */}
      {documents.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white/80 p-5 text-center text-xs text-stone-500">
          No documents uploaded yet. Upload your Sale Deed, Patta, Floor Plan,
          Plan Approval, or Fee Receipts above.
        </div>
      ) : (
        <div className="space-y-2">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 shadow-2xs"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#064E3B] border border-emerald-100">
                  <FileText className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-700">
                      {doc.category}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        doc.uploadedBy === 'customer'
                          ? 'bg-teal-100 text-teal-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {doc.uploadedBy === 'customer'
                        ? 'Uploaded by Customer'
                        : 'Uploaded by Builder'}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-stone-900 truncate">
                    {doc.title}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[10px] text-stone-500">
                    <span className="inline-flex items-center gap-1 font-mono-num">
                      <Paperclip className="h-3 w-3" />
                      {doc.fileName}
                    </span>
                    <span>· {formatFileSize(doc.fileSizeBytes)}</span>
                    <span>· {formatShortDate(doc.uploadedAt)}</span>
                    <span>· by {doc.uploaderName}</span>
                  </div>
                  {doc.note && (
                    <p className="mt-1 text-[11px] text-stone-600 italic">
                      “{doc.note}”
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {doc.dataUrl && (
                  <button
                    type="button"
                    onClick={() => handleDownload(doc)}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-[11px] font-bold text-stone-700 hover:bg-emerald-50 hover:border-emerald-300 hover:text-[#064E3B] transition cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download</span>
                  </button>
                )}
                {!readOnly && onDeleteDocument && (
                  <button
                    type="button"
                    onClick={() => onDeleteDocument(doc.id)}
                    title="Remove document"
                    className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white p-1.5 text-stone-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
