import React from "react";
import { ProcessingSettings, ResizeMode, OutputFormat } from "@/types/image";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ShieldCheck } from "lucide-react";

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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Maximum Dimensions */}
        <div className="space-y-2">
          <Label className="text-[11px] font-semibold text-slate-800 uppercase tracking-wider">
            Target Dimensions
          </Label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="text-[10px] text-slate-500 mb-0.5 block">Max Width (px)</span>
              <Input
                type="number"
                value={settings.width}
                onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
                className="h-8 font-mono text-xs"
              />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 mb-0.5 block">Max Height (px)</span>
              <Input
                type="number"
                value={settings.height}
                onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
                className="h-8 font-mono text-xs"
              />
            </div>
          </div>
          <p className="text-[10px] text-slate-500 flex items-center space-x-1 pt-0.5">
            <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
            <span>Smaller images won't be enlarged</span>
          </p>
        </div>

        {/* Resize Mode */}
        <div className="space-y-2">
          <Label className="text-[11px] font-semibold text-slate-800 uppercase tracking-wider">
            Resize Mode
          </Label>
          <RadioGroup
            value={settings.mode}
            onValueChange={(val: ResizeMode) => onChange({ ...settings, mode: val })}
            className="space-y-1"
          >
            <div className="flex items-center space-x-2 bg-slate-50/70 px-2 py-1 rounded border border-slate-200/60">
              <RadioGroupItem value="resize" id="mode-resize" />
              <Label htmlFor="mode-resize" className="text-[11px] font-medium cursor-pointer flex-1">
                Resize <span className="text-[10px] text-slate-500 font-normal">(Keep aspect ratio)</span>
              </Label>
            </div>
            <div className="flex items-center space-x-2 bg-slate-50/70 px-2 py-1 rounded border border-slate-200/60">
              <RadioGroupItem value="fit" id="mode-fit" />
              <Label htmlFor="mode-fit" className="text-[11px] font-medium cursor-pointer flex-1">
                Fit <span className="text-[10px] text-slate-500 font-normal">(Inside target box)</span>
              </Label>
            </div>
            <div className="flex items-center space-x-2 bg-slate-50/70 px-2 py-1 rounded border border-slate-200/60">
              <RadioGroupItem value="crop" id="mode-crop" />
              <Label htmlFor="mode-crop" className="text-[11px] font-medium cursor-pointer flex-1">
                Crop <span className="text-[10px] text-slate-500 font-normal">(Center crop)</span>
              </Label>
            </div>
          </RadioGroup>
        </div>

        {/* Output Format & Quality */}
        <div className="space-y-2">
          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-slate-800 uppercase tracking-wider">
              Output Format
            </Label>
            <Select
              value={settings.format}
              onValueChange={(val: OutputFormat) => onChange({ ...settings, format: val })}
            >
              <SelectTrigger className="h-8 text-xs">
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