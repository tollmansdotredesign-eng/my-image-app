export type ResizeMode = 'resize' | 'crop_out' | 'crop_in';

export type OutputFormat = 'jpeg' | 'webp' | 'png';

export type QualityMode = 'auto' | 'manual';

export type FileSizeUnit = 'KB' | 'MB';

export interface ImagePreset {
  id: string;
  name: string;
  description: string;
  maxWidth: number;
  maxHeight: number;
  mode: ResizeMode;
  backgroundColor?: string; // Used when mode is 'crop_out'
  format: OutputFormat;
  qualityMode: QualityMode;
  quality: number; // 1 - 100 used when qualityMode === 'manual'
  maxFileSizeEnabled: boolean;
  maxFileSizeValue: number;
  maxFileSizeUnit: FileSizeUnit;
  maxFileSizeKB?: number;
  isDefault?: boolean;
}

export interface ProcessingSettings {
  mode: ResizeMode;
  width: number;
  height: number;
  backgroundColor?: string;
  format: OutputFormat;
  qualityMode: QualityMode;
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
  qualityUsed: number;
  warning?: string;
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