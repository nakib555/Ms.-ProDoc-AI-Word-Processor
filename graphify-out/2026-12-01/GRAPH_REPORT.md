# Graph Report - applet  (2026-12-01)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 2658 nodes · 8565 edges · 115 communities (99 shown, 16 thin omitted)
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
- DocumentParserRegistry
- DiagnosticsService
- mathAutoCorrect.ts
- marked
- motion@^12.42.1
- pagedjs@^0.4.3
- @tanstack/react-virtual
- @tiptap/pm@^2.2.4
- @tiptap/starter-kit
- MockResizeObserver
- numberingEngine.ts
- NumberingFormatter
- useResponsive.ts
- FindReplaceDialog
- DocumentParserRegistry
- graphify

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
- `JsonDocInspectorSidebar()` --calls--> `Bookmark`  [EXTRACTED]
  components/JsonDocInspectorSidebar.tsx → utils/crossReferenceEngine.ts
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

## Communities (115 total, 16 thin omitted)

### Community 0 - "EquationTools.tsx"
Cohesion: 0.05
Nodes (37): CommentExtension, EndnoteReferenceExtension, FootnoteReferenceExtension, SNAP_SHAPES, InfoModal(), ClipboardGroup(), CutCopyTools(), PasteTool() (+29 more)

### Community 1 - "StudioCommandBar.tsx"
Cohesion: 0.07
Nodes (46): DropdownButtonProps, DropdownToolBtn, GroupRow(), ToolBtn, ColorTools(), HIGHLIGHT_COLORS, rgbToHex(), STANDARD_COLORS (+38 more)

### Community 2 - "SmallRibbonButton"
Cohesion: 0.08
Nodes (35): EditorEmptyStateProps, RibbonButton, RibbonButtonProps, AddinsGroup(), GetAddinsTool(), MyAddinsTool(), SmallRibbonButton, CreateGroup() (+27 more)

### Community 3 - "documentModel.ts"
Cohesion: 0.03
Nodes (56): AccessibilityAltTextRule, BlockParser, CommandContext, CommandResult, defaultCommandRegistry, defaultParserRegistry, defaultPluginRegistry, defaultSerializerRegistry (+48 more)

### Community 4 - "InsertTools.tsx"
Cohesion: 0.07
Nodes (47): Editor(), ResponsiveContainer(), MiniToolbar(), BLOCK_TAGS, CursorSnapshot, findClosestPageIndex(), findTargetPageForSnapshot(), findTargetPageForTableAnchor() (+39 more)

### Community 5 - "MenuPortal"
Cohesion: 0.06
Nodes (32): AcceptTool(), ChangesGroup(), NextChangeTool(), PreviousChangeTool(), RejectTool(), SmallRibbonButton, EditorTool(), escapeRegExp() (+24 more)

### Community 6 - "measurement.ts"
Cohesion: 0.09
Nodes (34): CaptionsGroup(), CrossReferenceTool(), InsertTableFiguresTool(), UpdateTableFiguresTool(), BibliographyTool(), CitationsBibliographyGroup(), InsertCitationTool(), ManageSourcesTool() (+26 more)

### Community 7 - "LayoutEngine.ts"
Cohesion: 0.08
Nodes (25): AlignmentTools(), ArrangeGroup(), LayeringTools(), PositionTool(), WrapTextTool(), DropdownButton, DropdownButtonProps, ParagraphInput (+17 more)

### Community 8 - "react"
Cohesion: 0.10
Nodes (25): StudioButton, StudioButtonProps, StudioButtonGroup(), StudioButtonGroupProps, StudioDivider(), StudioDropdown(), StudioDropdownItem, StudioDropdownProps (+17 more)

### Community 9 - "types.ts"
Cohesion: 0.10
Nodes (22): RibbonSection(), RibbonSectionProps, PositionGroup(), PositionInput(), CommentsGroup(), CommentTool(), MediaGroup(), OnlineVideoTool() (+14 more)

### Community 10 - "RibbonSection"
Cohesion: 0.12
Nodes (24): DropdownButtonProps, DropdownRibbonButton, FormattingCard, DesignTab(), DesignTabContext, DesignTabContextType, DesignTabProvider(), useDesignTab() (+16 more)

### Community 11 - "SmallRibbonButton"
Cohesion: 0.05
Nodes (24): EditorEmptyState(), EditorPageComponent(), deleteCol(), deleteRow(), getCaretCharacterOffsetWithin(), handleContextMenu(), handleEditorPaste(), handleEditorPointerUp() (+16 more)

### Community 12 - "RibbonButton"
Cohesion: 0.08
Nodes (38): applySortColumn(), BORDER_LINE_STYLES, BORDER_PRESETS, BORDER_WIDTHS, COLORS, PEN_COLORS, SelectionType, TableFormulaDialogProps (+30 more)

### Community 13 - "useDesignTab"
Cohesion: 0.11
Nodes (18): getMathComplexity(), StaticMathPreview(), StructureDropdown(), StructureOption, StructureSection, TabButton(), AccentTool(), BracketTool() (+10 more)

### Community 14 - "equationPresets.ts"
Cohesion: 0.09
Nodes (28): ApplyToSection(), CompactUnitInput(), commitValue(), RenderSubTabs(), LayoutSubTab, LayoutTab(), MarginSubTab, MarginTab() (+20 more)

### Community 15 - "tableUtils.ts"
Cohesion: 0.10
Nodes (17): LayoutTabProps, MarginTabProps, PageSetupDialogProps, PaperTabProps, PageConfig, GeometryCache, GeometryCalculator, PageEntry (+9 more)

### Community 16 - "FontDialogLauncher.tsx"
Cohesion: 0.10
Nodes (36): insertSymbol(), insertSymbolAtSelection(), CATEGORIES, FONT_STYLE_CLASS, FontStyleMode, SymbolDialogTab, SymbolPickerDialog(), handleHexJump() (+28 more)

### Community 17 - "useFileTab"
Cohesion: 0.10
Nodes (21): NotesSidebar(), DocumentGroup(), InfoTool(), NewTool(), OpenTool(), OutputGroup(), OutputTool(), FileTab() (+13 more)

### Community 18 - "shapesTool.tsx"
Cohesion: 0.16
Nodes (34): SmartArtDesignTab(), SmartArtDialog(), renderNodeRows(), SmartArtDialogProps, addSmartArtNode(), cloneSmartArtConfig(), countAllNodes(), createDefaultNodesForLayout() (+26 more)

### Community 19 - "useEditor"
Cohesion: 0.08
Nodes (33): activeCalibration, createInchPaperDef(), createPaperDef(), DEFAULT_DPI, DEFAULT_PAGE_CONFIG_STORAGE_KEY, EMUS_PER_INCH, EMUS_PER_POINT, EMUS_PER_TWIP (+25 more)

### Community 20 - "WriteInsertFieldsGroup.tsx"
Cohesion: 0.12
Nodes (18): createMockContext(), containsPageBreak(), isAtomicElement(), LayoutContext, SplitContext, SplitResult, SplitStatus, Atomic (+10 more)

### Community 21 - "lucide-react"
Cohesion: 0.08
Nodes (33): EditorPageProps, CompactUnitInputProps, PrintLayoutViewProps, DragTarget, RulerProps, EditorContextType, useAutoSave(), ActiveElementType (+25 more)

### Community 22 - "dependencies"
Cohesion: 0.17
Nodes (32): configureMathFieldElement(), convertActiveEquationToText(), convertAllEquations(), convertSelectionToEquation(), EquationJustification, escapeLatexHtml(), focusMathFieldWithKeyboard(), getActiveEditorElement() (+24 more)

### Community 23 - "EditorContext.tsx"
Cohesion: 0.06
Nodes (37): dependencies, clsx@^2.1.0, html2canvas@^1.4.1, hyperformula@^3.3.0, lucide-react@^0.554.0, mathlive@^0.101.0, motion@^12.42.1, pagedjs@^0.4.3 (+29 more)

### Community 24 - "mathUtils.ts"
Cohesion: 0.13
Nodes (16): NavigationGroup(), SmallRibbonButton(), ArrangeAllTool(), NewWindowTool(), ResetWindowTool(), SplitTool(), SwitchWindowsTool(), SyncScrollingTool() (+8 more)

### Community 25 - "PageConfig"
Cohesion: 0.11
Nodes (34): TableLayoutTab(), autoFit(), deleteCol(), deleteRow(), deleteTable(), distributeCols(), distributeRows(), emitEditorInput() (+26 more)

### Community 26 - "JSONDocumentModel"
Cohesion: 0.12
Nodes (28): BlockArrowShapes, EquationShapes, StarsAndBannersShapes, ALL_SHAPES, buildShapeWrapperStyle(), createShapeConfig(), escapeHtml(), findShapeDef() (+20 more)

### Community 27 - "HomeTab.tsx"
Cohesion: 0.13
Nodes (23): LoadingSpinner(), LoadingSpinnerProps, renderModalContent(), InfoModal, ModalLoading(), NewModal, OpenModal, PrintModal (+15 more)

### Community 28 - "devDependencies"
Cohesion: 0.12
Nodes (17): MacrosGroup(), MacrosTool(), PageMovementGroup(), SideToSideTool(), VerticalTool(), DocumentPropertiesGroup(), PropertiesTool(), DraftTool() (+9 more)

### Community 29 - "draft.ts"
Cohesion: 0.12
Nodes (16): ConvertGroup(), InkToMathTool(), InkToShapeTool(), DrawTab(), DrawTabProvider(), EditGroup(), FormatBackgroundTool(), DrawingCanvasTool() (+8 more)

### Community 30 - "ViewTab.tsx"
Cohesion: 0.13
Nodes (18): TableContextMenu(), TableContextMenuProps, PrintSelect(), close(), handleKeyDown(), InsertTableDialogProps, CompactSelect(), SmartSelect() (+10 more)

### Community 31 - "App.tsx"
Cohesion: 0.24
Nodes (25): deleteTable(), handleKeyDown(), handleTableNavigation(), ConvertToTextModal(), ConvertToTextModalProps, SHADING_COLORS, clearSelectedCellHighlights(), copyTemplateCellStyle() (+17 more)

### Community 32 - "package.json"
Cohesion: 0.13
Nodes (16): MenuPortal(), MenuPortalProps, DocumentInfoTool(), DropdownButton, ICON_COLORS, ICON_SIZES, VECTOR_ICONS, VectorIconDef (+8 more)

### Community 33 - "CustomMargin/PageSetupDialog.tsx"
Cohesion: 0.07
Nodes (28): hot-formula-parser@^4.0.0, marked@^18.0.5, react-use-gesture@^9.1.3, react-virtualized-auto-sizer@^1.0.24, @tiptap/extension-highlight@^2.2.4, @tiptap/extension-table-cell@^2.2.4, @tiptap/extension-table-header@^2.2.4, @tiptap/extension-text-style@^2.2.4 (+20 more)

### Community 34 - "documentTestSuite.ts"
Cohesion: 0.07
Nodes (29): devDependencies, eslint@^9.39.3, fast-check@^4.10.2, jsdom@^30.1.3, @testing-library/dom@^10.4.2, @testing-library/react@^16.3.3, @types/html2canvas@^0.5.35, @types/jszip@^3.4.0 (+21 more)

### Community 35 - "EditorPage/EditorPage.tsx"
Cohesion: 0.16
Nodes (17): DropdownButtonProps, DropdownRibbonButton(), DrawingToolsGroup(), EraserTool(), LassoTool(), SelectTool(), DEFAULT_PEN_CONFIGS, DrawTabContext (+9 more)

### Community 36 - "PrintModal.tsx"
Cohesion: 0.09
Nodes (10): vitest, jsonDocumentToHtml(), BlockPolicy, computeLayoutTree(), LayoutBlock, LayoutColumn, LayoutTree, PageFrame (+2 more)

### Community 37 - "Ribbon.tsx"
Cohesion: 0.16
Nodes (10): LayoutEngine, LayoutEngineConfiguration, PolicyRegistry, PolicyRule, OversizedMode, SplitMode, SplitStrategy, SplitStrategyRegistry (+2 more)

### Community 38 - "HTMLImportEngine"
Cohesion: 0.16
Nodes (16): App(), StatusBar(), StatusBarProps, DocumentModelProvider(), EditorContext, GestureProvider(), Theme, ThemeContext (+8 more)

### Community 39 - "historyManager.ts"
Cohesion: 0.14
Nodes (18): EquationGalleryMenu(), EquationGalleryMenuProps, MathKeyboardMode, EquationBoxTool(), InkEquationTool(), getPos(), handleInsert(), handlePointerDown() (+10 more)

### Community 40 - "useDrawTab"
Cohesion: 0.13
Nodes (15): CARET_BLOCK_TAGS, EditorPage, handleEditorClick(), handleSmartPointerMove(), ResizerOverlay(), handlePointerDown(), ResizerOverlayProps, SortModal() (+7 more)

### Community 41 - "ReviewTab.tsx"
Cohesion: 0.16
Nodes (18): ImageContentExtractionModal(), handleFileChange(), handleModeChange(), handleProcessImage(), handleUrlSubmit(), ImageContentExtractionModalProps, PicturesTool(), handleQuickFileSelect() (+10 more)

### Community 42 - "GestureContext.tsx"
Cohesion: 0.13
Nodes (14): CHART_PALETTES, ChartKind, ChartRow, ChartTool(), esc(), renderChartSVG(), IconsTool(), IllustrationsGroup() (+6 more)

### Community 43 - "DocumentModelContext.tsx"
Cohesion: 0.25
Nodes (13): SymbolBtn(), SymbolCategoryDropdown(), ArrowsTool(), BasicMathTool(), GeometryTool(), GreekLettersTool(), LetterLikeSymbolsTool(), NegatedRelationsTool() (+5 more)

### Community 44 - "Paginator.ts"
Cohesion: 0.17
Nodes (10): makePageConfig(), makeSnapshot(), areSnapshotsEqual(), cloneHistoryEntry(), clonePageConfig(), cloneSnapshot(), DocumentHistoryEngine, DocumentSnapshot (+2 more)

### Community 46 - "renderingPipelineManager.ts"
Cohesion: 0.12
Nodes (18): Comment, DocumentModelContext, DocumentModelContextType, INITIAL_COMMENTS, DocumentEndnote, DocumentFootnote, computeComplexityScore(), computeDocumentState() (+10 more)

### Community 47 - "LayoutDiagnostics"
Cohesion: 0.10
Nodes (12): BlockMovedEvent, CacheHitEvent, CacheMissEvent, LayoutDiagnostics, LayoutEvent, LayoutEventListener, LayoutEventType, LogEvent (+4 more)

### Community 48 - "LayoutSession.ts"
Cohesion: 0.17
Nodes (6): BenchmarkModalProps, BlockNormalizer, IncrementalPaginator, LayoutSandboxImpl, Paginator, PaginatorResult

### Community 49 - "PrintLayoutView.tsx"
Cohesion: 0.11
Nodes (11): vite@^6.2.0, @vitejs/plugin-react@^5.0.0, vite, @vitejs/plugin-react, cloudflareSpaPlugin(), __dirname, __filename, mathliveAssetsPlugin() (+3 more)

### Community 50 - "ribbonAndPortal.test.tsx"
Cohesion: 0.14
Nodes (12): TablePropertiesModal(), TablePropertiesModalProps, CellMarginsModal(), CellMarginsModalProps, PropsTab, TablePropertiesDialog(), TablePropertiesDialogProps, SmartToggle() (+4 more)

### Community 51 - "vectorPdfEngine.ts"
Cohesion: 0.19
Nodes (17): DesignTab, DrawTab, FileTab, HomeTab, InsertTab, LayoutTab, MailingsTab, ReferencesTab (+9 more)

### Community 52 - "compilerOptions"
Cohesion: 0.25
Nodes (12): HeaderFooterTab(), FooterTool(), HeaderFooterGroup(), HeaderTool(), PageNumberTool(), InsertTab(), InsertTabContext, InsertTabContextType (+4 more)

### Community 53 - "tiptapJSONToJSONDocument"
Cohesion: 0.11
Nodes (19): StudioCommandBarProps, PRIMARY_TABS, StudioTabBarProps, TabDef, StudioTab, COLLABORATE, DESIGN, EQUATION (+11 more)

### Community 54 - "NumberingEngine"
Cohesion: 0.14
Nodes (15): ContinuationManager, OverflowReason, Atomic, Deferred, KeepTogether, Oversized, PaginationAction, Atomic (+7 more)

### Community 55 - "TypographyEngine"
Cohesion: 0.17
Nodes (5): GeometryCacheEntry, LayoutVersion, getLayoutId(), hashString(), MeasurementCache

### Community 56 - "styleSystem.ts"
Cohesion: 0.22
Nodes (10): OptionsGroup(), CheckboxItem(), BenchmarkModal(), BenchmarkTool(), GridlinesCheckTool(), JsonInspectorCheckTool(), NavPaneCheckTool(), RulerCheckTool() (+2 more)

### Community 57 - "PaginationDecisionService.ts"
Cohesion: 0.22
Nodes (14): getLogicalTableAndRowIndex(), TableResizerOverlay(), handleColDoubleClick(), handleColPointerDown(), handlePointerUp(), handleRowPointerDown(), handlePointerUp(), TableResizerOverlayProps (+6 more)

### Community 58 - "vite.config.ts"
Cohesion: 0.25
Nodes (10): RibbonSeparator(), ConversionsGroup(), ConvertTool(), LaTaxTool(), UnicodeTool(), EquationTab(), EquationTabContext, EquationTabContextType (+2 more)

### Community 59 - "PluginSDK"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+9 more)

### Community 60 - "htmlToJSONDocument"
Cohesion: 0.17
Nodes (9): AppContent(), CommentsSidebar(), MobileSelectionToolbar(), FileModal(), FileTabProvider(), ReadModeToolbar(), stripHtml(), WordCountDialog() (+1 more)

### Community 61 - "Editor.tsx"
Cohesion: 0.32
Nodes (9): InsertGroup(), SmallRibbonButton, DateTimeTool(), DropCapTool(), ObjectTool(), QuickPartsTool(), SignatureLineTool(), TextArtTool() (+1 more)

### Community 62 - "imageContentExtractor.ts"
Cohesion: 0.28
Nodes (15): jspdf@^4.2.1, jspdf, pxToPt(), mapFontFamily(), mapFontStyle(), parseCssColor(), ParsedColor, renderComplexScriptElement() (+7 more)

### Community 63 - "pluginSDK.ts"
Cohesion: 0.22
Nodes (6): ptToPx(), FontMetrics, ParagraphTypographyConfig, TextMeasurementResult, TypographyEngine, WrappedLine

### Community 64 - "RibbonSeparator"
Cohesion: 0.18
Nodes (7): getStyleResolver(), resolveStyle(), createDefaultStyleSystem(), DocumentStyle, DocumentStyleSystem, StyleResolver, StyleType

### Community 65 - "BenchmarkModal.tsx"
Cohesion: 0.26
Nodes (16): convertSmartArtToTextHTML(), renderList(), createSmartArtHTML(), escapeXml(), getPaletteDef(), mixColor(), renderSmartArtSVG(), colorAt() (+8 more)

### Community 66 - "parseTiptapBlockNode"
Cohesion: 0.18
Nodes (10): handleImageUpdate(), BasicShapes, FlowchartShapes, LineShapes, RectangleShapes, TEST_PAGE_CONFIG, convertSmartArtToShapesHTML(), parseSmartArtFromElement() (+2 more)

### Community 67 - "CheckpointEngine"
Cohesion: 0.26
Nodes (13): applyDeviceSizingCssVars(), DEVICE_SIZING_PROFILES, DeviceSizingProfile, getDeviceSizingCssVars(), GLOBAL_SIZING_MULTIPLIERS, GlobalSizingMultipliers, resolveDeviceSizing(), I() (+5 more)

### Community 68 - "DocumentTransactionManager"
Cohesion: 0.15
Nodes (14): handleTableInsert(), countCharsFromHtml(), countWordsFromHtml(), EditorProvider(), getHydratedInitialPageConfig(), sanitizePastedHtml(), getCalibrationScale(), getScreenCalibration() (+6 more)

### Community 69 - "ResourceManager"
Cohesion: 0.38
Nodes (14): TableStudioTray(), addColLeft(), addColRight(), addRowAbove(), addRowBelow(), commitPrintLayoutTable(), deleteCol(), deleteRow() (+6 more)

### Community 70 - "IdentityExtension.ts"
Cohesion: 0.18
Nodes (7): DevelopmentImmutability, DocumentDiffPatchEngine, DocumentIncrementalParser, parseProseMirrorBlockNode(), parseProseMirrorInlineNodes(), parseProseMirrorMarks(), traverseProseMirrorContent()

### Community 71 - "eslint.config.js"
Cohesion: 0.21
Nodes (13): parseBlockElement(), parseInlineElements(), parseInlineStyle(), parseTiptapBlockNode(), parseTiptapEquationNode(), parseTiptapFallbackNode(), parseTiptapHeadingNode(), parseTiptapImageNode() (+5 more)

### Community 72 - "MeasurementService"
Cohesion: 0.17
Nodes (4): PrintSettingsPanel(), SmartFileNameInput(), handleSuggest(), suggestTitleFromContent()

### Community 73 - "JsonDocInspectorSidebar.tsx"
Cohesion: 0.21
Nodes (6): ParserStage, TiptapFinalizationStage, tiptapJSONToJSONDocument(), TiptapNormalizationStage, TiptapValidationStage, traverseTiptapContent()

### Community 74 - "CrossReferenceEngine"
Cohesion: 0.23
Nodes (10): RibbonProps, PRIMARY_TABS, PrimaryTabConfig, RibbonTabBarProps, TabButton, TabButtonProps, RibbonTab, canScrollElementInDirection() (+2 more)

### Community 75 - "wrangler.json"
Cohesion: 0.18
Nodes (7): defaultMigrationRegistry, HeadingElement, ImageElement, SectionElement, validateDocumentNode(), ValidationRegistry, ValidationRule

### Community 79 - "formulaEngine.ts"
Cohesion: 0.33
Nodes (5): DropdownButtonProps, BookmarkTool(), CrossRefTool(), LinksGroup(), LinkTool()

### Community 80 - "CommandRegistry"
Cohesion: 0.18
Nodes (10): @eslint/js@^9.14.0, eslint-plugin-react-hooks@^7.0.1, eslint-plugin-react-refresh@^0.5.2, globals@^17.4.0, typescript-eslint@^8.56.1, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 81 - "serialize"
Cohesion: 0.38
Nodes (8): DrawShapesTool(), getShapeHtml(), ShapeCategory, ShapeItem, ShapesMenu, ShapeDef, ShapeSizePreset, ShapeStyleOptions

### Community 82 - "GhostPage.tsx"
Cohesion: 0.33
Nodes (7): DictateTool(), ReadAloudTool(), handleReadAloud(), stopAudio(), VoiceGroup(), IWindowWithSpeech, useDictation()

### Community 83 - "anchorEngine.ts"
Cohesion: 0.44
Nodes (9): TableDesignTab(), applyBorderMode(), applyThemePreset(), closeTableMenu(), emitEditorInput(), getActiveCellAndTable(), handleShading(), runOnTable() (+1 more)

### Community 84 - "documentConverter.ts"
Cohesion: 0.22
Nodes (6): jszip@^3.10.1, mammoth@^1.12.0, jszip, mammoth, importDocxToEditor(), parseOmmlElement()

### Community 85 - "DocumentPluginRegistry"
Cohesion: 0.28
Nodes (6): Bookmark, CrossReferenceSource, CrossReferenceTargetType, globalCrossReferenceEngine, FieldContext, globalFieldsEngine

### Community 86 - "CollaborationService"
Cohesion: 0.22
Nodes (6): BORDER_WIDTH_OPTIONS, COLOR_PRESETS, DEFAULT_BORDER, PageBordersDialog(), PageBordersDialogProps, PageBorderConfig

### Community 87 - "CommentService"
Cohesion: 0.36
Nodes (4): InsertTableDialog(), TableGridPicker(), TablesGroup(), TableTool()

### Community 89 - "IStyleService"
Cohesion: 0.22
Nodes (8): assets, directory, not_found_handling, compatibility_date, name, preview_urls, $schema, workers_dev

### Community 90 - "FieldsEngine"
Cohesion: 0.25
Nodes (3): ErrorBoundary, ErrorBoundaryProps, ErrorBoundaryState

### Community 92 - "TemplateEngine"
Cohesion: 0.25
Nodes (8): scripts, build, deploy, dev, lint, preview, test, test:watch

### Community 93 - "StylesGroup.tsx"
Cohesion: 0.32
Nodes (3): DocumentMigration, DocumentMigrationRegistry, migrateDocumentToTargetVersion()

### Community 95 - "setup.ts"
Cohesion: 0.36
Nodes (3): TableElement, DocumentFormulaEngine, globalFormulaEngine

### Community 96 - "mergeContinuationTables"
Cohesion: 0.33
Nodes (4): JsonDocInspectorSidebar(), renderTreeNode(), toggleNode(), useDocumentModel()

### Community 99 - "DocumentParserRegistry"
Cohesion: 0.29
Nodes (4): jsonDocumentToMarkdown(), renderTextRunToMarkdown(), serialize(), SerializerRegistry

### Community 101 - "mathAutoCorrect.ts"
Cohesion: 0.53
Nodes (5): TableFormulaDialog(), calculateLiveValue(), getCellAddress(), getColumnName(), handleApplyFinalValue()

### Community 102 - "marked"
Cohesion: 0.53
Nodes (5): check_cmd(), link_system_bin(), PATH, setup-ai-tools.sh script, verify_tools()

### Community 103 - "motion@^12.42.1"
Cohesion: 0.33
Nodes (3): AnchorAffinity, AnchorEngine, DocumentAnchor

### Community 106 - "@tiptap/pm@^2.2.4"
Cohesion: 0.33
Nodes (3): globalTocEngine, TocEngine, TocItem

### Community 107 - "@tiptap/starter-kit"
Cohesion: 0.40
Nodes (4): DeleteCellsModal(), DeleteCellsModalProps, DeleteCellsMode, OPTIONS

### Community 109 - "numberingEngine.ts"
Cohesion: 0.40
Nodes (4): AbstractNumbering, ListNumberFormatType, NumberingInstance, NumberingLevel

### Community 111 - "useResponsive.ts"
Cohesion: 0.67
Nodes (3): getResponsiveMinFloor(), getDeviceType(), useResponsive()

### Community 112 - "FindReplaceDialog"
Cohesion: 0.67
Nodes (3): FindReplaceDialog(), findNext(), replaceCurrent()

## Knowledge Gaps
- **29 isolated node(s):** `PATH`, `graphify-mcp`, `Atomic`, `Deferred`, `Oversized` (+24 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 708 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `EquationTools.tsx` to `StudioCommandBar.tsx`, `SmallRibbonButton`, `InsertTools.tsx`, `MenuPortal`, `measurement.ts`, `LayoutEngine.ts`, `react`, `types.ts`, `RibbonSection`, `RibbonButton`, `useDesignTab`, `equationPresets.ts`, `FontDialogLauncher.tsx`, `useFileTab`, `shapesTool.tsx`, `lucide-react`, `dependencies`, `EditorContext.tsx`, `mathUtils.ts`, `JSONDocumentModel`, `HomeTab.tsx`, `devDependencies`, `draft.ts`, `ViewTab.tsx`, `App.tsx`, `package.json`, `CustomMargin/PageSetupDialog.tsx`, `EditorPage/EditorPage.tsx`, `HTMLImportEngine`, `historyManager.ts`, `useDrawTab`, `ReviewTab.tsx`, `GestureContext.tsx`, `DocumentModelContext.tsx`, `renderingPipelineManager.ts`, `LayoutSession.ts`, `ribbonAndPortal.test.tsx`, `vectorPdfEngine.ts`, `compilerOptions`, `tiptapJSONToJSONDocument`, `styleSystem.ts`, `PaginationDecisionService.ts`, `vite.config.ts`, `htmlToJSONDocument`, `Editor.tsx`, `CrossReferenceEngine`, `formulaEngine.ts`, `serialize`, `GhostPage.tsx`, `DocumentPluginRegistry`, `CollaborationService`, `CommentService`, `FieldsEngine`, `@tiptap/starter-kit`, `useResponsive.ts`?**
  _High betweenness centrality (0.259) - this node is a cross-community bridge._
- **What connects `PATH`, `graphify-mcp`, `Atomic` to the rest of the system?**
  _29 weakly-connected nodes found - possible missing edges._
- **Should `EquationTools.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.04875429553264605 - nodes in this community are weakly interconnected._
- **Why does `useEditor()` connect `EquationTools.tsx` to `StudioCommandBar.tsx`, `SmallRibbonButton`, `InsertTools.tsx`, `MenuPortal`, `measurement.ts`, `LayoutEngine.ts`, `react`, `types.ts`, `RibbonSection`, `SmallRibbonButton`, `equationPresets.ts`, `useFileTab`, `shapesTool.tsx`, `mathUtils.ts`, `JSONDocumentModel`, `HomeTab.tsx`, `devDependencies`, `draft.ts`, `App.tsx`, `package.json`, `EditorPage/EditorPage.tsx`, `HTMLImportEngine`, `useDrawTab`, `ReviewTab.tsx`, `GestureContext.tsx`, `renderingPipelineManager.ts`, `LayoutSession.ts`, `vectorPdfEngine.ts`, `compilerOptions`, `tiptapJSONToJSONDocument`, `styleSystem.ts`, `PaginationDecisionService.ts`, `htmlToJSONDocument`, `Editor.tsx`, `ResourceManager`, `MeasurementService`, `CrossReferenceEngine`, `formulaEngine.ts`, `serialize`, `GhostPage.tsx`, `DocumentPluginRegistry`, `CollaborationService`, `CommentService`, `ReferenceGraph`, `mergeContinuationTables`, `RenderingPipelineManager`, `FindReplaceDialog`?**
  _High betweenness centrality (0.191) - this node is a cross-community bridge._
- **Should `StudioCommandBar.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07198748043818466 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `SmallRibbonButton` to `EquationTools.tsx`, `StudioCommandBar.tsx`, `InsertTools.tsx`, `MenuPortal`, `measurement.ts`, `LayoutEngine.ts`, `react`, `types.ts`, `RibbonSection`, `RibbonButton`, `useDesignTab`, `equationPresets.ts`, `FontDialogLauncher.tsx`, `useFileTab`, `shapesTool.tsx`, `dependencies`, `EditorContext.tsx`, `mathUtils.ts`, `JSONDocumentModel`, `HomeTab.tsx`, `devDependencies`, `draft.ts`, `ViewTab.tsx`, `App.tsx`, `package.json`, `CustomMargin/PageSetupDialog.tsx`, `EditorPage/EditorPage.tsx`, `HTMLImportEngine`, `historyManager.ts`, `useDrawTab`, `ReviewTab.tsx`, `GestureContext.tsx`, `DocumentModelContext.tsx`, `LayoutSession.ts`, `ribbonAndPortal.test.tsx`, `compilerOptions`, `tiptapJSONToJSONDocument`, `styleSystem.ts`, `vite.config.ts`, `htmlToJSONDocument`, `Editor.tsx`, `CrossReferenceEngine`, `formulaEngine.ts`, `serialize`, `GhostPage.tsx`, `DocumentPluginRegistry`, `CollaborationService`, `CommentService`, `FieldsEngine`, `@tiptap/starter-kit`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `SmallRibbonButton` be split into smaller, more focused modules?**
  _Cohesion score 0.08370221327967807 - nodes in this community are weakly interconnected._