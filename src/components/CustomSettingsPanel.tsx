import React from "react";
import { ProcessingSettings, ResizeMode, OutputFormat } from "@/types/image";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { ShieldCheck, Info } from "lucide-react";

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
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Maximum Dimensions */}
        <div className="space-y-3">
          <Label className="text-xs font-semibold text-slate-800 uppercase tracking-wider">
            Target Dimensions
          </Label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-[11px] text-slate-500 mb-1 block">Max Width (px)</span>
              <Input
                type="number"
                value={settings.width}
                onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
                className="h-9 font-mono text-xs"
              />
            </div>
            <div>
              <span className="text-[11px] text-slate-500 mb-1 block">Max Height (px)</span>
              <Input
                type="number"
                value={settings.height}
                onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
                className="h-9 font-mono text-xs"
              />
            </div>
          </div>
          <p className="text-[11px] text-slate-500 flex items-center space-x-1 pt-1">
            <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
            <span>Images smaller than target won't be enlarged</span>
          </p>
        </div>

        {/* Resize Mode */}
        <div className="space-y-3">
          <Label className="text-xs font-semibold text-slate-800 uppercase tracking-wider">
            Resize Mode
          </Label>
          <RadioGroup
            value={settings.mode}
            onValueChange={(val: ResizeMode) => onChange({ ...settings, mode: val })}
            className="space-y-2"
          >
            <div className="flex items-center space-x-2 bg-slate-50/70 p-2 rounded-md border border-slate-200/60">
              <RadioGroupItem value="resize" id="mode-resize" />
              <Label htmlFor="mode-resize" className="text-xs font-medium cursor-pointer flex-1">
                Resize <span className="text-[11px] text-slate-500 font-normal">(Maintain aspect ratio, no crop)</span>
              </Label>
            </div>
            <div className="flex items-center space-x-2 bg-slate-50/70 p-2 rounded-md border border-slate-200/60">
              <RadioGroupItem value="fit" id="mode-fit" />
              <Label htmlFor="mode-fit" className="text-xs font-medium cursor-pointer flex-1">
                Fit <span className="text-[11px] text-slate-500 font-normal">(Fit inside bounding box)</span>
              </Label>
            </div>
            <div className="flex items-center space-x-2 bg-slate-50/70 p-2 rounded-md border border-slate-200/60">
              <RadioGroupItem value="crop" id="mode-crop" />
              <Label htmlFor="mode-crop" className="text-xs font-medium cursor-pointer flex-1">
                Crop <span className="text-[11px] text-slate-500 font-normal">(Crop to fill target box)</span>
              </Label>
            </div>
          </RadioGroup>
        </div>

        {/* Output Format & Quality */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-800 uppercase tracking-wider">
              Output Format
            </Label>
            <Select
              value={settings.format}
              onValueChange={(val: OutputFormat) => onChange({ ...settings, format: val })}
            >
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="Select format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="jpeg" className="text-xs">
                  JPEG (.jpg) — Recommended for general products
                </SelectItem>
                <SelectItem value="webp" className="text-xs">
                  WebP (.webp) — Best compression for modern web
                </SelectItem>
                <SelectItem value="png" className="text-xs">
                  PNG (.png) — Lossless / transparent background
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold text-slate-800 uppercase tracking-wider">
                Quality
              </Label>
              <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                {settings.quality}%
              </span>
            </div>
            <Slider
              value={[settings.quality]}
              min={10}
              max={100}
              step={1}
              onValueChange={([val]) => onChange({ ...settings, quality: val })}
              className="py-1"
            />
            <p className="text-[11px] text-slate-500">
              80–88% gives ideal visual quality for furniture & catalog photography.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};