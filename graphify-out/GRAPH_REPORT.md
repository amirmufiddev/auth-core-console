# Graph Report - ten-auth-console  (2026-11-29)

## Corpus Check
- 329 files · ~145,051 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1795 nodes · 5778 edges · 88 communities (74 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 69 edges (avg confidence: 0.61)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `79712471`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_PortalTenantDetailPage.tsx|PortalTenantDetailPage.tsx]]
- [[_COMMUNITY_isExternalBackendConfigured|isExternalBackendConfigured]]
- [[_COMMUNITY_routeTree.gen.ts|routeTree.gen.ts]]
- [[_COMMUNITY_dependencies|dependencies]]
- [[_COMMUNITY_README|README.md]]
- [[_COMMUNITY_mock-db.ts|mock-db.ts]]
- [[_COMMUNITY_useAuthConfigStore.ts|useAuthConfigStore.ts]]
- [[_COMMUNITY_cn|cn]]
- [[_COMMUNITY_tenant-context.ts|tenant-context.ts]]
- [[_COMMUNITY_index.ts|index.ts]]
- [[_COMMUNITY_utils.ts|utils.ts]]
- [[_COMMUNITY_AuthView.tsx|AuthView.tsx]]
- [[_COMMUNITY_TenantAuthPages.tsx|TenantAuthPages.tsx]]
- [[_COMMUNITY_use-toast.ts|use-toast.ts]]
- [[_COMMUNITY_ThemePreferencesCard.tsx|ThemePreferencesCard.tsx]]
- [[_COMMUNITY_compilerOptions|compilerOptions]]
- [[_COMMUNITY_sanitizeRelativeRedirect|sanitizeRelativeRedirect]]
- [[_COMMUNITY_schema.ts|schema.ts]]
- [[_COMMUNITY_components.json|components.json]]
- [[_COMMUNITY_schema.ts|schema.ts]]
- [[_COMMUNITY_ProfileCards.tsx|ProfileCards.tsx]]
- [[_COMMUNITY_console-shell.ts|console-shell.ts]]
- [[_COMMUNITY_auth-ui-provider.tsx|auth-ui-provider.tsx]]
- [[_COMMUNITY_useThemeStore.ts|useThemeStore.ts]]
- [[_COMMUNITY_compilerOptions|compilerOptions]]
- [[_COMMUNITY_OrganizationSwitcher.tsx|OrganizationSwitcher.tsx]]
- [[_COMMUNITY_EmailOTPForm.tsx|EmailOTPForm.tsx]]
- [[_COMMUNITY__auth.tsx|_auth.tsx]]
- [[_COMMUNITY_Task 2 Report Fungsi murni shell console|Task 2 Report: Fungsi murni shell console]]
- [[_COMMUNITY_devDependencies|devDependencies]]
- [[_COMMUNITY_timeline.tsx|timeline.tsx]]
- [[_COMMUNITY_useAuthStore.ts|useAuthStore.ts]]
- [[_COMMUNITY_watermark.tsx|watermark.tsx]]
- [[_COMMUNITY__authenticated.tsx|_authenticated.tsx]]
- [[_COMMUNITY_carousel.tsx|carousel.tsx]]
- [[_COMMUNITY_menubar.tsx|menubar.tsx]]
- [[_COMMUNITY_schema.ts|schema.ts]]
- [[_COMMUNITY_schema.ts|schema.ts]]
- [[_COMMUNITY_AppSidebar.tsx|AppSidebar.tsx]]
- [[_COMMUNITY_schema.ts|schema.ts]]
- [[_COMMUNITY_schema.ts|schema.ts]]
- [[_COMMUNITY_form.tsx|form.tsx]]
- [[_COMMUNITY_pagination.tsx|pagination.tsx]]
- [[_COMMUNITY_slider.tsx|slider.tsx]]
- [[_COMMUNITY_steps.tsx|steps.tsx]]
- [[_COMMUNITY_Header.tsx|Header.tsx]]
- [[_COMMUNITY_admin-billing.tsx|admin-billing.tsx]]
- [[_COMMUNITY_scripts|scripts]]
- [[_COMMUNITY_drawer.tsx|drawer.tsx]]
- [[_COMMUNITY_navigation-menu.tsx|navigation-menu.tsx]]
- [[_COMMUNITY_compilerOptions|compilerOptions]]
- [[_COMMUNITY_AGENT|AGENT.md]]
- [[_COMMUNITY_routes.test.mjs|routes.test.mjs]]
- [[_COMMUNITY_audit.tsx|audit.tsx]]
- [[_COMMUNITY_package.json|package.json]]
- [[_COMMUNITY_AuthView|AuthView]]
- [[_COMMUNITY_Task 7 Report — Console permission gates|Task 7 Report — Console permission gates]]
- [[_COMMUNITY_main.tsx|main.tsx]]
- [[_COMMUNITY_accordion.tsx|accordion.tsx]]
- [[_COMMUNITY_tree.tsx|tree.tsx]]
- [[_COMMUNITY_account.tsx|account.tsx]]
- [[_COMMUNITY_affix.tsx|affix.tsx]]
- [[_COMMUNITY_task-2-console-shell-brief|task-2-console-shell-brief.md]]
- [[_COMMUNITY_task-3-console-shell-brief|task-3-console-shell-brief.md]]
- [[_COMMUNITY_kbd.tsx|kbd.tsx]]
- [[_COMMUNITY_account.tsx|account.tsx]]
- [[_COMMUNITY_task-4-console-shell-brief|task-4-console-shell-brief.md]]
- [[_COMMUNITY_toggle.tsx|toggle.tsx]]
- [[_COMMUNITY_cleave.tsx|cleave.tsx]]
- [[_COMMUNITY_OrganizationView.tsx|OrganizationView.tsx]]
- [[_COMMUNITY_useThemeStore.ts|useThemeStore.ts]]
- [[_COMMUNITY_UserAvatar.tsx|UserAvatar.tsx]]
- [[_COMMUNITY_useAuthConfigStore|useAuthConfigStore]]
- [[_COMMUNITY_utils.ts|utils.ts]]
- [[_COMMUNITY_utils.ts|utils.ts]]
- [[_COMMUNITY_pagination.tsx|pagination.tsx]]
- [[_COMMUNITY_input-group.tsx|input-group.tsx]]
- [[_COMMUNITY_kbd.tsx|kbd.tsx]]
- [[_COMMUNITY_schema.ts|schema.ts]]
- [[_COMMUNITY_ChangePortalTenantPlanResult|ChangePortalTenantPlanResult]]
- [[_COMMUNITY_login.tsx|login.tsx]]
- [[_COMMUNITY_schema.ts|schema.ts]]
- [[_COMMUNITY_console-session.ts|console-session.ts]]

## God Nodes (most connected - your core abstractions)
1. `cn()` - 157 edges
2. `isExternalBackendConfigured()` - 83 edges
3. `useAuthStore` - 78 edges
4. `apiRequest()` - 75 edges
5. `Button` - 70 edges
6. `FileRoutesByPath` - 60 edges
7. `Card` - 43 edges
8. `CardContent` - 43 edges
9. `Badge()` - 41 edges
10. `CardHeader` - 39 edges

## Surprising Connections (you probably didn't know these)
- `useConsoleNav()` --indirect_call--> `fetchActorPermissions()`  [INFERRED]
  src/hooks/use-console-nav.ts → src/api/actor-permissions.ts
- `DashboardPage()` --indirect_call--> `fetchDashboardMetrics()`  [INFERRED]
  src/features/dashboard/DashboardPage.tsx → src/api/auth-service.ts
- `CreateOrganizationDialog()` --indirect_call--> `createOrganization()`  [INFERRED]
  src/components/better-auth/organization/CreateOrganizationDialog.tsx → src/api/auth-service.ts
- `SessionsCard()` --indirect_call--> `revokeSession()`  [INFERRED]
  src/components/better-auth/account/SessionsAndKeysCards.tsx → src/api/auth-service.ts
- `ApiKeysCard()` --indirect_call--> `deleteApiKey()`  [INFERRED]
  src/components/better-auth/account/SessionsAndKeysCards.tsx → src/api/auth-service.ts

## Import Cycles
- 1-file cycle: `src/components/ui/sonner.tsx -> src/components/ui/sonner.tsx`
- 1-file cycle: `src/components/ui/input-otp.tsx -> src/components/ui/input-otp.tsx`
- 2-file cycle: `src/api/feature-tier-service.ts -> src/api/tenant-service.ts -> src/api/feature-tier-service.ts`

## Communities (88 total, 14 thin omitted)

### Community 0 - "PortalTenantDetailPage.tsx"
Cohesion: 0.09
Nodes (36): Can(), usePlatformRoles(), FeatureDisabledCard(), DataTable(), DatePicker(), InputProps, Select(), SelectContent (+28 more)

### Community 1 - "isExternalBackendConfigured"
Cohesion: 0.14
Nodes (30): TenantOverviewData, Alert, AlertDescription, AlertProps, AlertTitle, alertVariants, Badge(), BadgeProps (+22 more)

### Community 2 - "routeTree.gen.ts"
Cohesion: 0.03
Nodes (78): Route, Route, AuthAuthAcceptInvitationIndexRoute, AuthAuthAcceptInvitationInvitationIdRoute, AuthAuthAcceptInvitationRoute, AuthAuthAcceptInvitationRouteChildren, AuthAuthAcceptInvitationRouteWithChildren, AuthConsentRoute (+70 more)

### Community 3 - "dependencies"
Cohesion: 0.03
Nodes (60): dependencies, better-auth, @better-auth/api-key, @better-auth/oauth-provider, @better-auth/passkey, @better-auth/sso, class-variance-authority, clsx (+52 more)

### Community 4 - "README.md"
Cohesion: 0.04
Nodes (42): 1. Gambaran Umum Arsitektur, 2. Mode Operasi Hybrid (`VITE_API_URL`), 3. File-Based Routing & Route Guards, 4. State Management (`src/stores/`), 5. Sistem RBAC (`src/lib/rbac.ts`), 6. Kualitas Kode & Pengujian, Arsitektur Aplikasi — Ten Auth, 1. Provider & Guards (+34 more)

### Community 5 - "mock-db.ts"
Cohesion: 0.13
Nodes (21): OrganizationRecord, CreateOrganizationDialogProps, OrganizationSettingsCards(), OrganizationView(), OrganizationViewProps, Checkbox, CheckboxProps, checkboxVariants (+13 more)

### Community 6 - "useAuthConfigStore.ts"
Cohesion: 0.14
Nodes (22): BETTER_AUTH_FEATURE_MAP, buildDefaultFeatureConfigMap(), buildPresetFeatureConfigMap(), ConfigPresetId, FeatureRuntimeConfig, FeatureSettingField, FeatureSettingFieldType, generateBetterAuthClientSnippet() (+14 more)

### Community 7 - "cn"
Cohesion: 0.05
Nodes (49): ClassicHeader(), MenuBar(), ModuleMenuItem(), Autocomplete, AutocompleteContext, AutocompleteContextValue, AutocompleteItem, AutocompleteItemProps (+41 more)

### Community 8 - "tenant-context.ts"
Cohesion: 0.12
Nodes (25): getApiBaseUrl(), unwrapApiEnvelope(), AcceptInvitationPage(), ConsentPage(), TenantAcceptInvitationPage(), fetchTenantAuthConfig(), getPlatformHostEnv(), getTenantAuthConfigUrl() (+17 more)

### Community 9 - "index.ts"
Cohesion: 0.15
Nodes (32): ACCOUNT_NAV_ITEMS, AccountView(), AccountViewProps, AccountViewTab, avatarSchema, ChangeEmailCard(), changeEmailSchema, profileSchema (+24 more)

### Community 10 - "utils.ts"
Cohesion: 0.17
Nodes (12): buildMockActivityTrend(), getTenantOverview(), sortByCreatedAtDesc(), summarizeTenantFeatures(), computeSecurityPercentages(), computeSetupChecklist(), SecurityPercentages, SetupChecklistItem (+4 more)

### Community 11 - "AuthView.tsx"
Cohesion: 0.15
Nodes (17): SignUpForm(), RegisterEmailForm(), RegisterEmailFormProps, buildRegisterSchema(), RegisterFormValues, RegisterSchemaOptions, resolveEmailPasswordBounds(), forgotPasswordSchema (+9 more)

### Community 12 - "TenantAuthPages.tsx"
Cohesion: 0.09
Nodes (33): canDeleteOrganizationPermission(), CatalogPermission, CatalogResource, createOrganizationPermission(), createOrganizationRole(), createOrganizationRoleTemplate(), deleteOrganizationPermission(), deleteOrganizationRole() (+25 more)

### Community 13 - "use-toast.ts"
Cohesion: 0.12
Nodes (23): Toast, ToastAction, ToastClose, ToastDescription, ToastProps, ToastTitle, toastVariants, ToastViewport (+15 more)

### Community 14 - "ThemePreferencesCard.tsx"
Cohesion: 0.18
Nodes (17): DataTableProps, Skeleton(), Table, TableBody, TableCaption, TableCell, TableFooter, TableHead (+9 more)

### Community 15 - "compilerOptions"
Cohesion: 0.15
Nodes (20): ClassicSingleMenuItem(), ClassicSubMenuHandler(), FeatureBadge(), MenuLabel(), MultiMenuHandler(), MultiNestedMenu(), NestedSubMenu(), SubMenuItem() (+12 more)

### Community 16 - "sanitizeRelativeRedirect"
Cohesion: 0.06
Nodes (27): Route, Route, Route, Route, Route, Route, Route, Route (+19 more)

### Community 17 - "schema.ts"
Cohesion: 0.09
Nodes (30): PlatformShell(), NotFoundState(), UnauthorizedState(), TenantShell(), AdminBillingPageProps, AdminBillingSearchParams, adminBillingSearchSchema, adminCreateBillingSchema (+22 more)

### Community 18 - "components.json"
Cohesion: 0.08
Nodes (23): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleDetection (+15 more)

### Community 19 - "schema.ts"
Cohesion: 0.06
Nodes (100): AuditLogPage, banOrUnbanUser(), buildQuery(), cancelOrganizationInvitation(), createApiKey(), createOAuthClient(), createOrganization(), createRole() (+92 more)

### Community 20 - "ProfileCards.tsx"
Cohesion: 0.17
Nodes (15): ACTOR_PERMISSIONS_QUERY_KEY, HorizontalHeader(), HorizontalMenu(), NavTools(), NavSearch(), MenuItemProps, menusConfig, ownerPortalNav (+7 more)

### Community 21 - "console-shell.ts"
Cohesion: 0.20
Nodes (16): listMyTenants(), tenantIdFromPath(), WorkspaceSwitcher(), resolveAuthenticatedHome(), ConsoleMenuItem, filterNav(), isPlatformActor(), PLATFORM_EXACT (+8 more)

### Community 22 - "auth-ui-provider.tsx"
Cohesion: 0.13
Nodes (22): AuthFormFeedbackContext, AuthFormFeedbackContextValue, AuthFormFeedbackProvider(), AuthFormFeedbackSlot(), AuthFormFeedbackTone, TONE_META, useAuthFormFeedback(), AuthViewProps (+14 more)

### Community 23 - "useThemeStore.ts"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 24 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, isolatedModules, lib, module, moduleDetection, moduleResolution, noEmit (+8 more)

### Community 25 - "OrganizationSwitcher.tsx"
Cohesion: 0.13
Nodes (14): API publik, Catatan integrasi (Task berikutnya), Commit, Concerns, File yang diubah/dibuat, Functions, package.json, Ringkasan (+6 more)

### Community 26 - "EmailOTPForm.tsx"
Cohesion: 0.19
Nodes (14): AuthMascot(), AuthMascotProps, AuthStage, AuthStageContext, AuthStageContextValue, AuthStageProvider(), useAuthStage(), EmailOTPForm() (+6 more)

### Community 27 - "_auth.tsx"
Cohesion: 0.10
Nodes (30): AppLogo(), AppLogoProps, SIZE_MAP, ConsoleSidebar(), LAYOUT_OPTIONS, SelectLayout(), SIDEBAR_OPTIONS, SidebarChange() (+22 more)

### Community 28 - "Task 2 Report: Fungsi murni shell console"
Cohesion: 0.18
Nodes (14): navigateAfterAuth(), TenantRegisterPage(), hasControlOrBackslash(), sanitizeOAuthRedirectUrl(), sanitizeRelativeRedirect(), tenantOAuthSearchParamValue, tenantOAuthSearchSchema, RegisterRoute() (+6 more)

### Community 29 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh, globals, @tanstack/router-plugin, @types/node (+6 more)

### Community 30 - "timeline.tsx"
Cohesion: 0.14
Nodes (13): dotVariants, Timeline, TimelineConnector, TimelineContent, TimelineDot, TimelineItem, TimelineItemProps, timelineItemVariants (+5 more)

### Community 31 - "useAuthStore.ts"
Cohesion: 0.32
Nodes (8): ensureActorPermissions(), fetchActorPermissions(), ApiRequestError, adminGetTenant(), ConsoleActor, resolveTenantMode(), isTenantNotFoundError(), loadTenantShell()

### Community 32 - "watermark.tsx"
Cohesion: 0.18
Nodes (9): calcTextRenderedRect(), generateSvg(), Default, MultilineText, MultilineTextWithLineHeight, WatermarkStoryProps, Watermark(), WatermarkProps (+1 more)

### Community 33 - "_authenticated.tsx"
Cohesion: 0.21
Nodes (11): SignInFormProps, loginEmailSchema, LoginEmailValues, useResendCooldown(), resolvePostAuthRedirect(), buildVerifyEmailHref(), isEmailVerificationRequired(), isTruthySetting() (+3 more)

### Community 34 - "carousel.tsx"
Cohesion: 0.18
Nodes (9): Carousel, CarouselApi, CarouselContent, CarouselContext, CarouselContextProps, CarouselItem, CarouselNext, CarouselPrevious (+1 more)

### Community 35 - "menubar.tsx"
Cohesion: 0.17
Nodes (11): Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarLabel, MenubarRadioItem, MenubarSeparator, MenubarShortcut() (+3 more)

### Community 36 - "schema.ts"
Cohesion: 0.11
Nodes (40): PaginatedResult, adminCreateBillingRecord(), adminCreateTenant(), adminListBillingRecords(), adminListTenants(), adminListTenantUsers(), adminUpdateTenantStatus(), adminUpdateTenantTier() (+32 more)

### Community 37 - "schema.ts"
Cohesion: 0.12
Nodes (15): isValidOAuthRedirectUri(), PortalTenantsPage(), PortalTenantsPageProps, createPortalApiKeySchema, CreatePortalApiKeyValues, createPortalOAuthClientSchema, CreatePortalOAuthClientValues, createPortalTenantSchema (+7 more)

### Community 38 - "AppSidebar.tsx"
Cohesion: 0.11
Nodes (23): CreateOrganizationDialog(), OrganizationLogo(), OrganizationLogoProps, SIZE_CLASSES, OrganizationSwitcherProps, SIZE_CLASSES, UserAvatarProps, UserButtonLink (+15 more)

### Community 39 - "schema.ts"
Cohesion: 0.29
Nodes (9): PublicPricingTier, BillingCycle, computeAnnualSavingsPercent(), computeMonthlyEquivalent(), computePlanTransition(), formatTierPriceLabel(), PlanTransitionKind, TIERS (+1 more)

### Community 40 - "schema.ts"
Cohesion: 0.14
Nodes (16): TenantFeatureConfigView, UpdateTenantFeatureConfigPayload, BETTER_AUTH_FEATURES, BetterAuthFeatureDefinition, buildDefaultDraftSettings(), BuildFeaturePayloadResult, buildFeatureUpdatePayload(), buildInitialDraftSettings() (+8 more)

### Community 41 - "form.tsx"
Cohesion: 0.20
Nodes (7): FormControl, FormDescription, FormFieldContext, FormItem, FormItemContext, FormLabel, FormMessage

### Community 42 - "pagination.tsx"
Cohesion: 0.25
Nodes (7): compilerOptions, baseUrl, paths, strict, files, @/*, references

### Community 43 - "slider.tsx"
Cohesion: 0.23
Nodes (9): SingleIconMenu(), Slider, SliderMark, SliderProps, sliderVariants, TooltipContent, TooltipContentProps, TooltipProvider() (+1 more)

### Community 44 - "steps.tsx"
Cohesion: 0.20
Nodes (9): Step, StepDescription, StepLabel, Stepper, StepperProps, stepperVariants, StepProps, StepSharedProps (+1 more)

### Community 45 - "Header.tsx"
Cohesion: 0.29
Nodes (6): 1. ATURAN WAJIB: Gunakan Komponen yang Sudah Ada di `src/components/ui`, 2. Kepatuhan Design System (`DESIGN.MD`), 3. Konvensi React 19, Vite, TanStack Router, & Menu, 4. Checklist Verifikasi Sebelum Selesai, Daftar Komponen Tersedia di `src/components/ui/`, Learned User Preferences

### Community 46 - "admin-billing.tsx"
Cohesion: 0.13
Nodes (41): slugifyTenantName(), changePasswordSchema, createCredentialSchema, CredentialCardState, newPasswordField, KEY_SCOPES, updateOrgSchema, OwnerOnly() (+33 more)

### Community 47 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, dev, format, lint, preview, test:routes, typecheck

### Community 48 - "drawer.tsx"
Cohesion: 0.15
Nodes (16): AuthFormFeedbackAlert(), AuthFormFeedbackState, VerifyEmailFeedback, VerifyEmailPanel(), BaseTenantPageProps, resumeOAuthAuthorization(), TenantSessionSnapshot, createAuthPlugins() (+8 more)

### Community 49 - "navigation-menu.tsx"
Cohesion: 0.25
Nodes (7): NavigationMenu, NavigationMenuContent, NavigationMenuIndicator, NavigationMenuList, NavigationMenuTrigger, navigationMenuTriggerStyle, NavigationMenuViewport

### Community 50 - "compilerOptions"
Cohesion: 0.29
Nodes (6): Concerns, Deferred (Task 4), Files changed, Status, Task 3 Report: Katalog menu dan label matriks, Tests

### Community 51 - "AGENT.md"
Cohesion: 0.29
Nodes (6): Commit, Delivered, Notes, Status, Task 4 Report: Platform shell & routes, Verification

### Community 52 - "routes.test.mjs"
Cohesion: 0.29
Nodes (5): extractPlatformNavHrefs(), extractSection(), platformRoutes, ROOT, tenantChildRoutes

### Community 53 - "audit.tsx"
Cohesion: 0.14
Nodes (15): AuditLogsPageProps, AuditLogsSearchParams, auditLogsSearchSchema, AuthFeaturesSearchParams, authFeaturesSearchSchema, SessionsSearchParams, sessionsSearchSchema, AuthFeaturesPageProps (+7 more)

### Community 54 - "package.json"
Cohesion: 0.33
Nodes (5): name, packageManager, private, type, version

### Community 55 - "AuthView"
Cohesion: 0.33
Nodes (5): Commits, Concerns, Status, Task 5 — Console tenant shell — Report, Tests

### Community 56 - "Task 7 Report — Console permission gates"
Cohesion: 0.33
Nodes (5): Changes, Concerns, Status, Task 7 Report — Console permission gates, Verification

### Community 57 - "main.tsx"
Cohesion: 0.11
Nodes (28): BillingRecord, BillingRecordStatus, formatCurrency(), getTierLabel(), TENANT_TIER_OPTIONS, TenantRecord, TenantStatus, AdminBillingPage() (+20 more)

### Community 58 - "accordion.tsx"
Cohesion: 0.21
Nodes (13): buildTenantRoutePath(), renderTenantShell(), TenantConsentPage(), TenantLoginPage(), TenantVerify2FAPage(), TenantVerifyEmailPage(), useTenantAuthSetup(), resolveResendCooldownSeconds() (+5 more)

### Community 59 - "tree.tsx"
Cohesion: 0.27
Nodes (6): stringifyLeaf(), stringifyRouterSearch(), queryClient, Register, router, routeTree

### Community 70 - "account.tsx"
Cohesion: 0.08
Nodes (13): PortalTenantApiKeysTab(), PortalTenantBillingTab(), PortalTenantFeaturesTab(), PortalTenantOrgsTab(), TenantHome(), Route, Route, Route (+5 more)

### Community 72 - "toggle.tsx"
Cohesion: 0.36
Nodes (4): FooterLayout(), Footer(), getFooterMargin(), siteConfig

### Community 75 - "useThemeStore.ts"
Cohesion: 0.06
Nodes (44): AnimatedAuthBackground(), COLOR_SCHEME_OPTIONS, FOOTER_TYPE_OPTIONS, NAV_LAYOUT_OPTIONS, NAVBAR_TYPE_OPTIONS, RADIUS_OPTIONS, SIDEBAR_TYPE_OPTIONS, FooterStyle() (+36 more)

### Community 76 - "UserAvatar.tsx"
Cohesion: 0.33
Nodes (5): circleVariants, CircularProgress, CircularProgressProps, ProgressProps, progressVariants

### Community 78 - "utils.ts"
Cohesion: 0.14
Nodes (17): AuthUIBasePaths, AuthUIContext, AuthUIContextValue, AuthUILocalization, AuthUIProvider(), AuthUIProviderProps, DEFAULT_BASE_PATHS, DEFAULT_LOCALIZATION (+9 more)

### Community 79 - "utils.ts"
Cohesion: 0.06
Nodes (21): BreadcrumbItem, BreadcrumbItemProps, breadcrumbItemsVariants, Breadcrumbs, BreadcrumbsProps, breadcrumbsVariants, CleaveInput, CleaveInputProps (+13 more)

### Community 90 - "login.tsx"
Cohesion: 0.17
Nodes (6): AuthView(), LoginRoute(), loginSearchSchema, isAutoCheck(), VerifyEmailRoute(), verifyEmailSearchSchema

### Community 94 - "schema.ts"
Cohesion: 0.24
Nodes (8): AdminTenantsPage(), AdminTenantsPageProps, adminCreateTenantSchema, AdminCreateTenantValues, AdminTenantsSearchParams, adminTenantsSearchSchema, Route, TenantsRouteComponent()

### Community 95 - "console-session.ts"
Cohesion: 0.12
Nodes (15): ensureConsoleSessionUser(), shouldHydrateConsoleSession(), LinkedAccountRef, linkedSocialProviderIds(), resolveUnlinkAccountId(), AuthenticatedLayout(), Route, Route (+7 more)

## Knowledge Gaps
- **600 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+595 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `PortalTenantDetailPage.tsx`, `isExternalBackendConfigured`, `mock-db.ts`, `index.ts`, `utils.ts`, `TenantAuthPages.tsx`, `use-toast.ts`, `ThemePreferencesCard.tsx`, `compilerOptions`, `ProfileCards.tsx`, `auth-ui-provider.tsx`, `EmailOTPForm.tsx`, `_auth.tsx`, `timeline.tsx`, `_authenticated.tsx`, `carousel.tsx`, `menubar.tsx`, `AppSidebar.tsx`, `form.tsx`, `slider.tsx`, `steps.tsx`, `admin-billing.tsx`, `navigation-menu.tsx`, `toggle.tsx`, `useThemeStore.ts`, `UserAvatar.tsx`, `utils.ts`?**
  _High betweenness centrality (0.122) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `package.json`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Why does `sonner` connect `dependencies` to `admin-billing.tsx`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _600 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PortalTenantDetailPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0935374149659864 - nodes in this community are weakly interconnected._
- **Should `isExternalBackendConfigured` be split into smaller, more focused modules?**
  _Cohesion score 0.137012987012987 - nodes in this community are weakly interconnected._
- **Should `routeTree.gen.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.025632911392405065 - nodes in this community are weakly interconnected._