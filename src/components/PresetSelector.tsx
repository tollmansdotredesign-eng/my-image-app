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
  onOpenManagePresets,
}) => {
  const activePreset = presets.find((p) => p.id === selectedPresetId) || presets[0];

  return (
    <div className="space-y-4">
      {/* Top action row */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
          Available Presets ({presets.length})
        </span>

        <Button
          variant="outline"
          size="sm"
          onClick={onOpenManagePresets}
          className="bg-white hover:bg-slate-50 text-slate-700 border-slate-200 text-xs h-8 px-3 font-medium shadow-2xs"
        >
          <Settings2 className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
          Manage Presets
        </Button>
      </div>

      {/* Grid of presets */}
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
                  {preset.description || "Custom configured preset"}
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
        <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 text-xs flex flex-wrap items-center justify-between gap-3 text-slate-700">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-semibold text-slate-900">{activePreset.name} Summary:</span>
            <span className="text-slate-600">
              Max dimensions: <strong className="font-mono">{activePreset.maxWidth} × {activePreset.maxHeight} px</strong>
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