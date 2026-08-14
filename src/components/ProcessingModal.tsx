import React from "react";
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
import { Download, CheckCircle2, FileImage, Sparkles, FolderDown, ArrowRight } from "lucide-react";

interface ProcessingModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: number;
  totalCount: number;
  completedCount: number;
  results: ProcessedResult[];
  isFinished: boolean;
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
  const totalOriginalBytes = results.reduce((acc, curr) => acc + curr.originalSize, 0);
  const totalNewBytes = results.reduce((acc, curr) => acc + curr.newSize, 0);
  const totalSavedBytes = Math.max(0, totalOriginalBytes - totalNewBytes);
  const totalSavedPercent = totalOriginalBytes > 0 
    ? Math.round((totalSavedBytes / totalOriginalBytes) * 100) 
    : 0;

  const handleDownloadAll = () => {
    // Download each file individually
    results.forEach((item, index) => {
      setTimeout(() => {
        const a = document.createElement("a");
        a.href = item.downloadUrl;
        const nameWithoutExt = item.originalName.substring(0, item.originalName.lastIndexOf('.')) || item.originalName;
        a.download = `${nameWithoutExt}-processed.${item.format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }, index * 200);
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && isFinished && onClose()}>
      <DialogContent className="max-w-2xl bg-white p-6 sm:rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2 text-lg font-bold text-slate-900">
            {isFinished ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Batch Processing Complete</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-indigo-600 animate-pulse" />
                <span>Processing Images...</span>
              </>
            )}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            {isFinished
              ? `Successfully resized & optimized ${results.length} images without modifying originals.`
              : `Processing ${completedCount} of ${totalCount} images locally...`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 my-2">
          {/* Progress Bar */}
          {!isFinished && (
            <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                <span>Overall Progress</span>
                <span className="font-mono">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2.5 bg-slate-200" />
            </div>
          )}

          {/* Results Analytics Banner */}
          {isFinished && results.length > 0 && (
            <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-indigo-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-emerald-900 uppercase tracking-wider">
                  Storage Saved
                </p>
                <div className="flex items-baseline space-x-2 mt-0.5">
                  <span className="text-2xl font-black text-emerald-700 font-mono">
                    {formatBytes(totalSavedBytes)}
                  </span>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
                    -{totalSavedPercent}% reduced
                  </span>
                </div>
              </div>

              <div className="text-right text-xs text-slate-600 space-y-0.5 font-mono">
                <div>Original: <strong>{formatBytes(totalOriginalBytes)}</strong></div>
                <div>Optimized: <strong>{formatBytes(totalNewBytes)}</strong></div>
              </div>
            </div>
          )}

          {/* Results File Table */}
          {results.length > 0 && (
            <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100 text-xs">
              {results.map((res) => (
                <div key={res.id} className="p-3 flex items-center justify-between hover:bg-slate-50">
                  <div className="flex items-center space-x-3 min-w-0 pr-3">
                    <div className="w-8 h-8 rounded bg-slate-100 border overflow-hidden shrink-0">
                      <img src={res.downloadUrl} alt={res.originalName} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800 truncate text-xs">{res.originalName}</p>
                      <div className="flex items-center space-x-2 text-[11px] text-slate-500 font-mono mt-0.5">
                        <span>{res.originalDimensions.width}x{res.originalDimensions.height}</span>
                        <ArrowRight className="w-3 h-3 text-slate-400" />
                        <span className="text-emerald-700 font-bold">{res.newDimensions.width}x{res.newDimensions.height}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 shrink-0">
                    <div className="text-right font-mono text-[11px]">
                      <div className="text-slate-400 line-through">{formatBytes(res.originalSize)}</div>
                      <div className="text-emerald-700 font-semibold">{formatBytes(res.newSize)}</div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const a = document.createElement("a");
                        a.href = res.downloadUrl;
                        const nameWithoutExt = res.originalName.substring(0, res.originalName.lastIndexOf('.')) || res.originalName;
                        a.download = `${nameWithoutExt}-processed.${res.format}`;
                        a.click();
                      }}
                      className="h-7 px-2 text-[11px]"
                    >
                      <Download className="w-3 h-3 mr-1" />
                      Save
                    </Button>
                  </div>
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
            disabled={!isFinished}
            className="text-xs text-slate-500"
          >
            Close
          </Button>

          {isFinished && (
            <Button
              onClick={handleDownloadAll}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs h-9 px-4 shadow-sm"
            >
              <FolderDown className="w-4 h-4 mr-2" />
              Save All Processed Images ({results.length})
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};