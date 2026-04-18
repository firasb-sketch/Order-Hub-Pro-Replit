import { Router, type IRouter } from "express";
import { eq, sql, and } from "drizzle-orm";
import { db, branchesTable, deliveryZonesTable, ordersTable, payoutsTable } from "@workspace/db";
import {
  ListBranchesParams,
  CreateBranchParams,
  CreateBranchBody,
  GetBranchParams,
  UpdateBranchParams,
  UpdateBranchBody,
  DeleteBranchParams,
  ListDeliveryZonesParams,
  CreateDeliveryZoneParams,
  CreateDeliveryZoneBody,
  UpdateDeliveryZoneParams,
  UpdateDeliveryZoneBody,
  DeleteDeliveryZoneParams,
  ListPayoutsParams,
  CreatePayoutParams,
  CreatePayoutBody,
  GetBranchPayoutSummaryParams,
  GetBranchOrderSummaryParams,
  ListBranchOrdersParams,
  ListBranchOrdersQueryParams,
  ListBranchesResponse,
  GetBranchResponse,
  UpdateBranchResponse,
  ListDeliveryZonesResponse,
  UpdateDeliveryZoneResponse,
  ListPayoutsResponse,
  GetBranchPayoutSummaryResponse,
  GetBranchOrderSummaryResponse,
  ListBranchOrdersResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

// Branches
router.get("/tenants/:tenantId/branches", async (req, res): Promise<void> => {
  const params = ListBranchesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const branches = await db.select().from(branchesTable).where(eq(branchesTable.tenantId, params.data.tenantId)).orderBy(branchesTable.createdAt);
  res.json(ListBranchesResponse.parse(branches));
});

router.post("/tenants/:tenantId/branches", async (req, res): Promise<void> => {
  const params = CreateBranchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateBranchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [branch] = await db.insert(branchesTable).values({ ...parsed.data, tenantId: params.data.tenantId }).returning();
  res.status(201).json(GetBranchResponse.parse(branch));
});

router.get("/branches/:branchId", async (req, res): Promise<void> => {
  const params = GetBranchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [branch] = await db.select().from(branchesTable).where(eq(branchesTable.id, params.data.branchId));
  if (!branch) {
    res.status(404).json({ error: "Branch not found" });
    return;
  }
  res.json(GetBranchResponse.parse(branch));
});

router.patch("/branches/:branchId", async (req, res): Promise<void> => {
  const params = UpdateBranchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateBranchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [branch] = await db.update(branchesTable).set(parsed.data).where(eq(branchesTable.id, params.data.branchId)).returning();
  if (!branch) {
    res.status(404).json({ error: "Branch not found" });
    return;
  }
  res.json(UpdateBranchResponse.parse(branch));
});

router.delete("/branches/:branchId", async (req, res): Promise<void> => {
  const params = DeleteBranchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [deleted] = await db.delete(branchesTable).where(eq(branchesTable.id, params.data.branchId)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Branch not found" });
    return;
  }
  res.sendStatus(204);
});

// Delivery Zones
router.get("/branches/:branchId/delivery-zones", async (req, res): Promise<void> => {
  const params = ListDeliveryZonesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const zones = await db.select().from(deliveryZonesTable).where(eq(deliveryZonesTable.branchId, params.data.branchId));
  res.json(ListDeliveryZonesResponse.parse(zones.map(z => ({ ...z, isActive: z.isActive === "true" }))));
});

router.post("/branches/:branchId/delivery-zones", async (req, res): Promise<void> => {
  const params = CreateDeliveryZoneParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateDeliveryZoneBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { isActive, ...rest } = parsed.data;
  const [zone] = await db.insert(deliveryZonesTable).values({
    ...rest,
    branchId: params.data.branchId,
    isActive: isActive !== undefined ? String(isActive) : "true",
  }).returning();
  res.status(201).json({ ...zone, isActive: zone.isActive === "true" });
});

router.patch("/delivery-zones/:zoneId", async (req, res): Promise<void> => {
  const params = UpdateDeliveryZoneParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateDeliveryZoneBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { isActive, ...rest } = parsed.data;
  const updateData: Record<string, unknown> = { ...rest };
  if (isActive !== undefined) updateData.isActive = String(isActive);
  const [zone] = await db.update(deliveryZonesTable).set(updateData).where(eq(deliveryZonesTable.id, params.data.zoneId)).returning();
  if (!zone) {
    res.status(404).json({ error: "Delivery zone not found" });
    return;
  }
  res.json(UpdateDeliveryZoneResponse.parse({ ...zone, isActive: zone.isActive === "true" }));
});

router.delete("/delivery-zones/:zoneId", async (req, res): Promise<void> => {
  const params = DeleteDeliveryZoneParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [deleted] = await db.delete(deliveryZonesTable).where(eq(deliveryZonesTable.id, params.data.zoneId)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Delivery zone not found" });
    return;
  }
  res.sendStatus(204);
});

// Orders by branch
router.get("/branches/:branchId/orders", async (req, res): Promise<void> => {
  const params = ListBranchOrdersParams.safeParse(req.params);
  const query = ListBranchOrdersQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const conditions = [eq(ordersTable.branchId, params.data.branchId)];
  if (query.success && query.data.status) {
    conditions.push(eq(ordersTable.status, query.data.status));
  }
  const orders = await db.select().from(ordersTable).where(and(...conditions)).orderBy(ordersTable.createdAt);
  res.json(ListBranchOrdersResponse.parse(orders));
});

router.get("/branches/:branchId/order-summary", async (req, res): Promise<void> => {
  const params = GetBranchOrderSummaryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { branchId } = params.data;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [all] = await db.select({
    total: sql<number>`count(*)::int`,
    pending: sql<number>`count(*) filter (where status in ('pending','confirmed','preparing','ready','out_for_delivery'))::int`,
    completed: sql<number>`count(*) filter (where status = 'delivered')::int`,
    cancelled: sql<number>`count(*) filter (where status = 'cancelled')::int`,
    revenue: sql<number>`coalesce(sum(total_amount), 0)::float`,
    todayRevenue: sql<number>`coalesce(sum(total_amount) filter (where created_at >= ${today.toISOString()}), 0)::float`,
  }).from(ordersTable).where(eq(ordersTable.branchId, branchId));

  res.json(GetBranchOrderSummaryResponse.parse({
    branchId,
    totalOrders: all?.total ?? 0,
    pendingOrders: all?.pending ?? 0,
    completedOrders: all?.completed ?? 0,
    cancelledOrders: all?.cancelled ?? 0,
    totalRevenue: all?.revenue ?? 0,
    todayRevenue: all?.todayRevenue ?? 0,
  }));
});

// Payouts
router.get("/branches/:branchId/payouts", async (req, res): Promise<void> => {
  const params = ListPayoutsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const payouts = await db.select().from(payoutsTable).where(eq(payoutsTable.branchId, params.data.branchId)).orderBy(payoutsTable.createdAt);
  res.json(ListPayoutsResponse.parse(payouts));
});

router.post("/branches/:branchId/payouts", async (req, res): Promise<void> => {
  const params = CreatePayoutParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreatePayoutBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [payout] = await db.insert(payoutsTable).values({ ...parsed.data, branchId: params.data.branchId }).returning();
  res.status(201).json(payout);
});

router.get("/branches/:branchId/payout-summary", async (req, res): Promise<void> => {
  const params = GetBranchPayoutSummaryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { branchId } = params.data;
  const [stats] = await db.select({
    totalPaid: sql<number>`coalesce(sum(amount) filter (where status = 'completed'), 0)::float`,
    pendingAmount: sql<number>`coalesce(sum(amount) filter (where status in ('pending','processing')), 0)::float`,
    count: sql<number>`count(*)::int`,
    lastDate: sql<string | null>`max(created_at) filter (where status = 'completed')`,
  }).from(payoutsTable).where(eq(payoutsTable.branchId, branchId));

  res.json(GetBranchPayoutSummaryResponse.parse({
    branchId,
    totalPaid: stats?.totalPaid ?? 0,
    pendingAmount: stats?.pendingAmount ?? 0,
    lastPayoutDate: stats?.lastDate ?? null,
    payoutCount: stats?.count ?? 0,
  }));
});

export default router;
