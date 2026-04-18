import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, tenantsTable, branchesTable, ordersTable } from "@workspace/db";
import {
  GetDashboardSummaryResponse,
  GetRecentOrdersResponse,
  GetRevenueByTenantResponse,
  GetRevenueByBranchResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [tenantStats] = await db.select({
    total: sql<number>`count(*)::int`,
    active: sql<number>`count(*) filter (where status = 'active')::int`,
  }).from(tenantsTable);

  const [branchStats] = await db.select({
    total: sql<number>`count(*)::int`,
  }).from(branchesTable);

  const [orderStats] = await db.select({
    total: sql<number>`count(*)::int`,
    revenue: sql<number>`coalesce(sum(total_amount), 0)::float`,
    today: sql<number>`count(*) filter (where created_at >= ${today.toISOString()})::int`,
    todayRevenue: sql<number>`coalesce(sum(total_amount) filter (where created_at >= ${today.toISOString()}), 0)::float`,
    pending: sql<number>`count(*) filter (where status in ('pending','confirmed','preparing','ready','out_for_delivery'))::int`,
  }).from(ordersTable);

  res.json(GetDashboardSummaryResponse.parse({
    totalTenants: tenantStats?.total ?? 0,
    activeTenants: tenantStats?.active ?? 0,
    totalBranches: branchStats?.total ?? 0,
    totalOrders: orderStats?.total ?? 0,
    totalRevenue: orderStats?.revenue ?? 0,
    ordersToday: orderStats?.today ?? 0,
    revenueToday: orderStats?.todayRevenue ?? 0,
    pendingOrders: orderStats?.pending ?? 0,
  }));
});

router.get("/dashboard/recent-orders", async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable).orderBy(ordersTable.createdAt).limit(20);
  res.json(GetRecentOrdersResponse.parse(orders));
});

router.get("/dashboard/revenue-by-tenant", async (_req, res): Promise<void> => {
  const results = await db.select({
    tenantId: ordersTable.tenantId,
    totalRevenue: sql<number>`coalesce(sum(total_amount), 0)::float`,
    orderCount: sql<number>`count(*)::int`,
  }).from(ordersTable).groupBy(ordersTable.tenantId);

  const tenants = await db.select().from(tenantsTable);
  const tenantMap = new Map(tenants.map(t => [t.id, t.name]));

  res.json(GetRevenueByTenantResponse.parse(results.map(r => ({
    tenantId: r.tenantId,
    tenantName: tenantMap.get(r.tenantId) ?? "Unknown",
    totalRevenue: r.totalRevenue,
    orderCount: r.orderCount,
  }))));
});

router.get("/dashboard/revenue-by-branch", async (_req, res): Promise<void> => {
  const results = await db.select({
    branchId: ordersTable.branchId,
    tenantId: ordersTable.tenantId,
    totalRevenue: sql<number>`coalesce(sum(total_amount), 0)::float`,
    orderCount: sql<number>`count(*)::int`,
  }).from(ordersTable).groupBy(ordersTable.branchId, ordersTable.tenantId);

  const branches = await db.select().from(branchesTable);
  const tenants = await db.select().from(tenantsTable);
  const branchMap = new Map(branches.map(b => [b.id, b.name]));
  const tenantMap = new Map(tenants.map(t => [t.id, t.name]));

  res.json(GetRevenueByBranchResponse.parse(results.map(r => ({
    branchId: r.branchId,
    branchName: branchMap.get(r.branchId) ?? "Unknown",
    tenantName: tenantMap.get(r.tenantId) ?? "Unknown",
    totalRevenue: r.totalRevenue,
    orderCount: r.orderCount,
  }))));
});

export default router;
