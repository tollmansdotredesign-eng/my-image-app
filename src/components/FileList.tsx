import React from "react";
import { FileItem } from "@/types/image";
import { formatBytes } from "@/utils/imageProcessor";
import { Trash2, FileImage, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FileListProps {
  files: FileItem[];
  onRemoveFile: (id: string) => void;
  onClearAll?: () => void;
}

export const FileList: React.FC<FileListProps> = ({ files, onRemoveFile, onClearAll }) => {
  if (files.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="px-3.5 py-1.5 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between text-xs font-medium text-slate-500">
        <div className="flex items-center space-x-2.5">
          <span className="font-semibold text-slate-800">Queued Images ({files.length})</span>
          {onClearAll && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearAll}
              className="text-[11px] h-6 px-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded"
            >
              <RotateCcw className="w-3 h-3 mr-1 text-slate-400" />
              Clear List
            </Button>
          )}
        </div>
        <div className="text-[11px] text-slate-400 hidden sm:block">
          Original files remain untouched
        </div>
      </div>

      <div className="max-h-44 overflow-y-auto divide-y divide-slate-100 text-xs">
        {files.map((file) => (
          <div
            key={file.id}
            className="px-3 py-1.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors group"
          >
            <div className="flex items-center space-x-2.5 min-w-0 pr-2">
              <div className="w-7 h-7 rounded bg-slate-100 border border-slate-200 shrink-0 overflow-hidden relative flex items-center justify-center">
                {file.previewUrl ? (
                  <img
                    src={file.previewUrl}
                    alt={file.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FileImage className="w-3.5 h-3.5 text-slate-400" />
                )}
              </div>

              <div className="min-w-0">
                <p className="font-medium text-slate-800 truncate text-[12px] leading-tight" title={file.name}>
                  {file.name}
                </p>
                <div className="flex items-center space-x-1.5 text-[10px] text-slate-500 mt-0.5">
                  <span className="uppercase font-mono bg-slate-100 px-1 py-0.1 rounded text-slate-600">
                    {file.type.replace('image/', '')}
                  </span>
                  <span>•</span>
                  <span>{formatBytes(file.size)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3 shrink-0">
              <div className="text-right">
                {file.dimensions ? (
                  <div className="font-mono text-[10px] text-slate-700 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200/60">
                    {file.dimensions.width} × {file.dimensions.height}
                  </div>
                ) : (
                  <span className="text-[10px] text-slate-400 italic">Reading...</span>
                )}
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveFile(file.id);
                }}
                className="w-6 h-6 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                title="Remove image"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};