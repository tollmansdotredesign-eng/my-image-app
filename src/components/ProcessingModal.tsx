import React, { useState } from "react";
import JSZip from "jszip";
import { ProcessedResult } from "@/types/image";
import { formatBytes } from "@/utils/imageProcessor";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  Sparkles,
  ArrowRight,
  AlertCircle,
  Download,
  XCircle,
  AlertTriangle,
  Loader2,
  FolderDown
} from "lucide-react";
import { showSuccess, showError } from "@/utils/toast";

interface ProcessingModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: number;
  totalCount: number;
  completedCount: number;
  results: ProcessedResult[];
  isFinished: boolean;
}

const sanitizeFilename = (filename: string): string => {
  return filename
    .replace(/[/\\?%*:|"<>]/g, "_")
    .replace(/[\x00-\x1f\x7f]/g, "")
    .trim();
};

export const ProcessingModal: React.FC<ProcessingModalProps> = ({
  isOpen,
  onClose,
  progress,
  totalCount,
  completedCount,
  results,
  isFinished,
}) => {
  const [isSavingFolder, setIsSavingFolder] = useState(false);
  const [saveProgressText, setSaveProgressText] = useState<string>("");

  const successfulResults = results.filter((r) => r.success);
  const failedResults = results.filter((r) => !r.success);

  const totalOriginalBytes = successfulResults.reduce((acc, curr) => acc + curr.originalSize, 0);
  const totalNewBytes = successfulResults.reduce((acc, curr) => acc + curr.newSize, 0);
  const totalSavedBytes = Math.max(0, totalOriginalBytes - totalNewBytes);
  const totalSavedPercent = totalOriginalBytes > 0 
    ? Math.round((totalSavedBytes / totalOriginalBytes) * 100) 
    : 0;

  // Save directly to a 'Processed' subfolder within chosen directory handle with ZIP fallback
  const handleSaveToProcessedFolder = async () => {
    if (successfulResults.length === 0) return;
    setIsSavingFolder(true);

    try {
      // 1. Try native File System Access API directory picker
      if ("showDirectoryPicker" in window) {
        try {
          setSaveProgressText("Select destination folder...");
          const selectedDirHandle = await (window as any).showDirectoryPicker({
            mode: "readwrite",
          });

          setSaveProgressText("Creating 'Processed' subfolder...");
          const processedSubfolder = await selectedDirHandle.getDirectoryHandle("Processed", {
            create: true,
          });

          const total = successfulResults.length;
          for (let i = 0; i < total; i++) {
            const item = successfulResults[i];
            const fileName = sanitizeFilename(item.outputName) || `processed_image_${i + 1}.${item.format}`;
            setSaveProgressText(`Saving file ${i + 1} of ${total}: ${fileName}`);

            const fileHandle = await processedSubfolder.getFileHandle(fileName, { create: true });
            const writable = await fileHandle.createWritable();
            await writable.write(item.blob);
            await writable.close();
          }

          showSuccess(`Saved ${total} file(s) into 'Processed' subfolder!`);
          setIsSavingFolder(false);
          setSaveProgressText("");
          return;
        } catch (dirErr: any) {
          console.warn("showDirectoryPicker cancelled or failed, falling back to ZIP:", dirErr);
        }
      }

      // 2. Fallback: Compress files into a ZIP archive
      setSaveProgressText("Preparing ZIP archive...");
      const zip = new JSZip();

      const total = successfulResults.length;
      for (let i = 0; i < total; i++) {
        const item = successfulResults[i];
        const fileName = sanitizeFilename(item.outputName) || `processed_image_${i + 1}.${item.format}`;
        setSaveProgressText(`Adding file ${i + 1} of ${total}: ${fileName}`);
        zip.file(fileName, item.blob);
      }

      setSaveProgressText("Compressing ZIP archive...");
      const zipBlob = await zip.generateAsync(
        { type: "blob" },
        (metadata) => {
          setSaveProgressText(`Compressing ZIP: ${Math.round(metadata.percent)}%`);
        }
      );

      // 3. Fallback Save Picker for the ZIP file
      let zipSaved = false;
      if ("showSaveFilePicker" in window) {
        try {
          const fileHandle = await (window as any).showSaveFilePicker({
            suggestedName: "processed_images.zip",
            types: [
              {
                description: "ZIP Archive",
                accept: { "application/zip": [".zip"] },
              },
            ],
          });
          const writable = await fileHandle.createWritable();
          await writable.write(zipBlob);
          await writable.close();
          zipSaved = true;
        } catch (savePickerErr) {
          console.warn("showSaveFilePicker cancelled or failed, using standard download trigger", savePickerErr);
        }
      }

      // 4. Fallback anchor tag download
      if (!zipSaved) {
        setSaveProgressText("Starting download...");
        const downloadUrl = URL.createObjectURL(zipBlob);
        const a = document.createElement("a");
        a.href = downloadUrl;
        a.download = "processed_images.zip";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(downloadUrl), 5000);
      }

      showSuccess(`Downloaded ${total} file(s) as ZIP archive!`);
    } catch (err: any) {
      console.error("Folder save error:", err);
      showError("Failed to save processed files.");
    } finally {
      setIsSavingFolder(false);
      setSaveProgressText("");
    }
  };

  const handleDownloadSingle = (item: ProcessedResult) => {
    const cleanName = sanitizeFilename(item.outputName) || `processed_image.${item.format}`;
    const a = document.createElement("a");
    a.href = item.downloadUrl;
    a.download = cleanName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && isFinished && !isSavingFolder && onClose()}>
      <DialogContent className="max-w-2xl bg-white p-6 sm:rounded-2xl select-none">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2 text-lg font-bold text-slate-900">
            {isFinished ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Processing Complete</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-indigo-600 animate-pulse" />
                <span>Processing Images Locally...</span>
              </>
            )}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            {isFinished
              ? `Finished processing ${results.length} images locally. Original files remain untouched.`
              : `Processing ${completedCount} of ${totalCount} images without uploading...`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 my-2">
          {!isFinished && (
            <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                <span>Overall Processing Progress</span>
                <span className="font-mono">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2.5 bg-slate-200" />
            </div>
          )}

          {isFinished && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 text-xs">
              <div>
                <span className="text-[11px] text-slate-500 block">Processed</span>
                <span className="font-bold text-slate-900 font-mono text-sm">
                  {successfulResults.length} / {totalCount}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Original Size</span>
                <span className="font-semibold text-slate-700 font-mono text-xs">
                  {formatBytes(totalOriginalBytes)}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Processed Size</span>
                <span className="font-semibold text-emerald-700 font-mono text-xs">
                  {formatBytes(totalNewBytes)}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Storage Saved</span>
                <span className="font-bold text-emerald-600 font-mono text-xs bg-emerald-100 px-1.5 py-0.5 rounded inline-block">
                  -{totalSavedPercent}% ({formatBytes(totalSavedBytes)})
                </span>
              </div>
            </div>
          )}

          {isSavingFolder && saveProgressText && (
            <div className="flex items-center space-x-2 bg-indigo-50 border border-indigo-200 text-indigo-800 px-3.5 py-2.5 rounded-xl text-xs font-medium animate-fade-in">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600 shrink-0" />
              <span className="truncate">{saveProgressText}</span>
            </div>
          )}

          {failedResults.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs space-y-1 text-red-800">
              <div className="flex items-center space-x-1.5 font-semibold text-red-900">
                <XCircle className="w-4 h-4 text-red-600" />
                <span>{failedResults.length} file(s) failed processing:</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-[11px] pl-1 text-red-700">
                {failedResults.map((f) => (
                  <li key={f.id} title={f.error}>
                    <strong className="font-medium">{f.originalName}</strong>: {f.error || 'Failed to render'}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {results.length > 0 && (
            <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100 text-xs">
              {results.map((res) => (
                <div key={res.id} className="p-3 flex items-center justify-between hover:bg-slate-50">
                  <div className="flex items-center space-x-3 min-w-0 pr-3">
                    <div className="w-8 h-8 rounded bg-slate-100 border overflow-hidden shrink-0 flex items-center justify-center">
                      {res.success ? (
                        <img src={res.downloadUrl} alt={res.outputName} className="w-full h-full object-cover" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-500" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800 truncate text-xs">{res.outputName}</p>
                      {res.success ? (
                        <div className="flex items-center space-x-2 text-[11px] text-slate-500 font-mono mt-0.5">
                          <span>{res.originalDimensions.width}x{res.originalDimensions.height}</span>
                          <ArrowRight className="w-3 h-3 text-slate-400" />
                          <span className="text-emerald-700 font-bold">{res.newDimensions.width}x{res.newDimensions.height}</span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-red-600">{res.error || 'Failed'}</span>
                      )}

                      {res.warning && (
                        <div className="flex items-center space-x-1 text-[10px] text-amber-700 mt-0.5">
                          <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                          <span>{res.warning}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {res.success && (
                    <div className="flex items-center space-x-3 shrink-0">
                      <div className="text-right font-mono text-[11px]">
                        <div className="text-slate-400 line-through">{formatBytes(res.originalSize)}</div>
                        <div className="text-emerald-700 font-semibold">{formatBytes(res.newSize)}</div>
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadSingle(res)}
                        className="h-7 px-2 text-[11px] text-slate-700 hover:text-indigo-600"
                        title="Save file"
                      >
                        <Download className="w-3 h-3 mr-1" />
                        Save
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={!isFinished || isSavingFolder}
            className="text-xs text-slate-500 hover:text-slate-900"
          >
            Close
          </Button>

          {isFinished && successfulResults.length > 0 && (
            <Button
              onClick={handleSaveToProcessedFolder}
              disabled={isSavingFolder}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs h-9 px-4 shadow-sm"
            >
              {isSavingFolder ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving Files...
                </>
              ) : (
                <>
                  <FolderDown className="w-4 h-4 mr-2" />
                  Save to "Processed" Folder ({successfulResults.length})
                </>
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};