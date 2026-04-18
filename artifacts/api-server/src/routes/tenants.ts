import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, tenantsTable, tenantThemesTable, featureFlagsTable, branchesTable, ordersTable, menuItemsTable } from "@workspace/db";
import {
  CreateTenantBody,
  GetTenantParams,
  UpdateTenantParams,
  UpdateTenantBody,
  DeleteTenantParams,
  GetTenantStatsParams,
  ListTenantsResponse,
  GetTenantResponse,
  UpdateTenantResponse,
  GetTenantStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/tenants", async (_req, res): Promise<void> => {
  const tenants = await db.select().from(tenantsTable).orderBy(tenantsTable.createdAt);
  res.json(ListTenantsResponse.parse(tenants));
});

router.post("/tenants", async (req, res): Promise<void> => {
  const parsed = CreateTenantBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [tenant] = await db.insert(tenantsTable).values(parsed.data).returning();
  // Create default theme and feature flags
  await db.insert(tenantThemesTable).values({ tenantId: tenant.id }).onConflictDoNothing();
  await db.insert(featureFlagsTable).values({ tenantId: tenant.id }).onConflictDoNothing();
  res.status(201).json(GetTenantResponse.parse(tenant));
});

router.get("/tenants/:tenantId", async (req, res): Promise<void> => {
  const params = GetTenantParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [tenant] = await db.select().from(tenantsTable).where(eq(tenantsTable.id, params.data.tenantId));
  if (!tenant) {
    res.status(404).json({ error: "Tenant not found" });
    return;
  }
  res.json(GetTenantResponse.parse(tenant));
});

router.patch("/tenants/:tenantId", async (req, res): Promise<void> => {
  const params = UpdateTenantParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateTenantBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [tenant] = await db.update(tenantsTable).set(parsed.data).where(eq(tenantsTable.id, params.data.tenantId)).returning();
  if (!tenant) {
    res.status(404).json({ error: "Tenant not found" });
    return;
  }
  res.json(UpdateTenantResponse.parse(tenant));
});

router.delete("/tenants/:tenantId", async (req, res): Promise<void> => {
  const params = DeleteTenantParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [deleted] = await db.delete(tenantsTable).where(eq(tenantsTable.id, params.data.tenantId)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Tenant not found" });
    return;
  }
  res.sendStatus(204);
});

router.get("/tenants/:tenantId/stats", async (req, res): Promise<void> => {
  const params = GetTenantStatsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { tenantId } = params.data;

  const [branchCount] = await db.select({ count: sql<number>`count(*)::int` }).from(branchesTable).where(eq(branchesTable.tenantId, tenantId));
  const [orderStats] = await db.select({
    count: sql<number>`count(*)::int`,
    revenue: sql<number>`coalesce(sum(total_amount), 0)::float`,
  }).from(ordersTable).where(eq(ordersTable.tenantId, tenantId));
  const [itemCount] = await db.select({ count: sql<number>`count(*)::int` }).from(menuItemsTable).where(eq(menuItemsTable.tenantId, tenantId));

  res.json(GetTenantStatsResponse.parse({
    tenantId,
    totalBranches: branchCount?.count ?? 0,
    totalOrders: orderStats?.count ?? 0,
    totalRevenue: orderStats?.revenue ?? 0,
    activeMenuItems: itemCount?.count ?? 0,
    pendingPayouts: 0,
  }));
});

export default router;
