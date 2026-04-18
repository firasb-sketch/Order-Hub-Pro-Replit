import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, menuCategoriesTable, menuItemsTable } from "@workspace/db";
import {
  ListCategoriesParams,
  CreateCategoryParams,
  CreateCategoryBody,
  UpdateCategoryParams,
  UpdateCategoryBody,
  DeleteCategoryParams,
  ListMenuItemsParams,
  CreateMenuItemParams,
  CreateMenuItemBody,
  GetMenuItemParams,
  UpdateMenuItemParams,
  UpdateMenuItemBody,
  DeleteMenuItemParams,
  GetFullMenuParams,
  GetFeaturedItemsParams,
  ListCategoriesResponse,
  UpdateCategoryResponse,
  ListMenuItemsResponse,
  GetMenuItemResponse,
  UpdateMenuItemResponse,
  GetFullMenuResponse,
  GetFeaturedItemsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

// Categories
router.get("/tenants/:tenantId/categories", async (req, res): Promise<void> => {
  const params = ListCategoriesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const categories = await db.select().from(menuCategoriesTable).where(eq(menuCategoriesTable.tenantId, params.data.tenantId)).orderBy(menuCategoriesTable.sortOrder);
  res.json(ListCategoriesResponse.parse(categories));
});

router.post("/tenants/:tenantId/categories", async (req, res): Promise<void> => {
  const params = CreateCategoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateCategoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [category] = await db.insert(menuCategoriesTable).values({ ...parsed.data, tenantId: params.data.tenantId }).returning();
  res.status(201).json(category);
});

router.patch("/categories/:categoryId", async (req, res): Promise<void> => {
  const params = UpdateCategoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateCategoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [category] = await db.update(menuCategoriesTable).set(parsed.data).where(eq(menuCategoriesTable.id, params.data.categoryId)).returning();
  if (!category) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  res.json(UpdateCategoryResponse.parse(category));
});

router.delete("/categories/:categoryId", async (req, res): Promise<void> => {
  const params = DeleteCategoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [deleted] = await db.delete(menuCategoriesTable).where(eq(menuCategoriesTable.id, params.data.categoryId)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  res.sendStatus(204);
});

// Menu Items
router.get("/categories/:categoryId/items", async (req, res): Promise<void> => {
  const params = ListMenuItemsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const items = await db.select().from(menuItemsTable).where(eq(menuItemsTable.categoryId, params.data.categoryId)).orderBy(menuItemsTable.sortOrder);
  res.json(ListMenuItemsResponse.parse(items));
});

router.post("/categories/:categoryId/items", async (req, res): Promise<void> => {
  const params = CreateMenuItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateMenuItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  // Get category to find tenantId
  const [category] = await db.select().from(menuCategoriesTable).where(eq(menuCategoriesTable.id, params.data.categoryId));
  if (!category) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  const [item] = await db.insert(menuItemsTable).values({ ...parsed.data, categoryId: params.data.categoryId, tenantId: category.tenantId }).returning();
  res.status(201).json(item);
});

router.get("/menu-items/:itemId", async (req, res): Promise<void> => {
  const params = GetMenuItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db.select().from(menuItemsTable).where(eq(menuItemsTable.id, params.data.itemId));
  if (!item) {
    res.status(404).json({ error: "Menu item not found" });
    return;
  }
  res.json(GetMenuItemResponse.parse(item));
});

router.patch("/menu-items/:itemId", async (req, res): Promise<void> => {
  const params = UpdateMenuItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateMenuItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.update(menuItemsTable).set(parsed.data).where(eq(menuItemsTable.id, params.data.itemId)).returning();
  if (!item) {
    res.status(404).json({ error: "Menu item not found" });
    return;
  }
  res.json(UpdateMenuItemResponse.parse(item));
});

router.delete("/menu-items/:itemId", async (req, res): Promise<void> => {
  const params = DeleteMenuItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [deleted] = await db.delete(menuItemsTable).where(eq(menuItemsTable.id, params.data.itemId)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Menu item not found" });
    return;
  }
  res.sendStatus(204);
});

// Full menu
router.get("/tenants/:tenantId/menu", async (req, res): Promise<void> => {
  const params = GetFullMenuParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const categories = await db.select().from(menuCategoriesTable).where(and(eq(menuCategoriesTable.tenantId, params.data.tenantId), eq(menuCategoriesTable.isActive, true))).orderBy(menuCategoriesTable.sortOrder);
  const items = await db.select().from(menuItemsTable).where(and(eq(menuItemsTable.tenantId, params.data.tenantId), eq(menuItemsTable.isAvailable, true))).orderBy(menuItemsTable.sortOrder);

  const result = categories.map(cat => ({
    ...cat,
    items: items.filter(item => item.categoryId === cat.id),
  }));

  res.json(GetFullMenuResponse.parse(result));
});

// Featured items
router.get("/tenants/:tenantId/featured-items", async (req, res): Promise<void> => {
  const params = GetFeaturedItemsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const items = await db.select().from(menuItemsTable).where(and(eq(menuItemsTable.tenantId, params.data.tenantId), eq(menuItemsTable.isFeatured, true), eq(menuItemsTable.isAvailable, true))).orderBy(menuItemsTable.sortOrder).limit(10);
  res.json(GetFeaturedItemsResponse.parse(items));
});

export default router;
