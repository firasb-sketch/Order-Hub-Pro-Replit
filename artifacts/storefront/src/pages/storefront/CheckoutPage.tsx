import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { CreditCard, Banknote, Smartphone, Truck, Store } from "lucide-react";
import { StorefrontLayout } from "@/components/layout/StorefrontLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/lib/cart";
import { useI18n } from "@/lib/i18n";
import { apiFetch, type Tenant, type FeatureFlags, type Branch } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

type OrderMode = "delivery" | "pickup";
type PaymentMethod = "card" | "cash" | "apple_pay";

export default function CheckoutPage() {
  const { tenantSlug } = useParams();
  const { t } = useI18n();
  const { items, clearCart } = useCart();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [orderMode, setOrderMode] = useState<OrderMode>("delivery");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");

  const { data: tenants } = useQuery({
    queryKey: ["tenants"],
    queryFn: () => apiFetch<Tenant[]>("/tenants"),
  });
  const tenant = tenants?.find((t) => t.slug === tenantSlug);

  const { data: flags } = useQuery({
    queryKey: ["flags", tenant?.id],
    queryFn: () => apiFetch<FeatureFlags>(`/tenants/${tenant!.id}/feature-flags`),
    enabled: !!tenant?.id,
  });

  const { data: branches } = useQuery({
    queryKey: ["branches", tenant?.id],
    queryFn: () => apiFetch<Branch[]>(`/tenants/${tenant!.id}/branches`),
    enabled: !!tenant?.id,
  });

  const tenantItems = items.filter((i) => i.tenantId === tenant?.id);
  const subtotal = tenantItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee = orderMode === "delivery" ? 4.99 : 0;
  const total = subtotal + deliveryFee;
  const currency = tenant?.currency === "SAR" ? "SAR " : "$";

  const placeOrder = useMutation({
    mutationFn: async () => {
      const branchId = branches?.[0]?.id;
      const payload = {
        tenantId: tenant!.id,
        branchId: branchId || null,
        customerName: name,
        customerPhone: phone || null,
        customerAddress: orderMode === "delivery" ? address : null,
        status: "pending",
        paymentMethod,
        paymentStatus: paymentMethod === "cash" ? "pending" : "paid",
        subtotal,
        deliveryFee,
        totalAmount: total,
        items: tenantItems.map((i) => ({
          menuItemId: i.id,
          menuItemName: i.name,
          quantity: i.quantity,
          unitPrice: i.price,
          subtotal: i.price * i.quantity,
          notes: null,
        })),
      };
      return apiFetch<{ id: number }>("/orders", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: (order) => {
      clearCart();
      navigate(`${base}/restaurant/${tenantSlug}/order/${order.id}`);
    },
    onError: (err) => {
      toast({ title: "Order failed", description: String(err), variant: "destructive" });
    },
  });

  if (tenantItems.length === 0) {
    navigate(`${base}/restaurant/${tenantSlug}`);
    return null;
  }

  return (
    <StorefrontLayout tenantSlug={tenantSlug} tenantName={tenant?.name} backHref={`/restaurant/${tenantSlug}/cart`}>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">{t("storefront.checkout")}</h1>

        <div className="space-y-4">
          {/* Contact info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label htmlFor="name">Full Name *</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555 000 0000" />
              </div>
            </CardContent>
          </Card>

          {/* Order mode */}
          {(flags?.enableDelivery || flags?.enablePickup) && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Order Type</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={orderMode} onValueChange={(v) => setOrderMode(v as OrderMode)}>
                  {flags.enableDelivery && (
                    <div className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50">
                      <RadioGroupItem value="delivery" id="delivery" />
                      <Label htmlFor="delivery" className="flex items-center gap-2 cursor-pointer">
                        <Truck className="w-4 h-4 text-primary" />
                        Delivery (+{currency}{deliveryFee.toFixed(2)})
                      </Label>
                    </div>
                  )}
                  {flags.enablePickup && (
                    <div className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50 mt-2">
                      <RadioGroupItem value="pickup" id="pickup" />
                      <Label htmlFor="pickup" className="flex items-center gap-2 cursor-pointer">
                        <Store className="w-4 h-4 text-primary" />
                        Pickup (Free)
                      </Label>
                    </div>
                  )}
                </RadioGroup>
                {orderMode === "delivery" && (
                  <div className="mt-3">
                    <Label htmlFor="address">Delivery Address *</Label>
                    <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Your delivery address" />
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Payment */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{t("storefront.payment_method")}</CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as PaymentMethod)} className="space-y-2">
                {flags?.enableCardPayment !== false && (
                  <div className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50">
                    <RadioGroupItem value="card" id="card" />
                    <Label htmlFor="card" className="flex items-center gap-2 cursor-pointer">
                      <CreditCard className="w-4 h-4 text-primary" />
                      Credit / Debit Card
                    </Label>
                  </div>
                )}
                {flags?.enableApplePay && (
                  <div className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50">
                    <RadioGroupItem value="apple_pay" id="apple_pay" />
                    <Label htmlFor="apple_pay" className="flex items-center gap-2 cursor-pointer">
                      <Smartphone className="w-4 h-4 text-primary" />
                      Apple Pay
                    </Label>
                  </div>
                )}
                {flags?.enableCashPayment && (
                  <div className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50">
                    <RadioGroupItem value="cash" id="cash" />
                    <Label htmlFor="cash" className="flex items-center gap-2 cursor-pointer">
                      <Banknote className="w-4 h-4 text-primary" />
                      Cash on Delivery
                    </Label>
                  </div>
                )}
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Summary */}
          <Card>
            <CardContent className="p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("storefront.subtotal")}</span>
                <span>{currency}{subtotal.toFixed(2)}</span>
              </div>
              {orderMode === "delivery" && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t("storefront.delivery_fee")}</span>
                  <span>{currency}{deliveryFee.toFixed(2)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-bold">
                <span>{t("storefront.total")}</span>
                <span className="text-primary">{currency}{total.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>

          <Button
            size="lg"
            className="w-full"
            disabled={!name || (orderMode === "delivery" && !address) || placeOrder.isPending}
            onClick={() => placeOrder.mutate()}
          >
            {placeOrder.isPending ? "Placing order..." : t("storefront.place_order")}
          </Button>
        </div>
      </div>
    </StorefrontLayout>
  );
}
