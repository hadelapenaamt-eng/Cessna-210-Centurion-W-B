import React, { useState } from 'react';
import { AircraftSpecs, WeightBalanceResult } from '../data/cessna210Specs';

export interface CgHistoryPoint {
  cg: number;
  weight: number;
}

interface CgEnvelopeChartProps {
  result: WeightBalanceResult;
  specs: AircraftSpecs;
  history: CgHistoryPoint[];
}

const CHART_W = 640;
const CHART_H = 380;
const PAD = { top: 28, right: 28, bottom: 48, left: 66 };
const PLOT_W = CHART_W - PAD.left - PAD.right;
const PLOT_H = CHART_H - PAD.top - PAD.bottom;

const MIN_CG = 32.0;
const MAX_CG = 50.0;
const MIN_WT = 1600;
const MAX_WT = 3250;

function mapX(cg: number): number {
  const clamped = Math.max(MIN_CG, Math.min(MAX_CG, cg));
  return PAD.left + ((clamped - MIN_CG) / (MAX_CG - MIN_CG)) * PLOT_W;
}

function mapY(weight: number): number {
  const clamped = Math.max(MIN_WT, Math.min(MAX_WT, weight));
  return PAD.top + (1 - (clamped - MIN_WT) / (MAX_WT - MIN_WT)) * PLOT_H;
}

export const CgEnvelopeChart: React.FC<CgEnvelopeChartProps> = ({
  result,
  specs,
  history,
}) => {
  const [hoverInfo, setHoverInfo] = useState<{ cg: number; weight: number } | null>(null);

  // Approved TCDS 3A21 Envelope Polygon
  const envPoints = [
    [specs.cgFwdAt2550, MIN_WT],
    [specs.cgFwdAt2550, 2550],
    [specs.cgFwdAt2900, specs.maxTakeoffWeight],
    [specs.cgAftLimit, specs.maxTakeoffWeight],
    [specs.cgAftLimit, MIN_WT],
  ]
    .map(([cg, wt]) => `${mapX(cg)},${mapY(wt)}`)
    .join(' ');

  // Inner "comfortable green" core (0.5" inside CG limits, 50 lbs below MTOW)
  const corePoints = [
    [specs.cgFwdAt2550 + 0.5, MIN_WT],
    [specs.cgFwdAt2550 + 0.5, 2550],
    [specs.cgFwdAt2900 + 0.5, specs.maxTakeoffWeight - 50],
    [specs.cgAftLimit - 0.5, specs.maxTakeoffWeight - 50],
    [specs.cgAftLimit - 0.5, MIN_WT],
  ]
    .map(([cg, wt]) => `${mapX(cg)},${mapY(wt)}`)
    .join(' ');

  const statusColor =
    result.envelopeStatus === 'OUTSIDE_LIMITS'
      ? '#DC2626'
      : result.envelopeStatus === 'APPROACHING_LIMITS'
        ? '#FF7900'
        : '#16A34A';

  const toX = mapX(result.takeoffCg);
  const toY = mapY(result.takeoffWeight);
  const zfwX = mapX(result.zeroFuelCg);
  const zfwY = mapY(result.zeroFuelWeight);
  const ldgX = mapX(result.landingCg);
  const ldgY = mapY(result.landingWeight);

  const cgTicks = [32, 34, 36, 38, 40, 42, 44, 46, 48, 50];
  const wtTicks = [1600, 1800, 2000, 2200, 2400, 2600, 2800, 2900, 3000, 3200];

  const trailPoints = history
    .map((pt) => `${mapX(pt.cg)},${mapY(pt.weight)}`)
    .join(' ');

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * CHART_W;
    const svgY = ((e.clientY - rect.top) / rect.height) * CHART_H;
    if (
      svgX >= PAD.left &&
      svgX <= CHART_W - PAD.right &&
      svgY >= PAD.top &&
      svgY <= CHART_H - PAD.bottom
    ) {
      const cg = MIN_CG + ((svgX - PAD.left) / PLOT_W) * (MAX_CG - MIN_CG);
      const weight = MAX_WT - ((svgY - PAD.top) / PLOT_H) * (MAX_WT - MIN_WT);
      setHoverInfo({ cg, weight });
    } else {
      setHoverInfo(null);
    }
  };

  const isCritical = result.envelopeStatus === 'OUTSIDE_LIMITS';
  const isCaution = result.envelopeStatus === 'APPROACHING_LIMITS';

  return (
    <div id="cg-envelope" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Main Large CG Envelope Graph Stage */}
      <div className="lg:col-span-8 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-xs text-[#64748B]">
            Normal Category · Gear Extended · +{specs.cgFwdAt2550.toFixed(1)}&quot; to +{specs.cgAftLimit.toFixed(1)}&quot; (≤2,550 lbs) / +{specs.cgFwdAt2900.toFixed(1)}&quot; to +{specs.cgAftLimit.toFixed(1)}&quot; ({specs.maxTakeoffWeight.toLocaleString()} lbs)
          </p>

          <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-[#64748B]">
            <span><strong className="text-emerald-700">●</strong> Approved</span>
            <span><strong className="text-[#FF7900]">●</strong> Caution</span>
            <span><strong className="text-red-600">●</strong> Exceeded</span>
          </div>
        </div>

        <div className="relative bg-[#FFFFFF] border border-[#E9EDF0] rounded-lg p-3">
        <svg
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          className="w-full h-auto block"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverInfo(null)}
          role="img"
          aria-label="Center of Gravity Envelope Graph for 1960 Cessna 210"
        >
          {/* Plot Background */}
          <rect
            x={PAD.left}
            y={PAD.top}
            width={PLOT_W}
            height={PLOT_H}
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="1"
          />

          {/* Grid Lines */}
          {cgTicks.map((cg) => (
            <g key={`cg-${cg}`}>
              <line
                x1={mapX(cg)}
                y1={PAD.top}
                x2={mapX(cg)}
                y2={CHART_H - PAD.bottom}
                stroke="#E2E8F0"
                strokeWidth={cg % 2 === 0 ? 1 : 0.6}
              />
              <text
                x={mapX(cg)}
                y={CHART_H - PAD.bottom + 18}
                textAnchor="middle"
                fill="#64748B"
                fontSize="10.5"
                fontFamily="JetBrains Mono, monospace"
              >
                +{cg}&quot;
              </text>
            </g>
          ))}

          {wtTicks.map((wt) => (
            <g key={`wt-${wt}`}>
              <line
                x1={PAD.left}
                y1={mapY(wt)}
                x2={CHART_W - PAD.right}
                y2={mapY(wt)}
                stroke={wt === specs.maxTakeoffWeight ? '#DC2626' : '#E2E8F0'}
                strokeWidth={wt === specs.maxTakeoffWeight ? 1.5 : 1}
                strokeDasharray={wt === specs.maxTakeoffWeight ? '5 3' : undefined}
              />
              <text
                x={PAD.left - 8}
                y={mapY(wt) + 3.5}
                textAnchor="end"
                fill={wt === specs.maxTakeoffWeight ? '#DC2626' : '#64748B'}
                fontWeight={wt === specs.maxTakeoffWeight ? '700' : '400'}
                fontSize="10.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {wt.toLocaleString()}
              </text>
            </g>
          ))}

          {/* Envelope Outer Boundary (Approaching / Caution border band) */}
          <polygon
            points={envPoints}
            fill="rgba(255, 166, 77, 0.22)"
            stroke="#FF7900"
            strokeWidth="2"
          />

          {/* Approved Nominal Core */}
          <polygon
            points={corePoints}
            fill="rgba(22, 163, 74, 0.14)"
            stroke="#16A34A"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />

          {/* MTOW Label */}
          <text
            x={PAD.left + 8}
            y={mapY(specs.maxTakeoffWeight) - 6}
            fill="#DC2626"
            fontSize="10"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
          >
            MAX TAKEOFF WEIGHT: {specs.maxTakeoffWeight.toLocaleString()} LBS
          </text>

          {/* Forward & Aft Limit Labels */}
          <text
            x={mapX(specs.cgFwdAt2550) + 5}
            y={mapY(2050)}
            fill="#D97706"
            fontSize="9.5"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
            transform={`rotate(-90, ${mapX(specs.cgFwdAt2550) + 5}, ${mapY(2050)})`}
          >
            FWD LIMIT (+{specs.cgFwdAt2550.toFixed(1)}&quot;)
          </text>
          <text
            x={mapX(specs.cgAftLimit) - 6}
            y={mapY(2150)}
            fill="#D97706"
            fontSize="9.5"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
            transform={`rotate(-90, ${mapX(specs.cgAftLimit) - 6}, ${mapY(2150)})`}
          >
            AFT LIMIT (+{specs.cgAftLimit.toFixed(1)}&quot;)
          </text>

          {/* CG Movement History Trail */}
          {history.length > 1 && (
            <polyline
              points={trailPoints}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          )}

          {/* Fuel Burn Vector: Takeoff -> Landing -> Zero Fuel */}
          <line
            x1={toX}
            y1={toY}
            x2={zfwX}
            y2={zfwY}
            stroke="#0284C7"
            strokeWidth="1.6"
            strokeDasharray="4 2"
          />

          {/* Zero Fuel Weight Marker */}
          <polygon
            points={`${zfwX},${zfwY - 6} ${zfwX + 6},${zfwY} ${zfwX},${zfwY + 6} ${zfwX - 6},${zfwY}`}
            fill="#FFFFFF"
            stroke="#0284C7"
            strokeWidth="2"
          />
          <text
            x={zfwX + 9}
            y={zfwY + 4}
            fill="#0284C7"
            fontSize="10"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
          >
            ZFW
          </text>

          {/* Landing Weight Marker */}
          {Math.abs(result.landingWeight - result.takeoffWeight) > 1 && (
            <g>
              <polygon
                points={`${ldgX},${ldgY - 5} ${ldgX + 5},${ldgY + 4} ${ldgX - 5},${ldgY + 4}`}
                fill="#EAB308"
                stroke="#263746"
                strokeWidth="1"
              />
              <text
                x={ldgX + 9}
                y={ldgY + 3}
                fill="#A16207"
                fontSize="10"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
              >
                LDG
              </text>
            </g>
          )}

          {/* Active Crosshairs for Current Takeoff CG & Weight */}
          <line
            x1={toX}
            y1={PAD.top}
            x2={toX}
            y2={CHART_H - PAD.bottom}
            stroke={statusColor}
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.65"
          />
          <line
            x1={PAD.left}
            y1={toY}
            x2={CHART_W - PAD.right}
            y2={toY}
            stroke={statusColor}
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.65"
          />

          {/* Current Takeoff CG Dot */}
          <circle cx={toX} cy={toY} r="10" fill={statusColor} opacity="0.2" />
          <circle
            cx={toX}
            cy={toY}
            r="5.5"
            fill={statusColor}
            stroke="#FFFFFF"
            strokeWidth="1.8"
          />
          <text
            x={toX > CHART_W - 150 ? toX - 10 : toX + 10}
            y={toY - 8}
            textAnchor={toX > CHART_W - 150 ? 'end' : 'start'}
            fill="#263746"
            fontSize="10.5"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
          >
            TOW: {result.takeoffWeight.toFixed(0)} lb @ +{result.takeoffCg.toFixed(2)}&quot;
          </text>

          {/* Axis Titles */}
          <text
            x={PAD.left + PLOT_W / 2}
            y={CHART_H - 10}
            textAnchor="middle"
            fill="#263746"
            fontSize="11"
            fontWeight="600"
          >
            Center of Gravity Location (Inches Aft of Firewall Datum)
          </text>
          <text
            x="18"
            y={PAD.top + PLOT_H / 2}
            textAnchor="middle"
            fill="#263746"
            fontSize="11"
            fontWeight="600"
            transform={`rotate(-90, 18, ${PAD.top + PLOT_H / 2})`}
          >
            Total Aircraft Weight (lbs)
          </text>
        </svg>

        {hoverInfo && (
          <div className="absolute top-4 right-4 bg-[#FFFFFF] border border-[#E9EDF0] rounded-md px-2.5 py-1 text-[11px] font-mono text-[#263746] pointer-events-none">
            Cursor: {hoverInfo.weight.toFixed(0)} lbs · CG +{hoverInfo.cg.toFixed(2)}&quot;
          </div>
        )}
      </div>
      </div>

      {/* Right Column: Limits, Position & Live Warnings Readout */}
      <div className="lg:col-span-4 space-y-5">
        <div className="space-y-2 pb-4 border-b border-[#E9EDF0]">
          <p className="text-[11px] font-medium text-[#64748B]">Envelope Determination</p>
          <p
            className={`text-lg font-semibold ${
              isCritical ? 'text-red-600' : isCaution ? 'text-[#FF7900]' : 'text-emerald-700'
            }`}
          >
            {isCritical
              ? 'Outside Approved Limits'
              : isCaution
                ? 'Approaching Envelope Limits'
                : 'Within Approved Limits'}
          </p>
          <div className="space-y-1.5 pt-1">
            {result.warnings.map((w) => (
              <p
                key={w.code + w.detail}
                className={`text-xs leading-relaxed ${
                  w.severity === 'critical'
                    ? 'text-red-700'
                    : w.severity === 'caution'
                      ? 'text-[#C25700]'
                      : 'text-[#64748B]'
                }`}
              >
                <strong className="font-mono">{w.label}:</strong> {w.detail}
              </p>
            ))}
          </div>
        </div>

        <dl className="divide-y divide-[#E9EDF0] text-xs">
          <div className="py-2.5 flex justify-between items-baseline">
            <dt className="text-[#64748B]">Forward CG Limit (at TOW)</dt>
            <dd className="font-mono font-semibold text-[#263746]">+{result.forwardCgLimit.toFixed(2)} in.</dd>
          </div>
          <div className="py-2.5 flex justify-between items-baseline">
            <dt className="text-[#64748B]">Aft CG Limit</dt>
            <dd className="font-mono font-semibold text-[#263746]">+{result.aftCgLimit.toFixed(2)} in.</dd>
          </div>
          <div className="py-2.5 flex justify-between items-baseline">
            <dt className="text-[#64748B]">Current CG Position</dt>
            <dd className="font-mono font-bold text-sm" style={{ color: statusColor }}>
              +{result.takeoffCg.toFixed(2)} in.
            </dd>
          </div>
          <div className="py-2.5 flex justify-between items-baseline">
            <dt className="text-[#64748B]">Maximum Weight (MTOW)</dt>
            <dd className="font-mono font-semibold text-[#263746]">
              {specs.maxTakeoffWeight.toLocaleString()} lbs
            </dd>
          </div>
          <div className="py-2.5 flex justify-between items-baseline">
            <dt className="text-[#64748B]">Current Aircraft Weight</dt>
            <dd
              className={`font-mono font-bold text-sm ${
                result.takeoffWeight > specs.maxTakeoffWeight ? 'text-red-600' : 'text-[#263746]'
              }`}
            >
              {result.takeoffWeight.toFixed(0)} lbs
            </dd>
          </div>
        </dl>

        {/* Flight Phase Plot Coordinates */}
        <div className="bg-[#F7F9FC] border border-[#E9EDF0] rounded-lg p-3.5 space-y-2 text-xs">
          <p className="font-semibold text-[#263746]">Flight Phase Coordinates</p>
          <div className="flex justify-between font-mono">
            <span className="text-[#64748B]">Zero Fuel (ZFW)</span>
            <span className="text-[#0284C7] font-semibold">
              {result.zeroFuelWeight.toFixed(0)} lb @ +{result.zeroFuelCg.toFixed(2)}&quot;
            </span>
          </div>
          <div className="flex justify-between font-mono">
            <span className="text-[#64748B]">Takeoff (TOW)</span>
            <span className="font-semibold" style={{ color: statusColor }}>
              {result.takeoffWeight.toFixed(0)} lb @ +{result.takeoffCg.toFixed(2)}&quot;
            </span>
          </div>
          <div className="flex justify-between font-mono">
            <span className="text-[#64748B]">Landing (LDG)</span>
            <span className="text-[#B45309] font-semibold">
              {result.landingWeight.toFixed(0)} lb @ +{result.landingCg.toFixed(2)}&quot;
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
