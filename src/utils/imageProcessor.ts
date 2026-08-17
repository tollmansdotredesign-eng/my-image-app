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

export interface DrawLayout {
  canvasWidth: number;
  canvasHeight: number;
  srcX: number;
  srcY: number;
  srcW: number;
  srcH: number;
  destX: number;
  destY: number;
  destW: number;
  destH: number;
}

/**
 * Calculates canvas dimensions and source/destination draw coordinates:
 * - 'resize': Preserves ratio within max bounds. Never crops, never adds background, never enlarges smaller images.
 * - 'crop_out': Exact target canvas. Scales proportionally to fit entire image, places centered, fills background.
 * - 'crop_in': Exact target canvas. Scales proportionally to fill target completely, center-crops excess.
 */
export const calculateDrawLayout = (
  origWidth: number,
  origHeight: number,
  targetWidth: number,
  targetHeight: number,
  mode: ResizeMode
): DrawLayout => {
  if (mode === 'resize') {
    let finalW = origWidth;
    let finalH = origHeight;

    if (origWidth > targetWidth || origHeight > targetHeight) {
      const ratio = Math.min(targetWidth / origWidth, targetHeight / origHeight);
      finalW = Math.round(origWidth * ratio);
      finalH = Math.round(origHeight * ratio);
    }

    return {
      canvasWidth: finalW,
      canvasHeight: finalH,
      srcX: 0,
      srcY: 0,
      srcW: origWidth,
      srcH: origHeight,
      destX: 0,
      destY: 0,
      destW: finalW,
      destH: finalH,
    };
  }

  if (mode === 'crop_out') {
    // Fits entire image proportionally within target dimensions, then centers on exact target canvas
    const scale = Math.min(targetWidth / origWidth, targetHeight / origHeight);
    const destW = Math.round(origWidth * scale);
    const destH = Math.round(origHeight * scale);
    const destX = Math.round((targetWidth - destW) / 2);
    const destY = Math.round((targetHeight - destH) / 2);

    return {
      canvasWidth: targetWidth,
      canvasHeight: targetHeight,
      srcX: 0,
      srcY: 0,
      srcW: origWidth,
      srcH: origHeight,
      destX,
      destY,
      destW,
      destH,
    };
  }

  // mode === 'crop_in'
  // Scales proportionally to completely fill target dimensions, then center-crops excess source content
  const targetAspect = targetWidth / targetHeight;
  const origAspect = origWidth / origHeight;

  let srcW = origWidth;
  let srcH = origHeight;
  let srcX = 0;
  let srcY = 0;

  if (origAspect > targetAspect) {
    // Source is wider than target aspect -> crop left and right
    srcH = origHeight;
    srcW = Math.round(origHeight * targetAspect);
    srcX = Math.round((origWidth - srcW) / 2);
  } else {
    // Source is taller than target aspect -> crop top and bottom
    srcW = origWidth;
    srcH = Math.round(origWidth / targetAspect);
    srcY = Math.round((origHeight - srcH) / 2);
  }

  return {
    canvasWidth: targetWidth,
    canvasHeight: targetHeight,
    srcX,
    srcY,
    srcW,
    srcH,
    destX: 0,
    destY: 0,
    destW: targetWidth,
    destH: targetHeight,
  };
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

        const layout = calculateDrawLayout(
          origWidth,
          origHeight,
          settings.width,
          settings.height,
          settings.mode
        );

        const canvas = document.createElement("canvas");
        canvas.width = layout.canvasWidth;
        canvas.height = layout.canvasHeight;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          throw new Error("Could not initialize 2D canvas context");
        }

        // Fill background color if Crop Out or JPEG export
        if (settings.mode === "crop_out") {
          ctx.fillStyle = settings.backgroundColor || "#FFFFFF";
          ctx.fillRect(0, 0, layout.canvasWidth, layout.canvasHeight);
        } else if (settings.format === "jpeg") {
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, layout.canvasWidth, layout.canvasHeight);
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(
          img,
          layout.srcX,
          layout.srcY,
          layout.srcW,
          layout.srcH,
          layout.destX,
          layout.destY,
          layout.destW,
          layout.destH
        );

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
              minQ = midQ;
            } else {
              maxQ = midQ;
            }
          }

          if (!bestBlob) {
            bestBlob = await renderAtQuality(0.05);
            bestQ = 0.05;
            warningMessage = `File size (${formatBytes(bestBlob.size)}) slightly exceeds target (${settings.maxFileSizeKB} KB) even at maximum compression.`;
          } else if (bestQ < 0.25) {
            warningMessage = `Low quality (${Math.round(bestQ * 100)}%) was required to fit under ${settings.maxFileSizeKB} KB.`;
          }

          finalBlob = bestBlob;
          selectedQuality = Math.round(bestQ * 100);
        } else {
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
          newDimensions: { width: layout.canvasWidth, height: layout.canvasHeight },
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