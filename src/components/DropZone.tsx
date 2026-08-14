import React, { useRef, useState } from "react";
import { Upload, Image as ImageIcon } from "lucide-react";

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
      e.target.value = '';
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={`relative group cursor-pointer transition-all duration-150 border-2 border-dashed rounded-xl p-4 text-center flex flex-col items-center justify-center ${
        fileCount > 0 ? "py-3 bg-slate-50/70 hover:bg-slate-100/80 border-slate-300" : "py-6 bg-slate-50/50 hover:bg-slate-100 border-slate-300"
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

      <div className="flex items-center justify-center mb-1.5">
        <div
          className={`p-2 rounded-full transition-transform duration-200 group-hover:scale-110 ${
            isDragging
              ? "bg-indigo-600 text-white shadow-sm"
              : "bg-white text-indigo-600 shadow-2xs border border-slate-200/80"
          }`}
        >
          <Upload className="w-4 h-4" />
        </div>
      </div>

      <div className="max-w-md mx-auto space-y-0.5">
        <h3 className="text-xs sm:text-sm font-semibold text-slate-800">
          Drag images or folders here
        </h3>
        <p className="text-[11px] text-slate-500">
          or <span className="text-indigo-600 font-medium hover:underline">click to browse</span> local files
        </p>
      </div>

      <div className="hidden sm:flex items-center space-x-1.5 mt-2 text-[10px] text-slate-400 bg-white/80 px-2.5 py-0.5 rounded-full border border-slate-200/60 shadow-2xs">
        <ImageIcon className="w-3 h-3 text-slate-400" />
        <span>JPG, PNG, WebP • Batch processing • 100% local</span>
      </div>
    </div>
  );
};