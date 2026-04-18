import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, ordersTable, menuItemsTable, deliveryZonesTable } from "@workspace/db";
import {
  ListOrdersQueryParams,
  CreateOrderBody,
  GetOrderParams,
  UpdateOrderParams,
  UpdateOrderBody,
  ListOrdersResponse,
  GetOrderResponse,
  UpdateOrderResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/orders", async (req, res): Promise<void> => {
  const query = ListOrdersQueryParams.safeParse(req.query);

  const conditions = [];
  if (query.success) {
    if (query.data.tenantId) conditions.push(eq(ordersTable.tenantId, query.data.tenantId));
    if (query.data.branchId) conditions.push(eq(ordersTable.branchId, query.data.branchId));
    if (query.data.status) conditions.push(eq(ordersTable.status, query.data.status));
  }

  const orders = conditions.length > 0
    ? await db.select().from(ordersTable).where(and(...conditions)).orderBy(ordersTable.createdAt)
    : await db.select().from(ordersTable).orderBy(ordersTable.createdAt);

  res.json(ListOrdersResponse.parse(orders));
});

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { items, deliveryZoneId, ...orderData } = parsed.data;

  // Resolve items with current prices
  const resolvedItems = [];
  let subtotal = 0;
  for (const item of items) {
    const [menuItem] = await db.select().from(menuItemsTable).where(eq(menuItemsTable.id, item.menuItemId));
    if (!menuItem) {
      res.status(400).json({ error: `Menu item ${item.menuItemId} not found` });
      return;
    }
    const itemSubtotal = menuItem.price * item.quantity;
    subtotal += itemSubtotal;
    resolvedItems.push({
      menuItemId: item.menuItemId,
      menuItemName: menuItem.name,
      quantity: item.quantity,
      unitPrice: menuItem.price,
      subtotal: itemSubtotal,
      notes: item.notes ?? null,
    });
  }

  // Resolve delivery fee
  let deliveryFee = 0;
  if (deliveryZoneId) {
    const [zone] = await db.select().from(deliveryZonesTable).where(eq(deliveryZonesTable.id, deliveryZoneId));
    if (zone) deliveryFee = zone.deliveryFee;
  }

  const totalAmount = subtotal + deliveryFee;
  const [order] = await db.insert(ordersTable).values({
    ...orderData,
    deliveryZoneId: deliveryZoneId ?? null,
    subtotal,
    deliveryFee,
    totalAmount,
    items: resolvedItems,
  }).returning();

  res.status(201).json(GetOrderResponse.parse(order));
});

router.get("/orders/:orderId", async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, params.data.orderId));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(GetOrderResponse.parse(order));
});

router.patch("/orders/:orderId", async (req, res): Promise<void> => {
  const params = UpdateOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [order] = await db.update(ordersTable).set(parsed.data).where(eq(ordersTable.id, params.data.orderId)).returning();
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(UpdateOrderResponse.parse(order));
});

export default router;
