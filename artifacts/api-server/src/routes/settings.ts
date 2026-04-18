import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, featureFlagsTable, featureFlagPresetsTable, tenantThemesTable, tenantsTable } from "@workspace/db";
import {
  GetFeatureFlagsParams,
  UpdateFeatureFlagsParams,
  UpdateFeatureFlagsBody,
  ApplyFeatureFlagPresetParams,
  GetTenantThemeParams,
  UpdateTenantThemeParams,
  UpdateTenantThemeBody,
  GetFeatureFlagsResponse,
  UpdateFeatureFlagsResponse,
  ListFeatureFlagPresetsResponse,
  ApplyFeatureFlagPresetResponse,
  GetTenantThemeResponse,
  UpdateTenantThemeResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

// Feature Flags
router.get("/tenants/:tenantId/feature-flags", async (req, res): Promise<void> => {
  const params = GetFeatureFlagsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  let [flags] = await db.select().from(featureFlagsTable).where(eq(featureFlagsTable.tenantId, params.data.tenantId));
  if (!flags) {
    // Create default
    [flags] = await db.insert(featureFlagsTable).values({ tenantId: params.data.tenantId }).returning();
  }
  res.json(GetFeatureFlagsResponse.parse(flags));
});

router.put("/tenants/:tenantId/feature-flags", async (req, res): Promise<void> => {
  const params = UpdateFeatureFlagsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateFeatureFlagsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { tenantId: _, ...flagData } = parsed.data;
  const [existing] = await db.select().from(featureFlagsTable).where(eq(featureFlagsTable.tenantId, params.data.tenantId));
  let flags;
  if (existing) {
    [flags] = await db.update(featureFlagsTable).set(flagData).where(eq(featureFlagsTable.tenantId, params.data.tenantId)).returning();
  } else {
    [flags] = await db.insert(featureFlagsTable).values({ tenantId: params.data.tenantId, ...flagData }).returning();
  }
  res.json(UpdateFeatureFlagsResponse.parse(flags));
});

// Presets
router.get("/feature-flag-presets", async (_req, res): Promise<void> => {
  const presets = await db.select().from(featureFlagPresetsTable).orderBy(featureFlagPresetsTable.id);
  res.json(ListFeatureFlagPresetsResponse.parse(presets.map(p => ({
    id: p.id,
    name: p.name,
    description: p.description,
    flags: {
      enableApplePay: p.enableApplePay,
      enableCardPayment: p.enableCardPayment,
      enableCashPayment: p.enableCashPayment,
      enableDelivery: p.enableDelivery,
      enablePickup: p.enablePickup,
      enableDineIn: p.enableDineIn,
      enableScheduledOrders: p.enableScheduledOrders,
      enableLoyaltyPoints: p.enableLoyaltyPoints,
      enableArabic: p.enableArabic,
      enableReviews: p.enableReviews,
      enablePromos: p.enablePromos,
    },
  }))));
});

router.post("/tenants/:tenantId/apply-preset/:presetId", async (req, res): Promise<void> => {
  const params = ApplyFeatureFlagPresetParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [preset] = await db.select().from(featureFlagPresetsTable).where(eq(featureFlagPresetsTable.id, params.data.presetId));
  if (!preset) {
    res.status(404).json({ error: "Preset not found" });
    return;
  }
  const flagData = {
    enableApplePay: preset.enableApplePay,
    enableCardPayment: preset.enableCardPayment,
    enableCashPayment: preset.enableCashPayment,
    enableDelivery: preset.enableDelivery,
    enablePickup: preset.enablePickup,
    enableDineIn: preset.enableDineIn,
    enableScheduledOrders: preset.enableScheduledOrders,
    enableLoyaltyPoints: preset.enableLoyaltyPoints,
    enableArabic: preset.enableArabic,
    enableReviews: preset.enableReviews,
    enablePromos: preset.enablePromos,
  };
  const [existing] = await db.select().from(featureFlagsTable).where(eq(featureFlagsTable.tenantId, params.data.tenantId));
  let flags;
  if (existing) {
    [flags] = await db.update(featureFlagsTable).set(flagData).where(eq(featureFlagsTable.tenantId, params.data.tenantId)).returning();
  } else {
    [flags] = await db.insert(featureFlagsTable).values({ tenantId: params.data.tenantId, ...flagData }).returning();
  }
  res.json(ApplyFeatureFlagPresetResponse.parse(flags));
});

// Themes
router.get("/tenants/:tenantId/theme", async (req, res): Promise<void> => {
  const params = GetTenantThemeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  let [theme] = await db.select().from(tenantThemesTable).where(eq(tenantThemesTable.tenantId, params.data.tenantId));
  if (!theme) {
    [theme] = await db.insert(tenantThemesTable).values({ tenantId: params.data.tenantId }).returning();
  }
  res.json(GetTenantThemeResponse.parse(theme));
});

router.put("/tenants/:tenantId/theme", async (req, res): Promise<void> => {
  const params = UpdateTenantThemeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateTenantThemeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { tenantId: _, ...themeData } = parsed.data;
  const [existing] = await db.select().from(tenantThemesTable).where(eq(tenantThemesTable.tenantId, params.data.tenantId));
  let theme;
  if (existing) {
    [theme] = await db.update(tenantThemesTable).set(themeData).where(eq(tenantThemesTable.tenantId, params.data.tenantId)).returning();
  } else {
    [theme] = await db.insert(tenantThemesTable).values({ tenantId: params.data.tenantId, ...themeData }).returning();
  }
  res.json(UpdateTenantThemeResponse.parse(theme));
});

export default router;
