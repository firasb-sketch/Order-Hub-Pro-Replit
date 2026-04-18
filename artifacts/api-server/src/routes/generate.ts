import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, tenantsTable, branchesTable, menuCategoriesTable, menuItemsTable, tenantThemesTable, featureFlagsTable } from "@workspace/db";
import { GenerateAppBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

function parsePromptToConfig(prompt: string) {
  const lower = prompt.toLowerCase();
  const isArabic = lower.includes("arabic") || lower.includes("arab") || lower.includes("middle east") || lower.includes("saudi") || lower.includes("dubai");
  const isGourmet = lower.includes("gourmet") || lower.includes("fine dining") || lower.includes("premium") || lower.includes("luxury");
  const isFastFood = lower.includes("fast food") || lower.includes("burger") || lower.includes("pizza") || lower.includes("quick");
  const isCafe = lower.includes("cafe") || lower.includes("coffee") || lower.includes("bakery");

  const nameMatch = prompt.match(/(?:called?|named?|for|brand:?)\s+["']?([A-Z][a-zA-Z\s&']+)["']?/i);
  const name = nameMatch?.[1]?.trim() ?? "My Restaurant";
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const colors = isGourmet
    ? { primary: "#1a1a2e", secondary: "#c9a84c", accent: "#e94560" }
    : isCafe
    ? { primary: "#4a3728", secondary: "#c8a96e", accent: "#8b5e3c" }
    : isFastFood
    ? { primary: "#e63946", secondary: "#f4a261", accent: "#2a9d8f" }
    : { primary: "#2563eb", secondary: "#0ea5e9", accent: "#f59e0b" };

  const categories = isFastFood
    ? ["Burgers", "Sides", "Drinks", "Desserts"]
    : isCafe
    ? ["Coffee", "Pastries", "Sandwiches", "Drinks"]
    : isGourmet
    ? ["Starters", "Mains", "Desserts", "Wine & Drinks"]
    : ["Starters", "Mains", "Sides", "Drinks"];

  return { name, slug, isArabic, colors, categories };
}

async function ensureUniqueSlug(baseSlug: string): Promise<string> {
  let slug = baseSlug;
  let suffix = 0;
  while (true) {
    const checkSlug = suffix === 0 ? slug : `${slug}-${suffix}`;
    const [existing] = await db.select().from(tenantsTable).where(eq(tenantsTable.slug, checkSlug));
    if (!existing) return checkSlug;
    suffix++;
  }
}

router.post("/generate-app", async (req, res): Promise<void> => {
  const parsed = GenerateAppBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const config = parsePromptToConfig(parsed.data.prompt);
  logger.info({ config }, "Generating app from prompt");

  const slug = await ensureUniqueSlug(config.slug);

  const [tenant] = await db.insert(tenantsTable).values({
    name: config.name,
    nameAr: config.isArabic ? `مطعم ${config.name}` : null,
    slug,
    status: "active",
    currency: config.isArabic ? "SAR" : "USD",
    defaultLanguage: config.isArabic ? "ar" : "en",
  }).returning();

  const [theme] = await db.insert(tenantThemesTable).values({
    tenantId: tenant.id,
    primaryColor: config.colors.primary,
    secondaryColor: config.colors.secondary,
    accentColor: config.colors.accent,
    darkMode: false,
  }).returning();

  const [featureFlags] = await db.insert(featureFlagsTable).values({
    tenantId: tenant.id,
    enableApplePay: true,
    enableCardPayment: true,
    enableCashPayment: true,
    enableDelivery: true,
    enablePickup: true,
    enableArabic: config.isArabic,
  }).returning();

  const [branch] = await db.insert(branchesTable).values({
    tenantId: tenant.id,
    name: `${config.name} - Main Branch`,
    nameAr: config.isArabic ? `الفرع الرئيسي` : null,
    status: "open",
  }).returning();

  const categories = [];
  const items: typeof menuItemsTable.$inferSelect[] = [];

  for (let i = 0; i < config.categories.length; i++) {
    const catName = config.categories[i];
    const [category] = await db.insert(menuCategoriesTable).values({
      tenantId: tenant.id,
      name: catName,
      sortOrder: i,
      isActive: true,
    }).returning();
    categories.push(category);

    const sampleItems = [
      { name: `${catName} Special`, price: 12.99, isFeatured: i === 0 },
      { name: `Classic ${catName}`, price: 9.99, isFeatured: false },
      { name: `${catName} Deluxe`, price: 15.99, isFeatured: i === 0 },
    ];

    for (let j = 0; j < sampleItems.length; j++) {
      const [item] = await db.insert(menuItemsTable).values({
        categoryId: category.id,
        tenantId: tenant.id,
        name: sampleItems[j].name,
        price: sampleItems[j].price,
        isAvailable: true,
        isFeatured: sampleItems[j].isFeatured,
        sortOrder: j,
        tags: [],
      }).returning();
      items.push(item);
    }
  }

  res.status(201).json({ tenant, branches: [branch], categories, items, theme, featureFlags });
});

export default router;
