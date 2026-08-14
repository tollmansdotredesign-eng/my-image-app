import React from "react";
import { ImagePreset } from "@/types/image";
import { Check, Sliders, Monitor, Presentation, BookOpen, Square, HelpCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface PresetSelectorProps {
  presets: ImagePreset[];
  selectedPresetId: string;
  onSelectPreset: (presetId: string) => void;
}

const getPresetIcon = (id: string) => {
  switch (id) {
    case 'website':
      return <Monitor className="w-4 h-4 text-indigo-600" />;
    case 'presentation':
      return <Presentation className="w-4 h-4 text-indigo-600" />;
    case 'catalog':
      return <BookOpen className="w-4 h-4 text-indigo-600" />;
    case 'square':
      return <Square className="w-4 h-4 text-indigo-600" />;
    default:
      return <Sliders className="w-4 h-4 text-indigo-600" />;
  }
};

export const PresetSelector: React.FC<PresetSelectorProps> = ({
  presets,
  selectedPresetId,
  onSelectPreset,
}) => {
  const activePreset = presets.find((p) => p.id === selectedPresetId) || presets[0];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {presets.map((preset) => {
          const isSelected = preset.id === selectedPresetId;
          return (
            <div
              key={preset.id}
              onClick={() => onSelectPreset(preset.id)}
              className={`relative cursor-pointer rounded-xl p-3.5 transition-all duration-150 border text-left flex flex-col justify-between ${
                isSelected
                  ? "bg-indigo-50/50 border-indigo-500 ring-2 ring-indigo-500/10 shadow-2xs"
                  : "bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/50"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <div className={`p-1.5 rounded-md ${isSelected ? 'bg-indigo-100' : 'bg-slate-100'}`}>
                      {getPresetIcon(preset.id)}
                    </div>
                    <span className="font-semibold text-sm text-slate-800">
                      {preset.name}
                    </span>
                  </div>
                  {isSelected && (
                    <div className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </div>

                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3">
                  {preset.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100/80 flex items-center justify-between text-[11px] text-slate-600 font-mono">
                <span>
                  Max {preset.maxWidth} × {preset.maxHeight}
                </span>
                <span className="uppercase text-[10px] font-sans font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                  {preset.format}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Preset Details Summary Card */}
      {activePreset && (
        <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-200/80 text-xs flex flex-wrap items-center justify-between gap-3 text-slate-700">
          <div className="flex items-center space-x-4">
            <span className="font-medium text-slate-900">Active Preset Settings:</span>
            <span className="text-slate-600">
              Dimensions: <strong className="font-mono">{activePreset.maxWidth} × {activePreset.maxHeight} px</strong>
            </span>
            <span className="text-slate-600">
              Mode: <strong className="capitalize">{activePreset.mode}</strong>
            </span>
            <span className="text-slate-600">
              Quality: <strong className="font-mono">{activePreset.quality}%</strong>
            </span>
            <span className="text-slate-600">
              Format: <strong className="uppercase font-mono">{activePreset.format}</strong>
            </span>
          </div>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center space-x-1 text-slate-400 hover:text-slate-600 cursor-help text-[11px]">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>How mode works</span>
                </div>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs text-xs p-3">
                <p className="font-semibold mb-1">{activePreset.mode.toUpperCase()} Mode:</p>
                {activePreset.mode === 'resize' && "Shrinks large images while preserving full image aspect ratio. Never crops or distorts."}
                {activePreset.mode === 'fit' && "Fits entire image inside target box with padding if required."}
                {activePreset.mode === 'crop' && "Crops center of image to perfectly fill exact dimensions."}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )}
    </div>
  );
};