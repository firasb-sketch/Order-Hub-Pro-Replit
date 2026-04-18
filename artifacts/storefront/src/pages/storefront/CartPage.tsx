import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Trash2, Plus, Minus, ShoppingBag } from "lucide-react";
import { StorefrontLayout } from "@/components/layout/StorefrontLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/lib/cart";
import { useI18n } from "@/lib/i18n";
import { apiFetch, type Tenant, type FeatureFlags } from "@/lib/api";
import { Link } from "wouter";

export default function CartPage() {
  const { tenantSlug } = useParams();
  const { t } = useI18n();
  const { items, updateQuantity, removeItem, clearCart } = useCart();
  const [, navigate] = useLocation();
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");

  const { data: tenants } = useQuery({
    queryKey: ["tenants"],
    queryFn: () => apiFetch<Tenant[]>("/tenants"),
  });
  const tenant = tenants?.find((t) => t.slug === tenantSlug);

  const { data: flags } = useQuery({
    queryKey: ["flags", tenant?.id],
    queryFn: () => apiFetch<FeatureFlags>(`/tenants/${tenant!.id}/settings/feature-flags`),
    enabled: !!tenant?.id,
  });

  const tenantItems = items.filter((i) => i.tenantId === tenant?.id);
  const subtotal = tenantItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee = flags?.enableDelivery ? 4.99 : 0;
  const total = subtotal + deliveryFee;
  const currency = tenant?.currency === "SAR" ? "SAR " : "$";

  if (tenantItems.length === 0) {
    return (
      <StorefrontLayout tenantSlug={tenantSlug} tenantName={tenant?.name} backHref={`/restaurant/${tenantSlug}`}>
        <div className="max-w-2xl mx-auto px-4 py-24 text-center">
          <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">Add some items from the menu to get started.</p>
          <Button asChild>
            <Link href={`${base}/restaurant/${tenantSlug}`}>Browse menu</Link>
          </Button>
        </div>
      </StorefrontLayout>
    );
  }

  return (
    <StorefrontLayout tenantSlug={tenantSlug} tenantName={tenant?.name} backHref={`/restaurant/${tenantSlug}`}>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">{t("storefront.cart")}</h1>

        <Card className="mb-4">
          <CardContent className="p-0 divide-y">
            {tenantItems.map((item) => (
              <div key={item.id} className="flex items-center gap-3 p-4">
                <div className="flex-1">
                  <div className="font-medium">{item.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {currency}{item.price.toFixed(2)} each
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="icon" variant="outline" className="h-7 w-7"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                    <Minus className="w-3 h-3" />
                  </Button>
                  <span className="text-sm font-semibold w-5 text-center">{item.quantity}</span>
                  <Button size="icon" variant="outline" className="h-7 w-7"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
                <div className="font-semibold min-w-[60px] text-right">
                  {currency}{(item.price * item.quantity).toFixed(2)}
                </div>
                <Button size="icon" variant="ghost" className="text-destructive h-7 w-7"
                  onClick={() => removeItem(item.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Order summary */}
        <Card className="mb-6">
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t("storefront.subtotal")}</span>
              <span>{currency}{subtotal.toFixed(2)}</span>
            </div>
            {flags?.enableDelivery && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("storefront.delivery_fee")}</span>
                <span>{currency}{deliveryFee.toFixed(2)}</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between font-bold text-lg">
              <span>{t("storefront.total")}</span>
              <span className="text-primary">{currency}{total.toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <Button size="lg" className="w-full" onClick={() => navigate(`${base}/restaurant/${tenantSlug}/checkout`)}>
            Proceed to Checkout
          </Button>
          <Button size="lg" variant="outline" className="w-full" asChild>
            <Link href={`${base}/restaurant/${tenantSlug}`}>Continue Shopping</Link>
          </Button>
        </div>
      </div>
    </StorefrontLayout>
  );
}
