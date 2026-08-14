import React, { useState } from "react";
import { DesktopHeader } from "@/components/DesktopHeader";
import { DropZone } from "@/components/DropZone";
import { FileList } from "@/components/FileList";
import { PresetSelector } from "@/components/PresetSelector";
import { CustomSettingsPanel } from "@/components/CustomSettingsPanel";
import { ProcessingModal } from "@/components/ProcessingModal";
import { ImagePreset, ProcessingSettings, FileItem, ProcessedResult } from "@/types/image";
import { loadImageMetadata, processSingleImage } from "@/utils/imageProcessor";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Play, Image as ImageIcon, SlidersHorizontal } from "lucide-react";
import { showSuccess, showError } from "@/utils/toast";

const DEFAULT_PRESETS: ImagePreset[] = [
  {
    id: "website",
    name: "Website",
    description: "Ideal for online storefronts and hero product banners.",
    maxWidth: 1920,
    maxHeight: 1920,
    mode: "resize",
    format: "webp",
    quality: 82,
    isDefault: true,
  },
  {
    id: "presentation",
    name: "Presentation",
    description: "Optimized for interior design slide decks and PDF proposals.",
    maxWidth: 2560,
    maxHeight: 1440,
    mode: "resize",
    format: "jpeg",
    quality: 88,
  },
  {
    id: "catalog",
    name: "Catalog",
    description: "High detail for print-ready product catalogs & lookbooks.",
    maxWidth: 2400,
    maxHeight: 2400,
    mode: "resize",
    format: "jpeg",
    quality: 90,
  },
  {
    id: "square",
    name: "1000 × 1000",
    description: "Standard square aspect fit for e-commerce grid views.",
    maxWidth: 1000,
    maxHeight: 1000,
    mode: "fit",
    format: "jpeg",
    quality: 85,
  },
];

const Index = () => {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [method, setMethod] = useState<"presets" | "custom">("presets");
  const [selectedPresetId, setSelectedPresetId] = useState<string>("website");

  const [customSettings, setCustomSettings] = useState<ProcessingSettings>({
    mode: "resize",
    width: 1920,
    height: 1080,
    format: "jpeg",
    quality: 85,
    maintainAspectRatio: true,
  });

  // Batch Processing State
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [processedResults, setProcessedResults] = useState<ProcessedResult[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  const handleFilesAdded = async (newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles);
    // Filter valid image types: JPG, JPEG, PNG, WebP
    const validImages = fileArray.filter((file) =>
      /image\/(jpeg|jpg|png|webp)/i.test(file.type) ||
      /\.(jpg|jpeg|png|webp)$/i.test(file.name)
    );

    if (validImages.length === 0) {
      showError("Please select valid image files (JPG, PNG, WebP).");
      return;
    }

    const items: FileItem[] = validImages.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      name: file.name,
      size: file.size,
      type: file.type || "image/jpeg",
      previewUrl: URL.createObjectURL(file),
      status: "pending",
    }));

    setFiles((prev) => [...prev, ...items]);

    // Read metadata asynchronously
    for (const item of items) {
      try {
        const dims = await loadImageMetadata(item);
        setFiles((prev) =>
          prev.map((f) => (f.id === item.id ? { ...f, dimensions: dims } : f))
        );
      } catch (e) {
        console.error("Failed to load image metadata", e);
      }
    }

    showSuccess(`Added ${validImages.length} image${validImages.length > 1 ? 's' : ''}`);
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((f) => f.id !== id);
    });
  };

  const handleClearAll = () => {
    files.forEach((f) => f.previewUrl && URL.revokeObjectURL(f.previewUrl));
    setFiles([]);
  };

  const handleProcessImages = async () => {
    if (files.length === 0) {
      showError("Please select at least one image to process.");
      return;
    }

    // Determine current processing settings
    let activeSettings: ProcessingSettings;
    if (method === "presets") {
      const preset = DEFAULT_PRESETS.find((p) => p.id === selectedPresetId) || DEFAULT_PRESETS[0];
      activeSettings = {
        mode: preset.mode,
        width: preset.maxWidth,
        height: preset.maxHeight,
        format: preset.format,
        quality: preset.quality,
        maintainAspectRatio: true,
        maxFileSizeKB: preset.maxFileSizeKB,
      };
    } else {
      activeSettings = customSettings;
    }

    setIsProcessing(true);
    setProcessingProgress(0);
    setCompletedCount(0);
    setProcessedResults([]);
    setIsFinished(false);

    const results: ProcessedResult[] = [];

    // Process files sequentially; catch individual errors so the batch finishes
    for (let i = 0; i < files.length; i++) {
      const item = files[i];
      try {
        const result = await processSingleImage(item, activeSettings);
        results.push(result);
      } catch (err: any) {
        console.error(`Error processing ${item.name}:`, err);
        results.push({
          id: item.id,
          originalName: item.name,
          outputName: item.name,
          originalSize: item.size,
          originalDimensions: item.dimensions || { width: 0, height: 0 },
          newSize: 0,
          newDimensions: { width: 0, height: 0 },
          blob: new Blob(),
          downloadUrl: "",
          format: activeSettings.format,
          savingsPercentage: 0,
          success: false,
          error: err?.message || "Failed to process image",
        });
      }

      setProcessedResults([...results]);
      const completed = i + 1;
      setCompletedCount(completed);
      setProcessingProgress((completed / files.length) * 100);
    }

    setIsFinished(true);
    const successCount = results.filter((r) => r.success).length;
    showSuccess(`Processed ${successCount} of ${files.length} images locally`);
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col font-sans antialiased">
      {/* Desktop Frame Header */}
      <DesktopHeader
        fileCount={files.length}
        onClearAll={handleClearAll}
        onOpenFolderClick={() => {
          const input = document.createElement("input");
          input.type = "file";
          input.multiple = true;
          input.accept = "image/jpeg,image/png,image/webp,image/jpg";
          input.onchange = (e: any) => {
            if (e.target.files) handleFilesAdded(e.target.files);
          };
          input.click();
        }}
      />

      {/* Main Canvas */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-6 space-y-6">
        {/* Drop Zone & File List */}
        <section className="space-y-3">
          <DropZone onFilesAdded={handleFilesAdded} fileCount={files.length} />
          <FileList files={files} onRemoveFile={handleRemoveFile} />
        </section>

        {/* Processing Controls */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <span>Choose processing method</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Select a preset or enter custom dimensions and quality
              </p>
            </div>

            <Tabs
              value={method}
              onValueChange={(val) => setMethod(val as "presets" | "custom")}
              className="w-auto"
            >
              <TabsList className="bg-slate-100 p-1 rounded-lg h-9">
                <TabsTrigger
                  value="presets"
                  className="text-xs font-medium px-4 h-7 rounded-md data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs"
                >
                  <ImageIcon className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
                  Presets
                </TabsTrigger>
                <TabsTrigger
                  value="custom"
                  className="text-xs font-medium px-4 h-7 rounded-md data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-2xs"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
                  Custom
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Presets or Custom Panel */}
          {method === "presets" ? (
            <PresetSelector
              presets={DEFAULT_PRESETS}
              selectedPresetId={selectedPresetId}
              onSelectPreset={setSelectedPresetId}
            />
          ) : (
            <CustomSettingsPanel
              settings={customSettings}
              onChange={setCustomSettings}
            />
          )}

          {/* Process Trigger Action Bar */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div className="text-xs text-slate-500">
              {files.length === 0 ? (
                <span>Add images above to begin processing</span>
              ) : (
                <span>
                  Ready to process <strong className="text-slate-800">{files.length}</strong> {files.length === 1 ? 'image' : 'images'}
                </span>
              )}
            </div>

            <Button
              size="lg"
              onClick={handleProcessImages}
              disabled={files.length === 0}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm h-11 px-6 rounded-xl shadow-sm transition-all duration-150 active:scale-[0.98] disabled:opacity-50"
            >
              <Play className="w-4 h-4 mr-2 fill-current" />
              Process Images
            </Button>
          </div>
        </section>
      </main>

      {/* Progress & Output Folder Modal */}
      <ProcessingModal
        isOpen={isProcessing}
        onClose={() => setIsProcessing(false)}
        progress={processingProgress}
        totalCount={files.length}
        completedCount={completedCount}
        results={processedResults}
        isFinished={isFinished}
      />
    </div>
  );
};

export default Index;