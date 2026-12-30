import React from 'react';
import { RotateCcw } from 'lucide-react';
import {
  AircraftSpecs,
  DEFAULT_1960_CESSNA_210_SPECS,
} from '../data/cessna210Specs';

interface AircraftSpecsPanelProps {
  specs: AircraftSpecs;
  onChangeSpecs: (next: AircraftSpecs) => void;
}

export const AircraftSpecsPanel: React.FC<AircraftSpecsPanelProps> = ({
  specs,
  onChangeSpecs,
}) => {
  const bewArm = specs.basicEmptyWeight > 0 ? specs.basicEmptyMoment / specs.basicEmptyWeight : 0;

  const specRows: { label: string; value: string; note: string }[] = [
    {
      label: 'Aircraft Model & Variant',
      value: `${specs.model} (${specs.variant})`,
      note: `Reference Year ${specs.referenceYear} · S/N ${specs.serialRange}`,
    },
    {
      label: 'Powerplant & Rating',
      value: specs.engine,
      note: `${specs.propeller}`,
    },
    {
      label: 'Airframe Configuration',
      value: specs.configuration,
      note: `Span ${specs.wingspanFtIn} · Length ${specs.lengthFtIn} · Height ${specs.heightFtIn}`,
    },
    {
      label: 'Maximum Takeoff Weight',
      value: `${specs.maxTakeoffWeight.toLocaleString()} lbs`,
      note: `${specs.tcdsNumber} Normal Category`,
    },
    {
      label: 'CG Envelope Limits (Gear Down)',
      value: `Fwd +${specs.cgFwdAt2550}" (≤2,550 lb) to +${specs.cgFwdAt2900}" (${specs.maxTakeoffWeight.toLocaleString()} lb)`,
      note: `Aft Limit +${specs.cgAftLimit.toFixed(1)}" aft of datum`,
    },
    {
      label: 'Wing Fuel Capacity',
      value: `${specs.fuelUsableGallons.toFixed(1)} gal usable (${specs.fuelTotalGallons.toFixed(1)} gal total)`,
      note: `${(specs.fuelUsableGallons * specs.fuelWeightPerGallon).toFixed(0)} lbs usable @ +48.0" (${specs.fuelWeightPerGallon.toFixed(1)} lb/gal)`,
    },
    {
      label: 'Baggage Compartment Limit',
      value: `${specs.maxBaggageWeight} lbs max`,
      note: 'Station +95.0 in. aft of firewall datum',
    },
    {
      label: 'Oil & Gear Moment Reference',
      value: '12 qt Oil @ −19.4" (included in BEW)',
      note: `Landing gear retraction delta: +${specs.gearRetractionMomentDelta.toLocaleString()} in.-lbs`,
    },
  ];

  return (
    <div id="aircraft-specs" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Editable Airframe Record */}
      <div className="lg:col-span-5 bg-[#F7F9FC] border border-[#E9EDF0] rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#263746]">
              Airframe Weight &amp; Balance Record
            </h3>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              Editable identity and empty-weight baseline. Default BEW/BEM reflects 1960 Owner&apos;s Manual sample airframe (illustrative).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[11px] font-medium text-[#64748B] mb-1" htmlFor="reg-input">
              Aircraft Registration
            </label>
            <input
              id="reg-input"
              type="text"
              maxLength={10}
              value={specs.registration}
              onChange={(e) =>
                onChangeSpecs({ ...specs, registration: e.target.value.toUpperCase() })
              }
              className="w-full bg-[#FFFFFF] border border-[#CBD5E1] focus:border-[#FF7900] focus:outline-none rounded-md px-3 py-2 text-sm font-mono font-semibold text-[#263746]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#64748B] mb-1" htmlFor="sn-input">
              Serial Number (57001–57575)
            </label>
            <input
              id="sn-input"
              type="text"
              maxLength={12}
              value={specs.serialNumber}
              onChange={(e) => onChangeSpecs({ ...specs, serialNumber: e.target.value })}
              className="w-full bg-[#FFFFFF] border border-[#CBD5E1] focus:border-[#FF7900] focus:outline-none rounded-md px-3 py-2 text-sm font-mono font-semibold text-[#263746]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#64748B] mb-1" htmlFor="bew-input">
              Basic Empty Weight (lbs)
            </label>
            <input
              id="bew-input"
              type="number"
              min={1200}
              max={2400}
              step={1}
              value={specs.basicEmptyWeight}
              onChange={(e) => {
                const nextW = Math.max(1200, Math.min(2500, Number(e.target.value) || 1839));
                onChangeSpecs({ ...specs, basicEmptyWeight: nextW });
              }}
              className="w-full bg-[#FFFFFF] border border-[#CBD5E1] focus:border-[#FF7900] focus:outline-none rounded-md px-3 py-2 text-sm font-mono font-semibold text-[#263746]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#64748B] mb-1" htmlFor="bew-moment-input">
              Basic Empty Moment (Arm +{bewArm.toFixed(2)}&quot;)
            </label>
            <input
              id="bew-moment-input"
              type="number"
              min={40000}
              max={110000}
              step={50}
              value={specs.basicEmptyMoment}
              onChange={(e) => {
                const nextM = Math.max(30000, Math.min(120000, Number(e.target.value) || 65914));
                onChangeSpecs({ ...specs, basicEmptyMoment: nextM });
              }}
              className="w-full bg-[#FFFFFF] border border-[#CBD5E1] focus:border-[#FF7900] focus:outline-none rounded-md px-3 py-2 text-sm font-mono font-semibold text-[#263746]"
            />
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-3">
          <p className="text-[11px] font-mono text-[#64748B]">
            Datum: {specs.datumReference}
          </p>
          <button
            type="button"
            onClick={() => onChangeSpecs({ ...DEFAULT_1960_CESSNA_210_SPECS })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FFFFFF] hover:bg-[#FFF1E3] text-[#263746] border border-[#E9EDF0] hover:border-[#FFA64D] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#FF7900]" aria-hidden="true" />
            Restore 1960 Baseline
          </button>
        </div>
      </div>

      {/* Right: Technical Specification Ledger */}
      <div className="lg:col-span-7">
        <div className="divide-y divide-[#E9EDF0] border-t border-b border-[#E9EDF0]">
          {specRows.map((row) => (
            <div
              key={row.label}
              className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline"
            >
              <dt className="sm:col-span-4 text-xs font-medium text-[#64748B]">
                {row.label}
              </dt>
              <dd className="sm:col-span-8">
                <p className="text-xs sm:text-sm font-semibold text-[#263746] font-mono">
                  {row.value}
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">{row.note}</p>
              </dd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
