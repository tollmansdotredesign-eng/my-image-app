import { FileItem, ProcessingSettings, ProcessedResult, ResizeMode, OutputFormat } from "@/types/image";

export const formatBytes = (bytes: number, decimals = 1): string => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
};

export const getFileExtensionForFormat = (format: OutputFormat): string => {
  switch (format) {
    case 'webp':
      return 'webp';
    case 'png':
      return 'png';
    case 'jpeg':
    default:
      return 'jpg';
  }
};

export const getOutputFilename = (originalName: string, format: OutputFormat): string => {
  const lastDotIndex = originalName.lastIndexOf('.');
  const baseName = lastDotIndex > 0 ? originalName.substring(0, lastDotIndex) : originalName;
  const ext = getFileExtensionForFormat(format);
  return `${baseName}.${ext}`;
};

export const loadImageMetadata = (fileItem: FileItem): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => reject(new Error(`Failed to load image metadata for ${fileItem.name}`));
    img.src = fileItem.previewUrl;
  });
};

/**
 * Calculates exact target dimensions based on mode rules:
 * - Resize mode: Preserves aspect ratio, never crops, never distorts, never enlarges smaller images.
 * - Fit mode: Fits inside target box preserving aspect ratio.
 * - Crop mode: Crops center to fill target box.
 */
export const calculateTargetDimensions = (
  origWidth: number,
  origHeight: number,
  targetWidth: number,
  targetHeight: number,
  mode: ResizeMode
): { width: number; height: number; cropX: number; cropY: number; cropW: number; cropH: number } => {
  let w = origWidth;
  let h = origHeight;
  let cropX = 0;
  let cropY = 0;
  let cropW = origWidth;
  let cropH = origHeight;

  if (mode === 'resize') {
    // Only shrink if image exceeds target maximum width OR maximum height.
    // Never enlarge an image that is already smaller than requested max dimensions.
    if (origWidth > targetWidth || origHeight > targetHeight) {
      const ratio = Math.min(targetWidth / origWidth, targetHeight / origHeight);
      w = Math.round(origWidth * ratio);
      h = Math.round(origHeight * ratio);
    } else {
      w = origWidth;
      h = origHeight;
    }
  } else if (mode === 'fit') {
    const ratio = Math.min(targetWidth / origWidth, targetHeight / origHeight);
    w = Math.round(origWidth * ratio);
    h = Math.round(origHeight * ratio);
  } else if (mode === 'crop') {
    w = targetWidth;
    h = targetHeight;
    const targetAspect = targetWidth / targetHeight;
    const origAspect = origWidth / origHeight;

    if (origAspect > targetAspect) {
      cropH = origHeight;
      cropW = Math.round(origHeight * targetAspect);
      cropX = Math.round((origWidth - cropW) / 2);
    } else {
      cropW = origWidth;
      cropH = Math.round(origWidth / targetAspect);
      cropY = Math.round((origHeight - cropH) / 2);
    }
  }

  return { width: w, height: h, cropX, cropY, cropW, cropH };
};

export const processSingleImage = async (
  item: FileItem,
  settings: ProcessingSettings
): Promise<ProcessedResult> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = async () => {
      try {
        const origWidth = img.naturalWidth;
        const origHeight = img.naturalHeight;

        if (origWidth === 0 || origHeight === 0) {
          throw new Error("Invalid image dimensions (0x0)");
        }

        const { width, height, cropX, cropY, cropW, cropH } = calculateTargetDimensions(
          origWidth,
          origHeight,
          settings.width,
          settings.height,
          settings.mode
        );

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          throw new Error("Could not initialize 2D canvas context");
        }

        if (settings.format === "jpeg") {
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, width, height);
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, width, height);

        const mimeType = settings.format === "webp" 
          ? "image/webp" 
          : settings.format === "png" 
          ? "image/png" 
          : "image/jpeg";

        const outputName = getOutputFilename(item.name, settings.format);

        // Function to render blob at a given quality (0.01 - 1.0)
        const renderAtQuality = (q: number): Promise<Blob> => {
          return new Promise((res, rej) => {
            canvas.toBlob(
              (b) => (b ? res(b) : rej(new Error("Canvas blob error"))),
              mimeType,
              q
            );
          });
        };

        let selectedQuality = settings.qualityMode === 'auto' ? 85 : settings.quality;
        let finalBlob: Blob;
        let warningMessage: string | undefined;

        // If maximum file size cap in KB is defined, optimize quality automatically
        if (settings.maxFileSizeKB && settings.maxFileSizeKB > 0 && settings.format !== "png") {
          const maxBytes = settings.maxFileSizeKB * 1024;
          
          let minQ = 0.05;
          let maxQ = 0.98;
          let bestBlob: Blob | null = null;
          let bestQ = 0.85;

          // Binary search for highest quality under file size limit
          for (let iter = 0; iter < 6; iter++) {
            const midQ = (minQ + maxQ) / 2;
            const currentBlob = await renderAtQuality(midQ);

            if (currentBlob.size <= maxBytes) {
              bestBlob = currentBlob;
              bestQ = midQ;
              minQ = midQ; // try higher quality
            } else {
              maxQ = midQ; // file too big, lower quality
            }
          }

          if (!bestBlob) {
            // Lowest quality still exceeds limit
            bestBlob = await renderAtQuality(0.05);
            bestQ = 0.05;
            warningMessage = `File size (${formatBytes(bestBlob.size)}) slightly exceeds target (${settings.maxFileSizeKB} KB) even at maximum compression.`;
          } else if (bestQ < 0.25) {
            warningMessage = `Low quality (${Math.round(bestQ * 100)}%) was required to fit under ${settings.maxFileSizeKB} KB.`;
          }

          finalBlob = bestBlob;
          selectedQuality = Math.round(bestQ * 100);
        } else {
          // Normal quality export
          finalBlob = await renderAtQuality(selectedQuality / 100);
        }

        const downloadUrl = URL.createObjectURL(finalBlob);
        const savings = Math.max(0, Math.round(((item.size - finalBlob.size) / item.size) * 100));

        resolve({
          id: item.id,
          originalName: item.name,
          outputName,
          originalSize: item.size,
          originalDimensions: { width: origWidth, height: origHeight },
          newSize: finalBlob.size,
          newDimensions: { width, height },
          blob: finalBlob,
          downloadUrl,
          format: settings.format,
          savingsPercentage: savings,
          qualityUsed: selectedQuality,
          warning: warningMessage,
          success: true,
        });
      } catch (err: any) {
        reject(new Error(err?.message || `Processing failed for ${item.name}`));
      }
    };

    img.onerror = () => {
      reject(new Error(`Could not load source file "${item.name}". File may be corrupted or unsupported.`));
    };

    img.src = item.previewUrl;
  });
};