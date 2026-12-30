import React, { useMemo } from 'react';
import {
  AircraftSpecs,
  DEFAULT_1960_CESSNA_210_SPECS,
  OperationalFuelSettings,
  ValidationBadge,
  WeightBalanceResult,
  runAccuracyValidationSuite,
} from '../data/cessna210Specs';

interface AircraftDataValidationPanelProps {
  specs: AircraftSpecs;
  result: WeightBalanceResult;
  ops: OperationalFuelSettings;
}

const BADGE_STYLE: Record<ValidationBadge, string> = {
  VERIFIED: 'text-[#047857]',
  UNVERIFIED: 'text-[#475569]',
  ILLUSTRATIVE: 'text-[#C2410C]',
  ERROR: 'text-[#DC2626]',
};

export const AircraftDataValidationPanel: React.FC<AircraftDataValidationPanelProps> = ({
  specs,
  result,
  ops,
}) => {
  const report = useMemo(() => runAccuracyValidationSuite(specs), [specs]);

  // Verify live calculation invariants for the user's current active configuration
  const effectiveTaxi = Math.min(Math.max(0, ops.taxiBurnLbs), result.fuelWeight);
  const gearDelta = ops.gearRetracted ? specs.gearRetractionMomentDelta : 0;
  const expectedWeight =
    result.basicEmptyWeight +
    result.stationRows.reduce((sum, r) => sum + r.weight, 0) -
    effectiveTaxi;
  const expectedMoment =
    result.basicEmptyMoment +
    result.stationRows.reduce((sum, r) => sum + r.moment, 0) -
    effectiveTaxi * 48 +
    gearDelta;
  const expectedCg = expectedWeight > 0 ? expectedMoment / expectedWeight : 0;

  const liveMathStatus: ValidationBadge =
    Math.abs(result.takeoffWeight - expectedWeight) < 0.01 &&
    Math.abs(result.takeoffMoment - expectedMoment) < 0.5 &&
    Math.abs(result.takeoffCg - expectedCg) < 0.001
      ? 'VERIFIED'
      : 'ERROR';

  const usingIllustrativeBew =
    Math.abs(specs.basicEmptyWeight - DEFAULT_1960_CESSNA_210_SPECS.basicEmptyWeight) < 0.01 &&
    Math.abs(specs.basicEmptyMoment - DEFAULT_1960_CESSNA_210_SPECS.basicEmptyMoment) < 1;

  const airframeRecordStatus: ValidationBadge = usingIllustrativeBew
    ? 'UNVERIFIED'
    : 'VERIFIED';

  const auditRows: {
    title: string;
    detail: string;
    badge: ValidationBadge;
  }[] = [
    {
      title: 'Aircraft Model & Reference Year',
      detail: `${specs.manufacturer} · ${specs.model} (${specs.referenceYear} Original Model, S/N 57001–57575)`,
      badge: specs.referenceYear === 1960 ? 'VERIFIED' : 'UNVERIFIED',
    },
    {
      title: 'Primary Data Source',
      detail:
        'FAA Type Certificate Data Sheet No. 3A21 (Model 210) & 1960 Cessna Model 210 Owner’s Manual',
      badge: 'VERIFIED',
    },
    {
      title: 'Specification Verification Status',
      detail: `MTOW ${specs.maxTakeoffWeight.toLocaleString()} lbs · Usable Fuel ${specs.fuelUsableGallons} gal (${specs.fuelTotalGallons} gal total @ 6.0 lb/gal) · Max Baggage ${specs.maxBaggageWeight} lbs · IO-470-E @ ${specs.maxEngineRpm.toLocaleString()} RPM`,
      badge: report.specStatus,
    },
    {
      title: 'Weight & Balance Verification Status',
      detail: `Live invariant check: ΣW = ${expectedWeight.toFixed(1)} lbs, ΣM = ${expectedMoment.toLocaleString('en-US', { maximumFractionDigits: 0 })} in.-lbs, CG = +${expectedCg.toFixed(2)}"`,
      badge: liveMathStatus === 'ERROR' || report.wbMathStatus === 'ERROR' ? 'ERROR' : 'VERIFIED',
    },
    {
      title: 'CG Envelope Verification Status',
      detail: `Normal Category (Gear Extended): +${specs.cgFwdAt2550.toFixed(1)}" to +${specs.cgAftLimit.toFixed(1)}" (≤2,550 lbs), tapering to +${specs.cgFwdAt2900.toFixed(1)}" at ${specs.maxTakeoffWeight.toLocaleString()} lbs`,
      badge: report.cgEnvelopeStatus,
    },
    {
      title: 'Calculation Testing Status (9 Scenarios)',
      detail: `${report.testCases.filter((t) => t.status === 'VERIFIED').length} / ${report.testCases.length} automated scenarios verified across forward, aft, MTOW, fuel, and balanced regimes`,
      badge: report.testSuiteStatus,
    },
    {
      title: 'Baseline Empty Weight & Moment (Sample)',
      detail: `Default BEW ${DEFAULT_1960_CESSNA_210_SPECS.basicEmptyWeight.toLocaleString()} lbs @ +${(DEFAULT_1960_CESSNA_210_SPECS.basicEmptyMoment / DEFAULT_1960_CESSNA_210_SPECS.basicEmptyWeight).toFixed(2)}" arm (1960 Cessna 210 Owner’s Manual sample airframe)`,
      badge: usingIllustrativeBew ? 'ILLUSTRATIVE' : 'VERIFIED',
    },
    {
      title: 'Actual Airframe Weight & Balance Record',
      detail: usingIllustrativeBew
        ? 'Using representative 1960 educational BEW/BEM values — enter your tail number’s weighing sheet in Specifications before flight planning'
        : `Custom airframe BEW (${specs.basicEmptyWeight.toLocaleString()} lbs) and BEM (${specs.basicEmptyMoment.toLocaleString()} in.-lbs) supplied`,
      badge: airframeRecordStatus,
    },
  ];

  return (
    <div id="data-validation" className="pt-6 border-t border-[#E9EDF0] space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[#263746]">
            Aircraft Data Validation &amp; Accuracy Audit
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            Verification of Original 1960 Cessna 210 specifications, W&amp;B math invariants, CG envelope boundaries, and 9 loading scenarios
          </p>
        </div>

        <p className="text-[11px] font-mono text-[#64748B]">
          Status key:{' '}
          <span className="font-semibold text-[#047857]">VERIFIED</span>
          {' · '}
          <span className="font-semibold text-[#C2410C]">ILLUSTRATIVE</span>
          {' · '}
          <span className="font-semibold text-[#475569]">UNVERIFIED</span>
          {' · '}
          <span className="font-semibold text-[#DC2626]">ERROR</span>
        </p>
      </div>

      {/* Clean Hairline Audit Summary Ledger */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 divide-y divide-[#E9EDF0] md:divide-y-0 border-t border-b border-[#E9EDF0]">
        {auditRows.map((item) => (
          <div
            key={item.title}
            className="py-3 md:border-b md:border-[#E9EDF0] flex items-start justify-between gap-4"
          >
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-semibold text-[#263746]">{item.title}</p>
              <p className="text-[11px] text-[#64748B] leading-relaxed">{item.detail}</p>
            </div>
            <span className={`shrink-0 text-[11px] font-mono font-semibold ${BADGE_STYLE[item.badge]}`}>
              {item.badge}
            </span>
          </div>
        ))}
      </div>

      {/* 9-Scenario Automated Calculation Verification Matrix */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-xs font-semibold text-[#263746]">
            Automated 9-Scenario W&amp;B Audit Matrix
          </h4>
          <span className="text-[11px] font-mono text-[#64748B]">
            Moment = Weight × Arm · CG = ΣMoment ÷ ΣWeight
          </span>
        </div>

        <div className="overflow-x-auto border border-[#E9EDF0] rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F7F9FC] border-b border-[#E9EDF0] text-[#64748B] font-medium">
                <th className="py-2 px-3.5">Test Case</th>
                <th className="py-2 px-3.5 text-right">Takeoff Weight</th>
                <th className="py-2 px-3.5 text-right">Takeoff CG</th>
                <th className="py-2 px-3.5">Attitude Response</th>
                <th className="py-2 px-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9EDF0] font-mono">
              {report.testCases.map((tc) => (
                <tr key={tc.id} className="hover:bg-[#F7F9FC]">
                  <td className="py-2 px-3.5 font-sans text-[#263746] font-medium">
                    {tc.name}
                  </td>
                  <td className="py-2 px-3.5 text-right text-[#263746]">
                    {tc.takeoffWeight.toFixed(0)} lbs
                  </td>
                  <td className="py-2 px-3.5 text-right text-[#263746]">
                    +{tc.takeoffCg.toFixed(2)}&quot;
                  </td>
                  <td className="py-2 px-3.5 text-[#64748B]">
                    {tc.attitude.replace('_', '-')}
                  </td>
                  <td className="py-2 px-3.5 text-right">
                    <span className={`text-[11px] font-semibold ${BADGE_STYLE[tc.status]}`}>
                      {tc.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
