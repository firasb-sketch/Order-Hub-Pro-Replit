import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Clock, ChefHat, Bike, PackageCheck } from "lucide-react";
import { StorefrontLayout } from "@/components/layout/StorefrontLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { apiFetch, type Order, type Tenant } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

const STATUS_STEPS = [
  { key: "pending", label: "Order Received", icon: CheckCircle2 },
  { key: "confirmed", label: "Confirmed", icon: Clock },
  { key: "preparing", label: "Preparing", icon: ChefHat },
  { key: "out_for_delivery", label: "On the Way", icon: Bike },
  { key: "delivered", label: "Delivered", icon: PackageCheck },
];

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-orange-100 text-orange-800",
  out_for_delivery: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function OrderTrackingPage() {
  const { tenantSlug, orderId } = useParams();
  const { t } = useI18n();
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");

  const { data: tenants } = useQuery({
    queryKey: ["tenants"],
    queryFn: () => apiFetch<Tenant[]>("/tenants"),
  });
  const tenant = tenants?.find((t) => t.slug === tenantSlug);

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => apiFetch<Order>(`/orders/${orderId}`),
    refetchInterval: 10000,
  });

  const currency = tenant?.currency === "SAR" ? "SAR " : "$";
  const currentStepIdx = STATUS_STEPS.findIndex((s) => s.key === order?.status);

  return (
    <StorefrontLayout tenantSlug={tenantSlug} tenantName={tenant?.name} backHref={`/restaurant/${tenantSlug}`}>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-2">{t("storefront.order_tracking")}</h1>
        {order && (
          <p className="text-muted-foreground mb-6">Order #{order.id} &mdash; Thank you, {order.customerName}!</p>
        )}

        {isLoading ? (
          <div className="text-center py-16 text-muted-foreground">Loading order...</div>
        ) : order ? (
          <div className="space-y-4">
            {/* Status tracker */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{t("storefront.order_status")}</CardTitle>
                  <Badge className={STATUS_COLORS[order.status] || ""}>
                    {order.status.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-border" />
                  <div className="space-y-4">
                    {STATUS_STEPS.filter(s => s.key !== "out_for_delivery" || order.status === "out_for_delivery" || order.status === "delivered").map((step, idx) => {
                      const done = currentStepIdx >= idx;
                      const active = currentStepIdx === idx;
                      return (
                        <div key={step.key} className="flex items-start gap-4 pl-2">
                          <div className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                            <step.icon className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className={`text-sm font-medium ${active ? "text-primary" : done ? "text-foreground" : "text-muted-foreground"}`}>
                              {step.label}
                            </div>
                            {active && (
                              <div className="text-xs text-muted-foreground mt-0.5">In progress...</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order items */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Order Items</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span>{item.quantity}x {item.menuItemName}</span>
                    <span>{currency}{item.subtotal.toFixed(2)}</span>
                  </div>
                ))}
                <Separator className="my-2" />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>{t("storefront.subtotal")}</span>
                  <span>{currency}{parseFloat(order.subtotal).toFixed(2)}</span>
                </div>
                {parseFloat(order.deliveryFee) > 0 && (
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>{t("storefront.delivery_fee")}</span>
                    <span>{currency}{parseFloat(order.deliveryFee).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold">
                  <span>{t("storefront.total")}</span>
                  <span className="text-primary">{currency}{parseFloat(order.totalAmount).toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>

            {/* Delivery info */}
            {order.customerAddress && (
              <Card>
                <CardContent className="p-4 text-sm">
                  <span className="text-muted-foreground">Delivering to: </span>
                  {order.customerAddress}
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <div className="text-center py-16 text-muted-foreground">Order not found.</div>
        )}
      </div>
    </StorefrontLayout>
  );
}
