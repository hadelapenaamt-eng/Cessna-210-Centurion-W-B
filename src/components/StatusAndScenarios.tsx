import React from 'react';
import { AlertTriangle, CheckCircle2, Info, RotateCcw } from 'lucide-react';
import {
  SCENARIO_PRESETS,
  ScenarioPreset,
  WeightBalanceResult,
} from '../data/cessna210Specs';

interface StatusAndScenariosProps {
  result: WeightBalanceResult;
  activeScenarioId: string | null;
  onApplyScenario: (preset: ScenarioPreset) => void;
  onReset?: () => void;
  mode?: 'warnings' | 'scenarios' | 'both';
}

export const StatusAndScenarios: React.FC<StatusAndScenariosProps> = ({
  result,
  activeScenarioId,
  onApplyScenario,
  onReset,
  mode = 'both',
}) => {
  const isCritical = result.envelopeStatus === 'OUTSIDE_LIMITS';
  const isCaution = result.envelopeStatus === 'APPROACHING_LIMITS';

  const containerStyle = isCritical
    ? 'bg-[#FEF6F6] border-[#F2CCCC]'
    : isCaution
      ? 'bg-[#FFF8F1] border-[#FBD3AE]'
      : 'bg-[#F4FBF6] border-[#CCE8D5]';

  const headerColor = isCritical
    ? 'text-[#B91C1C]'
    : isCaution
      ? 'text-[#C25700]'
      : 'text-[#166534]';

  const showWarnings = mode === 'warnings' || mode === 'both';
  const showScenarios = mode === 'scenarios' || mode === 'both';

  return (
    <div className="space-y-4">
      {/* Live Status & Warnings Banner */}
      {showWarnings && (
        <div
          id="status-warnings"
          role={isCritical ? 'alert' : 'status'}
          className={`border rounded-lg overflow-hidden transition-colors ${containerStyle}`}
        >
          <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {isCritical ? (
                <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
              ) : isCaution ? (
                <Info className="w-4 h-4 text-[#FF7900] shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" aria-hidden="true" />
              )}
              <p className={`text-xs sm:text-sm font-semibold ${headerColor}`}>
                {isCritical
                  ? 'Outside Approved Limits'
                  : isCaution
                    ? 'Approaching Envelope Limits'
                    : 'Within Approved Limits'}
              </p>
              {isCritical && (
                <span className="text-[11px] font-mono text-[#B91C1C]/80 hidden sm:inline">
                  ({result.warnings.length} {result.warnings.length === 1 ? 'warning' : 'warnings'})
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 text-xs font-mono text-[#64748B] whitespace-nowrap shrink-0">
              <span>
                TOW{' '}
                <strong className={isCritical && result.takeoffWeight > result.maxAllowableWeight ? 'text-[#B91C1C]' : 'text-[#263746]'}>
                  {result.takeoffWeight.toFixed(0)}
                </strong>
                {' / '}
                {result.maxAllowableWeight.toLocaleString()} lbs
              </span>
              <span>
                CG{' '}
                <strong className={isCritical ? 'text-[#B91C1C]' : 'text-[#263746]'}>
                  +{result.takeoffCg.toFixed(2)}&quot;
                </strong>
              </span>
            </div>
          </div>

          <div
            className={`divide-y ${
              isCritical
                ? 'border-t border-[#F2CCCC] divide-[#F5DFDF]'
                : isCaution
                  ? 'border-t border-[#FBD3AE] divide-[#FDE6CE]'
                  : 'border-t border-[#CCE8D5] divide-[#DCF0E2]'
            }`}
          >
            {result.warnings.map((w) => (
              <div
                key={w.code + w.detail}
                className="px-4 py-2 flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-3 text-xs"
              >
                <span
                  className={`font-mono font-semibold shrink-0 sm:min-w-[190px] ${
                    w.severity === 'critical'
                      ? 'text-[#B91C1C]'
                      : w.severity === 'caution'
                        ? 'text-[#C25700]'
                        : 'text-[#166534]'
                  }`}
                >
                  {w.label}
                </span>
                <span className={w.severity === 'critical' ? 'text-[#7F1D1D]' : 'text-[#475569]'}>
                  {w.detail}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Testing Scenarios Workspace */}
      {showScenarios && (
        <div id="testing-scenarios" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#64748B]">
              Load any preset scenario to verify aft-CG tail-down, forward-CG nose-down, balanced attitude, or MTOW exceedance behavior across the 2D/3D rig and CG envelope.
            </p>
            {onReset && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FF7900] hover:bg-[#E86D00] text-[#FFFFFF] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset Loading
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {SCENARIO_PRESETS.map((preset, index) => {
              const isActive = activeScenarioId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyScenario(preset)}
                  className={`text-left rounded-lg border p-4 transition-colors cursor-pointer flex flex-col gap-1.5 ${
                    isActive
                      ? 'bg-[#FFF1E3] border-[#FF7900]'
                      : 'bg-[#F7F9FC] border-[#E9EDF0] hover:border-[#FFA64D] hover:bg-[#FFFFFF]'
                  }`}
                >
                  <span className="text-[11px] font-mono font-semibold text-[#FF7900]">
                    Scenario 0{index + 1}
                  </span>
                  <p className="text-xs sm:text-sm font-semibold text-[#263746]">
                    {preset.shortLabel}
                  </p>
                  <p className="text-[11px] text-[#64748B] leading-relaxed">
                    {preset.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
