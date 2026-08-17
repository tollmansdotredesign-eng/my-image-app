import { ImagePreset } from "@/types/image";

const PRESETS_STORAGE_KEY = "image_processor_presets_v3";

export const INITIAL_PRESETS: ImagePreset[] = [
  {
    id: "website",
    name: "Website",
    description: "Ideal for online storefronts and hero banners.",
    maxWidth: 1920,
    maxHeight: 1920,
    mode: "resize",
    format: "webp",
    qualityMode: "auto",
    quality: 82,
    maxFileSizeEnabled: true,
    maxFileSizeValue: 800,
    maxFileSizeUnit: "KB",
    maxFileSizeKB: 800,
    isDefault: true,
  },
  {
    id: "presentation",
    name: "Presentation",
    description: "Optimized for slides, decks, and PDF proposals.",
    maxWidth: 2560,
    maxHeight: 1440,
    mode: "resize",
    format: "jpeg",
    qualityMode: "manual",
    quality: 88,
    maxFileSizeEnabled: false,
    maxFileSizeValue: 2,
    maxFileSizeUnit: "MB",
  },
  {
    id: "catalog",
    name: "Catalog",
    description: "High detail for print-ready catalogs & lookbooks.",
    maxWidth: 2400,
    maxHeight: 2400,
    mode: "resize",
    format: "jpeg",
    qualityMode: "manual",
    quality: 90,
    maxFileSizeEnabled: false,
    maxFileSizeValue: 5,
    maxFileSizeUnit: "MB",
  },
  {
    id: "square",
    name: "1000 × 1000 Square",
    description: "Square canvas with background fill to prevent cropping.",
    maxWidth: 1000,
    maxHeight: 1000,
    mode: "crop_out",
    backgroundColor: "#FFFFFF",
    format: "jpeg",
    qualityMode: "auto",
    quality: 85,
    maxFileSizeEnabled: false,
    maxFileSizeValue: 500,
    maxFileSizeUnit: "KB",
  },
];

export const loadStoredPresets = (): ImagePreset[] => {
  try {
    const raw = localStorage.getItem(PRESETS_STORAGE_KEY);
    if (!raw) {
      savePresetsToStorage(INITIAL_PRESETS);
      return INITIAL_PRESETS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.error("Failed to load presets from localStorage:", err);
  }
  return INITIAL_PRESETS;
};

export const savePresetsToStorage = (presets: ImagePreset[]): void => {
  try {
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets));
  } catch (err) {
    console.error("Failed to save presets to localStorage:", err);
  }
};