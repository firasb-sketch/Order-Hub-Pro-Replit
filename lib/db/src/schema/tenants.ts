import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const tenantsTable = pgTable("tenants", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameAr: text("name_ar"),
  slug: text("slug").notNull().unique(),
  logoUrl: text("logo_url"),
  status: text("status").notNull().default("active"),
  currency: text("currency").notNull().default("USD"),
  defaultLanguage: text("default_language").notNull().default("en"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertTenantSchema = createInsertSchema(tenantsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTenant = z.infer<typeof insertTenantSchema>;
export type Tenant = typeof tenantsTable.$inferSelect;

export const tenantThemesTable = pgTable("tenant_themes", {
  id: serial("id").primaryKey(),
  tenantId: serial("tenant_id").references(() => tenantsTable.id, { onDelete: "cascade" }).notNull().unique(),
  primaryColor: text("primary_color"),
  secondaryColor: text("secondary_color"),
  accentColor: text("accent_color"),
  backgroundColor: text("background_color"),
  fontFamily: text("font_family"),
  logoUrl: text("logo_url"),
  bannerUrl: text("banner_url"),
  borderRadius: text("border_radius"),
  darkMode: boolean("dark_mode").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type TenantTheme = typeof tenantThemesTable.$inferSelect;

export const featureFlagsTable = pgTable("feature_flags", {
  id: serial("id").primaryKey(),
  tenantId: serial("tenant_id").references(() => tenantsTable.id, { onDelete: "cascade" }).notNull().unique(),
  enableApplePay: boolean("enable_apple_pay").notNull().default(false),
  enableCardPayment: boolean("enable_card_payment").notNull().default(true),
  enableCashPayment: boolean("enable_cash_payment").notNull().default(true),
  enableDelivery: boolean("enable_delivery").notNull().default(true),
  enablePickup: boolean("enable_pickup").notNull().default(true),
  enableDineIn: boolean("enable_dine_in").notNull().default(false),
  enableScheduledOrders: boolean("enable_scheduled_orders").notNull().default(false),
  enableLoyaltyPoints: boolean("enable_loyalty_points").notNull().default(false),
  enableArabic: boolean("enable_arabic").notNull().default(false),
  enableReviews: boolean("enable_reviews").notNull().default(false),
  enablePromos: boolean("enable_promos").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type FeatureFlags = typeof featureFlagsTable.$inferSelect;

export const featureFlagPresetsTable = pgTable("feature_flag_presets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  enableApplePay: boolean("enable_apple_pay").notNull().default(false),
  enableCardPayment: boolean("enable_card_payment").notNull().default(true),
  enableCashPayment: boolean("enable_cash_payment").notNull().default(true),
  enableDelivery: boolean("enable_delivery").notNull().default(true),
  enablePickup: boolean("enable_pickup").notNull().default(true),
  enableDineIn: boolean("enable_dine_in").notNull().default(false),
  enableScheduledOrders: boolean("enable_scheduled_orders").notNull().default(false),
  enableLoyaltyPoints: boolean("enable_loyalty_points").notNull().default(false),
  enableArabic: boolean("enable_arabic").notNull().default(false),
  enableReviews: boolean("enable_reviews").notNull().default(false),
  enablePromos: boolean("enable_promos").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type FeatureFlagPreset = typeof featureFlagPresetsTable.$inferSelect;
