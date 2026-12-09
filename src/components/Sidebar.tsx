import React, { Suspense, useCallback, useMemo, useState } from 'react';
import {
  Artwork2DConfig,
  BoxConfig,
  BOX_STYLES,
  DEFAULT_ARTWORK_2D_CONFIG,
  DEFAULT_CASE_PACK_CONFIG,
  DEFAULT_PALLET_CONFIG,
  FLUTE_TYPES,
  PERFORATION_OPTIONS,
  PERFORATION_RULE_PRESETS,
  DielinePaths,
  DisplayUnit,
  EngineeringAnalysis,
  FluteDirection,
  PerforationRuleMode,
  PerforationType,
} from '../types';
import { validateITF14, fixITF14CheckDigit } from '../utils/units';
import {
  computeBoardBurstKpa,
  computeCaseGrossWeightKg,
  computeSurfaceFrictionCoeff,
  getEffectiveProductNetWeightKg,
  parseSubstanceString,
} from '../utils/engineering';
import {
  evaluateAllPalletPatternsCached,
  normalizePalletEdgeMarginMm,
  pickOptimalPatternType,
} from '../utils/palletizer';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { ArrowUpRight, Info, PanelLeftClose } from 'lucide-react';
import type { ArtworkPanelTab } from './Artwork2DPanel';
import {
  TactileButton,
  TactileCheckbox,
  TactileInputWell,
  TactileSegmented,
  TactileSelect,
  TactileSwitch,
  TactileTextareaWell,
} from './tactile/TactileUI';

const Artwork2DPanel = lazyWithRetry(() => import('./Artwork2DPanel'));

export type SidebarTab = 'structure' | 'features' | 'metadata' | 'artwork';

interface SidebarProps {
  config: BoxConfig;
  paths: DielinePaths;
  analysis: EngineeringAnalysis;
  onChange: (config: BoxConfig) => void;
  onOpenEngineering: () => void;
  onClose?: () => void;
  activeTab?: SidebarTab;
  onActiveTabChange?: (tab: SidebarTab) => void;
  artworkSubTab?: ArtworkPanelTab;
  onArtworkSubTabChange?: (tab: ArtworkPanelTab) => void;
  selectedArtworkElementId?: string | null;
  onSelectArtworkElement?: (id: string | null) => void;
  is2DView?: boolean;
  onSwitchTo2D?: () => void;
  embedded?: boolean;
  className?: string;
}

function Sidebar({
  config,
  paths,
  analysis,
  onChange,
  onOpenEngineering,
  onClose,
  activeTab: controlledActiveTab,
  onActiveTabChange,
  artworkSubTab: controlledArtworkSubTab,
  onArtworkSubTabChange,
  selectedArtworkElementId: controlledSelectedArtworkId,
  onSelectArtworkElement,
  is2DView = true,
  onSwitchTo2D,
  embedded = false,
  className = '',
}: SidebarProps) {
  const [localActiveTab, setLocalActiveTab] = useState<SidebarTab>('structure');
  const [localArtworkSubTab, setLocalArtworkSubTab] = useState<ArtworkPanelTab>('plakban');
  const [localSelectedArtworkId, setLocalSelectedArtworkId] = useState<string | null>(null);

  const activeTab = controlledActiveTab ?? localActiveTab;
  const setActiveTab = onActiveTabChange ?? setLocalActiveTab;
  const artworkSubTab = controlledArtworkSubTab ?? localArtworkSubTab;
  const setArtworkSubTab = onArtworkSubTabChange ?? setLocalArtworkSubTab;
  const selectedArtworkElementId =
    controlledSelectedArtworkId !== undefined
      ? controlledSelectedArtworkId
      : localSelectedArtworkId;
  const setSelectedArtworkElementId = onSelectArtworkElement ?? setLocalSelectedArtworkId;

  const artwork: Artwork2DConfig = useMemo(() => {
    const raw = config.artwork;
    if (!raw) return DEFAULT_ARTWORK_2D_CONFIG;
    return {
      antiCounterfeit: {
        ...DEFAULT_ARTWORK_2D_CONFIG.antiCounterfeit,
        ...(raw.antiCounterfeit || {}),
        flaps: {
          ...DEFAULT_ARTWORK_2D_CONFIG.antiCounterfeit.flaps,
          ...(raw.antiCounterfeit?.flaps || {}),
        },
      },
      palletMarks: {
        ...DEFAULT_ARTWORK_2D_CONFIG.palletMarks,
        ...(raw.palletMarks || {}),
      },
      elements: Array.isArray(raw.elements) ? raw.elements : [],
    };
  }, [config.artwork]);

  const handleArtworkChange = useCallback(
    (next: Artwork2DConfig) => {
      onChange({ ...config, artwork: next });
    },
    [config, onChange]
  );

  const syncedPalletEvaluation = useMemo(() => {
    if (activeTab !== 'artwork') return null;
    try {
      const rawPallet = config.pallet || DEFAULT_PALLET_CONFIG;
      const normMargin = normalizePalletEdgeMarginMm(rawPallet.allowedOverhangMm);
      const palletNorm =
        rawPallet.allowedOverhangMm === normMargin
          ? rawPallet
          : { ...rawPallet, allowedOverhangMm: normMargin };
      const netKg = getEffectiveProductNetWeightKg(config);
      const grossKg = computeCaseGrossWeightKg(
        netKg,
        analysis.netBoxAreaSqm,
        analysis.boardGsm
      );
      const unitsPerCase = (config.casePack || DEFAULT_CASE_PACK_CONFIG).unitsPerCase || 1;
      const phys = {
        surfaceFrictionCoeff: computeSurfaceFrictionCoeff(config.engineering),
        burstStrengthKpa: computeBoardBurstKpa(config.engineering, config.boardGrade),
        fluteThicknessMm: config.fluteThickness,
        boardGrade: config.boardGrade,
        boxStyle: config.boxStyle,
        engineering: config.engineering,
      };
      const evals = evaluateAllPalletPatternsCached(
        palletNorm,
        paths.info.outerDimensions,
        grossKg,
        analysis.correctedBctKgf,
        config.engineering.safetyFactor,
        unitsPerCase,
        phys
      );
      const recMode = palletNorm.recommendationMode || 'smart';
      const isAuto = palletNorm.patternAutoMode !== false;
      const targetPattern = isAuto
        ? pickOptimalPatternType(evals, recMode)
        : palletNorm.patternType;
      return evals.find((e) => e.patternType === targetPattern) || evals[0] || null;
    } catch {
      return null;
    }
  }, [
    activeTab,
    config,
    paths.info.outerDimensions,
    analysis.netBoxAreaSqm,
    analysis.boardGsm,
    analysis.correctedBctKgf,
  ]);

  const handleChange = <K extends keyof BoxConfig>(field: K, value: BoxConfig[K]) => {
    onChange({ ...config, [field]: value });
  };

  const handleAdvancedChange = <K extends keyof BoxConfig['advanced']>(
    field: K,
    value: BoxConfig['advanced'][K]
  ) => {
    onChange({ ...config, advanced: { ...config.advanced, [field]: value } });
  };

  const handlePrePressChange = <K extends keyof BoxConfig['prepress']>(
    field: K,
    value: BoxConfig['prepress'][K]
  ) => {
    onChange({ ...config, prepress: { ...config.prepress, [field]: value } });
  };

  const handleBarcodeChange = <K extends keyof BoxConfig['barcode']>(
    field: K,
    value: BoxConfig['barcode'][K]
  ) => {
    onChange({ ...config, barcode: { ...config.barcode, [field]: value } });
  };

  const handlePerforationChange = <K extends keyof BoxConfig['perforation']>(
    field: K,
    value: BoxConfig['perforation'][K]
  ) => {
    onChange({ ...config, perforation: { ...config.perforation, [field]: value } });
  };

  const handlePerforationTypeChange = (nextType: PerforationType) => {
    const opt = PERFORATION_OPTIONS.find((p) => p.id === nextType);
    const keepCustom = config.perforation.ruleMode === 'custom';
    const nextMode: PerforationRuleMode = keepCustom
      ? 'custom'
      : opt?.defaultRuleMode || 'standard';
    const preset = PERFORATION_RULE_PRESETS.find((r) => r.id === nextMode);
    onChange({
      ...config,
      perforation: {
        ...config.perforation,
        type: nextType,
        ruleMode: nextMode,
        cut: keepCustom ? config.perforation.cut : preset?.cut ?? 5,
        tie: keepCustom ? config.perforation.tie : preset?.tie ?? 3,
      },
    });
  };

  const handlePerforationRuleModeChange = (nextMode: PerforationRuleMode) => {
    const preset = PERFORATION_RULE_PRESETS.find((r) => r.id === nextMode);
    onChange({
      ...config,
      perforation: {
        ...config.perforation,
        ruleMode: nextMode,
        cut:
          nextMode === 'custom'
            ? Math.max(1, config.perforation.cut || 5)
            : preset?.cut ?? 5,
        tie:
          nextMode === 'custom'
            ? Math.max(1, config.perforation.tie || 3)
            : preset?.tie ?? 3,
      },
    });
  };

  const handleAppearanceChange = <K extends keyof BoxConfig['appearance']>(
    field: K,
    value: BoxConfig['appearance'][K]
  ) => {
    onChange({ ...config, appearance: { ...config.appearance, [field]: value } });
  };

  const handleMetadataChange = <K extends keyof BoxConfig['metadata']>(
    field: K,
    value: BoxConfig['metadata'][K]
  ) => {
    if (field === 'materialSubstance') {
      const parsed = parseSubstanceString(String(value));
      if (!parsed) {
        onChange({
          ...config,
          metadata: { ...config.metadata, materialSubstance: String(value) },
        });
        return;
      }
      const targetGrade = parsed.isDoubleWall ? 'double-wall' : 'single-wall';
      const switchedFlute =
        targetGrade !== config.boardGrade
          ? FLUTE_TYPES[targetGrade].find((f) => f.id === 'B' || f.id === 'BC') ||
            FLUTE_TYPES[targetGrade][0]
          : null;

      onChange({
        ...config,
        boardGrade: targetGrade,
        fluteThickness: switchedFlute ? switchedFlute.thickness : config.fluteThickness,
        metadata: { ...config.metadata, materialSubstance: String(value) },
        engineering: {
          ...config.engineering,
          fluteId: switchedFlute ? switchedFlute.id : config.engineering.fluteId,
          topLayer: parsed.top,
          mediumLayer: parsed.medium,
          centerLayer: parsed.center ?? config.engineering.centerLayer,
          mediumLayer2: parsed.medium2 ?? config.engineering.mediumLayer2,
          bottomLayer: parsed.bottom,
        },
      });
      return;
    }
    if (field === 'printColorsCount') {
      const count = Math.max(0, Math.min(10, Number(value) || 0));
      const shouldAutoSuggest = count > 0 && config.engineering.printCoverage === 0;
      const suggested = Math.min(count * 15, 80);
      onChange({
        ...config,
        metadata: { ...config.metadata, printColorsCount: count },
        engineering: shouldAutoSuggest
          ? {
              ...config.engineering,
              printCoverage: suggested,
              panelPrintCoverage: [suggested, suggested, suggested, suggested],
              printPresetId: 'custom',
            }
          : config.engineering,
      });
      return;
    }
    onChange({ ...config, metadata: { ...config.metadata, [field]: value } });
  };

  const activeStyle = BOX_STYLES.find((s) => s.id === config.boxStyle) || BOX_STYLES[0];
  const activePerf = PERFORATION_OPTIONS.find((p) => p.id === config.perforation.type) || PERFORATION_OPTIONS[0];
  const barcodeCheck = validateITF14(config.barcode.value);

  const styleOptions = BOX_STYLES.map((s) => ({
    value: s.id,
    label: `${s.code} - ${s.name}`,
  }));

  const totalAlerts = analysis.criticalCount + analysis.warningCount;
  const alertDot =
    analysis.criticalCount > 0
      ? 'bg-[var(--red-9)]'
      : analysis.warningCount > 0
      ? 'bg-[var(--amber-9)]'
      : 'bg-[var(--green-9)]';

  const panelInner = (
    <div className="rail-panel-swap flex-1 flex flex-col min-h-0">
      {/* Tactile 4-Tab Navigation (1-Row Balanced: Structure | Pre-press | Title | Artwork) */}
      <div className="px-3 py-2.5 border-b-[0.5px] border-[var(--line)] shrink-0">
        <TactileSegmented
          value={activeTab}
          onChange={setActiveTab}
          fullWidth
          size="compact"
          shape="control"
          ariaLabel="Configuration section"
          options={[
            { value: 'structure', label: 'Structure' },
            { value: 'features', label: 'Pre-press' },
            { value: 'metadata', label: 'Title' },
            { value: 'artwork', label: 'Artwork' },
          ]}
        />
      </div>

      {/* Scrollable Tab Body (Artwork Studio manages its own sticky sub-tabs & scroll container) */}
      {activeTab === 'artwork' ? (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <Suspense
            fallback={
              <div className="flex-1 flex items-center justify-center text-[12px] text-[var(--ink-10)]">
                Memuat Artwork Studio...
              </div>
            }
          >
            <Artwork2DPanel
              embedded
              artwork={artwork}
              paths={paths}
              flapGapMm={config.advanced.flapGap}
              boxStyle={config.boxStyle}
              palletEvaluation={syncedPalletEvaluation}
              selectedElementId={selectedArtworkElementId}
              onSelectElement={setSelectedArtworkElementId}
              onChange={handleArtworkChange}
              activeTab={artworkSubTab}
              onActiveTabChange={setArtworkSubTab}
              is2DView={is2DView}
              onSwitchTo2D={onSwitchTo2D}
            />
          </Suspense>
        </div>
      ) : (
      <div className="flex-1 p-4 space-y-5 overflow-y-auto">
        {activeTab === 'structure' && (
          <>
            {/* Quick Clickable Engineering & Supplier CoA Card */}
            <button
              type="button"
              onClick={onOpenEngineering}
              className="surface-raised w-full text-left bg-[var(--surface-top)] rounded-[var(--radius-container)] shadow-[var(--shadow-card)] p-3.5 hover:bg-[var(--root-ink-1)] active:scale-[0.99] transition-[transform,scale,background-color] duration-[var(--dur-hover)] ease-[var(--ease-out)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`size-[8px] rounded-full shrink-0 ${alertDot}`} />
                  <span className="text-[12.5px] font-medium leading-[18px] text-[var(--ink-12)] truncate">
                    {totalAlerts === 0
                      ? 'Siap produksi · 0 peringatan'
                      : `${totalAlerts} catatan pabrik ditemukan`}
                  </span>
                </div>
                <ArrowUpRight size={15} className="text-[var(--ink-10)] shrink-0" />
              </div>

              <div className="mt-2.5 pt-2.5 border-t-[0.5px] border-[var(--line)] grid grid-cols-3 gap-2">
                <div className="min-w-0">
                  <div className="text-[10.5px] leading-[14px] text-[var(--ink-10)] truncate">
                    BCT Efektif
                  </div>
                  <div className="text-[14px] font-semibold leading-[19px] text-[var(--ink-12)] font-mono tabular-nums mt-0.5">
                    {analysis.correctedBctKgf.toFixed(0)} <span className="text-[10.5px] font-normal">kgf</span>
                  </div>
                </div>
                <div className="min-w-0 border-l-[0.5px] border-[var(--line)] pl-2">
                  <div className="text-[10.5px] leading-[14px] text-[var(--ink-10)] truncate">
                    Aman (SF {config.engineering.safetyFactor}:1)
                  </div>
                  <div className="text-[14px] font-semibold leading-[19px] text-[var(--ink-12)] font-mono tabular-nums mt-0.5">
                    {analysis.safeLoadKgf.toFixed(1)} <span className="text-[10.5px] font-normal">kgf</span>
                  </div>
                </div>
                <div className="min-w-0 border-l-[0.5px] border-[var(--line)] pl-2">
                  <div className="text-[10.5px] leading-[14px] text-[var(--accent-11)] truncate">
                    Min CoA (-10%)
                  </div>
                  <div className="text-[14px] font-semibold leading-[19px] text-[var(--accent-11)] font-mono tabular-nums mt-0.5">
                    {analysis.supplierCoaMinBctKgf.toFixed(0)} <span className="text-[10.5px] font-normal">kgf</span>
                  </div>
                </div>
              </div>

              <div className="mt-2 pt-1.5 border-t-[0.5px] border-[var(--line)] flex items-center justify-between gap-2 text-[11px] leading-[15px] text-[var(--ink-10)] font-mono tabular-nums">
                <span className="truncate">
                  CoA Lab {analysis.supplierCoaTargetBctKgf.toFixed(0)} kgf
                </span>
                <span className="shrink-0">
                  {config.prepress.fluteDirection === 'vertical' ? 'Vertikal' : 'Horiz.'} ·{' '}
                  {analysis.grossBlankAreaSqm.toFixed(3)} m²
                </span>
              </div>
            </button>

            {/* FEFCO Box Style */}
            <section className="space-y-2">
              <label className="block text-[13px] leading-[20px] text-[var(--ink-12)]">
                Box style (FEFCO)
              </label>
              <TactileSelect
                value={config.boxStyle}
                options={styleOptions}
                onChange={(val) => handleChange('boxStyle', val)}
                ariaLabel="FEFCO box style"
              />
              <p className="text-[12px] leading-[18px] text-[var(--ink-11)]">
                {activeStyle.description}
              </p>

              {config.boxStyle === '0202' && (
                <div className="pt-1">
                  <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                    Flap overlap allowance
                  </label>
                  <TactileInputWell
                    type="number"
                    mono
                    min={10}
                    max={Math.max(20, config.dimensions.width - 10)}
                    value={config.flapOverlapMm}
                    onChange={(e) =>
                      handleChange('flapOverlapMm', Math.max(5, Number(e.target.value)))
                    }
                    suffix="mm"
                  />
                </div>
              )}
            </section>

            <hr className="border-0 border-t-[0.5px] border-[var(--line)]" />

            {/* Structural Allowances (includes Glue Flap Side & Width; Dimensions, Board & Flute live in BCT Pro) */}
            <section className="space-y-3">
              <h2 className="text-[13px] leading-[20px] text-[var(--ink-12)]">
                Structural allowances
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                    Glue flap side
                  </label>
                  <TactileSelect
                    value={config.glueFlapPosition}
                    onChange={(val) => handleChange('glueFlapPosition', val)}
                    ariaLabel="Glue flap side"
                    options={[
                      { value: 'left', label: 'Left (before L1)' },
                      { value: 'right', label: 'Right (after W2)' },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                    Glue flap width
                  </label>
                  <TactileInputWell
                    type="number"
                    mono
                    min={10}
                    max={100}
                    value={config.glueFlapWidth}
                    onChange={(e) =>
                      handleChange('glueFlapWidth', Math.max(10, Number(e.target.value)))
                    }
                    suffix="mm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                    Flap gap
                  </label>
                  <TactileInputWell
                    type="number"
                    mono
                    min={0}
                    step="0.5"
                    value={config.advanced.flapGap}
                    onChange={(e) =>
                      handleAdvancedChange('flapGap', Math.max(0, Number(e.target.value)))
                    }
                    suffix="mm"
                  />
                </div>
                <div>
                  <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                    Slot width
                  </label>
                  <TactileInputWell
                    type="number"
                    mono
                    min={2}
                    step="0.5"
                    value={config.advanced.slotGap}
                    onChange={(e) =>
                      handleAdvancedChange('slotGap', Math.max(2, Number(e.target.value)))
                    }
                    suffix="mm"
                  />
                </div>
              </div>

              <div className="space-y-2.5 pt-0.5">
                <TactileCheckbox
                  checked={config.advanced.fishtailCompensation}
                  onChange={(v) => handleAdvancedChange('fishtailCompensation', v)}
                  label="Anti-fishtail / stretch offset"
                />

                <TactileCheckbox
                  checked={config.advanced.compensateInnerFlapDepth}
                  onChange={(v) => handleAdvancedChange('compensateInnerFlapDepth', v)}
                  label={`Inner-flap depth allowance (+${paths.info.depthAllowanceMm.toFixed(1)} mm)`}
                />
              </div>
            </section>
          </>
        )}

        {activeTab === 'features' && (
          <>
            {/* Pre-Press Production Zones */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[13px] leading-[20px] text-[var(--ink-12)]">
                  Pre-press print boundaries
                </h2>
              </div>

              <div className="surface-raised bg-[var(--surface-top)] rounded-[var(--radius-container)] shadow-[var(--shadow-card)] p-3.5 space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                      Print bleed
                    </label>
                    <TactileInputWell
                      type="number"
                      mono
                      min={0}
                      max={15}
                      step="0.5"
                      value={config.prepress.bleedMm}
                      onChange={(e) =>
                        handlePrePressChange('bleedMm', Math.max(0, Math.min(15, Number(e.target.value))))
                      }
                      suffix="mm"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                      Score safe zone
                    </label>
                    <TactileInputWell
                      type="number"
                      mono
                      min={2}
                      max={25}
                      step="0.5"
                      value={config.prepress.scoreSafeMarginMm}
                      onChange={(e) =>
                        handlePrePressChange(
                          'scoreSafeMarginMm',
                          Math.max(2, Math.min(25, Number(e.target.value)))
                        )
                      }
                      suffix="mm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1.5">
                    Flute grain direction
                  </label>
                  <TactileSegmented
                    value={config.prepress.fluteDirection}
                    onChange={(dir: FluteDirection) => handlePrePressChange('fluteDirection', dir)}
                    fullWidth
                    size="compact"
                    ariaLabel="Flute grain direction"
                    options={[
                      { value: 'vertical', label: 'Vertical (Load)' },
                      { value: 'horizontal', label: 'Horizontal' },
                    ]}
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[13px] leading-[20px] text-[var(--ink-11)]">
                    Glue flap no-ink zone
                  </span>
                  <TactileSwitch
                    checked={config.prepress.showGlueKnockout}
                    onChange={(v) => handlePrePressChange('showGlueKnockout', v)}
                    ariaLabel="Toggle glue flap no-ink knockout zone"
                  />
                </div>
              </div>
            </section>

            <hr className="border-0 border-t-[0.5px] border-[var(--line)]" />

            {/* Shelf-Ready & Logistics Perforation */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[13px] leading-[20px] text-[var(--ink-12)]">
                  Perforation and cutouts
                </h2>
                <TactileSwitch
                  checked={config.perforation.enabled}
                  onChange={(v) => handlePerforationChange('enabled', v)}
                  ariaLabel="Enable perforation"
                />
              </div>

              {config.perforation.enabled && (
                <div className="surface-raised bg-[var(--surface-top)] rounded-[var(--radius-container)] shadow-[var(--shadow-card)] p-3.5 space-y-3">
                  <div>
                    <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                      Pattern template
                    </label>
                    <TactileSelect
                      value={config.perforation.type}
                      onChange={(val) => handlePerforationTypeChange(val)}
                      ariaLabel="Perforation template"
                      options={PERFORATION_OPTIONS.map((opt) => ({
                        value: opt.id,
                        label: opt.label,
                        hint: `${opt.categoryLabel} · ${opt.defaultRuleMode === 'solid' ? 'Solid Cut' : 'Perf Rule'}`,
                      }))}
                    />
                  </div>

                  <p className="text-[12px] leading-[18px] text-[var(--ink-11)]">
                    {activePerf.usage}
                  </p>

                  <div>
                    <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                      Rule style (Dash / Non-Dash)
                    </label>
                    <TactileSelect
                      value={config.perforation.ruleMode}
                      onChange={(val) => handlePerforationRuleModeChange(val)}
                      ariaLabel="Perforation rule style"
                      options={PERFORATION_RULE_PRESETS.map((preset) => ({
                        value: preset.id,
                        label: preset.label,
                        hint: preset.hint,
                      }))}
                    />
                  </div>

                  {config.perforation.ruleMode === 'custom' ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                          Cut dash
                        </label>
                        <TactileInputWell
                          type="number"
                          mono
                          min={1}
                          max={20}
                          value={config.perforation.cut}
                          onChange={(e) =>
                            handlePerforationChange('cut', Math.max(1, Number(e.target.value)))
                          }
                          suffix="mm"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                          Tie nick
                        </label>
                        <TactileInputWell
                          type="number"
                          mono
                          min={1}
                          max={12}
                          value={config.perforation.tie}
                          onChange={(e) =>
                            handlePerforationChange('tie', Math.max(1, Number(e.target.value)))
                          }
                          suffix="mm"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-[12px] leading-[16px] pt-1 border-t-[0.5px] border-[var(--line)]">
                      <span className="text-[var(--ink-10)]">Active blade spec</span>
                      <span className="font-mono tabular-nums text-[var(--ink-12)]">
                        {config.perforation.ruleMode === 'solid' || config.perforation.tie <= 0
                          ? 'Solid Non-Dash (0mm tie)'
                          : `${config.perforation.cut}mm cut / ${config.perforation.tie}mm tie`}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </section>

            <hr className="border-0 border-t-[0.5px] border-[var(--line)]" />

            {/* GS1 ITF-14 Barcode */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[13px] leading-[20px] text-[var(--ink-12)]">
                  GS1 ITF-14 barcode
                </h2>
                <TactileSwitch
                  checked={config.barcode.enabled}
                  onChange={(v) => handleBarcodeChange('enabled', v)}
                  ariaLabel="Enable ITF-14 barcode"
                />
              </div>

              {config.barcode.enabled && (
                <div className="surface-raised bg-[var(--surface-top)] rounded-[var(--radius-container)] shadow-[var(--shadow-card)] p-3.5 space-y-3">
                  <div>
                    <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                      GTIN-14 code (14 digits)
                    </label>
                    <TactileInputWell
                      type="text"
                      mono
                      maxLength={14}
                      value={config.barcode.value}
                      error={!barcodeCheck.isValidITF14}
                      onChange={(e) => handleBarcodeChange('value', e.target.value)}
                      placeholder="18886015206106"
                    />
                    <div className="mt-2 flex items-center gap-2 text-[12px] leading-[16px]">
                      <span
                        className={`size-[7px] rounded-full shrink-0 ${
                          barcodeCheck.isValidITF14 ? 'bg-[var(--green-9)]' : 'bg-[var(--amber-9)]'
                        }`}
                      />
                      <span
                        className={
                          barcodeCheck.isValidITF14
                            ? 'text-[var(--green-11)]'
                            : 'text-[var(--amber-11)]'
                        }
                      >
                        {barcodeCheck.isValidITF14
                          ? 'Valid GS1 ITF-14 Mod-10 check digit'
                          : barcodeCheck.reason}
                      </span>
                    </div>

                    {!barcodeCheck.isValidITF14 && (
                      <TactileButton
                        type="button"
                        variant="secondary"
                        size="compact"
                        className="w-full mt-2"
                        onClick={() =>
                          handleBarcodeChange('value', fixITF14CheckDigit(config.barcode.value))
                        }
                      >
                        Auto-fix GS1 check digit
                      </TactileButton>
                    )}
                  </div>

                  <div>
                    <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                      Panel placement
                    </label>
                    <TactileSelect
                      value={config.barcode.panel}
                      onChange={(val) => handleBarcodeChange('panel', Number(val))}
                      ariaLabel="Barcode panel"
                      options={[
                        { value: 1, label: 'Panel 1 (Front / Length)' },
                        { value: 2, label: 'Panel 2 (Side / Width)' },
                        { value: 3, label: 'Panel 3 (Back / Length)' },
                        { value: 4, label: 'Panel 4 (Side / Width)' },
                      ]}
                    />
                  </div>

                  {paths.barcodeBox && (
                    <div className="pt-2 border-t-[0.5px] border-[var(--line)] space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--ink-11)]">
                        <span>{`GS1 ${paths.barcodeBox.magnificationPct.toFixed(0)}%`}</span>
                        <span aria-hidden="true">·</span>
                        <span>{`X ${paths.barcodeBox.xDimensionMm.toFixed(2)} mm`}</span>
                        <span aria-hidden="true">·</span>
                        <span>{`Bearer ${paths.barcodeBox.bearerThicknessMm.toFixed(1)} mm`}</span>
                      </div>
                      {!paths.barcodeBox.gs1Compliant && (
                        <p className="text-[11px] leading-[15px] text-[var(--amber-11)]">
                          Panel lebih kecil dari minimum standar GS1 50% (X &lt; 0.51 mm).
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>

            <hr className="border-0 border-t-[0.5px] border-[var(--line)]" />

            {/* Dimension Appearance */}
            <section className="space-y-2.5">
              <div className="flex justify-between items-center">
                <h2 className="text-[13px] leading-[20px] text-[var(--ink-12)]">
                  Dimension label size
                </h2>
                <span className="text-[12px] font-mono tabular-nums text-[var(--ink-10)]">
                  {config.appearance.dimFontSize} pt
                </span>
              </div>
              <input
                type="range"
                min="4"
                max="20"
                value={config.appearance.dimFontSize}
                onChange={(e) => handleAppearanceChange('dimFontSize', Number(e.target.value))}
                className="tactile-range"
                aria-label="Dimension font size"
              />
            </section>
          </>
        )}

        {activeTab === 'metadata' && (
          <>
            <section className="space-y-3">
              <h2 className="text-[13px] leading-[20px] text-[var(--ink-12)]">
                Title block and print specs
              </h2>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                    Drafter name
                  </label>
                  <TactileInputWell
                    type="text"
                    value={config.metadata.userName}
                    onChange={(e) => handleMetadataChange('userName', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                    Date
                  </label>
                  <TactileInputWell
                    type="date"
                    mono
                    value={config.metadata.date}
                    onChange={(e) => handleMetadataChange('date', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                  Product / SKU name
                </label>
                <TactileInputWell
                  type="text"
                  value={config.metadata.productName}
                  onChange={(e) => handleMetadataChange('productName', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                  Material substance
                </label>
                <TactileInputWell
                  type="text"
                  mono
                  placeholder="K200/M150/K200"
                  value={config.metadata.materialSubstance}
                  onChange={(e) => handleMetadataChange('materialSubstance', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-1">
                  <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                    Colors
                  </label>
                  <TactileInputWell
                    type="number"
                    mono
                    min={0}
                    max={10}
                    value={config.metadata.printColorsCount}
                    onChange={(e) =>
                      handleMetadataChange('printColorsCount', Number(e.target.value))
                    }
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                    Ink / Pantone codes
                  </label>
                  <TactileInputWell
                    type="text"
                    placeholder="Pantone Black C"
                    value={config.metadata.printColorCodes}
                    onChange={(e) => handleMetadataChange('printColorCodes', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                  Approval signee
                </label>
                <TactileInputWell
                  type="text"
                  value={config.metadata.approvalSignee}
                  onChange={(e) => handleMetadataChange('approvalSignee', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[12px] leading-[16px] text-[var(--ink-10)] mb-1">
                  Production notes
                </label>
                <TactileTextareaWell
                  rows={3}
                  value={config.metadata.notes}
                  onChange={(e) => handleMetadataChange('notes', e.target.value)}
                />
              </div>
            </section>

            <hr className="border-0 border-t-[0.5px] border-[var(--line)]" />

            {/* Packaging Engineering Reference */}
            <section className="surface-raised bg-[var(--surface-top)] rounded-[var(--radius-container)] shadow-[var(--shadow-card)] p-3.5 space-y-3 text-[12px] leading-[18px] text-[var(--ink-11)]">
              <div className="flex items-start gap-2">
                <Info size={15} className="mt-0.5 shrink-0 text-[var(--ink-10)]" />
                <div>
                  <div className="text-[var(--ink-12)]">FEFCO scoring and OD formula</div>
                  <p className="mt-0.5">
                    Score panels use centerline allowance (<code className="font-mono">L+T, W+T</code>).
                    Inner-flap depth compensation adds <code className="font-mono">+2T</code> (or{' '}
                    <code className="font-mono">+T</code> for HSC) so closed inner flaps never compress
                    product headspace.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Info size={15} className="mt-0.5 shrink-0 text-[var(--ink-10)]" />
                <div>
                  <div className="text-[var(--ink-12)]">1:1 vector export</div>
                  <p className="mt-0.5">
                    SVG and PDF exports preserve exact millimeter geometry (1 SVG unit = 1 mm).
                    Clean CAD strips all bleed, safe-zone, and annotation layers for cutting dies.
                  </p>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
      )}
    </div>
  );

  if (embedded) {
    return panelInner;
  }

  return (
    <aside
      className={`surface-rail w-[min(348px,92vw)] lg:w-[332px] xl:w-[348px] h-full bg-[var(--ground)] border-r-[0.5px] border-[var(--line)] flex flex-col shrink-0 select-none ${className}`}
    >
      <div className="px-4 py-3 border-b-[0.5px] border-[var(--line)] flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <h1 className="font-brand text-[16px] leading-[20px] font-semibold text-[var(--ink-12)] truncate">
            DieCut.Room
          </h1>
          <p className="text-[12px] leading-[16px] text-[var(--ink-10)] truncate">
            FEFCO CAD &amp; fit simulator
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <TactileSegmented
            value={config.unit}
            onChange={(u) => handleChange('unit', u)}
            size="compact"
            ariaLabel="Display unit"
            options={[
              { value: 'mm' as DisplayUnit, label: 'mm' },
              { value: 'cm' as DisplayUnit, label: 'cm' },
              { value: 'in' as DisplayUnit, label: 'in' },
            ]}
          />
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Minimize panel spesifikasi"
              title="Minimize panel spesifikasi"
              className="size-[34px] md:size-[28px] rounded-[var(--radius-control)] flex items-center justify-center text-[var(--ink-10)] hover:text-[var(--ink-12)] hover:bg-[var(--ink-3)] active:scale-[0.95] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--focus-ring)]"
            >
              <PanelLeftClose size={15} />
            </button>
          )}
        </div>
      </div>
      {panelInner}
    </aside>
  );
}

export default React.memo(Sidebar);
