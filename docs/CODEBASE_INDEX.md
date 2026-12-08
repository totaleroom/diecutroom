# DieCut.Room — Auto-Generated Codebase Index (Credit-Saver Map)

> **Do not edit manually.** Regenerate anytime with `npm run index:build` (`node scripts/generate-codebase-index.ts`, zero dependencies).
> AI Agents: Read this index FIRST to jump directly to target line ranges without scanning multi-thousand-line files.

- **Indexed Files**: 40 TypeScript/TSX modules (40,007 total lines)
- **Backend API Endpoints**: 43 routes in `server.ts`
- **SQLite Tables**: 5 tables (`users` L65, `bct_history` L83, `saved_projects` L92, `system_meta` L106, `audit_logs` L112)

---

## 1. Module & Export Map

| File | Lines | Key Exports |
| :--- | ---: | :--- |
| `server.ts` | 4369 | *(entry / side-effect)* |
| `scripts/admin-reset.ts` | 215 | *(entry / side-effect)* |
| `scripts/capture-visual-snapshots.ts` | 899 | *(entry / side-effect)* |
| `scripts/check-docs-drift.ts` | 490 | *(entry / side-effect)* |
| `scripts/generate-codebase-index.ts` | 220 | `buildCodebaseIndexMarkdown` |
| `src/App.tsx` | 1464 | `App` |
| `src/components/AdminUsersModal.tsx` | 2586 | `AdminUsersModal` |
| `src/components/AppErrorBoundary.tsx` | 98 | *(entry / side-effect)* |
| `src/components/Artwork2DPanel.tsx` | 1289 | `ArtworkPanelTab`, `Artwork2DPanel` |
| `src/components/AuthGate.tsx` | 777 | `AuthGate` |
| `src/components/BCTInspectorRail.tsx` | 1701 | *(entry / side-effect)* |
| `src/components/Box3DViewer.tsx` | 2117 | `Box3DViewer` |
| `src/components/BoxPreview.tsx` | 2150 | `BoxPreview` |
| `src/components/EngineeringSheet.tsx` | 359 | `EngineeringSheet` |
| `src/components/HalftoneSheetDecor.tsx` | 217 | `HalftonePerimeterFrame`, `TopRightSheetHalftone` |
| `src/components/InteractiveMatrixCanvas.tsx` | 829 | `InteractiveMatrixCanvas` |
| `src/components/MobileGenieSheet.tsx` | 275 | `GenieDockOrigin`, `MobileGenieSheet` |
| `src/components/PalletizerWorkspace.tsx` | 4449 | `PalletizerWorkspace` |
| `src/components/ProjectsModal.tsx` | 189 | `ProjectsModal` |
| `src/components/PWAInstallControl.tsx` | 156 | `usePWAInstall`, `useOnlineStatus`, `PWAInstallButton`, `OfflineIndicator` |
| `src/components/Sidebar.tsx` | 1044 | `SidebarTab` |
| `src/components/tactile/TactileUI.tsx` | 556 | `TactileButtonProps`, `TactileButton`, `SegmentedOption`, `TactileSegmented`, `TactileInputWellProps`, `TactileInputWell`, `TactileTextareaWellProps`, `TactileTextareaWell`, `TactileSelectOption`, `TactileSelect`, `TactileCheckbox`, `TactileSwitch`, *+1 more* |
| `src/components/VehicleLoadingBlueprint.tsx` | 946 | `VehicleLoadingBlueprint` |
| `src/components/WhatsAppContactButton.tsx` | 79 | `WhatsAppLogoIcon`, `WhatsAppContactButton` |
| `src/hooks/useWorkspaceLayout.ts` | 211 | `ViewportTier`, `resolveViewportTier`, `resolveShortLandscape`, `useWorkspaceLayout` |
| `src/main.tsx` | 48 | *(entry / side-effect)* |
| `src/types.ts` | 1941 | `BoxStyle`, `DisplayUnit`, `TolerancePreset`, `ExportMode`, `ViewMode`, `FluteDirection`, `CurrencyCode`, `ForceUnit`, `BctCalculationMethod`, `PrintPresetId`, `KraftGradeId`, `WhiteTopGradeId`, *+105 more* |
| `src/utils/apiSession.ts` | 72 | `getClientSessionToken`, `setClientSessionToken`, `clearClientSessionToken`, `resolveApiUrl`, `authFetch` |
| `src/utils/browserEngine.ts` | 228 | `EngineTier`, `EngineQualityProfile`, `getEngineProfile`, `createDynamicResolutionController`, `scheduleIdleWork` |
| `src/utils/dieline.ts` | 768 | `PlakbanZoneMetrics`, `computePlakbanZoneMetrics`, `generateRSCDieline` |
| `src/utils/engineering.ts` | 1111 | `MM_TO_IN`, `KGF_CM_TO_LBF_IN`, `LBF_TO_KGF`, `MCKEE_K`, `formatMoney`, `getEffectiveRct`, `formatSubstanceString`, `formatMaterialsSummary`, `parseSubstanceString`, `inferFluteIdFromThickness`, `computeWeightedPrintCoverage`, `detectPrintPresetId`, *+19 more* |
| `src/utils/fontLoader.ts` | 48 | `initBrandFonts` |
| `src/utils/lazyWithRetry.ts` | 87 | `isChunkLoadError`, `clearBrowserCachesAndReload`, `lazyWithRetry` |
| `src/utils/palletizer.ts` | 3041 | `PalletPhysicsContext`, `normalizePalletEdgeMarginMm`, `computeEffectivePalletDims`, `computeCasePackSolutions`, `pickOptimalPatternType`, `buildSmartPalletAdvisorFromEvals`, `computeSmartPalletAdvisor`, `evaluateAllPalletPatternsCached`, `evaluateAllPalletPatterns`, `computePerfectionistTuningReport` |
| `src/utils/palletizerReportPdf.ts` | 2297 | `UvPoint`, `IsoDimAnchors`, `TopDimAnchors`, `PalletizerPdfCaptureSet`, `PalletizerPdfReportInput`, `exportPalletizerReportPdf` |
| `src/utils/palletizerVectorExport.ts` | 1350 | `VectorStrokePreset`, `PalletVectorExportOptions`, `VectorSegment`, `VectorRect`, `VectorText`, `VectorGroup`, `PalletVectorScene`, `VECTOR_STROKE_PRESETS`, `buildPalletVectorScene`, `serializePalletVectorToSvg`, `getPalletVectorSceneCacheKey`, `getCachedPalletVectorScene`, *+3 more* |
| `src/utils/units.ts` | 91 | `fromMm`, `toMm`, `formatValue`, `formatDimWithUnit`, `computeGS1CheckDigit`, `ITF14Validation`, `validateITF14`, `fixITF14CheckDigit` |
| `src/utils/vehicleLoading.ts` | 1030 | `buildVehicleConfigFromPreset`, `computeVehicleVerticalLimits`, `computeSyncedPalletMaxHeight`, `solveVehicleLoading`, `solveFloorLoading`, `comparePalletVsFloor` |
| `src/utils/whatsapp.ts` | 123 | `WHATSAPP_ADMIN_PHONE`, `WhatsAppRequestContext`, `collectAccessMetadata`, `buildAdminWhatsAppUrl` |
| `src/workers/palletizer.worker.ts` | 87 | `SmartPalletAdvisorResult`, `PalletizerWorkerRequest`, `PalletizerWorkerResponse` |

---

## 2. Large File Section Jump-Table (>= 400 lines)

Jump straight to these line anchors using targeted `StartLine`/`EndLine` reads to save tokens/credits:

- **`server.ts` (4369 lines)**: `L12` fn resolveServerPort · `L31` fn isEnvPlaceholder · `L42` fn resolveSessionSecret · `L127` fn ensureUsersColumn · `L138` fn getSystemMeta · `L145` fn setSystemMeta · `L154` fn deleteSystemMeta · `L160` fn encryptSecret · `L168` fn decryptSecret · `L202` fn getConsoleSmtpRaw · `L212` fn resolveSmtpConfig · `L245` fn sanitizeHeaderVal · `L249` fn sendSmtpEmail · `L449` fn generateHumanRecoveryKey · `L459` fn recordAuditLog · `L494` fn hashPassword · `L500` fn verifyPassword · `L510` fn timingSafeStringMatch · `L518` fn ensureAdminAccount · `L571` fn sanitizeUser · `L590` fn signSessionToken · `L599` fn verifySessionToken · `L627` fn parseCookies · `L646` fn isHttpsRequest · `L658` fn setSessionCookie · `L670` fn clearSessionCookie · `L682` fn extractSessionToken · `L692` fn clipStr
- **`scripts/capture-visual-snapshots.ts` (899 lines)**: `L59` fn printHelp · `L78` fn findChromeBinary · `L201` fn launchChromium · `L255` fn getPageWsUrl · `L265` fn setViewport · `L276` fn waitFrames · `L289` fn waitForSelector · `L301` fn waitForText · `L313` fn clickByText · `L346` fn clickSelector · `L364` fn snap · `L403` fn loginAsAdmin · `L432` fn openAdminConsole · `L454` fn openProjectsModal · `L475` fn main
- **`scripts/check-docs-drift.ts` (490 lines)**: `L21` fn readText · `L27` fn parseArgs · `L34` fn printHelp · `L58` fn checkGitDrift · `L145` fn checkApiRoutesDrift · `L183` fn checkSchemaDrift · `L225` fn checkEnvVarDrift · `L268` fn checkScriptsAndDockerParity · `L306` fn checkCodebaseIndexFreshness · `L338` fn checkVisualSnapshotsIntegrity · `L426` fn main
- **`src/App.tsx` (1464 lines)**: `L68` export App · `L316` handleFooterBrandSecretTap · `L389` handleLogout · `L526` handleUnitChange
- **`src/components/AdminUsersModal.tsx` (2586 lines)**: `L59` fn formatBytes · `L67` fn formatDuration · `L97` fn buildHermesAgentSnippets · `L145` export AdminUsersModal · `L401` handleCreateUser · `L441` handleBulkApprove · `L468` handleToggleStatus · `L497` handleSaveEditUser · `L534` handleSetPassword · `L572` handleRevokeSessions · `L607` handleDeleteUser · `L631` handleChangeOwnPassword · `L675` handleRotateRecoveryKey · `L701` handleCopyRecoveryKey · `L712` handleDownloadRecoveryKeyTxt · `L736` handleDownloadBackup · `L790` handlePromoteCoAdmin · `L824` handleQuickCreateCoAdmin · `L833` handleSaveSmtp · `L869` handleClearConsoleSmtp · `L901` handleTestSmtp · `L924` handleGenerateAgentKey · `L976` handleRevokeAgentKey · `L999` handleCopyAgentSnippet
- **`src/components/Artwork2DPanel.tsx` (1289 lines)**: `L80` fn round1 · `L84` export Artwork2DPanel
- **`src/components/AuthGate.tsx` (777 lines)**: `L23` export AuthGate · `L83` handleSecretLogoTap · `L128` handleRequestOtp · `L163` handleAdminRecover · `L242` handleSubmit
- **`src/components/BCTInspectorRail.tsx` (1701 lines)**: `L73` fn BCTInspectorRail · `L139` handleDimChange · `L166` handleBoardGradeChange · `L189` handleFluteChange · `L209` handleLayerChange · `L228` handleCustomRctChange · `L246` handleSelectPrintPreset · `L274` handleCyclePanel · `L307` handleCoverageSlider · `L326` handleColorsChange · `L360` handleSaveSnapshot · `L419` handleDeleteHistory · `L434` handleRestoreSnapshot
- **`src/components/Box3DViewer.tsx` (2117 lines)**: `L27` fn createCardboardTexture · `L83` fn disposeObject3D · `L105` fn addRoundedRectHole · `L127` fn buildRoundedRectShape · `L148` fn addPillHole · `L168` fn buildPillShape · `L181` fn addVerticalSlotHole · `L201` fn buildVerticalSlotShape · `L235` fn applyHingeFoldKinematics · `L271` export Box3DViewer
- **`src/components/BoxPreview.tsx` (2150 lines)**: `L80` fn truncateText · `L85` fn wrapLines · `L106` export BoxPreview · `L508` handleWheel · `L514` handlePointerDown · `L530` handlePointerMove · `L606` handlePointerUp
- **`src/components/InteractiveMatrixCanvas.tsx` (829 lines)**: `L66` fn clamp01 · `L70` fn smoothstep · `L75` fn hash2D · `L80` fn distToSegment · `L96` fn buildProjectedBoxEdges · `L176` fn computeSubtlePinkAccent · `L209` fn sampleFormHalftone · `L273` fn sampleFormTopoDash · `L319` fn sampleFormDitherGrid · `L372` fn sampleFormIsoBox · `L413` export InteractiveMatrixCanvas
- **`src/components/PalletizerWorkspace.tsx` (4449 lines)**: `L104` fn TactileSection · `L115` fn TactileToggle · `L132` fn TactileSlider · `L178` fn createWoodPalletTexture · `L198` fn createCartonSideTexture · `L217` fn createCartonTopTexture · `L259` fn disposeGroupResources · `L282` fn computeHeatmapStressHex · `L311` fn populatePalletGroup · `L741` fn PatternFootprintSvg · `L860` export PalletizerWorkspace · `L1203` handleLayerCountChange · `L1348` handleSelectVehiclePreset · `L1361` handleApplyPerfectionistToCad · `L1382` handleApplyBoardCandidate · `L1767` setCameraPreset · `L1806` handleExportVectorSvg · `L1821` handleExportVectorPdf · `L1840` handleExportPdfReport
- **`src/components/Sidebar.tsx` (1044 lines)**: `L68` fn Sidebar · `L210` handlePerforationTypeChange · `L229` handlePerforationRuleModeChange
- **`src/components/tactile/TactileUI.tsx` (556 lines)**: `L81` export TactileSegmented · `L94` handleKeyDown · `L238` export TactileSelect · `L415` export TactileCheckbox · `L447` export TactileSwitch · `L487` export TactileSheet
- **`src/components/VehicleLoadingBlueprint.tsx` (946 lines)**: `L25` export VehicleLoadingBlueprint
- **`src/utils/dieline.ts` (768 lines)**: `L19` export computePlakbanZoneMetrics · `L45` export generateRSCDieline
- **`src/utils/engineering.ts` (1111 lines)**: `L38` export formatMoney · `L53` export getEffectiveRct · `L60` export formatSubstanceString · `L73` export formatMaterialsSummary · `L83` export parseSubstanceString · `L133` export inferFluteIdFromThickness · `L150` export computeWeightedPrintCoverage · `L163` export detectPrintPresetId · `L177` export estimateTappiEctFromLayers · `L218` export estimateLegacyBctProEct · `L234` export resolveTappiEct · `L266` export resolveLegacyBctProEct · `L299` export computeMcKeeBctKgf · `L316` export computePrintingFactor · `L330` export computeHumidityFactor · `L356` export getIndonesianHumidityContext · `L407` export computeHandlingFactor · `L411` export getEffectiveProductNetWeightKg · `L419` export computeCaseGrossWeightKg · `L429` export computeStabilityFactor · `L442` export getPrintCoverageDescription · `L450` export getRecommendedCoverageHint · `L458` export loadBctHistory · `L470` export saveBctHistory · `L479` fn buildMethodResult · `L533` export computeEngineeringAnalysis · `L1082` export computeBoardBurstKpa · `L1101` export computeSurfaceFrictionCoeff
- **`src/utils/palletizer.ts` (3041 lines)**: `L53` fn round1 · `L57` fn round2 · `L61` fn clamp · `L65` fn clampMin · `L73` export normalizePalletEdgeMarginMm · `L78` export computeEffectivePalletDims · `L95` export computeCasePackSolutions · `L271` fn centerSlots · `L298` fn flipLayer180 · `L307` fn mirrorLayerX · `L315` fn mirrorLayerZ · `L323` fn rotateLayer90 · `L340` fn buildGridSlots · `L400` fn applyPerimeterFlush · `L517` fn measureInternalGaps · `L658` fn hasAnyOverlap · `L680` fn solveGuillotinePack · `L799` fn solveSplitBlockAlternate · `L874` fn compactSlotsTightly · `L1019` fn resolvePerimeterAlignmentChoice · `L1147` fn generatePinwheelSlots · `L1265` fn measurePairBridging · `L1394` fn pickBestInterlockTransform · `L1447` fn generateSingleLayerSlots · `L1565` fn detectFaultLines · `L1654` fn buildAndScoreEvaluation · `L2151` export pickOptimalPatternType · `L2169` export buildSmartPalletAdvisorFromEvals
- **`src/utils/palletizerReportPdf.ts` (2297 lines)**: `L99` fn loadTotaleRoomLogoPng · `L138` fn setFill · `L142` fn setStroke · `L146` fn setText · `L150` fn safeAsciiPdf · `L162` fn truncateToFit · `L173` fn getBctStatusStyle · `L191` fn sortPlacementsForOperator · `L203` fn computeLayerFootprint · `L234` fn drawTactileReportHeader · `L363` fn drawKvCard · `L415` fn drawArrowVector · `L440` fn drawDimensionLineHorizontal · `L467` fn drawDimensionLineVertical · `L494` fn drawProjectedSegmentDimension · `L539` fn drawLayerGuideCard · `L877` export exportPalletizerReportPdf
- **`src/utils/palletizerVectorExport.ts` (1350 lines)**: `L116` fn round3 · `L124` fn projectIso · `L132` fn buildFrontFace2D · `L180` fn buildCuboidFrontFaces · `L224` fn buildCuboidVisibleEdges · `L249` fn computeOccludedInterval · `L298` fn subtractInterval · `L320` fn deduplicateAndMergeSegments · `L416` fn buildChevron2DPoints · `L449` fn clip2DSegmentAgainstRects · `L500` fn buildTopViewLayerVectors · `L631` fn buildIsometricStackVectors · `L863` fn formatLayerList · `L878` export buildPalletVectorScene · `L1133` fn escapeXml · `L1145` export serializePalletVectorToSvg · `L1189` fn buildExportBaseFilename · `L1201` export getPalletVectorSceneCacheKey · `L1240` export getCachedPalletVectorScene · `L1244` export buildPalletVectorSceneCached · `L1268` export downloadPalletVectorSvg · `L1290` export exportPalletVectorPdf
- **`src/utils/vehicleLoading.ts` (1030 lines)**: `L17` fn round1 · `L21` export buildVehicleConfigFromPreset · `L64` export computeVehicleVerticalLimits · `L112` export computeSyncedPalletMaxHeight · `L194` fn buildUniformFloorCandidate · `L225` fn buildMixedFloorCandidates · `L358` export solveVehicleLoading · `L706` export solveFloorLoading · `L982` export comparePalletVsFloor

---

## 3. Express API Route Line Map (`server.ts`)

| Line | Method | Path |
| ---: | :--- | :--- |
| `L2091` | `GET` | `/api/health` |
| `L2095` | `GET` | `/api/fonts/available` |
| `L2133` | `GET` | `/api/auth/me` |
| `L2165` | `POST` | `/api/auth/register` |
| `L2263` | `POST` | `/api/auth/login` |
| `L2397` | `POST` | `/api/auth/admin-recover` |
| `L2487` | `GET` | `/api/auth/recovery-options` |
| `L2499` | `POST` | `/api/auth/admin-recover/request-otp` |
| `L2638` | `POST` | `/api/auth/admin-recover/verify-otp` |
| `L2759` | `POST` | `/api/auth/logout` |
| `L2765` | `GET` | `/api/admin/users` |
| `L2789` | `POST` | `/api/admin/users` |
| `L2853` | `PATCH` | `/api/admin/users/:id` |
| `L2938` | `POST` | `/api/admin/users/bulk-approve` |
| `L2966` | `PATCH` | `/api/admin/users/:id/status` |
| `L3031` | `PATCH` | `/api/admin/users/:id/password` |
| `L3071` | `POST` | `/api/admin/users/:id/revoke-sessions` |
| `L3111` | `DELETE` | `/api/admin/users/:id` |
| `L3157` | `POST` | `/api/admin/security/change-password` |
| `L3203` | `POST` | `/api/admin/security/rotate-recovery-key` |
| `L3227` | `GET` | `/api/admin/security/smtp` |
| `L3254` | `POST` | `/api/admin/security/smtp` |
| `L3327` | `POST` | `/api/admin/security/smtp-test` |
| `L3383` | `GET` | `/api/admin/security/agent-key` |
| `L3387` | `POST` | `/api/admin/security/agent-key` |
| `L3403` | `DELETE` | `/api/admin/security/agent-key` |
| `L3417` | `GET` | `/api/agent/skill` |
| `L3432` | `ALL` | `/api/agent/connect` |
| `L3474` | `POST` | `/api/agent/calculate` |
| `L3483` | `POST` | `/api/agent/dieline` |
| `L3507` | `GET` | `/api/agent/dieline/download` |
| `L3523` | `GET` | `/api/mcp` |
| `L3530` | `POST` | `/api/mcp` |
| `L3795` | `GET` | `/api/admin/health-radar` |
| `L4041` | `GET` | `/api/admin/audit-logs` |
| `L4092` | `GET` | `/api/admin/backup/sqlite` |
| `L4128` | `GET` | `/api/admin/backup/json` |
| `L4164` | `GET` | `/api/history` |
| `L4184` | `POST` | `/api/history` |
| `L4202` | `DELETE` | `/api/history/:id` |
| `L4211` | `GET` | `/api/projects` |
| `L4245` | `POST` | `/api/projects` |
| `L4277` | `DELETE` | `/api/projects/:id` |
