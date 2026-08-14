import React from "react";
import { FileItem } from "@/types/image";
import { formatBytes } from "@/utils/imageProcessor";
import { Trash2, FileImage, Dimension } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FileListProps {
  files: FileItem[];
  onRemoveFile: (id: string) => void;
}

export const FileList: React.FC<FileListProps> = ({ files, onRemoveFile }) => {
  if (files.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="px-4 py-2.5 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between text-xs font-medium text-slate-500">
        <div className="flex items-center space-x-2">
          <span>Queued Images ({files.length})</span>
        </div>
        <div className="text-[11px] text-slate-400">
          Original files remain untouched
        </div>
      </div>

      <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 text-xs">
        {files.map((file) => (
          <div
            key={file.id}
            className="px-4 py-2.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors group"
          >
            <div className="flex items-center space-x-3 min-w-0 pr-4">
              <div className="w-9 h-9 rounded bg-slate-100 border border-slate-200 shrink-0 overflow-hidden relative flex items-center justify-center">
                {file.previewUrl ? (
                  <img
                    src={file.previewUrl}
                    alt={file.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FileImage className="w-4 h-4 text-slate-400" />
                )}
              </div>

              <div className="min-w-0">
                <p className="font-medium text-slate-800 truncate text-xs" title={file.name}>
                  {file.name}
                </p>
                <div className="flex items-center space-x-2 text-[11px] text-slate-500 mt-0.5">
                  <span className="uppercase font-mono text-[10px] bg-slate-100 px-1 py-0.2 rounded text-slate-600">
                    {file.type.replace('image/', '')}
                  </span>
                  <span>•</span>
                  <span>{formatBytes(file.size)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4 shrink-0">
              <div className="text-right">
                {file.dimensions ? (
                  <div className="font-mono text-[11px] text-slate-700 bg-slate-50 px-2 py-0.5 rounded border border-slate-200/60">
                    {file.dimensions.width} × {file.dimensions.height} px
                  </div>
                ) : (
                  <span className="text-[11px] text-slate-400 italic">Reading dimensions...</span>
                )}
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveFile(file.id);
                }}
                className="w-7 h-7 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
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