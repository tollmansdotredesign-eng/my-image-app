import { FileItem, ProcessingSettings, ProcessedResult, ResizeMode } from "@/types/image";

export const formatBytes = (bytes: number, decimals = 1): string => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
};

export const loadImageMetadata = (fileItem: FileItem): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => reject(new Error("Failed to load image file"));
    img.src = fileItem.previewUrl;
  });
};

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
    // Reduce image dimensions while maintaining original aspect ratio.
    // Never enlarge if image is smaller than target.
    if (origWidth > targetWidth || origHeight > targetHeight) {
      const ratio = Math.min(targetWidth / origWidth, targetHeight / origHeight);
      w = Math.round(origWidth * ratio);
      h = Math.round(origHeight * ratio);
    }
  } else if (mode === 'fit') {
    // Fit entire image inside target dimensions while maintaining aspect ratio
    const ratio = Math.min(targetWidth / origWidth, targetHeight / origHeight);
    w = Math.round(origWidth * ratio);
    h = Math.round(origHeight * ratio);
  } else if (mode === 'crop') {
    // Crop image to fill target dimensions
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
    img.onload = () => {
      try {
        const origWidth = img.naturalWidth;
        const origHeight = img.naturalHeight;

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
          reject(new Error("Could not get canvas context"));
          return;
        }

        // Fill white background for JPEGs if PNG with transparency is converted
        if (settings.format === "jpeg") {
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, width, height);
        }

        // Quality render context setting
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, width, height);

        const mimeType = settings.format === "webp" 
          ? "image/webp" 
          : settings.format === "png" 
          ? "image/png" 
          : "image/jpeg";

        const qualityFraction = settings.quality / 100;

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Failed to process image canvas"));
              return;
            }

            const downloadUrl = URL.createObjectURL(blob);
            const savings = Math.max(0, Math.round(((item.size - blob.size) / item.size) * 100));

            resolve({
              id: item.id,
              originalName: item.name,
              originalSize: item.size,
              originalDimensions: { width: origWidth, height: origHeight },
              newSize: blob.size,
              newDimensions: { width, height },
              blob,
              downloadUrl,
              format: settings.format,
              savingsPercentage: savings,
            });
          },
          mimeType,
          qualityFraction
        );
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = () => {
      reject(new Error("Failed to load source image file"));
    };

    img.src = item.previewUrl;
  });
};