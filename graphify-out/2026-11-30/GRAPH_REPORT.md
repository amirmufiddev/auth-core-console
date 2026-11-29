# Graph Report - ten-auth-console  (2026-11-30)

## Corpus Check
- 337 files · ~147,676 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1849 nodes · 5890 edges · 84 communities (76 shown, 8 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 72 edges (avg confidence: 0.61)
- Token cost: 0 input · 0 output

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
- [[_COMMUNITY_breadcrumbs.tsx|breadcrumbs.tsx]]
- [[_COMMUNITY_auth-form-feedback.tsx|auth-form-feedback.tsx]]
- [[_COMMUNITY_auth-ui-provider.tsx|auth-ui-provider.tsx]]
- [[_COMMUNITY_module-rail.ts|module-rail.ts]]
- [[_COMMUNITY_console-session.ts|console-session.ts]]

## God Nodes (most connected - your core abstractions)
1. `cn()` - 157 edges
2. `isExternalBackendConfigured()` - 85 edges
3. `useAuthStore` - 78 edges
4. `apiRequest()` - 77 edges
5. `Button` - 70 edges
6. `FileRoutesByPath` - 62 edges
7. `Card` - 43 edges
8. `CardContent` - 43 edges
9. `Badge()` - 41 edges
10. `CardHeader` - 39 edges

## Surprising Connections (you probably didn't know these)
- `useConsoleNav()` --indirect_call--> `fetchActorPermissions()`  [INFERRED]
  src/hooks/use-console-nav.ts → src/api/actor-permissions.ts
- `RolesPage()` --indirect_call--> `listRoles()`  [INFERRED]
  src/features/roles/RolesPage.tsx → src/api/auth-service.ts
- `RolesPage()` --indirect_call--> `createRole()`  [INFERRED]
  src/features/roles/RolesPage.tsx → src/api/auth-service.ts
- `RolesPage()` --indirect_call--> `updateRolePermissions()`  [INFERRED]
  src/features/roles/RolesPage.tsx → src/api/auth-service.ts
- `RolesPage()` --indirect_call--> `deleteRole()`  [INFERRED]
  src/features/roles/RolesPage.tsx → src/api/auth-service.ts

## Import Cycles
- 1-file cycle: `src/components/ui/sonner.tsx -> src/components/ui/sonner.tsx`
- 1-file cycle: `src/components/ui/input-otp.tsx -> src/components/ui/input-otp.tsx`
- 2-file cycle: `src/api/feature-tier-service.ts -> src/api/tenant-service.ts -> src/api/feature-tier-service.ts`

## Communities (84 total, 8 thin omitted)

### Community 0 - "PortalTenantDetailPage.tsx"
Cohesion: 0.08
Nodes (31): AnimatedAuthBackground(), AppLogo(), AppLogoProps, SIZE_MAP, FooterStyle(), HeaderStyle(), Radius(), LAYOUT_OPTIONS (+23 more)

### Community 1 - "isExternalBackendConfigured"
Cohesion: 0.14
Nodes (27): TenantRecord, avatarSchema, changeEmailSchema, profileSchema, Alert, AlertDescription, AlertProps, AlertTitle (+19 more)

### Community 2 - "routeTree.gen.ts"
Cohesion: 0.02
Nodes (122): Route, Route, Route, Route, Route, Route, Route, Route (+114 more)

### Community 3 - "dependencies"
Cohesion: 0.03
Nodes (59): dependencies, better-auth, @better-auth/api-key, @better-auth/oauth-provider, @better-auth/passkey, @better-auth/sso, class-variance-authority, clsx (+51 more)

### Community 4 - "README.md"
Cohesion: 0.04
Nodes (42): 1. Gambaran Umum Arsitektur, 2. Mode Operasi Hybrid (`VITE_API_URL`), 3. File-Based Routing & Route Guards, 4. State Management (`src/stores/`), 5. Sistem RBAC (`src/lib/rbac.ts`), 6. Kualitas Kode & Pengujian, Arsitektur Aplikasi — Ten Auth, 1. Provider & Guards (+34 more)

### Community 5 - "mock-db.ts"
Cohesion: 0.19
Nodes (15): KEY_SCOPES, DatePicker(), Switch, SwitchProps, switchVariants, ApiKeysPageProps, AVAILABLE_API_SCOPES, ApiKeysSearchParams (+7 more)

### Community 6 - "useAuthConfigStore.ts"
Cohesion: 0.06
Nodes (43): TenantFeatureConfigView, FeatureDisabledCardProps, BETTER_AUTH_FEATURE_MAP, BETTER_AUTH_FEATURES, BetterAuthFeatureDefinition, BetterAuthFeatureId, buildDefaultFeatureConfigMap(), buildPresetFeatureConfigMap() (+35 more)

### Community 7 - "cn"
Cohesion: 0.05
Nodes (51): ClassicSubMenuHandler(), MobileSubMenuHandler(), Autocomplete, AutocompleteContext, AutocompleteContextValue, AutocompleteItem, AutocompleteItemProps, AutocompleteProps (+43 more)

### Community 8 - "tenant-context.ts"
Cohesion: 0.07
Nodes (38): AuthView(), AcceptInvitationPage(), navigateAfterAuth(), getPlatformHostEnv(), getTenantBaseDomainEnv(), hasControlOrBackslash(), isIpAddress(), OAuthAuthorizeSearch (+30 more)

### Community 9 - "index.ts"
Cohesion: 0.08
Nodes (49): ACCOUNT_NAV_ITEMS, AccountView(), AccountViewProps, AccountViewTab, ChangeEmailCard(), UpdateAvatarCard(), UpdateNameCard(), ChangePasswordCard() (+41 more)

### Community 10 - "utils.ts"
Cohesion: 0.21
Nodes (9): summarizeTenantFeatures(), computeSecurityPercentages(), computeSetupChecklist(), SecurityPercentages, SetupChecklistItem, SetupChecklistItemStatus, SetupChecklistResult, toSafePercent() (+1 more)

### Community 11 - "AuthView.tsx"
Cohesion: 0.15
Nodes (17): SignUpForm(), RegisterEmailForm(), RegisterEmailFormProps, buildRegisterSchema(), RegisterFormValues, RegisterSchemaOptions, resolveEmailPasswordBounds(), forgotPasswordSchema (+9 more)

### Community 12 - "TenantAuthPages.tsx"
Cohesion: 0.09
Nodes (35): canDeleteOrganizationPermission(), CatalogPermission, CatalogResource, createOrganizationPermission(), createOrganizationRole(), createOrganizationRoleTemplate(), deleteOrganizationPermission(), deleteOrganizationRole() (+27 more)

### Community 13 - "use-toast.ts"
Cohesion: 0.12
Nodes (23): Toast, ToastAction, ToastClose, ToastDescription, ToastProps, ToastTitle, toastVariants, ToastViewport (+15 more)

### Community 14 - "ThemePreferencesCard.tsx"
Cohesion: 0.19
Nodes (15): ChangePortalTenantPlanResult, formatCurrency(), Skeleton(), Table, TableBody, TableCaption, TableCell, TableFooter (+7 more)

### Community 15 - "compilerOptions"
Cohesion: 0.12
Nodes (21): ClassicSingleMenuItem(), FeatureBadge(), MultiMenuHandler(), MultiNestedMenu(), SubMenuItem(), MobileSingleMenuItem(), LinkOrButton(), MultiNested() (+13 more)

### Community 16 - "sanitizeRelativeRedirect"
Cohesion: 0.25
Nodes (9): getApiBaseUrl(), unwrapApiEnvelope(), createAuthPlugins(), createTenantAuthClient(), rawApiUrl, fetchTenantAuthConfig(), getTenantAuthConfigUrl(), getTenantSocialBridgeStartUrl() (+1 more)

### Community 17 - "schema.ts"
Cohesion: 0.07
Nodes (40): PlatformShell(), UnauthorizedState(), AdminBillingPageProps, AdminBillingSearchParams, adminBillingSearchSchema, adminCreateBillingSchema, AdminCreateBillingValues, AuditLogsPageProps (+32 more)

### Community 18 - "components.json"
Cohesion: 0.08
Nodes (23): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleDetection (+15 more)

### Community 19 - "schema.ts"
Cohesion: 0.18
Nodes (44): banOrUnbanUser(), buildQuery(), cancelOrganizationInvitation(), createApiKey(), createOAuthClient(), createOrganization(), createRole(), createSsoProvider() (+36 more)

### Community 20 - "ProfileCards.tsx"
Cohesion: 0.10
Nodes (27): ACTOR_PERMISSIONS_QUERY_KEY, SignedIn(), ConsoleSidebar(), ClassicHeader(), FullScreen(), HorizontalHeader(), HorizontalMenu(), getHeaderMargin() (+19 more)

### Community 21 - "console-shell.ts"
Cohesion: 0.13
Nodes (26): listMyTenants(), tenantIdFromPath(), WorkspaceSwitcher(), ConsentPage(), resolveAuthenticatedHome(), ConsoleActor, ConsoleMenuItem, filterNav() (+18 more)

### Community 22 - "auth-ui-provider.tsx"
Cohesion: 0.13
Nodes (26): AuditLogPage, DashboardMetrics, ApiKeyRecord, AuditCategory, AuditLogRecord, AuditSeverity, AuthUserRecord, buildInitialApiKeys() (+18 more)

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
Cohesion: 0.18
Nodes (14): input-otp, AuthMascot(), AuthMascotProps, AuthStage, AuthStageContext, AuthStageContextValue, AuthStageProvider(), useAuthStage() (+6 more)

### Community 27 - "_auth.tsx"
Cohesion: 0.30
Nodes (10): ClassicSidebar(), MenuLabel(), NestedSubMenu(), SidebarLogo(), useSubmenuState(), MobileSidebar(), PopoverSidebar(), ScrollArea (+2 more)

### Community 28 - "Task 2 Report: Fungsi murni shell console"
Cohesion: 0.14
Nodes (13): Commit, Concerns, Files Changed, GREEN, GREEN (Step 4), Implementation Notes, RED, RED (Step 2) (+5 more)

### Community 29 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh, globals, @tanstack/router-plugin, @types/node (+6 more)

### Community 30 - "timeline.tsx"
Cohesion: 0.14
Nodes (13): dotVariants, Timeline, TimelineConnector, TimelineContent, TimelineDot, TimelineItem, TimelineItemProps, timelineItemVariants (+5 more)

### Community 31 - "useAuthStore.ts"
Cohesion: 0.35
Nodes (8): ensureActorPermissions(), fetchActorPermissions(), ApiRequestError, adminGetTenant(), getMyTenant(), resolveTenantMode(), isTenantNotFoundError(), loadTenantShell()

### Community 32 - "watermark.tsx"
Cohesion: 0.18
Nodes (9): calcTextRenderedRect(), generateSvg(), Default, MultilineText, MultilineTextWithLineHeight, WatermarkStoryProps, Watermark(), WatermarkProps (+1 more)

### Community 33 - "_authenticated.tsx"
Cohesion: 0.08
Nodes (38): adminCreateTier(), adminDeleteTier(), AdminFeatureRecord, adminListFeatures(), adminListTiers(), AdminTierRecord, adminUpdateFeatureStatus(), adminUpdateTierFeatures() (+30 more)

### Community 34 - "carousel.tsx"
Cohesion: 0.09
Nodes (16): Carousel, CarouselApi, CarouselContent, CarouselContext, CarouselContextProps, CarouselItem, CarouselNext, CarouselPrevious (+8 more)

### Community 35 - "menubar.tsx"
Cohesion: 0.17
Nodes (11): Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarLabel, MenubarRadioItem, MenubarSeparator, MenubarShortcut() (+3 more)

### Community 36 - "schema.ts"
Cohesion: 0.11
Nodes (46): PaginatedResult, apiRequest(), adminCreateBillingRecord(), adminCreateTenant(), adminListBillingRecords(), adminListTenants(), adminListTenantUsers(), adminUpdateTenantStatus() (+38 more)

### Community 37 - "schema.ts"
Cohesion: 0.26
Nodes (9): RBAC_RESOURCE_MODULES, RbacPermissionOption, RbacResource, RbacResourceModule, RolesPage(), countRolePermissions(), generateAccessControlCode(), getTotalAvailablePermissions() (+1 more)

### Community 38 - "AppSidebar.tsx"
Cohesion: 0.19
Nodes (13): CreateOrganizationDialog(), OrganizationSwitcherProps, UserButtonLink, UserButtonProps, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel (+5 more)

### Community 39 - "schema.ts"
Cohesion: 0.11
Nodes (34): BillingRecord, BillingRecordStatus, getTierLabel(), listTenantTierOptions(), slugifyTenantName(), TenantStatus, Can(), usePlatformRoles() (+26 more)

### Community 40 - "schema.ts"
Cohesion: 0.13
Nodes (20): OrganizationView(), SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay, SheetTitle (+12 more)

### Community 41 - "form.tsx"
Cohesion: 0.18
Nodes (11): OwnerOnly(), circleVariants, CircularProgress, CircularProgressProps, ProgressProps, progressVariants, buildOidcDiscoveryUrl(), buildTenantLoginUrl() (+3 more)

### Community 42 - "pagination.tsx"
Cohesion: 0.25
Nodes (7): compilerOptions, baseUrl, paths, strict, files, @/*, references

### Community 43 - "slider.tsx"
Cohesion: 0.26
Nodes (9): SignInFormProps, Checkbox, CheckboxProps, checkboxVariants, resolvePostAuthRedirect(), buildVerifyEmailHref(), isEmailVerificationRequired(), isTruthySetting() (+1 more)

### Community 44 - "steps.tsx"
Cohesion: 0.20
Nodes (9): Step, StepDescription, StepLabel, Stepper, StepperProps, stepperVariants, StepProps, StepSharedProps (+1 more)

### Community 45 - "Header.tsx"
Cohesion: 0.29
Nodes (6): 1. ATURAN WAJIB: Gunakan Komponen yang Sudah Ada di `src/components/ui`, 2. Kepatuhan Design System (`DESIGN.MD`), 3. Konvensi React 19, Vite, TanStack Router, & Menu, 4. Checklist Verifikasi Sebelum Selesai, Daftar Komponen Tersedia di `src/components/ui/`, Learned User Preferences

### Community 46 - "admin-billing.tsx"
Cohesion: 0.11
Nodes (42): isValidOAuthRedirectUri(), changePasswordSchema, createCredentialSchema, CredentialCardState, newPasswordField, updateOrgSchema, AlertDialogAction, AlertDialogCancel (+34 more)

### Community 47 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, dev, format, lint, preview, test:routes, typecheck

### Community 48 - "drawer.tsx"
Cohesion: 0.16
Nodes (25): VerifyEmailForm(), useResendCooldown(), VerifyEmailFeedback, VerifyEmailPanel(), BaseTenantPageProps, buildTenantRoutePath(), renderTenantShell(), resumeOAuthAuthorization() (+17 more)

### Community 49 - "navigation-menu.tsx"
Cohesion: 0.21
Nodes (6): Kbd, KbdProps, kbdVariants, Rating, RatingProps, ratingVariants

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
Cohesion: 0.29
Nodes (9): PublicPricingTier, BillingCycle, computeAnnualSavingsPercent(), computeMonthlyEquivalent(), computePlanTransition(), formatTierPriceLabel(), PlanTransitionKind, TIERS (+1 more)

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
Cohesion: 0.16
Nodes (18): TenantOverviewData, OrganizationSettingsCards(), Badge(), BadgeProps, badgeVariants, TabsContent, TabsList, TabsTrigger (+10 more)

### Community 58 - "accordion.tsx"
Cohesion: 0.20
Nodes (11): OrganizationLogo(), OrganizationLogoProps, SIZE_CLASSES, SIZE_CLASSES, UserAvatar(), UserAvatarProps, Avatar, AvatarFallback (+3 more)

### Community 59 - "tree.tsx"
Cohesion: 0.27
Nodes (6): stringifyLeaf(), stringifyRouterSearch(), queryClient, Register, router, routeTree

### Community 60 - "account.tsx"
Cohesion: 0.25
Nodes (7): NavigationMenu, NavigationMenuContent, NavigationMenuIndicator, NavigationMenuList, NavigationMenuTrigger, navigationMenuTriggerStyle, NavigationMenuViewport

### Community 70 - "account.tsx"
Cohesion: 0.06
Nodes (21): NotFoundState(), TenantShell(), OrganizationRbacPage(), PortalTenantApiKeysTab(), PortalTenantBillingTab(), PortalTenantFeaturesTab(), PortalTenantOrgsTab(), PortalTenantUsersTab() (+13 more)

### Community 72 - "toggle.tsx"
Cohesion: 0.22
Nodes (8): FeatureDisabledCard(), ButtonColor, ButtonProps, ButtonSize, ButtonVariant, AuditLogsPage(), INTERNAL_ID_KEYS, stripInternalIds()

### Community 75 - "useThemeStore.ts"
Cohesion: 0.07
Nodes (32): COLOR_SCHEME_OPTIONS, FOOTER_TYPE_OPTIONS, NAV_LAYOUT_OPTIONS, NAVBAR_TYPE_OPTIONS, RADIUS_OPTIONS, SIDEBAR_TYPE_OPTIONS, OPTIONS, OPTIONS (+24 more)

### Community 76 - "UserAvatar.tsx"
Cohesion: 0.24
Nodes (8): AdminTenantsPage(), AdminTenantsPageProps, adminCreateTenantSchema, AdminCreateTenantValues, AdminTenantsSearchParams, adminTenantsSearchSchema, Route, TenantsRouteComponent()

### Community 78 - "utils.ts"
Cohesion: 0.13
Nodes (18): AuthUIBasePaths, AuthUIContext, AuthUIContextValue, AuthUILocalization, AuthUIProvider(), AuthUIProviderProps, DEFAULT_BASE_PATHS, DEFAULT_LOCALIZATION (+10 more)

### Community 79 - "breadcrumbs.tsx"
Cohesion: 0.29
Nodes (6): BreadcrumbItem, BreadcrumbItemProps, breadcrumbItemsVariants, Breadcrumbs, BreadcrumbsProps, breadcrumbsVariants

### Community 80 - "auth-form-feedback.tsx"
Cohesion: 0.50
Nodes (3): InputGroup, InputGroupButton, InputGroupText

### Community 81 - "auth-ui-provider.tsx"
Cohesion: 0.50
Nodes (3): Toggle, ToggleProps, toggleVariants

### Community 82 - "module-rail.ts"
Cohesion: 0.22
Nodes (10): ModuleSidebar(), ModuleMenuItem(), MenuOverlayPortal(), catalogKey(), consumeModuleRailSync(), ModuleRailSelection, moduleRailSyncKey(), resolveModuleRailSelection() (+2 more)

### Community 95 - "console-session.ts"
Cohesion: 0.60
Nodes (3): LinkedAccountRef, linkedSocialProviderIds(), resolveUnlinkAccountId()

## Knowledge Gaps
- **621 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+616 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `PortalTenantDetailPage.tsx`, `isExternalBackendConfigured`, `mock-db.ts`, `index.ts`, `utils.ts`, `TenantAuthPages.tsx`, `use-toast.ts`, `ThemePreferencesCard.tsx`, `compilerOptions`, `ProfileCards.tsx`, `EmailOTPForm.tsx`, `_auth.tsx`, `timeline.tsx`, `carousel.tsx`, `menubar.tsx`, `AppSidebar.tsx`, `schema.ts`, `schema.ts`, `form.tsx`, `slider.tsx`, `steps.tsx`, `admin-billing.tsx`, `navigation-menu.tsx`, `main.tsx`, `accordion.tsx`, `account.tsx`, `toggle.tsx`, `useThemeStore.ts`, `breadcrumbs.tsx`, `auth-form-feedback.tsx`, `auth-ui-provider.tsx`, `module-rail.ts`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `EmailOTPForm.tsx`, `package.json`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Why does `sonner` connect `dependencies` to `admin-billing.tsx`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _621 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PortalTenantDetailPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07755102040816327 - nodes in this community are weakly interconnected._
- **Should `isExternalBackendConfigured` be split into smaller, more focused modules?**
  _Cohesion score 0.14030612244897958 - nodes in this community are weakly interconnected._
- **Should `routeTree.gen.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.01978207976303819 - nodes in this community are weakly interconnected._