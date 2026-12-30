import React from 'react';
import {
  OperationalFuelSettings,
  WeightBalanceResult,
} from '../data/cessna210Specs';

interface WeightBalanceCalculatorProps {
  result: WeightBalanceResult;
  ops: OperationalFuelSettings;
  onChangeOps: (next: OperationalFuelSettings) => void;
}

export const WeightBalanceCalculator: React.FC<WeightBalanceCalculatorProps> = ({
  result,
  ops,
  onChangeOps,
}) => {
  const statusColor =
    result.envelopeStatus === 'OUTSIDE_LIMITS'
      ? 'text-red-600'
      : result.envelopeStatus === 'APPROACHING_LIMITS'
        ? 'text-[#FF7900]'
        : 'text-emerald-700';

  // Primary 9 Live Engineering Analysis metrics (100% bound to calculation engine)
  const coreMetrics: {
    label: string;
    value: string;
    unit: string;
    sub: string;
    emphasis?: 'accent' | 'danger' | 'status';
  }[] = [
    {
      label: 'Total Aircraft Weight',
      value: result.takeoffWeight.toLocaleString('en-US', { maximumFractionDigits: 1 }),
      unit: 'lbs',
      sub: `Max ${result.maxAllowableWeight.toLocaleString()} lbs`,
      emphasis: result.takeoffWeight > result.maxAllowableWeight ? 'danger' : 'accent',
    },
    {
      label: 'Total Moment',
      value: result.takeoffMoment.toLocaleString('en-US', { maximumFractionDigits: 0 }),
      unit: 'in.-lbs',
      sub: 'Σ (Weight × Arm)',
      emphasis: 'accent',
    },
    {
      label: 'Center of Gravity',
      value: `+${result.takeoffCg.toFixed(2)}`,
      unit: 'in.',
      sub: `Limits +${result.forwardCgLimit.toFixed(2)}" to +${result.aftCgLimit.toFixed(1)}"`,
      emphasis: 'status',
    },
    {
      label: 'Basic Empty Weight',
      value: result.basicEmptyWeight.toLocaleString('en-US', { maximumFractionDigits: 1 }),
      unit: 'lbs',
      sub: `Arm +${result.basicEmptyArm.toFixed(2)}"`,
    },
    {
      label: 'Useful Load',
      value: result.usefulLoad.toLocaleString('en-US', { maximumFractionDigits: 1 }),
      unit: 'lbs',
      sub: 'MTOW − BEW',
    },
    {
      label: 'Remaining Useful Load',
      value: `${result.remainingUsefulLoad >= 0 ? '+' : ''}${result.remainingUsefulLoad.toFixed(1)}`,
      unit: 'lbs',
      sub: result.remainingUsefulLoad < 0 ? 'Over maximum weight' : 'Available payload margin',
      emphasis: result.remainingUsefulLoad < 0 ? 'danger' : undefined,
    },
    {
      label: 'Ramp Weight',
      value: result.rampWeight.toLocaleString('en-US', { maximumFractionDigits: 1 }),
      unit: 'lbs',
      sub: `Fuel loaded ${result.fuelWeight.toFixed(0)} lbs (${result.fuelGallons.toFixed(1)} gal)`,
    },
    {
      label: 'Takeoff Weight',
      value: result.takeoffWeight.toLocaleString('en-US', { maximumFractionDigits: 1 }),
      unit: 'lbs',
      sub: `Fuel ${result.takeoffFuelWeight.toFixed(0)} lbs (${(result.takeoffFuelWeight / 6).toFixed(1)} gal)`,
      emphasis: result.takeoffWeight > result.maxAllowableWeight ? 'danger' : undefined,
    },
    {
      label: 'Landing Weight',
      value: result.landingWeight.toLocaleString('en-US', { maximumFractionDigits: 1 }),
      unit: 'lbs',
      sub: `CG +${result.landingCg.toFixed(2)}" · Fuel ${result.landingFuelWeight.toFixed(0)} lbs`,
    },
  ];

  return (
    <div id="calculator" className="space-y-6">
      {/* 9-Metric Open Tabular Engineering Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5 border-t border-b border-[#E9EDF0] py-5">
        {coreMetrics.map((m) => (
          <div key={m.label} className="space-y-1">
            <p className="text-[11px] font-medium text-[#64748B]">{m.label}</p>
            <p
              className={`font-mono text-2xl font-bold tracking-tight ${
                m.emphasis === 'danger'
                  ? 'text-red-600'
                  : m.emphasis === 'accent'
                    ? 'text-[#FF7900]'
                    : m.emphasis === 'status'
                      ? statusColor
                      : 'text-[#263746]'
              }`}
            >
              {m.value}
              <span className="text-xs font-normal text-[#64748B] ml-1.5">{m.unit}</span>
            </p>
            <p className="text-[11px] font-mono text-[#64748B]">{m.sub}</p>
          </div>
        ))}
      </div>

      {/* Live Equation + Fuel Burn Inputs + Station Moment Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Station-by-Station Moment Table */}
        <div className="lg:col-span-8 space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#263746]">
              Station-by-Station Moment Breakdown
            </h3>
            <p className="text-xs font-mono text-[#64748B]">
              CG ={' '}
              <span className="text-[#263746] font-semibold">
                {result.takeoffMoment.toLocaleString('en-US', { maximumFractionDigits: 0 })}
              </span>
              {' ÷ '}
              <span className="text-[#263746] font-semibold">{result.takeoffWeight.toFixed(1)}</span>
              {' = '}
              <span className={`font-bold ${statusColor}`}>+{result.takeoffCg.toFixed(2)}&quot;</span>
            </p>
          </div>

          <div className="overflow-x-auto border border-[#E9EDF0] rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F9FC] border-b border-[#E9EDF0] text-[#64748B] font-medium">
                  <th className="py-2.5 px-3.5">Loading Station</th>
                  <th className="py-2.5 px-3.5 text-right">Weight (lbs)</th>
                  <th className="py-2.5 px-3.5 text-right">Arm (in.)</th>
                  <th className="py-2.5 px-3.5 text-right">Moment (in.-lbs)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9EDF0] font-mono">
                <tr className="bg-[#FFFFFF]">
                  <td className="py-2 px-3.5 font-sans text-[#263746] font-medium">
                    Basic Empty Weight (BEW)
                  </td>
                  <td className="py-2 px-3.5 text-right text-[#263746]">
                    {result.basicEmptyWeight.toFixed(1)}
                  </td>
                  <td className="py-2 px-3.5 text-right text-[#64748B]">
                    +{result.basicEmptyArm.toFixed(2)}
                  </td>
                  <td className="py-2 px-3.5 text-right text-[#263746]">
                    {result.basicEmptyMoment.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </td>
                </tr>

                {result.stationRows.map((row) => (
                  <tr
                    key={row.id}
                    className={row.limitExceeded ? 'bg-[#FEF2F2]' : 'hover:bg-[#F7F9FC]'}
                  >
                    <td className="py-2 px-3.5 font-sans text-[#263746]">
                      {row.label}
                      {row.gallons !== undefined && (
                        <span className="ml-1.5 text-[11px] font-mono text-[#64748B]">
                          ({row.gallons.toFixed(1)} gal)
                        </span>
                      )}
                    </td>
                    <td
                      className={`py-2 px-3.5 text-right ${
                        row.limitExceeded ? 'text-red-600 font-semibold' : 'text-[#263746]'
                      }`}
                    >
                      {row.weight.toFixed(1)}
                    </td>
                    <td className="py-2 px-3.5 text-right text-[#64748B]">
                      +{row.arm.toFixed(1)}
                    </td>
                    <td className="py-2 px-3.5 text-right text-[#263746]">
                      {row.moment.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </td>
                  </tr>
                ))}

                {ops.taxiBurnLbs > 0 && (
                  <tr className="text-[#C25700] bg-[#FFF1E3]/60">
                    <td className="py-2 px-3.5 font-sans">Less Taxi / Run-Up Fuel Burn</td>
                    <td className="py-2 px-3.5 text-right">
                      -{Math.min(ops.taxiBurnLbs, result.fuelWeight).toFixed(1)}
                    </td>
                    <td className="py-2 px-3.5 text-right">+48.0</td>
                    <td className="py-2 px-3.5 text-right">
                      -{(Math.min(ops.taxiBurnLbs, result.fuelWeight) * 48).toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </td>
                  </tr>
                )}

                {ops.gearRetracted && (
                  <tr className="text-[#C25700] bg-[#FFF1E3]/60">
                    <td className="py-2 px-3.5 font-sans">Landing Gear Retraction Delta (TCDS 3A21)</td>
                    <td className="py-2 px-3.5 text-right">0.0</td>
                    <td className="py-2 px-3.5 text-right">—</td>
                    <td className="py-2 px-3.5 text-right">+2,456</td>
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr className="bg-[#F7F9FC] border-t border-[#CBD5E1] font-mono font-semibold">
                  <td className="py-2.5 px-3.5 font-sans text-[#263746]">
                    Total Loaded Condition (Takeoff)
                  </td>
                  <td
                    className={`py-2.5 px-3.5 text-right ${
                      result.takeoffWeight > result.maxAllowableWeight ? 'text-red-600' : 'text-[#FF7900]'
                    }`}
                  >
                    {result.takeoffWeight.toFixed(1)}
                  </td>
                  <td className={`py-2.5 px-3.5 text-right ${statusColor}`}>
                    +{result.takeoffCg.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3.5 text-right text-[#263746]">
                    {result.takeoffMoment.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Right: Operational Fuel Burn Inputs & Payload Breakdown */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#F7F9FC] border border-[#E9EDF0] rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold text-[#263746]">Fuel Burn Parameters</h3>
            <div>
              <label className="block text-[11px] text-[#64748B] mb-1" htmlFor="taxi-burn-input">
                Taxi / Run-Up Fuel Burn (lbs)
              </label>
              <input
                id="taxi-burn-input"
                type="number"
                min={0}
                max={36}
                step={1}
                value={ops.taxiBurnLbs}
                onChange={(e) =>
                  onChangeOps({
                    ...ops,
                    taxiBurnLbs: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full bg-[#FFFFFF] border border-[#CBD5E1] focus:border-[#FF7900] focus:outline-none rounded-md px-3 py-1.5 text-sm font-mono text-[#263746]"
              />
            </div>

            <div>
              <label className="block text-[11px] text-[#64748B] mb-1" htmlFor="trip-burn-input">
                Estimated Trip Fuel Burn (lbs)
              </label>
              <input
                id="trip-burn-input"
                type="number"
                min={0}
                max={330}
                step={6}
                value={ops.tripBurnLbs}
                onChange={(e) =>
                  onChangeOps({
                    ...ops,
                    tripBurnLbs: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full bg-[#FFFFFF] border border-[#CBD5E1] focus:border-[#FF7900] focus:outline-none rounded-md px-3 py-1.5 text-sm font-mono text-[#263746]"
              />
            </div>

            <div className="pt-2 border-t border-[#E9EDF0] space-y-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="font-sans text-[#64748B]">Pilot</span>
                <span className="text-[#263746]">{result.pilotWeight.toFixed(1)} lbs</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-[#64748B]">Passengers</span>
                <span className="text-[#263746]">{result.passengerWeight.toFixed(1)} lbs</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-[#64748B]">Baggage</span>
                <span className="text-[#263746]">{result.baggageWeight.toFixed(1)} lbs</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-[#64748B]">Zero Fuel Weight</span>
                <span className="text-[#263746]">
                  {result.zeroFuelWeight.toFixed(1)} lbs @ +{result.zeroFuelCg.toFixed(2)}&quot;
                </span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-[#E9EDF0] font-semibold">
                <span className="font-sans text-[#263746]">Total Payload (excl. fuel)</span>
                <span className="text-[#FF7900]">{result.totalPayload.toFixed(1)} lbs</span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[#64748B] leading-relaxed">
            Use the Landing Gear button in the Aircraft Control Strip above to include or exclude the TCDS No. 3A21 +2,456 in.-lbs gear retraction moment delta.
          </p>
        </div>
      </div>
    </div>
  );
};
