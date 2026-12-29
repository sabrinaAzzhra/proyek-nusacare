"use client";

import React, { useRef, useState, useId, useEffect } from "react";
import { UploadCloud, File, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type UploadState =
  | "empty"
  | "selecting"
  | "uploading"
  | "uploaded"
  | "failed"
  | "removing";

export interface FileUploaderProps {
  label?: string;
  helperText?: string;
  error?: string;
  accept?: string;
  multiple?: boolean;
  maxSizeMB?: number;
  maxSize?: number; // Size in bytes
  status?: UploadState;
  showThumbnailPreview?: boolean;
  onFilesSelected?: (files: File[]) => void;
  className?: string;
}

export function FileUploader({
  label,
  helperText = "PNG, JPG, MP4 hingga 10MB",
  error,
  accept = "image/*,video/*",
  multiple = false,
  maxSizeMB = 10,
  maxSize,
  status: externalStatus,
  showThumbnailPreview = true,
  onFilesSelected,
  className,
}: FileUploaderProps) {
  const effectiveMaxSizeMB = maxSize ? Math.round(maxSize / (1024 * 1024)) : maxSizeMB;
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<Record<number, string>>({});
  const [isDragOver, setIsDragOver] = useState(false);
  const [removingIndex, setRemovingIndex] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<Record<number, string>>({});
  const generatedId = useId();
  const inputId = `file-uploader-${generatedId}`;

  // Keep previewUrlsRef updated for unmount cleanup
  useEffect(() => {
    previewUrlsRef.current = previewUrls;
  }, [previewUrls]);

  // Clean up Object URLs on component unmount
  useEffect(() => {
    return () => {
      Object.values(previewUrlsRef.current).forEach((url) => {
        if (url && url.startsWith("blob:") && typeof URL.revokeObjectURL === "function") {
          try {
            URL.revokeObjectURL(url);
          } catch {
            // Ignore in environments where revokeObjectURL is not supported
          }
        }
      });
    };
  }, []);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const validFiles: File[] = [];
    Array.from(files).forEach((file) => {
      if (file.size <= effectiveMaxSizeMB * 1024 * 1024) {
        validFiles.push(file);
      }
    });

    const newFiles = multiple ? [...selectedFiles, ...validFiles] : validFiles;
    setSelectedFiles(newFiles);

    // Create lightweight object URLs for image preview thumbnails
    if (showThumbnailPreview && typeof URL.createObjectURL === "function") {
      const newUrls: Record<number, string> = { ...previewUrls };
      newFiles.forEach((file, idx) => {
        if (file.type.startsWith("image/") && !newUrls[idx]) {
          try {
            newUrls[idx] = URL.createObjectURL(file);
          } catch {
            // Safe fallback
          }
        }
      });
      setPreviewUrls(newUrls);
    }

    if (onFilesSelected) onFilesSelected(newFiles);
  };

  const removeFile = (index: number) => {
    setRemovingIndex(index);

    // Revoke the preview URL for the removed file
    const urlToRevoke = previewUrls[index];
    if (urlToRevoke && urlToRevoke.startsWith("blob:") && typeof URL.revokeObjectURL === "function") {
      try {
        URL.revokeObjectURL(urlToRevoke);
      } catch {
        // Safe fallback
      }
    }

    const updated = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(updated);

    // Rebuild preview URLs mapping with updated indices
    const updatedUrls: Record<number, string> = {};
    let newIdx = 0;
    selectedFiles.forEach((_, oldIdx) => {
      if (oldIdx !== index) {
        if (previewUrls[oldIdx]) {
          updatedUrls[newIdx] = previewUrls[oldIdx];
        }
        newIdx++;
      }
    });
    setPreviewUrls(updatedUrls);
    setRemovingIndex(null);

    if (onFilesSelected) onFilesSelected(updated);
  };

  return (
    <div className={cn("w-full space-y-2 text-left", className)}>
      <div className="flex items-center justify-between">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-body-sm font-semibold text-nc-navy"
          >
            {label}
          </label>
        )}
        {externalStatus && (
          <span className="text-[11px] font-semibold uppercase tracking-wider text-nc-blue-600">
            {externalStatus}
          </span>
        )}
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-label={label ? `Area unggah berkas untuk ${label}` : "Area unggah berkas"}
        aria-describedby={error ? `${inputId}-error` : undefined}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={cn(
          "flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-card border-2 border-dashed border-nc-border bg-nc-bg/50 p-6 text-center transition-colors hover:bg-nc-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500",
          isDragOver && "border-nc-blue-500 bg-nc-blue-50/50",
          error && "border-nc-critical bg-red-50/30"
        )}
      >
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
          tabIndex={-1}
        />

        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-nc-surface text-nc-blue-500 shadow-nc-sm mb-3">
          <UploadCloud className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="text-body-sm font-semibold text-nc-navy">
          Klik untuk unggah <span className="font-normal text-nc-gray">atau drag file ke sini</span>
        </p>
        <p className="mt-1 text-caption text-nc-gray">{helperText}</p>
      </div>

      {/* Selected Files Preview List */}
      {selectedFiles.length > 0 && (
        <ul className="mt-3 space-y-2">
          {selectedFiles.map((file, idx) => (
            <li
              key={idx}
              className="flex items-center justify-between rounded-lg border border-nc-border bg-nc-surface px-3 py-2 text-body-sm shadow-nc-sm"
            >
              <div className="flex items-center gap-2 truncate">
                {previewUrls[idx] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrls[idx]}
                    alt={`Pratinjau ${file.name}`}
                    loading="lazy"
                    decoding="async"
                    className="h-8 w-8 rounded object-cover flex-shrink-0 border border-nc-border"
                  />
                ) : (
                  <File className="h-4 w-4 text-nc-blue-500 flex-shrink-0" aria-hidden="true" />
                )}
                <span className="truncate text-nc-navy font-medium">{file.name}</span>
                <span className="text-caption text-nc-gray flex-shrink-0">
                  ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeFile(idx);
                }}
                disabled={removingIndex === idx}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center p-1.5 text-nc-gray hover:text-nc-critical hover:bg-red-50 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-critical"
                aria-label={`Hapus file ${file.name}`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p id={`${inputId}-error`} role="alert" className="text-caption font-medium text-nc-critical">
          {error}
        </p>
      )}
    </div>
  );
}
