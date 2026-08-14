import React, { useRef, useState } from "react";
import { Upload, Image as ImageIcon, FolderPlus, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DropZoneProps {
  onFilesAdded: (files: FileList | File[]) => void;
  fileCount: number;
}

export const DropZone: React.FC<DropZoneProps> = ({ onFilesAdded, fileCount }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesAdded(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesAdded(e.target.files);
      // Reset input value so same files can be re-added if cleared
      e.target.value = '';
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={`relative group cursor-pointer transition-all duration-200 border-2 border-dashed rounded-xl p-8 text-center flex flex-col items-center justify-center ${
        fileCount > 0 ? "py-6 bg-slate-50/70 hover:bg-slate-100/80 border-slate-300" : "py-14 bg-slate-50/50 hover:bg-slate-100 border-slate-300"
      } ${
        isDragging
          ? "border-indigo-500 bg-indigo-50/60 ring-4 ring-indigo-500/10 scale-[0.99]"
          : "hover:border-indigo-400"
      }`}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        multiple
        accept="image/jpeg,image/png,image/webp,image/jpg"
        className="hidden"
      />

      <div className="flex items-center justify-center mb-3">
        <div
          className={`p-3.5 rounded-full transition-transform duration-200 group-hover:scale-110 ${
            isDragging
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
              : "bg-white text-indigo-600 shadow-sm border border-slate-200/80"
          }`}
        >
          <Upload className="w-6 h-6" />
        </div>
      </div>

      <div className="max-w-md mx-auto space-y-1">
        <h3 className="text-base font-semibold text-slate-800">
          Drag images or folders here
        </h3>
        <p className="text-xs text-slate-500">
          or <span className="text-indigo-600 font-medium hover:underline">click to browse</span> your local files
        </p>
      </div>

      <div className="flex items-center space-x-2 mt-4 text-[11px] text-slate-400 bg-white/80 px-3 py-1 rounded-full border border-slate-200/60 shadow-2xs">
        <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
        <span>Supports JPG, PNG, WebP • Batch selection • High quality local export</span>
      </div>
    </div>
  );
};