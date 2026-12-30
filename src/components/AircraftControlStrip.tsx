import React from 'react';
import { Box, Eye, Layers, Power, RotateCw } from 'lucide-react';
import type { CameraPreset, EngineState } from './Cessna3DViewer';

export type WorkspaceViewMode = 'split' | '3d' | '2d';

interface AircraftControlStripProps {
  viewMode: WorkspaceViewMode;
  onChangeViewMode: (mode: WorkspaceViewMode) => void;
  activePreset: CameraPreset;
  onSelectPreset: (preset: CameraPreset) => void;
  showLoadMarkers: boolean;
  onToggleLoadMarkers: () => void;
  gearRetracted: boolean;
  onToggleGear: () => void;
  engineState: EngineState;
  onEngineCommand: (cmd: EngineState) => void;
  targetRpm: number;
  displayRpm: number;
  maxEngineRpm: number;
  idleEngineRpm: number;
  onRpmChange: (rpm: number) => void;
}

export const AircraftControlStrip: React.FC<AircraftControlStripProps> = ({
  viewMode,
  onChangeViewMode,
  activePreset,
  onSelectPreset,
  showLoadMarkers,
  onToggleLoadMarkers,
  gearRetracted,
  onToggleGear,
  engineState,
  onEngineCommand,
  targetRpm,
  displayRpm,
  maxEngineRpm,
  idleEngineRpm,
  onRpmChange,
}) => {
  const rpmPct = Math.min(100, (displayRpm / maxEngineRpm) * 100);

  return (
    <div
      id="control-strip"
      className="bg-[#F7F9FC] border border-[#E9EDF0] rounded-lg px-4 py-3 flex flex-col gap-3"
    >
      {/* Row 1: View Mode, Camera Angles, Display & Landing Gear */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* View Mode Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] whitespace-nowrap">
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            View
          </span>
          <div className="inline-flex items-center bg-[#FFFFFF] border border-[#E9EDF0] rounded-md p-0.5">
            {(
              [
                ['split', 'Split 3D + 2D'],
                ['3d', '3D Only'],
                ['2d', '2D Only'],
              ] as [WorkspaceViewMode, string][]
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChangeViewMode(mode)}
                className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === mode
                    ? 'bg-[#FF7900] text-[#FFFFFF]'
                    : 'text-[#263746] hover:bg-[#FFF1E3]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Camera Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] whitespace-nowrap">
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            Camera
          </span>
          <div className="inline-flex items-center bg-[#FFFFFF] border border-[#E9EDF0] rounded-md p-0.5 overflow-x-auto max-w-full">
            {(
              [
                ['threeQuarter', '3/4 View'],
                ['side', 'Side Profile'],
                ['top', 'Top Plan'],
                ['front', 'Nose Front'],
              ] as [CameraPreset, string][]
            ).map(([preset, label]) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  if (viewMode === '2d') onChangeViewMode('split');
                  onSelectPreset(preset);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePreset === preset && viewMode !== '2d'
                    ? 'bg-[#263746] text-[#FFFFFF]'
                    : 'text-[#263746] hover:bg-[#F7F9FC]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Display Markers & Landing Gear */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleLoadMarkers}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showLoadMarkers
                ? 'bg-[#FFF1E3] border-[#FFA64D] text-[#C25700]'
                : 'bg-[#FFFFFF] border-[#E9EDF0] text-[#263746] hover:border-[#FFA64D]'
            }`}
          >
            <Box className="w-3.5 h-3.5" aria-hidden="true" />
            {showLoadMarkers ? 'Load Blocks On' : 'Load Blocks Off'}
          </button>

          <button
            type="button"
            onClick={onToggleGear}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              gearRetracted
                ? 'bg-[#FF7900] border-[#FF7900] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] border-[#E9EDF0] text-[#263746] hover:border-[#FFA64D]'
            }`}
          >
            <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
            {gearRetracted ? 'Gear Retracted (+2,456 in.-lbs)' : 'Gear Extended'}
          </button>
        </div>
      </div>

      {/* Hairline divider */}
      <div className="h-px bg-[#E9EDF0]" />

      {/* Row 2: Engine & Propeller Controls (Continental IO-470-E · McCauley 80-82 in.) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] whitespace-nowrap mr-1">
            <Power className="w-3.5 h-3.5" aria-hidden="true" />
            Propulsion
          </span>
          <div className="grid grid-cols-2 sm:inline-flex items-center bg-[#FFFFFF] border border-[#E9EDF0] rounded-md p-0.5 gap-0.5">
            {(
              [
                ['OFF', 'ENGINE OFF'],
                ['STARTING', 'ENGINE START'],
                ['RUNNING', 'ENGINE RUNNING'],
                ['STOPPING', 'ENGINE STOP'],
              ] as [EngineState, string][]
            ).map(([cmd, label]) => {
              const isActive = engineState === cmd;
              return (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => onEngineCommand(cmd)}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#FF7900] text-[#FFFFFF]'
                      : 'text-[#263746] hover:bg-[#FFF1E3]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Throttle RPM Slider & Presets */}
        <div className="flex-1 flex flex-wrap sm:flex-nowrap items-center gap-3 lg:max-w-xl">
          <label
            htmlFor="prop-rpm-slider"
            className="text-[11px] font-medium text-[#64748B] whitespace-nowrap"
          >
            Throttle
          </label>
          <input
            id="prop-rpm-slider"
            type="range"
            min={600}
            max={maxEngineRpm}
            step={25}
            value={targetRpm}
            onChange={(e) => onRpmChange(Number(e.target.value))}
            className="flex-1 min-w-[120px] avi-slider"
            aria-label="Simulated Engine RPM"
          />
          <div className="inline-flex items-center gap-1 shrink-0">
            {[
              { label: 'Idle', rpm: idleEngineRpm },
              { label: 'Cruise', rpm: 2300 },
              { label: 'Max', rpm: maxEngineRpm },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => onRpmChange(p.rpm)}
                className={`px-2 py-1 text-[11px] font-mono rounded-sm border transition-colors cursor-pointer whitespace-nowrap ${
                  targetRpm === p.rpm && engineState === 'RUNNING'
                    ? 'bg-[#FFF1E3] border-[#FF7900] text-[#C25700] font-semibold'
                    : 'bg-[#FFFFFF] border-[#E9EDF0] text-[#64748B] hover:text-[#263746]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live RPM Readout */}
        <div className="flex items-baseline gap-2.5 font-mono shrink-0">
          <span
            className={`text-sm font-bold ${
              engineState === 'OFF'
                ? 'text-[#64748B]'
                : engineState === 'RUNNING'
                  ? 'text-[#FF7900]'
                  : 'text-[#263746]'
            }`}
          >
            {displayRpm.toLocaleString()}
            <span className="text-[10px] font-normal text-[#64748B] ml-1">RPM</span>
          </span>
          <span className="text-[11px] text-[#64748B] whitespace-nowrap">
            {engineState === 'OFF'
              ? 'Stationary'
              : engineState === 'STARTING'
                ? 'Starting'
                : engineState === 'RUNNING'
                  ? `${rpmPct.toFixed(0)}% of ${maxEngineRpm.toLocaleString()}`
                  : 'Spooling down'}
          </span>
        </div>
      </div>
    </div>
  );
};
