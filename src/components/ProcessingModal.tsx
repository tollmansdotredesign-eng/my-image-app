import React, { useState } from "react";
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
  Folder,
  Download,
  XCircle,
  AlertTriangle,
  Loader2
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

async function verifyPermission(fileHandle: any, readWrite: boolean): Promise<boolean> {
  const options: any = {};
  if (readWrite) {
    options.mode = "readwrite";
  }
  try {
    if ((await fileHandle.queryPermission(options)) === "granted") {
      return true;
    }
    if ((await fileHandle.requestPermission(options)) === "granted") {
      return true;
    }
  } catch (err) {
    console.warn("Permission query/request failed:", err);
  }
  return false;
}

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

  // Single batch operation to write all files into the target "Processed" directory
  const handleSaveToProcessedFolder = async () => {
    if (successfulResults.length === 0) return;
    setIsSavingFolder(true);
    setSaveProgressText("Selecting target directory...");

    let folderSavedSuccessfully = false;

    if ('showDirectoryPicker' in window) {
      try {
        // 1. Explicit readwrite mode in showDirectoryPicker
        const rootDirHandle = await (window as any).showDirectoryPicker({
          mode: 'readwrite',
        });

        // 2. Explicit permission verification
        setSaveProgressText("Verifying write permissions...");
        const hasPermission = await verifyPermission(rootDirHandle, true);
        if (!hasPermission) {
          throw new Error("Write permission denied for selected directory.");
        }

        setSaveProgressText("Creating 'Processed' folder...");
        const processedFolderHandle = await rootDirHandle.getDirectoryHandle('Processed', {
          create: true,
        });

        const total = successfulResults.length;
        let savedCount = 0;
        let failCount = 0;

        // 3 & 4. Per-file write loop with sanitization and detailed error logging
        for (let i = 0; i < total; i++) {
          const item = successfulResults[i];
          const cleanName = sanitizeFilename(item.outputName) || `processed_image_${i + 1}.${item.format}`;
          setSaveProgressText(`Saving file ${i + 1} of ${total}: ${cleanName}`);

          try {
            const fileHandle = await processedFolderHandle.getFileHandle(cleanName, {
              create: true,
            });
            const writable = await fileHandle.createWritable();
            await writable.write(item.blob);
            await writable.close();
            savedCount++;
          } catch (fileErr) {
            failCount++;
            console.error(`Failed to save file "${item.outputName}" (sanitized: "${cleanName}"):`, fileErr);
          }
        }

        if (savedCount > 0) {
          folderSavedSuccessfully = true;
          if (failCount > 0) {
            showSuccess(`Saved ${savedCount} file(s) into "Processed" folder (${failCount} failed, check console).`);
          } else {
            showSuccess(`Saved all ${savedCount} files into "Processed" folder!`);
          }
        } else {
          showError("Could not write any files to the selected folder.");
        }
      } catch (dirErr: any) {
        console.error("Directory picker or folder save error:", dirErr);
        if (dirErr.name === 'AbortError') {
          // User deliberately cancelled directory selection
          setIsSavingFolder(false);
          setSaveProgressText("");
          return;
        }
        showError(`Folder access failed: ${dirErr?.message || 'Permission denied'}. Falling back to standard browser downloads.`);
      }
    }

    // 5. Graceful fallback if showDirectoryPicker is unavailable, denied, or failed
    if (!folderSavedSuccessfully) {
      setSaveProgressText("Triggering browser downloads...");
      const total = successfulResults.length;
      for (let i = 0; i < total; i++) {
        const item = successfulResults[i];
        const cleanName = sanitizeFilename(item.outputName) || `processed_image_${i + 1}.${item.format}`;
        try {
          const a = document.createElement("a");
          a.href = item.downloadUrl;
          a.download = cleanName;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          await new Promise((res) => setTimeout(res, 150));
        } catch (downloadErr) {
          console.error(`Download fallback failed for ${cleanName}:`, downloadErr);
        }
      }
      showSuccess(`Triggered download for ${total} image file(s).`);
    }

    setIsSavingFolder(false);
    setSaveProgressText("");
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
                  Writing Files...
                </>
              ) : (
                <>
                  <Folder className="w-4 h-4 mr-2" />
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