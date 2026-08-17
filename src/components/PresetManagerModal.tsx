import React, { useState } from "react";
import { ImagePreset, ResizeMode, OutputFormat, QualityMode, FileSizeUnit } from "@/types/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Pencil,
  Copy,
  Trash2,
  Check,
  Star,
  Settings2,
  ArrowLeft
} from "lucide-react";
import { showSuccess, showError } from "@/utils/toast";

interface PresetManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  presets: ImagePreset[];
  onSavePresets: (updatedPresets: ImagePreset[]) => void;
  onSelectPreset: (presetId: string) => void;
}

const getModeLabel = (mode: ResizeMode): string => {
  switch (mode) {
    case "crop_out":
      return "Crop Out";
    case "crop_in":
      return "Crop In";
    case "resize":
    default:
      return "Resize";
  }
};

export const PresetManagerModal: React.FC<PresetManagerModalProps> = ({
  isOpen,
  onClose,
  presets,
  onSavePresets,
  onSelectPreset,
}) => {
  const [editingPreset, setEditingPreset] = useState<ImagePreset | null>(null);
  const [isNew, setIsNew] = useState(false);

  // Form states when editing/creating
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [maxWidth, setMaxWidth] = useState(1920);
  const [maxHeight, setMaxHeight] = useState(1080);
  const [mode, setMode] = useState<ResizeMode>("resize");
  const [backgroundColor, setBackgroundColor] = useState("#FFFFFF");
  const [format, setFormat] = useState<OutputFormat>("jpeg");
  const [qualityMode, setQualityMode] = useState<QualityMode>("auto");
  const [quality, setQuality] = useState(85);
  const [maxFileSizeEnabled, setMaxFileSizeEnabled] = useState(false);
  const [maxFileSizeValue, setMaxFileSizeValue] = useState(800);
  const [maxFileSizeUnit, setMaxFileSizeUnit] = useState<FileSizeUnit>("KB");

  const startCreating = () => {
    const newPreset: ImagePreset = {
      id: Math.random().toString(36).substring(2, 9),
      name: "New Custom Preset",
      description: "Custom settings for batch resizing",
      maxWidth: 1920,
      maxHeight: 1080,
      mode: "resize",
      backgroundColor: "#FFFFFF",
      format: "jpeg",
      qualityMode: "auto",
      quality: 85,
      maxFileSizeEnabled: false,
      maxFileSizeValue: 800,
      maxFileSizeUnit: "KB",
    };
    openEditor(newPreset, true);
  };

  const openEditor = (preset: ImagePreset, isCreating = false) => {
    setEditingPreset(preset);
    setIsNew(isCreating);
    setName(preset.name);
    setDescription(preset.description || "");
    setMaxWidth(preset.maxWidth);
    setMaxHeight(preset.maxHeight);
    setMode(preset.mode);
    setBackgroundColor(preset.backgroundColor || "#FFFFFF");
    setFormat(preset.format);
    setQualityMode(preset.qualityMode || "auto");
    setQuality(preset.quality || 85);
    setMaxFileSizeEnabled(!!preset.maxFileSizeEnabled);
    setMaxFileSizeValue(preset.maxFileSizeValue || 800);
    setMaxFileSizeUnit(preset.maxFileSizeUnit || "KB");
  };

  const cancelEditing = () => {
    setEditingPreset(null);
  };

  const handleSaveEditor = () => {
    if (!name.trim()) {
      showError("Preset name is required");
      return;
    }

    const calculatedMaxKB = maxFileSizeEnabled
      ? maxFileSizeUnit === "MB"
        ? maxFileSizeValue * 1024
        : maxFileSizeValue
      : undefined;

    const updatedPreset: ImagePreset = {
      id: editingPreset ? editingPreset.id : Math.random().toString(36).substring(2, 9),
      name: name.trim(),
      description: description.trim(),
      maxWidth: Math.max(10, maxWidth),
      maxHeight: Math.max(10, maxHeight),
      mode,
      backgroundColor: mode === "crop_out" ? backgroundColor : undefined,
      format,
      qualityMode,
      quality,
      maxFileSizeEnabled,
      maxFileSizeValue,
      maxFileSizeUnit,
      maxFileSizeKB: calculatedMaxKB,
      isDefault: editingPreset?.isDefault || false,
    };

    let newPresetsList: ImagePreset[];
    if (isNew) {
      newPresetsList = [...presets, updatedPreset];
    } else {
      newPresetsList = presets.map((p) => (p.id === updatedPreset.id ? updatedPreset : p));
    }

    onSavePresets(newPresetsList);
    setEditingPreset(null);
    showSuccess(`Saved preset "${updatedPreset.name}"`);
  };

  const handleDuplicate = (preset: ImagePreset, e: React.MouseEvent) => {
    e.stopPropagation();
    const duplicated: ImagePreset = {
      ...preset,
      id: Math.random().toString(36).substring(2, 9),
      name: `${preset.name} (Copy)`,
      isDefault: false,
    };
    const updated = [...presets, duplicated];
    onSavePresets(updated);
    showSuccess(`Duplicated "${preset.name}"`);
  };

  const handleDelete = (presetId: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (presets.length <= 1) {
      showError("You must keep at least one preset.");
      return;
    }
    const updated = presets.filter((p) => p.id !== presetId);
    if (!updated.some((p) => p.isDefault) && updated.length > 0) {
      updated[0].isDefault = true;
    }
    onSavePresets(updated);
    showSuccess(`Deleted preset "${name}"`);
  };

  const handleSetDefault = (presetId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = presets.map((p) => ({
      ...p,
      isDefault: p.id === presetId,
    }));
    onSavePresets(updated);
    onSelectPreset(presetId);
    showSuccess("Updated default preset");
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl bg-white p-6 sm:rounded-2xl select-none max-h-[88vh] overflow-y-auto">
        <DialogHeader className="border-b border-slate-100 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="flex items-center space-x-2 text-lg font-bold text-slate-900">
                <Settings2 className="w-5 h-5 text-indigo-600" />
                <span>{editingPreset ? "Edit Preset" : "Manage Presets"}</span>
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 mt-0.5">
                {editingPreset
                  ? "Configure target dimensions, resizing method, output format, compression, and file size."
                  : "Create, modify, duplicate, or delete your image resizing presets."}
              </DialogDescription>
            </div>

            {!editingPreset && (
              <Button
                onClick={startCreating}
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs h-8 px-3 font-medium shadow-2xs"
              >
                <Plus className="w-3.5 h-3.5 mr-1.5" />
                New Preset
              </Button>
            )}
          </div>
        </DialogHeader>

        {/* VIEW 1: PRESET LIST */}
        {!editingPreset ? (
          <div className="space-y-3 my-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {presets.map((preset) => (
                <div
                  key={preset.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-300 transition-all shadow-2xs flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-sm text-slate-800">
                          {preset.name}
                        </span>
                        {preset.isDefault && (
                          <Badge variant="secondary" className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] px-1.5 py-0">
                            Default
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center space-x-1">
                        {!preset.isDefault && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => handleSetDefault(preset.id, e)}
                            className="w-7 h-7 text-slate-400 hover:text-amber-600 hover:bg-amber-50"
                            title="Set as Default Preset"
                          >
                            <Star className="w-3.5 h-3.5" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => handleDuplicate(preset, e)}
                          className="w-7 h-7 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                          title="Duplicate Preset"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditor(preset, false)}
                          className="w-7 h-7 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                          title="Edit Preset"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => handleDelete(preset.id, preset.name, e)}
                          className="w-7 h-7 text-slate-400 hover:text-red-600 hover:bg-red-50"
                          title="Delete Preset"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                      {preset.description || "No description provided."}
                    </p>
                  </div>

                  {/* Summary Footer Specs */}
                  <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-600 flex items-center justify-between font-mono bg-slate-50/70 p-2 rounded-lg">
                    <div>
                      Target: <strong>{preset.maxWidth}×{preset.maxHeight}</strong>
                    </div>
                    <div>
                      {getModeLabel(preset.mode)} • <span className="uppercase">{preset.format}</span>
                    </div>
                    <div>
                      {preset.maxFileSizeEnabled
                        ? `Max ${preset.maxFileSizeValue} ${preset.maxFileSizeUnit}`
                        : preset.qualityMode === 'auto' ? 'Auto Q' : `${preset.quality}% Q`}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* VIEW 2: PRESET EDITOR FORM */
          <div className="space-y-5 my-2 text-xs">
            {/* Top row: Name & Notes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-800">
                  Preset Name *
                </Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Website Hero Banner"
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-800">
                  Notes / Description
                </Label>
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., Used for catalog square uploads"
                  className="h-9 text-xs"
                />
              </div>
            </div>

            {/* Target Dimensions */}
            <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-200/80 space-y-3">
              <Label className="text-xs font-semibold text-slate-900 uppercase tracking-wider block">
                Target Dimensions
              </Label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[11px] text-slate-500 mb-1 block">Width (px)</span>
                  <Input
                    type="number"
                    value={maxWidth}
                    onChange={(e) => setMaxWidth(parseInt(e.target.value) || 10)}
                    className="h-9 font-mono text-xs bg-white"
                  />
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 mb-1 block">Height (px)</span>
                  <Input
                    type="number"
                    value={maxHeight}
                    onChange={(e) => setMaxHeight(parseInt(e.target.value) || 10)}
                    className="h-9 font-mono text-xs bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Resizing Method */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-slate-900 uppercase tracking-wider block">
                Resizing Method
              </Label>
              <RadioGroup
                value={mode}
                onValueChange={(val: ResizeMode) => setMode(val)}
                className="grid grid-cols-1 md:grid-cols-3 gap-3"
              >
                <div className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  mode === 'resize' ? 'bg-indigo-50/60 border-indigo-500 ring-2 ring-indigo-500/10' : 'bg-white border-slate-200'
                }`}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="resize" id="edit-mode-resize" />
                    <Label htmlFor="edit-mode-resize" className="font-semibold text-xs cursor-pointer">
                      Resize
                    </Label>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 pl-6">
                    Resize while keeping the original aspect ratio.
                  </p>
                </div>

                <div className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  mode === 'crop_out' ? 'bg-indigo-50/60 border-indigo-500 ring-2 ring-indigo-500/10' : 'bg-white border-slate-200'
                }`}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="crop_out" id="edit-mode-crop_out" />
                    <Label htmlFor="edit-mode-crop_out" className="font-semibold text-xs cursor-pointer">
                      Crop Out
                    </Label>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 pl-6">
                    Resize to fit the entire image and fill the remaining space with a background.
                  </p>
                </div>

                <div className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  mode === 'crop_in' ? 'bg-indigo-50/60 border-indigo-500 ring-2 ring-indigo-500/10' : 'bg-white border-slate-200'
                }`}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="crop_in" id="edit-mode-crop_in" />
                    <Label htmlFor="edit-mode-crop_in" className="font-semibold text-xs cursor-pointer">
                      Crop In
                    </Label>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 pl-6">
                    Resize to fill the target dimensions and crop the excess.
                  </p>
                </div>
              </RadioGroup>

              {mode === 'crop_out' && (
                <div className="pt-2 flex items-center space-x-3 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                  <span className="text-xs font-medium text-slate-700">Background Color:</span>
                  <input
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => setBackgroundColor(e.target.value)}
                    className="w-7 h-7 rounded border border-slate-300 p-0.5 cursor-pointer bg-transparent"
                  />
                  <Input
                    value={backgroundColor}
                    onChange={(e) => setBackgroundColor(e.target.value)}
                    className="h-8 w-28 text-xs font-mono uppercase bg-white"
                    placeholder="#FFFFFF"
                  />
                </div>
              )}
            </div>

            {/* Output Format & Quality Mode */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/80 rounded-xl p-4 border border-slate-200/80">
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-800">
                  Output Format
                </Label>
                <Select value={format} onValueChange={(val: OutputFormat) => setFormat(val)}>
                  <SelectTrigger className="h-9 text-xs bg-white">
                    <SelectValue placeholder="Select format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="jpeg" className="text-xs">JPEG (.jpg) — Standard</SelectItem>
                    <SelectItem value="webp" className="text-xs">WebP (.webp) — Web optimized</SelectItem>
                    <SelectItem value="png" className="text-xs">PNG (.png) — Lossless</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-800">
                  Compression Quality
                </Label>
                <Select
                  value={qualityMode}
                  onValueChange={(val: QualityMode) => setQualityMode(val)}
                >
                  <SelectTrigger className="h-9 text-xs bg-white">
                    <SelectValue placeholder="Quality mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto" className="text-xs">Auto Quality (Recommended)</SelectItem>
                    <SelectItem value="manual" className="text-xs">Manual Quality Setting</SelectItem>
                  </SelectContent>
                </Select>

                {qualityMode === "manual" && (
                  <div className="space-y-1.5 pt-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-600">Manual Quality:</span>
                      <span className="font-mono text-xs font-bold text-indigo-600">{quality}%</span>
                    </div>
                    <Slider
                      value={[quality]}
                      min={10}
                      max={100}
                      step={1}
                      onValueChange={([val]) => setQuality(val)}
                      className="py-1"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Maximum File Size Cap */}
            <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-xs font-semibold text-slate-900 block">
                    Maximum Output File Size Cap
                  </Label>
                  <span className="text-[11px] text-slate-500">
                    Automatically optimizes compression quality to keep files under size limit.
                  </span>
                </div>
                <Switch
                  checked={maxFileSizeEnabled}
                  onCheckedChange={setMaxFileSizeEnabled}
                />
              </div>

              {maxFileSizeEnabled && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <span className="text-[11px] text-slate-500 block mb-1">Max File Size Value</span>
                    <Input
                      type="number"
                      value={maxFileSizeValue}
                      onChange={(e) => setMaxFileSizeValue(parseInt(e.target.value) || 100)}
                      className="h-9 font-mono text-xs bg-white"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block mb-1">Unit</span>
                    <Select
                      value={maxFileSizeUnit}
                      onValueChange={(val: FileSizeUnit) => setMaxFileSizeUnit(val)}
                    >
                      <SelectTrigger className="h-9 text-xs bg-white font-mono">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="KB" className="text-xs font-mono">KB (Kilobytes)</SelectItem>
                        <SelectItem value="MB" className="text-xs font-mono">MB (Megabytes)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Modal Actions Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          {editingPreset ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={cancelEditing}
                className="text-xs text-slate-500"
              >
                <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                Cancel
              </Button>
              <Button
                onClick={handleSaveEditor}
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs h-9 px-4 font-semibold shadow-2xs"
              >
                <Check className="w-4 h-4 mr-1.5" />
                Save Preset
              </Button>
            </>
          ) : (
            <>
              <div className="text-[11px] text-slate-400">
                {presets.length} preset{presets.length === 1 ? '' : 's'} available
              </div>
              <Button
                onClick={onClose}
                size="sm"
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs h-8 px-4 font-medium"
              >
                Done
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};