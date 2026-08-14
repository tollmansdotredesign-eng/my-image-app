import React from "react";
import { ImagePreset } from "@/types/image";
import { Check, Sliders, Monitor, Presentation, BookOpen, Square, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PresetSelectorProps {
  presets: ImagePreset[];
  selectedPresetId: string;
  onSelectPreset: (presetId: string) => void;
  onOpenManagePresets: () => void;
}

const getPresetIcon = (id: string) => {
  switch (id) {
    case 'website':
      return <Monitor className="w-3.5 h-3.5 text-indigo-600" />;
    case 'presentation':
      return <Presentation className="w-3.5 h-3.5 text-indigo-600" />;
    case 'catalog':
      return <BookOpen className="w-3.5 h-3.5 text-indigo-600" />;
    case 'square':
      return <Square className="w-3.5 h-3.5 text-indigo-600" />;
    default:
      return <Sliders className="w-3.5 h-3.5 text-indigo-600" />;
  }
};

export const PresetSelector: React.FC<PresetSelectorProps> = ({
  presets,
  selectedPresetId,
  onSelectPreset,
  onOpenManagePresets,
}) => {
  const activePreset = presets.find((p) => p.id === selectedPresetId) || presets[0];

  return (
    <div className="space-y-2.5">
      {/* Top action row */}
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-slate-700 uppercase tracking-wider">
          Available Presets ({presets.length})
        </span>

        <Button
          variant="outline"
          size="sm"
          onClick={onOpenManagePresets}
          className="bg-white hover:bg-slate-50 text-slate-700 border-slate-200 text-xs h-7 px-2.5 font-medium shadow-2xs"
        >
          <Settings2 className="w-3 h-3 mr-1 text-indigo-600" />
          Manage Presets
        </Button>
      </div>

      {/* Grid of presets */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {presets.map((preset) => {
          const isSelected = preset.id === selectedPresetId;
          return (
            <div
              key={preset.id}
              onClick={() => onSelectPreset(preset.id)}
              className={`relative cursor-pointer rounded-lg p-2.5 transition-all duration-150 border text-left flex flex-col justify-between ${
                isSelected
                  ? "bg-indigo-50/50 border-indigo-500 ring-2 ring-indigo-500/10 shadow-2xs"
                  : "bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/50"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center space-x-1.5">
                    <div className={`p-1 rounded ${isSelected ? 'bg-indigo-100' : 'bg-slate-100'}`}>
                      {getPresetIcon(preset.id)}
                    </div>
                    <span className="font-semibold text-xs text-slate-800 truncate">
                      {preset.name}
                    </span>
                  </div>
                  {isSelected && (
                    <div className="w-3.5 h-3.5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-slate-500 line-clamp-1 leading-snug mb-1.5">
                  {preset.description || "Custom preset"}
                </p>
              </div>

              <div className="pt-1.5 border-t border-slate-100/80 flex items-center justify-between text-[10px] text-slate-600 font-mono">
                <span>
                  Max {preset.maxWidth}×{preset.maxHeight}
                </span>
                <span className="uppercase text-[9px] font-sans font-semibold text-slate-500 bg-slate-100 px-1 py-0.2 rounded">
                  {preset.format}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Preset Details Summary Card */}
      {activePreset && (
        <div className="bg-slate-50/90 rounded-lg p-2.5 border border-slate-200/80 text-[11px] flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-slate-700">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
            <span className="font-semibold text-slate-900">{activePreset.name}:</span>
            <span className="text-slate-600">
              Max: <strong className="font-mono">{activePreset.maxWidth} × {activePreset.maxHeight} px</strong>
            </span>
            <span className="text-slate-600">
              Mode: <strong className="capitalize">{activePreset.mode}</strong>
            </span>
            <span className="text-slate-600">
              Format: <strong className="uppercase font-mono">{activePreset.format}</strong>
            </span>
            <span className="text-slate-600">
              Quality: <strong className="font-mono">{activePreset.qualityMode === 'auto' ? 'Auto' : `${activePreset.quality}%`}</strong>
            </span>
            {activePreset.maxFileSizeEnabled && (
              <span className="text-slate-600">
                Max file size: <strong className="font-mono">{activePreset.maxFileSizeValue} {activePreset.maxFileSizeUnit}</strong>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};