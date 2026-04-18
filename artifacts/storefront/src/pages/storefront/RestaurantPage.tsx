import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { ShoppingCart, Plus, Minus, Info, Star } from "lucide-react";
import { StorefrontLayout } from "@/components/layout/StorefrontLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiFetch, type Tenant, type MenuCategory, type FeatureFlags } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { useI18n } from "@/lib/i18n";
import { Link } from "wouter";

const HERO_IMAGES: Record<string, string> = {
  "burger-palace": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200&q=80",
  "saffron-kitchen": "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=1200&q=80",
  "the-coffee-house": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1200&q=80",
};

const ITEM_IMAGES: Record<string, string> = {
  "Classic Smash Burger": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80",
  "BBQ Bacon Burger": "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&q=80",
  "Double Stack Cheese": "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=400&q=80",
  "Crispy Chicken Burger": "https://images.unsplash.com/photo-1603064752734-4c48eff1d0a4?w=400&q=80",
  "Flat White": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80",
  "Cold Brew": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&q=80",
  "Matcha Latte": "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=400&q=80",
  "Almond Croissant": "https://images.unsplash.com/photo-1549903072-7e6e0bedb7fb?w=400&q=80",
  "Avocado Toast": "https://images.unsplash.com/photo-1603046891744-1f040f8a5f82?w=400&q=80",
  "Hummus Platter": "https://images.unsplash.com/photo-1572453800999-e8d2d1589b7c?w=400&q=80",
  "Mixed Grill Platter": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&q=80",
};

const DEFAULT_ITEM_IMG = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80";

export default function RestaurantPage() {
  const { tenantSlug } = useParams();
  const { language, t } = useI18n();
  const { addItem, items, updateQuantity } = useCart();
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");

  const { data: tenants } = useQuery({
    queryKey: ["tenants"],
    queryFn: () => apiFetch<Tenant[]>("/tenants"),
  });
  const tenant = tenants?.find((t) => t.slug === tenantSlug);

  const { data: menu, isLoading: menuLoading } = useQuery({
    queryKey: ["menu", tenant?.id],
    queryFn: () => apiFetch<MenuCategory[]>(`/tenants/${tenant!.id}/menu`),
    enabled: !!tenant?.id,
  });

  const { data: flags } = useQuery({
    queryKey: ["flags", tenant?.id],
    queryFn: () => apiFetch<FeatureFlags>(`/tenants/${tenant!.id}/feature-flags`),
    enabled: !!tenant?.id,
  });

  const getCartQty = (itemId: number) => items.find((i) => i.id === itemId)?.quantity ?? 0;

  if (!tenant && tenants) {
    return (
      <StorefrontLayout>
        <div className="max-w-2xl mx-auto px-4 py-24 text-center">
          <h1 className="text-2xl font-bold mb-3">Restaurant not found</h1>
          <Link href={`${base}/`} className="text-primary">Back to home</Link>
        </div>
      </StorefrontLayout>
    );
  }

  const currency = tenant?.currency === "SAR" ? "SAR" : "$";
  const isRTL = language === "ar" && (tenant?.defaultLanguage === "ar" || flags?.enableArabic);

  return (
    <StorefrontLayout tenantSlug={tenantSlug} tenantName={isRTL && tenant?.nameAr ? tenant.nameAr : tenant?.name} backHref="/">
      <div dir={isRTL ? "rtl" : "ltr"}>
        {/* Hero */}
        <div className="relative h-56 md:h-72 overflow-hidden bg-muted">
          <img
            src={HERO_IMAGES[tenantSlug || ""] || DEFAULT_ITEM_IMG}
            alt={tenant?.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <h1 className="text-3xl font-bold text-white">
              {isRTL && tenant?.nameAr ? tenant.nameAr : tenant?.name || ""}
            </h1>
            <div className="flex items-center gap-3 mt-1 text-white/80 text-sm">
              <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" /> 4.7</span>
              <span>25-35 min delivery</span>
              {flags?.enableDelivery && <Badge variant="outline" className="text-white border-white/40 text-xs">Delivery</Badge>}
              {flags?.enablePickup && <Badge variant="outline" className="text-white border-white/40 text-xs">Pickup</Badge>}
            </div>
          </div>
        </div>

        {/* Menu */}
        <div className="max-w-6xl mx-auto px-4 py-8">
          {menuLoading ? (
            <div className="space-y-6">
              {[1, 2].map((i) => (
                <div key={i}>
                  <Skeleton className="h-6 w-40 mb-4" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2].map((j) => <Skeleton key={j} className="h-32 w-full rounded-xl" />)}
                  </div>
                </div>
              ))}
            </div>
          ) : menu && menu.length > 0 ? (
            <Tabs defaultValue={String(menu[0].id)}>
              <TabsList className="mb-6 flex-wrap h-auto gap-1">
                {menu.map((cat) => (
                  <TabsTrigger key={cat.id} value={String(cat.id)}>
                    {isRTL && cat.nameAr ? cat.nameAr : cat.name}
                  </TabsTrigger>
                ))}
              </TabsList>
              {menu.map((cat) => (
                <TabsContent key={cat.id} value={String(cat.id)}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {cat.items.filter((i) => i.isAvailable).map((item) => {
                      const qty = getCartQty(item.id);
                      const img = ITEM_IMAGES[item.name] || DEFAULT_ITEM_IMG;
                      const price = parseFloat(item.price);
                      return (
                        <Card key={item.id} className="overflow-hidden flex flex-row">
                          <div className="relative w-28 h-28 shrink-0 overflow-hidden bg-muted">
                            <img src={img} alt={item.name} className="w-full h-full object-cover" />
                            {item.isFeatured && (
                              <Badge className="absolute top-1 left-1 text-xs bg-primary text-primary-foreground border-0 px-1.5">
                                Featured
                              </Badge>
                            )}
                          </div>
                          <CardContent className="flex-1 p-3 flex flex-col justify-between">
                            <div>
                              <div className="font-semibold text-sm">
                                {isRTL && item.nameAr ? item.nameAr : item.name}
                              </div>
                              {item.description && (
                                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                  {isRTL && item.descriptionAr ? item.descriptionAr : item.description}
                                </p>
                              )}
                              {item.calories && (
                                <span className="text-xs text-muted-foreground">{item.calories} kcal</span>
                              )}
                            </div>
                            <div className="flex items-center justify-between mt-2">
                              <span className="font-bold text-primary">
                                {currency}{" "}{tenant?.currency === "SAR" ? price.toFixed(0) : price.toFixed(2)}
                              </span>
                              {qty === 0 ? (
                                <Button
                                  size="sm"
                                  onClick={() => addItem({
                                    id: item.id,
                                    name: isRTL && item.nameAr ? item.nameAr : item.name,
                                    price,
                                    tenantId: item.tenantId,
                                  })}
                                >
                                  <Plus className="w-3.5 h-3.5 mr-1" />
                                  {t("storefront.add_to_cart")}
                                </Button>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <Button size="icon" variant="outline" className="h-7 w-7"
                                    onClick={() => updateQuantity(item.id, qty - 1)}>
                                    <Minus className="w-3 h-3" />
                                  </Button>
                                  <span className="text-sm font-semibold w-5 text-center">{qty}</span>
                                  <Button size="icon" variant="outline" className="h-7 w-7"
                                    onClick={() => updateQuantity(item.id, qty + 1)}>
                                    <Plus className="w-3 h-3" />
                                  </Button>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          ) : (
            <p className="text-muted-foreground text-center py-16">No menu items available.</p>
          )}
        </div>

        {/* Sticky cart bar */}
        {items.filter(i => i.tenantId === tenant?.id).length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-card border-t shadow-lg">
            <div className="max-w-6xl mx-auto">
              <Button size="lg" className="w-full" asChild>
                <Link href={`${base}/restaurant/${tenantSlug}/cart`}>
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  View Cart ({items.filter(i => i.tenantId === tenant?.id).reduce((s, i) => s + i.quantity, 0)} items) &mdash;{" "}
                  {currency}{items.filter(i => i.tenantId === tenant?.id).reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2)}
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </StorefrontLayout>
  );
}
