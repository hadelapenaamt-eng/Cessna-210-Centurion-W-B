import React, { useMemo, useState } from 'react';
import {
  AircraftSpecs,
  DEFAULT_1960_CESSNA_210_SPECS,
  INITIAL_STATION_WEIGHTS,
  OperationalFuelSettings,
  SCENARIO_PRESETS,
  ScenarioPreset,
  StationId,
  StationWeights,
  calculateWeightAndBalance,
} from './data/cessna210Specs';
import { CameraPreset, Cessna3DViewer, EngineState } from './components/Cessna3DViewer';
import { AircraftControlStrip, WorkspaceViewMode } from './components/AircraftControlStrip';
import { AircraftSideView2D } from './components/AircraftSideView2D';
import { CgEnvelopeChart, CgHistoryPoint } from './components/CgEnvelopeChart';
import { WeightLoadingPanel } from './components/WeightLoadingPanel';
import { WeightBalanceCalculator } from './components/WeightBalanceCalculator';
import { AircraftSpecsPanel } from './components/AircraftSpecsPanel';
import { AircraftDataValidationPanel } from './components/AircraftDataValidationPanel';
import { StatusAndScenarios } from './components/StatusAndScenarios';

interface SectionHeaderProps {
  index: string;
  title: string;
  subtitle: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ index, title, subtitle }) => (
  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#E9EDF0]">
    <div className="flex items-baseline gap-3">
      <span className="text-xs font-mono font-bold text-[#FF7900]">{index}</span>
      <h2 className="text-lg sm:text-xl font-display font-semibold tracking-tight text-[#263746]">
        {title}
      </h2>
    </div>
    <p className="text-xs text-[#64748B]">{subtitle}</p>
  </div>
);

export default function App() {
  const [specs, setSpecs] = useState<AircraftSpecs>({ ...DEFAULT_1960_CESSNA_210_SPECS });
  const [weights, setWeights] = useState<StationWeights>({ ...INITIAL_STATION_WEIGHTS });
  const [ops, setOps] = useState<OperationalFuelSettings>({
    taxiBurnLbs: 0,
    tripBurnLbs: 90,
    gearRetracted: false,
  });
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(
    SCENARIO_PRESETS[0].id
  );
  const [history, setHistory] = useState<CgHistoryPoint[]>([]);

  // Unified workspace & control-strip state (zero duplicate controls)
  const [viewMode, setViewMode] = useState<WorkspaceViewMode>('split');
  const [activePreset, setActivePreset] = useState<CameraPreset>('threeQuarter');
  const [cameraCommandSeq, setCameraCommandSeq] = useState<number>(0);
  const [showLoadMarkers, setShowLoadMarkers] = useState<boolean>(true);
  const [engineState, setEngineState] = useState<EngineState>('OFF');
  const [engineCommandSeq, setEngineCommandSeq] = useState<number>(0);
  const [targetRpm, setTargetRpm] = useState<number>(1200);
  const [displayRpm, setDisplayRpm] = useState<number>(0);

  const result = useMemo(
    () => calculateWeightAndBalance(weights, specs, ops),
    [weights, specs, ops]
  );

  const recordHistoryPoint = (nextWeights: StationWeights, nextOps = ops, nextSpecs = specs) => {
    const nextRes = calculateWeightAndBalance(nextWeights, nextSpecs, nextOps);
    setHistory((prev) => {
      const last = prev[prev.length - 1];
      if (
        last &&
        Math.abs(last.cg - nextRes.takeoffCg) < 0.05 &&
        Math.abs(last.weight - nextRes.takeoffWeight) < 2
      ) {
        return prev;
      }
      const next = [...prev, { cg: nextRes.takeoffCg, weight: nextRes.takeoffWeight }];
      return next.slice(-14);
    });
  };

  const handleUpdateStation = (id: StationId, valueLbs: number) => {
    const clamped = Math.max(0, Math.min(600, valueLbs));
    setActiveScenarioId(null);
    setWeights((prev) => {
      const next = { ...prev, [id]: clamped };
      recordHistoryPoint(next);
      return next;
    });
  };

  const handleAddStationWeight = (id: StationId, deltaLbs: number) => {
    setActiveScenarioId(null);
    setWeights((prev) => {
      const nextVal = Math.max(0, Math.min(600, (prev[id] || 0) + deltaLbs));
      const next = { ...prev, [id]: nextVal };
      recordHistoryPoint(next);
      return next;
    });
  };

  const handleApplyScenario = (preset: ScenarioPreset) => {
    setActiveScenarioId(preset.id);
    const nextWeights = { ...preset.weights };
    const nextOps = { ...ops, gearRetracted: false, taxiBurnLbs: 0 };
    setOps(nextOps);
    setWeights(nextWeights);
    recordHistoryPoint(nextWeights, nextOps, specs);
  };

  const handleReset = () => {
    setSpecs({ ...DEFAULT_1960_CESSNA_210_SPECS });
    const balanced = SCENARIO_PRESETS[0];
    setActiveScenarioId(balanced.id);
    const nextWeights = { ...balanced.weights };
    const nextOps: OperationalFuelSettings = {
      taxiBurnLbs: 0,
      tripBurnLbs: 90,
      gearRetracted: false,
    };
    setOps(nextOps);
    setWeights(nextWeights);
    setHistory([]);
  };

  const handleEngineCommand = (cmd: EngineState) => {
    setEngineState(cmd);
    setEngineCommandSeq((seq) => seq + 1);
    if (cmd === 'OFF') {
      setDisplayRpm(0);
    } else if (cmd === 'STARTING' && targetRpm < specs.idleEngineRpm) {
      setTargetRpm(specs.idleEngineRpm);
    }
  };

  const handleRpmChange = (rpmVal: number) => {
    const clamped = Math.max(600, Math.min(specs.maxEngineRpm, rpmVal));
    setTargetRpm(clamped);
    if (engineState === 'OFF') {
      setEngineState('RUNNING');
      setEngineCommandSeq((seq) => seq + 1);
    }
  };

  const handleSelectCameraPreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    setCameraCommandSeq((seq) => seq + 1);
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#263746] flex flex-col overflow-x-clip">
      {/* Clean Neutral Engineering Header */}
      <header className="sticky top-0 z-30 bg-[#FFFFFF]/95 border-b border-[#E9EDF0] px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-6">
          <a href="#top" className="min-w-0 shrink-0">
            <h1 className="text-base sm:text-lg font-display font-bold tracking-tight text-[#263746] leading-tight whitespace-nowrap">
              Aircraft Weight &amp; Balance Simulator
            </h1>
            <p className="text-xs text-[#64748B] leading-tight whitespace-nowrap">
              Original 1960 Cessna 210 Centurion
            </p>
          </a>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#64748B]">
            <a href="#aircraft-workspace" className="hover:text-[#FF7900] transition-colors whitespace-nowrap shrink-0">
              Workspace
            </a>
            <a href="#loading-workspace" className="hover:text-[#FF7900] transition-colors whitespace-nowrap shrink-0">
              Loading
            </a>
            <a href="#engineering-analysis" className="hover:text-[#FF7900] transition-colors whitespace-nowrap shrink-0">
              Analysis
            </a>
            <a href="#cg-analysis" className="hover:text-[#FF7900] transition-colors whitespace-nowrap shrink-0">
              Envelope
            </a>
            <a href="#specifications" className="hover:text-[#FF7900] transition-colors whitespace-nowrap shrink-0">
              Specs
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 text-xs font-semibold text-[#FFFFFF] bg-[#FF7900] hover:bg-[#E86D00] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset Load
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-8">
        {/* Compact Reference Strip & Warning Panel */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 text-xs">
            <p className="font-mono text-[#64748B]">
              Continental IO-470-E · FAA TCDS No. 3A21 · Registration{' '}
              <span className="font-semibold text-[#263746]">{specs.registration}</span>
            </p>

            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 font-mono">
              <span>
                <span className="text-[#64748B] font-sans mr-1">TOW</span>
                <strong className={result.takeoffWeight > result.maxAllowableWeight ? 'text-red-600' : 'text-[#263746]'}>
                  {result.takeoffWeight.toFixed(0)} / {result.maxAllowableWeight.toLocaleString()} lbs
                </strong>
              </span>
              <span>
                <span className="text-[#64748B] font-sans mr-1">CG</span>
                <strong
                  className={
                    result.envelopeStatus === 'OUTSIDE_LIMITS'
                      ? 'text-red-600'
                      : result.envelopeStatus === 'APPROACHING_LIMITS'
                        ? 'text-[#FF7900]'
                        : 'text-[#166534]'
                  }
                >
                  +{result.takeoffCg.toFixed(2)}&quot;
                </strong>
              </span>
              <span>
                <span className="text-[#64748B] font-sans mr-1">Rem. Load</span>
                <strong className={result.remainingUsefulLoad < 0 ? 'text-red-600' : 'text-[#263746]'}>
                  {result.remainingUsefulLoad >= 0 ? '+' : ''}
                  {result.remainingUsefulLoad.toFixed(0)} lbs
                </strong>
              </span>
            </div>
          </div>

          <StatusAndScenarios
            result={result}
            activeScenarioId={activeScenarioId}
            onApplyScenario={handleApplyScenario}
            mode="warnings"
          />
        </section>

        {/* SECTION 1 – AIRCRAFT WORKSPACE + SECTION 2 – AIRCRAFT CONTROL STRIP */}
        <section id="aircraft-workspace" className="space-y-4">
          <SectionHeader
            index="01"
            title="Aircraft Workspace"
            subtitle="Interactive 3D spatial rig and synchronized 2D side profile on laboratory white stage"
          />

          <div
            className={`grid grid-cols-1 gap-5 items-stretch ${
              viewMode === 'split' ? 'lg:grid-cols-12' : ''
            }`}
          >
            {viewMode !== '2d' && (
              <div className={viewMode === 'split' ? 'lg:col-span-7 flex flex-col' : 'flex flex-col'}>
                <Cessna3DViewer
                  result={result}
                  weights={weights}
                  registration={specs.registration}
                  gearRetracted={ops.gearRetracted}
                  maxEngineRpm={specs.maxEngineRpm}
                  idleEngineRpm={specs.idleEngineRpm}
                  hideEmbeddedControls
                  activePreset={activePreset}
                  cameraCommandSeq={cameraCommandSeq}
                  onActivePresetChange={setActivePreset}
                  showLoadMarkers={showLoadMarkers}
                  onToggleLoadMarkers={() => setShowLoadMarkers((v) => !v)}
                  engineState={engineState}
                  engineCommandSeq={engineCommandSeq}
                  targetRpm={targetRpm}
                  onEngineStateChange={setEngineState}
                  onDisplayRpmChange={setDisplayRpm}
                  onToggleGear={() =>
                    setOps((prev) => ({ ...prev, gearRetracted: !prev.gearRetracted }))
                  }
                />
              </div>
            )}

            {viewMode !== '3d' && (
              <div className={viewMode === 'split' ? 'lg:col-span-5 flex flex-col' : 'flex flex-col'}>
                <AircraftSideView2D
                  result={result}
                  weights={weights}
                  gearRetracted={ops.gearRetracted}
                  registration={specs.registration}
                />
              </div>
            )}
          </div>

          {/* SECTION 2 – AIRCRAFT CONTROL STRIP */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-baseline gap-2.5">
              <span className="text-xs font-mono font-bold text-[#FF7900]">02</span>
              <h2 className="text-sm font-display font-semibold text-[#263746]">
                Aircraft Control Strip
              </h2>
              <span className="text-[11px] text-[#64748B] hidden sm:inline">
                Camera angles · View layout · Landing gear · Continental IO-470-E (2,625 RPM max)
              </span>
            </div>

            <AircraftControlStrip
              viewMode={viewMode}
              onChangeViewMode={setViewMode}
              activePreset={activePreset}
              onSelectPreset={handleSelectCameraPreset}
              showLoadMarkers={showLoadMarkers}
              onToggleLoadMarkers={() => setShowLoadMarkers((v) => !v)}
              gearRetracted={ops.gearRetracted}
              onToggleGear={() =>
                setOps((prev) => ({ ...prev, gearRetracted: !prev.gearRetracted }))
              }
              engineState={engineState}
              onEngineCommand={handleEngineCommand}
              targetRpm={targetRpm}
              displayRpm={displayRpm}
              maxEngineRpm={specs.maxEngineRpm}
              idleEngineRpm={specs.idleEngineRpm}
              onRpmChange={handleRpmChange}
            />
          </div>
        </section>

        {/* SECTION 3 – LOADING WORKSPACE */}
        <section id="loading-workspace" className="space-y-5">
          <SectionHeader
            index="03"
            title="Loading Workspace"
            subtitle="Front Cabin · Rear Cabin · Fuel Management · Baggage Compartment"
          />
          <WeightLoadingPanel
            weights={weights}
            result={result}
            fuelWeightPerGallon={specs.fuelWeightPerGallon}
            onUpdateStation={handleUpdateStation}
            onAddStationWeight={handleAddStationWeight}
            onResetWeights={handleReset}
          />
        </section>

        {/* SECTION 4 – LIVE ENGINEERING ANALYSIS */}
        <section id="engineering-analysis" className="space-y-5">
          <SectionHeader
            index="04"
            title="Live Engineering Analysis"
            subtitle="Real-time weight, moment, balance equations, and station-by-station ledger"
          />
          <WeightBalanceCalculator
            result={result}
            ops={ops}
            onChangeOps={(next) => setOps(next)}
          />
        </section>

        {/* SECTION 5 – CENTER OF GRAVITY ANALYSIS */}
        <section id="cg-analysis" className="space-y-5">
          <SectionHeader
            index="05"
            title="Center of Gravity Analysis"
            subtitle="Approved Normal Category CG envelope (FAA TCDS No. 3A21)"
          />
          <CgEnvelopeChart result={result} specs={specs} history={history} />
        </section>

        {/* SECTION 6 – AIRCRAFT SPECIFICATIONS */}
        <section id="specifications" className="space-y-5">
          <SectionHeader
            index="06"
            title="Aircraft Specifications"
            subtitle="Original 1960 Cessna 210 reference specifications and editable airframe record"
          />
          <AircraftSpecsPanel specs={specs} onChangeSpecs={setSpecs} />
        </section>

        {/* SECTION 7 – TESTING AND LOADING SCENARIOS */}
        <section id="scenarios" className="space-y-6">
          <SectionHeader
            index="07"
            title="Testing and Loading Scenarios"
            subtitle="Verification presets and automated 9-scenario accuracy audit"
          />
          <StatusAndScenarios
            result={result}
            activeScenarioId={activeScenarioId}
            onApplyScenario={handleApplyScenario}
            onReset={handleReset}
            mode="scenarios"
          />
          <AircraftDataValidationPanel specs={specs} result={result} ops={ops} />
        </section>
      </main>

      <footer className="bg-[#F7F9FC] border-t border-[#E9EDF0] px-4 sm:px-6 lg:px-8 py-5 text-xs text-[#64748B]">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <p>
            Aircraft Weight &amp; Balance Simulator · Original 1960 Cessna 210 Centurion · Reference: FAA Type Certificate Data Sheet No. 3A21 (S/N 57001–57575)
          </p>
          <p>
            Educational simulation only — verify actual airframe empty weight and equipment records before flight.
          </p>
        </div>
      </footer>
    </div>
  );
}
