export type ResizeMode = 'resize' | 'fit' | 'crop';

export type OutputFormat = 'jpeg' | 'webp' | 'png';

export interface ImagePreset {
  id: string;
  name: string;
  description: string;
  maxWidth: number;
  maxHeight: number;
  mode: ResizeMode;
  format: OutputFormat;
  quality: number; // 1 - 100
  maxFileSizeKB?: number;
  isDefault?: boolean;
}

export interface ProcessingSettings {
  mode: ResizeMode;
  width: number;
  height: number;
  format: OutputFormat;
  quality: number; // 1 - 100
  maintainAspectRatio: boolean;
  maxFileSizeKB?: number;
}

export interface FileItem {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  dimensions?: {
    width: number;
    height: number;
  };
  previewUrl: string;
  status: 'pending' | 'processing' | 'done' | 'error';
  errorMessage?: string;
}

export interface ProcessedResult {
  id: string;
  originalName: string;
  outputName: string;
  originalSize: number;
  originalDimensions: { width: number; height: number };
  newSize: number;
  newDimensions: { width: number; height: number };
  blob: Blob;
  downloadUrl: string;
  format: OutputFormat;
  savingsPercentage: number;
  success: boolean;
  error?: string;
}

export interface BatchSummary {
  totalProcessed: number;
  successCount: number;
  failedCount: number;
  totalOriginalSize: number;
  totalNewSize: number;
  savedBytes: number;
  savingsPercentage: number;
}