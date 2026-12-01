# Graph Report - applet  (2026-12-01)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 2659 nodes · 8568 edges · 113 communities (91 shown, 22 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 50 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- EquationTools.tsx
- StudioCommandBar.tsx
- SmallRibbonButton
- documentModel.ts
- InsertTools.tsx
- MenuPortal
- measurement.ts
- LayoutEngine.ts
- react
- types.ts
- RibbonSection
- SmallRibbonButton
- RibbonButton
- useDesignTab
- equationPresets.ts
- tableUtils.ts
- FontDialogLauncher.tsx
- useFileTab
- shapesTool.tsx
- useEditor
- WriteInsertFieldsGroup.tsx
- lucide-react
- dependencies
- EditorContext.tsx
- mathUtils.ts
- PageConfig
- JSONDocumentModel
- HomeTab.tsx
- devDependencies
- draft.ts
- ViewTab.tsx
- App.tsx
- package.json
- CustomMargin/PageSetupDialog.tsx
- documentTestSuite.ts
- EditorPage/EditorPage.tsx
- PrintModal.tsx
- Ribbon.tsx
- HTMLImportEngine
- historyManager.ts
- useDrawTab
- ReviewTab.tsx
- GestureContext.tsx
- DocumentModelContext.tsx
- Paginator.ts
- PaginationLoop.ts
- renderingPipelineManager.ts
- LayoutDiagnostics
- LayoutSession.ts
- PrintLayoutView.tsx
- ribbonAndPortal.test.tsx
- vectorPdfEngine.ts
- compilerOptions
- tiptapJSONToJSONDocument
- NumberingEngine
- TypographyEngine
- styleSystem.ts
- PaginationDecisionService.ts
- vite.config.ts
- PluginSDK
- htmlToJSONDocument
- Editor.tsx
- imageContentExtractor.ts
- pluginSDK.ts
- RibbonSeparator
- BenchmarkModal.tsx
- parseTiptapBlockNode
- CheckpointEngine
- DocumentTransactionManager
- ResourceManager
- IdentityExtension.ts
- eslint.config.js
- MeasurementService
- JsonDocInspectorSidebar.tsx
- CrossReferenceEngine
- wrangler.json
- scripts
- DocumentMigrationRegistry
- ParserRegistry
- formulaEngine.ts
- CommandRegistry
- serialize
- GhostPage.tsx
- anchorEngine.ts
- documentConverter.ts
- DocumentPluginRegistry
- CollaborationService
- CommentService
- ILayoutService
- IStyleService
- FieldsEngine
- ReferenceGraph
- TemplateEngine
- StylesGroup.tsx
- MockResizeObserver
- setup.ts
- mergeContinuationTables
- RenderingPipelineManager
- virtualizationAndZoom.test.ts
- DiagnosticsService
- mathAutoCorrect.ts
- marked
- pagedjs@^0.4.3
- @tanstack/react-virtual
- @tiptap/pm@^2.2.4
- @tiptap/starter-kit
- MockResizeObserver
- numberingEngine.ts
- NumberingFormatter
- useResponsive.ts
- FindReplaceDialog

## God Nodes (most connected - your core abstractions)
1. `react` - 418 edges
2. `useEditor()` - 308 edges
3. `lucide-react` - 275 edges
4. `RibbonSection()` - 151 edges
5. `RibbonButton` - 147 edges
6. `MenuPortal()` - 108 edges
7. `PageConfig` - 77 edges
8. `EditorPageComponent()` - 73 edges
9. `TableLayoutTab()` - 52 edges
10. `react-dom` - 46 edges

## Surprising Connections (you probably didn't know these)
- `WebLayoutViewProps` --references--> `PageConfig`  [EXTRACTED]
  components/ribbon/tabs/ViewTab/views/WebLayoutView.tsx → types.ts
- `GhostPageProps` --references--> `PageConfig`  [EXTRACTED]
  components/ui/GhostPage.tsx → types.ts
- `LayoutPage` --references--> `PageConfig`  [EXTRACTED]
  utils/layoutEngine.ts → types.ts
- `deleteCol()` --calls--> `deleteTableColumn()`  [EXTRACTED]
  components/EditorPage/EditorPage.tsx → utils/tableUtils.ts
- `deleteRow()` --calls--> `deleteTableRow()`  [EXTRACTED]
  components/EditorPage/EditorPage.tsx → utils/tableUtils.ts

## Import Cycles
- 3-file cycle: `utils/layout/LayoutContext.ts -> utils/layout/LayoutEngine.ts -> utils/layout/SplitStrategy.ts -> utils/layout/LayoutContext.ts`
- 3-file cycle: `utils/layout/LayoutContext.ts -> utils/layout/MeasurementService.ts -> utils/layout/SplitStrategy.ts -> utils/layout/LayoutContext.ts`
- 4-file cycle: `utils/layout/LayoutContext.ts -> utils/layout/LayoutEngine.ts -> utils/layout/strategies/TableSplitStrategy.ts -> utils/layout/SplitStrategy.ts -> utils/layout/LayoutContext.ts`
- 4-file cycle: `utils/layout/LayoutContext.ts -> utils/layout/LayoutEngine.ts -> utils/layout/SplitStrategyRegistry.ts -> utils/layout/SplitStrategy.ts -> utils/layout/LayoutContext.ts`
- 4-file cycle: `utils/layout/LayoutContext.ts -> utils/layout/LayoutEngine.ts -> utils/layout/strategies/AtomicSplitStrategy.ts -> utils/layout/SplitStrategy.ts -> utils/layout/LayoutContext.ts`
- 4-file cycle: `utils/layout/LayoutContext.ts -> utils/layout/LayoutEngine.ts -> utils/layout/strategies/ParagraphSplitStrategy.ts -> utils/layout/SplitStrategy.ts -> utils/layout/LayoutContext.ts`
- 4-file cycle: `utils/layout/LayoutContext.ts -> utils/layout/LayoutEngine.ts -> utils/layout/PolicyRegistry.ts -> utils/layout/SplitStrategy.ts -> utils/layout/LayoutContext.ts`
- 5-file cycle: `utils/layout/LayoutContext.ts -> utils/layout/LayoutEngine.ts -> utils/layout/PolicyRegistry.ts -> utils/layout/SplitStrategyRegistry.ts -> utils/layout/SplitStrategy.ts -> utils/layout/LayoutContext.ts`

## Communities (113 total, 22 thin omitted)

### Community 0 - "EquationTools.tsx"
Cohesion: 0.05
Nodes (47): StudioButton, StudioButtonProps, StudioButtonGroup(), StudioButtonGroupProps, StudioDivider(), StudioDropdown(), StudioDropdownItem, StudioDropdownProps (+39 more)

### Community 1 - "StudioCommandBar.tsx"
Cohesion: 0.07
Nodes (38): CaptionsGroup(), CrossReferenceTool(), InsertCaptionTool(), InsertTableFiguresTool(), UpdateTableFiguresTool(), BibliographyTool(), CitationsBibliographyGroup(), InsertCitationTool() (+30 more)

### Community 2 - "SmallRibbonButton"
Cohesion: 0.10
Nodes (10): EditorEmptyStateProps, RibbonButton, RibbonButtonProps, AddinsGroup(), GetAddinsTool(), MyAddinsTool(), CommentsGroup(), CommentTool() (+2 more)

### Community 3 - "documentModel.ts"
Cohesion: 0.03
Nodes (57): AccessibilityAltTextRule, BlockParser, CommandContext, CommandResult, defaultCommandRegistry, defaultParserRegistry, defaultPluginRegistry, defaultSerializerRegistry (+49 more)

### Community 4 - "InsertTools.tsx"
Cohesion: 0.09
Nodes (34): MenuPortalProps, ClipboardGroup(), CutCopyTools(), PasteTool(), DropdownButtonProps, DropdownToolBtn, GroupRow(), ToolBtn (+26 more)

### Community 5 - "MenuPortal"
Cohesion: 0.09
Nodes (36): RibbonSection(), RibbonSectionProps, ConvertGroup(), InkToMathTool(), InkToShapeTool(), SNAP_SHAPES, DrawingToolsGroup(), EraserTool() (+28 more)

### Community 6 - "measurement.ts"
Cohesion: 0.14
Nodes (51): applySortColumn(), deleteTable(), handleEditorClick(), handleKeyDown(), handleSmartPointerMove(), handleTableNavigation(), handleTableInsert(), SHADING_COLORS (+43 more)

### Community 7 - "LayoutEngine.ts"
Cohesion: 0.09
Nodes (32): SmallRibbonButton(), MacrosGroup(), MacrosTool(), PageMovementGroup(), SideToSideTool(), VerticalTool(), DocumentPropertiesGroup(), PropertiesTool() (+24 more)

### Community 8 - "react"
Cohesion: 0.08
Nodes (30): CARET_BLOCK_TAGS, EditorPage, ResizerOverlay(), handlePointerDown(), ResizerOverlayProps, SortModal(), SortModalProps, TableContextMenu() (+22 more)

### Community 9 - "types.ts"
Cohesion: 0.11
Nodes (25): HeaderFooterTab(), DocumentInfoTool(), InsertGroup(), OptionsGroup(), PositionGroup(), PositionInput(), DropdownButton, DropdownButtonProps (+17 more)

### Community 10 - "RibbonSection"
Cohesion: 0.11
Nodes (25): MenuPortal(), DropdownButtonProps, DropdownRibbonButton, FormattingCard, DesignTab(), DesignTabContext, DesignTabContextType, DesignTabProvider() (+17 more)

### Community 11 - "SmallRibbonButton"
Cohesion: 0.05
Nodes (18): JsonDocInspectorSidebar(), renderTreeNode(), toggleNode(), useDocumentModel(), Bookmark, CrossReferenceEngine, CrossReferenceSource, CrossReferenceTargetType (+10 more)

### Community 12 - "RibbonButton"
Cohesion: 0.07
Nodes (28): EditorTool(), escapeRegExp(), ProofingDialog(), ProofingDialogProps, replaceFirstWordInHtml(), ProofingGroup(), SpellingGrammarTool(), QUICK_WORDS (+20 more)

### Community 13 - "useDesignTab"
Cohesion: 0.05
Nodes (24): EditorEmptyState(), EditorPageComponent(), deleteCol(), deleteRow(), getCaretCharacterOffsetWithin(), handleContextMenu(), handleEditorPaste(), handleEditorPointerUp() (+16 more)

### Community 14 - "equationPresets.ts"
Cohesion: 0.11
Nodes (20): AlignmentTools(), ArrangeGroup(), LayeringTools(), PositionTool(), WrapTextTool(), DropdownButton, DropdownButtonProps, LayoutTab() (+12 more)

### Community 15 - "tableUtils.ts"
Cohesion: 0.11
Nodes (18): getMathComplexity(), StaticMathPreview(), StructureDropdown(), StructureOption, StructureSection, TabButton(), AccentTool(), BracketTool() (+10 more)

### Community 16 - "FontDialogLauncher.tsx"
Cohesion: 0.10
Nodes (36): insertSymbol(), insertSymbolAtSelection(), CATEGORIES, FONT_STYLE_CLASS, FontStyleMode, SymbolDialogTab, SymbolPickerDialog(), handleHexJump() (+28 more)

### Community 17 - "useFileTab"
Cohesion: 0.07
Nodes (19): AppContent(), CommentsSidebar(), ErrorBoundary, ErrorBoundaryProps, ErrorBoundaryState, MobileSelectionToolbar(), NotesSidebar(), PageBordersDialog() (+11 more)

### Community 18 - "shapesTool.tsx"
Cohesion: 0.08
Nodes (34): EditorPageProps, PrintLayoutViewProps, countCharsFromHtml(), countWordsFromHtml(), CustomParagraph, CustomTable, CustomTableCell, CustomTableHeader (+26 more)

### Community 19 - "useEditor"
Cohesion: 0.16
Nodes (34): SmartArtDesignTab(), SmartArtDialog(), renderNodeRows(), SmartArtDialogProps, addSmartArtNode(), cloneSmartArtConfig(), countAllNodes(), createDefaultNodesForLayout() (+26 more)

### Community 20 - "WriteInsertFieldsGroup.tsx"
Cohesion: 0.14
Nodes (17): LayoutTabProps, MarginTabProps, PageSetupDialogProps, PaperTabProps, PageConfig, ContinuationManager, GeometryCache, GeometryCalculator (+9 more)

### Community 21 - "lucide-react"
Cohesion: 0.12
Nodes (21): DocumentGroup(), InfoTool(), NewTool(), OpenTool(), OutputGroup(), OutputTool(), InfoModal, NewModal (+13 more)

### Community 22 - "dependencies"
Cohesion: 0.10
Nodes (35): ConvertToTextModal(), ConvertToTextModalProps, TableLayoutTab(), autoFit(), deleteCol(), deleteRow(), deleteTable(), distributeCols() (+27 more)

### Community 23 - "EditorContext.tsx"
Cohesion: 0.17
Nodes (32): configureMathFieldElement(), convertActiveEquationToText(), convertAllEquations(), convertSelectionToEquation(), EquationJustification, escapeLatexHtml(), focusMathFieldWithKeyboard(), getActiveEditorElement() (+24 more)

### Community 24 - "mathUtils.ts"
Cohesion: 0.12
Nodes (24): SmallRibbonButton, CreateGroup(), EnvelopesTool(), LabelsTool(), FinishGroup(), FinishMergeTool(), MailingsTab(), CheckErrorsTool() (+16 more)

### Community 25 - "PageConfig"
Cohesion: 0.09
Nodes (32): activeCalibration, createInchPaperDef(), createPaperDef(), DEFAULT_DPI, DEFAULT_PAGE_CONFIG_STORAGE_KEY, EMUS_PER_INCH, EMUS_PER_POINT, EMUS_PER_TWIP (+24 more)

### Community 26 - "JSONDocumentModel"
Cohesion: 0.14
Nodes (17): AcceptTool(), ChangesGroup(), NextChangeTool(), PreviousChangeTool(), RejectTool(), CommentsGroup(), DeleteCommentTool(), NewCommentTool() (+9 more)

### Community 27 - "HomeTab.tsx"
Cohesion: 0.12
Nodes (18): createMockContext(), containsPageBreak(), isAtomicElement(), SplitContext, SplitResult, SplitStatus, Atomic, Deferred (+10 more)

### Community 28 - "devDependencies"
Cohesion: 0.12
Nodes (29): BlockArrowShapes, EquationShapes, StarsAndBannersShapes, ALL_SHAPES, buildShapeWrapperStyle(), createShapeConfig(), escapeHtml(), findShapeDef() (+21 more)

### Community 29 - "draft.ts"
Cohesion: 0.07
Nodes (33): dependencies, html2canvas@^1.4.1, jspdf@^4.2.1, lucide-react@^0.554.0, mammoth@^1.12.0, marked@^18.0.5, pagedjs@^0.4.3, react@^19.2.0 (+25 more)

### Community 30 - "ViewTab.tsx"
Cohesion: 0.16
Nodes (16): InfoModal(), SmallRibbonButton, BlankPageTool(), CoverPageTool(), COVERS, PageBreakTool(), PagesGroup(), DateTimeTool() (+8 more)

### Community 31 - "App.tsx"
Cohesion: 0.09
Nodes (19): CHART_PALETTES, ChartKind, ChartRow, ChartTool(), esc(), renderChartSVG(), ICON_COLORS, ICON_SIZES (+11 more)

### Community 32 - "package.json"
Cohesion: 0.14
Nodes (19): App(), DocumentModelProvider(), EditorContext, defaultGestureState, fallbackContextValue, GestureContext, GestureContextType, GestureLockOptions (+11 more)

### Community 33 - "CustomMargin/PageSetupDialog.tsx"
Cohesion: 0.14
Nodes (19): LoadingSpinner(), LoadingSpinnerProps, renderModalContent(), ModalLoading(), DesktopPrintPreview(), getVerticalAlignStyle(), MobilePrintPreview(), PrintModal() (+11 more)

### Community 34 - "documentTestSuite.ts"
Cohesion: 0.13
Nodes (17): ApplyToSection(), CompactSelect(), CompactUnitInput(), commitValue(), RenderSubTabs(), LayoutSubTab, LayoutTab(), MarginTab() (+9 more)

### Community 35 - "EditorPage/EditorPage.tsx"
Cohesion: 0.09
Nodes (22): LayoutContext, OverflowReason, Atomic, Deferred, KeepTogether, Oversized, PaginationAction, Atomic (+14 more)

### Community 36 - "PrintModal.tsx"
Cohesion: 0.14
Nodes (21): HorizontalScrollContainer(), WebLayoutView(), handleKeyDown(), WebLayoutViewProps, StatusBar(), StatusBarProps, useGestureContext(), TouchSample (+13 more)

### Community 37 - "Ribbon.tsx"
Cohesion: 0.11
Nodes (6): GeometryCacheEntry, LayoutDiagnostics, LayoutVersion, getLayoutId(), hashString(), MeasurementCache

### Community 38 - "HTMLImportEngine"
Cohesion: 0.11
Nodes (18): StyleGallery(), StylesGroup(), CompactUnitInputProps, PageSetupDialog(), handleSetAsDefault(), renderPreview(), Tab, DragTarget (+10 more)

### Community 39 - "historyManager.ts"
Cohesion: 0.07
Nodes (27): devDependencies, eslint@^9.39.3, jsdom@^30.1.3, @testing-library/dom@^10.4.2, @testing-library/react@^16.3.3, @types/html2canvas@^0.5.35, @types/jszip@^3.4.0, @types/node@^22.14.0 (+19 more)

### Community 40 - "useDrawTab"
Cohesion: 0.18
Nodes (9): LayoutEngine, LayoutEngineConfiguration, PolicyRegistry, PolicyRule, OversizedMode, SplitMode, SplitStrategy, SplitStrategyRegistry (+1 more)

### Community 41 - "ReviewTab.tsx"
Cohesion: 0.14
Nodes (18): EquationGalleryMenu(), EquationGalleryMenuProps, MathKeyboardMode, EquationBoxTool(), InkEquationTool(), getPos(), handleInsert(), handlePointerDown() (+10 more)

### Community 42 - "GestureContext.tsx"
Cohesion: 0.14
Nodes (21): DesignTab, DrawTab, FileTab, HomeTab, InsertTab, LayoutTab, MailingsTab, ReferencesTab (+13 more)

### Community 43 - "DocumentModelContext.tsx"
Cohesion: 0.08
Nodes (24): clsx@^2.1.0, hyperformula@^3.3.0, jszip@^3.10.1, motion@^12.42.1, @radix-ui/react-dialog@^1.1.17, @tiptap/extension-highlight@^2.2.4, @tiptap/extension-placeholder@^2.2.4, @tiptap/pm@^2.2.4 (+16 more)

### Community 44 - "Paginator.ts"
Cohesion: 0.25
Nodes (13): SymbolBtn(), SymbolCategoryDropdown(), ArrowsTool(), BasicMathTool(), GeometryTool(), GreekLettersTool(), LetterLikeSymbolsTool(), NegatedRelationsTool() (+5 more)

### Community 46 - "renderingPipelineManager.ts"
Cohesion: 0.19
Nodes (20): BLOCK_TAGS, CursorSnapshot, findClosestPageIndex(), findTargetPageForSnapshot(), findTargetPageForTableAnchor(), getCursorSnapshot(), getNodeTextLength(), getOffsetInNode() (+12 more)

### Community 47 - "LayoutDiagnostics"
Cohesion: 0.17
Nodes (9): makePageConfig(), makeSnapshot(), areSnapshotsEqual(), cloneHistoryEntry(), cloneSnapshot(), DocumentHistoryEngine, DocumentSnapshot, HistoryCursorMeta (+1 more)

### Community 48 - "LayoutSession.ts"
Cohesion: 0.11
Nodes (19): BORDER_WIDTH_OPTIONS, COLOR_PRESETS, DEFAULT_BORDER, PageBordersDialogProps, MarginSubTab, ApplyToType, DocumentAdjustments, DocumentState (+11 more)

### Community 49 - "PrintLayoutView.tsx"
Cohesion: 0.15
Nodes (19): BORDER_LINE_STYLES, BORDER_PRESETS, BORDER_WIDTHS, COLORS, PEN_COLORS, TableDesignTab(), applyBorderMode(), applyThemePreset() (+11 more)

### Community 50 - "ribbonAndPortal.test.tsx"
Cohesion: 0.17
Nodes (14): AccessibilityGroup(), CheckAccessibilityTool(), CompareGroup(), CompareTool(), HideInkTool(), InkGroup(), LanguageGroup(), LanguageTool() (+6 more)

### Community 51 - "vectorPdfEngine.ts"
Cohesion: 0.18
Nodes (17): ImageContentExtractionModal(), handleFileChange(), handleModeChange(), handleProcessImage(), handleUrlSubmit(), ImageContentExtractionModalProps, handleQuickFileSelect(), buildEditableDocumentHTML() (+9 more)

### Community 52 - "compilerOptions"
Cohesion: 0.11
Nodes (11): vite@^6.2.0, @vitejs/plugin-react@^5.0.0, vite, @vitejs/plugin-react, cloudflareSpaPlugin(), __dirname, __filename, mathliveAssetsPlugin() (+3 more)

### Community 53 - "tiptapJSONToJSONDocument"
Cohesion: 0.11
Nodes (10): defaultMigrationRegistry, DevelopmentImmutability, DocumentDiffPatchEngine, DocumentIncrementalParser, HeadingElement, ImageElement, SectionElement, validateDocumentNode() (+2 more)

### Community 54 - "NumberingEngine"
Cohesion: 0.18
Nodes (17): getResponsiveMinFloor(), applyDeviceSizingCssVars(), DEVICE_SIZING_PROFILES, DeviceSizingProfile, getDeviceSizingCssVars(), GLOBAL_SIZING_MULTIPLIERS, GlobalSizingMultipliers, resolveDeviceSizing() (+9 more)

### Community 55 - "TypographyEngine"
Cohesion: 0.13
Nodes (11): useAutoSave(), DocumentEndnote, DocumentFootnote, SaveStatus, AnchorAffinity, AnchorEngine, DocumentAnchor, JSONDocumentModel (+3 more)

### Community 56 - "styleSystem.ts"
Cohesion: 0.15
Nodes (7): BenchmarkModal(), BenchmarkModalProps, BenchmarkTool(), IncrementalPaginator, LayoutSandboxImpl, Paginator, PaginatorResult

### Community 57 - "PaginationDecisionService.ts"
Cohesion: 0.13
Nodes (15): Comment, DocumentModelContext, DocumentModelContextType, INITIAL_COMMENTS, computeComplexityScore(), computeDocumentState(), computeLiveStats(), DocumentStats (+7 more)

### Community 58 - "vite.config.ts"
Cohesion: 0.25
Nodes (10): RibbonSeparator(), ConversionsGroup(), ConvertTool(), LaTaxTool(), UnicodeTool(), EquationTab(), EquationTabContext, EquationTabContextType (+2 more)

### Community 59 - "PluginSDK"
Cohesion: 0.13
Nodes (12): OpenModal(), handleBatchExport(), handleDownloadPDF(), fast-check@^4.10.2, fast-check, htmlToJSONDocument(), jsonDocumentToHtml(), parseBlockElement() (+4 more)

### Community 60 - "htmlToJSONDocument"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 61 - "Editor.tsx"
Cohesion: 0.15
Nodes (12): handleImageUpdate(), BasicShapes, FlowchartShapes, LineShapes, RectangleShapes, TEST_PAGE_CONFIG, convertSmartArtToShapesHTML(), convertSmartArtToTextHTML() (+4 more)

### Community 62 - "imageContentExtractor.ts"
Cohesion: 0.21
Nodes (15): FontDialogLauncher(), handleApply(), ModernCheckbox(), ModernSelect(), TabButton(), FontSizeTool(), applySize(), handleGrow() (+7 more)

### Community 63 - "pluginSDK.ts"
Cohesion: 0.29
Nodes (15): jspdf, pxToPt(), generateVectorPdfFromPages(), mapFontFamily(), mapFontStyle(), parseCssColor(), ParsedColor, renderComplexScriptElement() (+7 more)

### Community 65 - "BenchmarkModal.tsx"
Cohesion: 0.17
Nodes (14): SelectionType, TableFormulaDialog(), calculateLiveValue(), getCellAddress(), getColumnName(), handleApplyFinalValue(), TableFormulaDialogProps, WizardStep (+6 more)

### Community 66 - "parseTiptapBlockNode"
Cohesion: 0.23
Nodes (6): ptToPx(), FontMetrics, ParagraphTypographyConfig, TextMeasurementResult, TypographyEngine, WrappedLine

### Community 67 - "CheckpointEngine"
Cohesion: 0.18
Nodes (7): getStyleResolver(), resolveStyle(), createDefaultStyleSystem(), DocumentStyle, DocumentStyleSystem, StyleResolver, StyleType

### Community 68 - "DocumentTransactionManager"
Cohesion: 0.18
Nodes (11): getLogicalTableAndRowIndex(), handleColDoubleClick(), handleColPointerDown(), handlePointerUp(), handleRowPointerDown(), handlePointerUp(), applyWidthToScope(), autoFitTableColumnToContent() (+3 more)

### Community 69 - "ResourceManager"
Cohesion: 0.24
Nodes (7): Editor(), ResponsiveContainer(), MiniToolbar(), ReadLayoutView(), GhostDocument(), Skeleton(), useTheme()

### Community 70 - "IdentityExtension.ts"
Cohesion: 0.38
Nodes (14): TableStudioTray(), addColLeft(), addColRight(), addRowAbove(), addRowBelow(), commitPrintLayoutTable(), deleteCol(), deleteRow() (+6 more)

### Community 71 - "eslint.config.js"
Cohesion: 0.32
Nodes (14): createSmartArtHTML(), escapeXml(), hexToRgb(), mixColor(), renderSmartArtSVG(), colorAt(), drawShapeBox(), getFill() (+6 more)

### Community 72 - "MeasurementService"
Cohesion: 0.24
Nodes (4): ParagraphInput, IndentTools(), ParagraphGroup(), SpacingTools()

### Community 73 - "JsonDocInspectorSidebar.tsx"
Cohesion: 0.36
Nodes (7): CheckboxItem(), GridlinesCheckTool(), JsonInspectorCheckTool(), NavPaneCheckTool(), RulerCheckTool(), ShowGroup(), useViewTab()

### Community 74 - "CrossReferenceEngine"
Cohesion: 0.22
Nodes (12): parseInlineStyle(), parseTiptapBlockNode(), parseTiptapEquationNode(), parseTiptapFallbackNode(), parseTiptapHeadingNode(), parseTiptapImageNode(), parseTiptapInlineNodes(), parseTiptapMarks() (+4 more)

### Community 75 - "wrangler.json"
Cohesion: 0.22
Nodes (5): ParserStage, TiptapFinalizationStage, tiptapJSONToJSONDocument(), TiptapNormalizationStage, TiptapValidationStage

### Community 76 - "scripts"
Cohesion: 0.30
Nodes (9): DropdownButtonProps, DropdownRibbonButton(), DrawShapesTool(), getShapeHtml(), ShapeCategory, ShapeItem, ShapesMenu, ShapeSizePreset (+1 more)

### Community 77 - "DocumentMigrationRegistry"
Cohesion: 0.27
Nodes (7): DictateTool(), ReadAloudTool(), handleReadAloud(), stopAudio(), VoiceGroup(), IWindowWithSpeech, useDictation()

### Community 79 - "formulaEngine.ts"
Cohesion: 0.17
Nodes (11): BlockMovedEvent, CacheHitEvent, CacheMissEvent, LayoutEvent, LayoutEventListener, LayoutEventType, LogEvent, MeasureEvent (+3 more)

### Community 81 - "serialize"
Cohesion: 0.33
Nodes (6): EditingGroup(), FindReplaceDialog, FindReplaceDialogProps, FindTool(), ReplaceTool(), SelectTool()

### Community 82 - "GhostPage.tsx"
Cohesion: 0.22
Nodes (8): GhostPage, GhostPageProps, MARGIN_PRESETS, PAGE_MARGIN_PADDING, PAGE_SIZES, TABS, mockConfig, MarginValues

### Community 83 - "anchorEngine.ts"
Cohesion: 0.18
Nodes (10): @eslint/js@^9.14.0, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.5.2, globals@^17.4.0, typescript-eslint@^8.56.1, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 85 - "DocumentPluginRegistry"
Cohesion: 0.22
Nodes (5): ColorTools(), HIGHLIGHT_COLORS, rgbToHex(), STANDARD_COLORS, THEME_COLORS

### Community 86 - "CollaborationService"
Cohesion: 0.25
Nodes (3): SmartFileNameInput(), handleSuggest(), suggestTitleFromContent()

### Community 87 - "CommentService"
Cohesion: 0.22
Nodes (8): assets, directory, not_found_handling, compatibility_date, name, preview_urls, $schema, workers_dev

### Community 88 - "ILayoutService"
Cohesion: 0.25
Nodes (8): scripts, build, deploy, dev, lint, preview, test, test:watch

### Community 89 - "IStyleService"
Cohesion: 0.32
Nodes (3): DocumentMigration, DocumentMigrationRegistry, migrateDocumentToTargetVersion()

### Community 91 - "ReferenceGraph"
Cohesion: 0.29
Nodes (3): CommentExtension, EndnoteReferenceExtension, FootnoteReferenceExtension

### Community 93 - "StylesGroup.tsx"
Cohesion: 0.29
Nodes (4): jsonDocumentToMarkdown(), renderTextRunToMarkdown(), serialize(), SerializerRegistry

### Community 94 - "MockResizeObserver"
Cohesion: 0.53
Nodes (5): check_cmd(), link_system_bin(), PATH, setup-ai-tools.sh script, verify_tools()

### Community 97 - "RenderingPipelineManager"
Cohesion: 0.40
Nodes (4): DeleteCellsModal(), DeleteCellsModalProps, DeleteCellsMode, OPTIONS

### Community 101 - "mathAutoCorrect.ts"
Cohesion: 0.67
Nodes (3): FindReplaceDialog(), findNext(), replaceCurrent()

### Community 102 - "marked"
Cohesion: 0.83
Nodes (3): FocusTool(), ImmersiveGroup(), ImmersiveReaderTool()

## Knowledge Gaps
- **29 isolated node(s):** `COLLABORATE`, `DESIGN`, `EQUATION`, `FORMAT`, `HEADER_FOOTER` (+24 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 708 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `SmallRibbonButton` to `EquationTools.tsx`, `StudioCommandBar.tsx`, `InsertTools.tsx`, `MenuPortal`, `measurement.ts`, `LayoutEngine.ts`, `react`, `types.ts`, `RibbonSection`, `SmallRibbonButton`, `RibbonButton`, `equationPresets.ts`, `tableUtils.ts`, `FontDialogLauncher.tsx`, `useFileTab`, `shapesTool.tsx`, `useEditor`, `lucide-react`, `dependencies`, `EditorContext.tsx`, `mathUtils.ts`, `JSONDocumentModel`, `devDependencies`, `draft.ts`, `ViewTab.tsx`, `App.tsx`, `package.json`, `CustomMargin/PageSetupDialog.tsx`, `documentTestSuite.ts`, `PrintModal.tsx`, `HTMLImportEngine`, `ReviewTab.tsx`, `GestureContext.tsx`, `DocumentModelContext.tsx`, `Paginator.ts`, `renderingPipelineManager.ts`, `LayoutSession.ts`, `PrintLayoutView.tsx`, `ribbonAndPortal.test.tsx`, `vectorPdfEngine.ts`, `NumberingEngine`, `TypographyEngine`, `styleSystem.ts`, `PaginationDecisionService.ts`, `vite.config.ts`, `imageContentExtractor.ts`, `BenchmarkModal.tsx`, `ResourceManager`, `MeasurementService`, `JsonDocInspectorSidebar.tsx`, `scripts`, `DocumentMigrationRegistry`, `serialize`, `GhostPage.tsx`, `DocumentPluginRegistry`, `RenderingPipelineManager`, `marked`?**
  _High betweenness centrality (0.261) - this node is a cross-community bridge._
- **What connects `COLLABORATE`, `DESIGN`, `EQUATION` to the rest of the system?**
  _29 weakly-connected nodes found - possible missing edges._
- **Should `EquationTools.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.050793650793650794 - nodes in this community are weakly interconnected._
- **Why does `useEditor()` connect `ViewTab.tsx` to `EquationTools.tsx`, `StudioCommandBar.tsx`, `SmallRibbonButton`, `InsertTools.tsx`, `MenuPortal`, `measurement.ts`, `LayoutEngine.ts`, `react`, `types.ts`, `RibbonSection`, `SmallRibbonButton`, `RibbonButton`, `useDesignTab`, `equationPresets.ts`, `useFileTab`, `shapesTool.tsx`, `useEditor`, `lucide-react`, `JSONDocumentModel`, `devDependencies`, `App.tsx`, `package.json`, `CustomMargin/PageSetupDialog.tsx`, `documentTestSuite.ts`, `PrintModal.tsx`, `HTMLImportEngine`, `GestureContext.tsx`, `renderingPipelineManager.ts`, `LayoutSession.ts`, `styleSystem.ts`, `PaginationDecisionService.ts`, `PluginSDK`, `imageContentExtractor.ts`, `ResourceManager`, `IdentityExtension.ts`, `MeasurementService`, `JsonDocInspectorSidebar.tsx`, `scripts`, `DocumentMigrationRegistry`, `serialize`, `DocumentPluginRegistry`, `CollaborationService`, `DiagnosticsService`, `mathAutoCorrect.ts`?**
  _High betweenness centrality (0.166) - this node is a cross-community bridge._
- **Should `StudioCommandBar.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07003129890453834 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `SmallRibbonButton` to `EquationTools.tsx`, `StudioCommandBar.tsx`, `InsertTools.tsx`, `MenuPortal`, `measurement.ts`, `LayoutEngine.ts`, `react`, `types.ts`, `RibbonSection`, `SmallRibbonButton`, `RibbonButton`, `equationPresets.ts`, `tableUtils.ts`, `FontDialogLauncher.tsx`, `useFileTab`, `useEditor`, `lucide-react`, `dependencies`, `EditorContext.tsx`, `mathUtils.ts`, `JSONDocumentModel`, `devDependencies`, `draft.ts`, `ViewTab.tsx`, `App.tsx`, `package.json`, `CustomMargin/PageSetupDialog.tsx`, `documentTestSuite.ts`, `PrintModal.tsx`, `HTMLImportEngine`, `ReviewTab.tsx`, `GestureContext.tsx`, `DocumentModelContext.tsx`, `Paginator.ts`, `renderingPipelineManager.ts`, `LayoutSession.ts`, `PrintLayoutView.tsx`, `vectorPdfEngine.ts`, `styleSystem.ts`, `vite.config.ts`, `imageContentExtractor.ts`, `BenchmarkModal.tsx`, `MeasurementService`, `scripts`, `DocumentMigrationRegistry`, `serialize`, `GhostPage.tsx`, `DocumentPluginRegistry`, `RenderingPipelineManager`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `SmallRibbonButton` be split into smaller, more focused modules?**
  _Cohesion score 0.09939637826961771 - nodes in this community are weakly interconnected._