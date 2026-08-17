import React from "react";
import { ProcessingSettings, ResizeMode, OutputFormat } from "@/types/image";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface CustomSettingsPanelProps {
  settings: ProcessingSettings;
  onChange: (settings: ProcessingSettings) => void;
}

export const CustomSettingsPanel: React.FC<CustomSettingsPanelProps> = ({
  settings,
  onChange,
}) => {
  const handleWidthChange = (val: number) => {
    onChange({ ...settings, width: Math.max(10, val) });
  };

  const handleHeightChange = (val: number) => {
    onChange({ ...settings, height: Math.max(10, val) });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 space-y-3 text-xs">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Target Dimensions */}
        <div className="md:col-span-3 space-y-2">
          <Label className="text-[11px] font-semibold text-slate-800 uppercase tracking-wider">
            Target Dimensions
          </Label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="text-[10px] text-slate-500 mb-0.5 block">Width (px)</span>
              <Input
                type="number"
                value={settings.width}
                onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
                className="h-8 font<dyad-write path="src/components/CustomSettingsPanel.tsx" description="Update CustomSettingsPanel with the 3 resizing methods and descriptions">
import React from "react";
import { ProcessingSettings, ResizeMode, OutputFormat } from "@/types/image";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface CustomSettingsPanelProps {
  settings: ProcessingSettings;
  onChange: (settings: ProcessingSettings) => void;
}

export const CustomSettingsPanel: React.FC<CustomSettingsPanelProps> = ({
  settings,
  onChange,
}) => {
  const handleWidthChange = (val: number) => {
    onChange({ ...settings, width: Math.max(10, val) });
  };

  const handleHeightChange = (val: number) => {
    onChange({ ...settings, height: Math.max(10, val) });
  };

  return (
    <div className="bg-white<dyad-write path="src/components/CustomSettingsPanel.tsx" description="Update CustomSettingsPanel with the 3 resizing methods (Resize, Crop Out, Crop In) and descriptions">
import React from "react";
import { ProcessingSettings, ResizeMode, OutputFormat } from "@/types/image";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface CustomSettingsPanelProps {
  settings: ProcessingSettings;
  onChange: (settings: ProcessingSettings) => void;
}

export const CustomSettingsPanel: React.FC<CustomSettingsPanelProps> = ({
  settings,
  onChange,
}) => {
  const handleWidthChange = (val: number) => {
    onChange({ ...settings, width: Math.max(10, val) });
  };

  const handleHeightChange = (val: number) => {
    onChange({ ...settings, height: Math.max(10, val) });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 space-y-3 text-xs">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Target Dimensions */}
        <div className="md:col-span-3 space-y-2">
          <Label className="text-[11px] font-semibold text-slate-800 uppercase tracking-wider">
            Target Dimensions
          </Label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="text-[10px] text-slate-500 mb-0.5 block">Width (px)</span>
              <Input
                type="number"
                value={settings.width}
                onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
                className="h-8 font-mono text-xs"
              />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 mb-0.5 block">Height (px)</span>
              <Input
                type="number"
                value={settings.height}
                onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
                className="h-8 font-mono text-xs"
              />
            </div>
          </div>

          {settings.mode === 'crop_out' && (
            <div className="pt-1.5 space-y-1">
              <span className="text-[10px] text-slate-500 block">Background Color</span>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  value={settings.backgroundColor || "#FFFFFF"}
                  onChange={(e) => onChange({ ...settings, backgroundColor: e.target.value })}
                  className="w-6 h-6 rounded border border-slate-300 p-0.5 cursor-pointer bg-transparent"
                />
                <Input
                  value={settings.backgroundColor || "#FFFFFF"}
                  onChange={(e) => onChange({ ...settings, backgroundColor: e.target.value })}
                  className="h-7 text-[11px] font-mono uppercase"
                  placeholder="#FFFFFF"
                />
              </div>
            </div>
          )}
        </div>

        {/* Resizing Method */}
        <div className="md:col-span-6 space-y-1.5">
          <Label className="text-[11px] font-semibold text-slate-800 uppercase tracking-wider">
            Resizing Method
          </Label>
          <RadioGroup
            value={settings.mode}
            onValueChange={(val: ResizeMode) => onChange({ ...settings, mode: val })}
            className="space-y-1.5"
          >
            <div className={`p-2 rounded-lg border transition-all cursor-pointer ${
              settings.mode === 'resize' ? 'bg-indigo-50/50 border-indigo-500 ring-1 ring-indigo-500/20' : 'bg-slate-50/60 border-slate-200/80 hover:bg-slate-100/60'
            }`}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="resize" id="mode-resize" />
                <Label htmlFor="mode-resize" className="text-xs font-semibold cursor-pointer">
                  Resize
                </Label>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 pl-6">
                Resize while keeping the original aspect ratio.
              </p>
            </div>

            <div className={`p-2 rounded-lg border transition-all cursor-pointer ${
              settings.mode === 'crop_out' ? 'bg-indigo-50/50 border-indigo-500 ring-1 ring-indigo-500/20' : 'bg-slate-50/60 border-slate-200/80 hover:bg-slate-100/60'
            }`}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="crop_out" id="mode-crop_out" />
                <Label htmlFor="mode-crop_out" className="text-xs font-semibold cursor-pointer">
                  Crop Out
                </Label>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 pl-6">
                Resize to fit the entire image and fill the remaining space with a background.
              </p>
            </div>

            <div className={`p-2 rounded-lg border transition-all cursor-pointer ${
              settings.mode === 'crop_in' ? 'bg-indigo-50/50 border-indigo-500 ring-1 ring-indigo-500/20' : 'bg-slate-50/60 border-slate-200/80 hover:bg-slate-100/60'
            }`}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="crop_in" id="mode-crop_in" />
                <Label htmlFor="mode-crop_in" className="text-xs font-semibold cursor-pointer">
                  Crop In
                </Label>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 pl-6">
                Resize to fill the target dimensions and crop the excess.
              </p>
            </div>
          </RadioGroup>
        </div>

        {/* Output Format & Quality */}
        <div className="md:col-span-3 space-y-2">
          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-slate-800 uppercase tracking-wider">
              Output Format
            </Label>
            <Select
              value={settings.format}
              onValueChange={(val: OutputFormat) => onChange({ ...settings, format: val })}
            >
              <SelectTrigger className="h-8 text-xs bg-white">
                <SelectValue placeholder="Select format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="jpeg" className="text-xs">JPEG (.jpg)</SelectItem>
                <SelectItem value="webp" className="text-xs">WebP (.webp)</SelectItem>
                <SelectItem value="png" className="text-xs">PNG (.png)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1 pt-1">
            <div className="flex items-center justify-between">
              <Label className="text-[11px] font-semibold text-slate-800 uppercase tracking-wider">
                Quality
              </Label>
              <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.2 rounded">
                {settings.quality}%
              </span>
            </div>
            <Slider
              value={[settings.quality]}
              min={10}
              max={100}
              step={1}
              onValueChange={([val]) => onChange({ ...settings, quality: val })}
              className="py-0.5"
            />
          </div>
        </div>
      </div>
    </div>
  );
};