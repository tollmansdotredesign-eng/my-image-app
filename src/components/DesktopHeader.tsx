import React from "react";
import { Layers, FolderOpen, RotateCcw, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface DesktopHeaderProps {
  fileCount: number;
  onClearAll: () => void;
  onOpenFolderClick: () => void;
}

export const DesktopHeader: React.FC<DesktopHeaderProps> = ({
  fileCount,
  onClearAll,
  onOpenFolderClick,
}) => {
  return (
    <header className="bg-slate-900 text-slate-100 border-b border-slate-800 px-6 py-3.5 flex items-center justify-between select-none shadow-sm">
      <div className="flex items-center space-x-3">
        <div className="bg-indigo-600/90 text-white p-2 rounded-lg shadow-inner flex items-center justify-center">
          <ImageIcon className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="font-semibold text-base tracking-tight text-white leading-none">
              Image Processor
            </h1>
            <Badge variant="outline" className="border-slate-700 bg-slate-800/80 text-slate-300 text-[10px] px-1.5 py-0">
              v1.0 Desktop
            </Badge>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Batch resizer & compressor for product photography
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        {fileCount > 0 && (
          <div className="flex items-center space-x-2 bg-slate-800/80 px-3 py-1.5 rounded-md border border-slate-700/60 text-xs text-slate-300">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            <span>
              <strong className="text-white font-medium">{fileCount}</strong> {fileCount === 1 ? 'file' : 'files'} loaded
            </span>
          </div>
        )}

        {fileCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="text-xs text-slate-300 hover:text-white hover:bg-slate-800 h-8 px-2.5"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
            Clear List
          </Button>
        )}

        <Button
          variant="secondary"
          size="sm"
          onClick={onOpenFolderClick}
          className="bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs h-8 px-3 font-medium shadow-none"
        >
          <FolderOpen className="w-3.5 h-3.5 mr-1.5 text-indigo-400" />
          Add Files
        </Button>
      </div>
    </header>
  );
};