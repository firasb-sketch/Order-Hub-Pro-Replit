import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Link } from "wouter";
import { Wand2 } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiFetch, type Tenant, type FeatureFlags, type FeatureFlagPreset } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const FLAG_FIELDS: { key: keyof FeatureFlags; label: string; description: string }[] = [
  { key: "enableApplePay", label: "Apple Pay", description: "Accept Apple Pay on checkout" },
  { key: "enableCardPayment", label: "Card Payment", description: "Accept credit/debit cards" },
  { key: "enableCashPayment", label: "Cash Payment", description: "Accept cash on delivery" },
  { key: "enableDelivery", label: "Delivery", description: "Enable delivery ordering mode" },
  { key: "enablePickup", label: "Pickup", description: "Enable pickup ordering mode" },
  { key: "enableDineIn", label: "Dine-in", description: "Enable dine-in ordering mode" },
  { key: "enableArabic", label: "Arabic Language", description: "Show Arabic language option to customers" },
  { key: "enableScheduledOrders", label: "Scheduled Orders", description: "Allow future-timed orders" },
  { key: "enableLoyaltyPoints", label: "Loyalty Points", description: "Earn and redeem points" },
  { key: "enableReviews", label: "Reviews", description: "Let customers leave ratings and reviews" },
  { key: "enablePromos", label: "Promotions", description: "Display promo codes and discounts" },
];

export default function AdminFeatureFlags() {
  const { tenantId } = useParams();
  const { toast } = useToast();
  const qc = useQueryClient();
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");

  const { data: tenant } = useQuery({
    queryKey: ["tenant", tenantId],
    queryFn: () => apiFetch<Tenant>(`/tenants/${tenantId}`),
  });

  const { data: flags, isLoading } = useQuery({
    queryKey: ["flags", tenantId],
    queryFn: () => apiFetch<FeatureFlags>(`/tenants/${tenantId}/feature-flags`),
  });

  const { data: presets } = useQuery({
    queryKey: ["presets"],
    queryFn: () => apiFetch<FeatureFlagPreset[]>("/feature-flag-presets"),
  });

  const update = useMutation({
    mutationFn: (data: Partial<FeatureFlags>) =>
      apiFetch<FeatureFlags>(`/tenants/${tenantId}/feature-flags`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["flags", tenantId] });
      toast({ title: "Feature flags updated" });
    },
    onError: (err) => toast({ title: "Error", description: String(err), variant: "destructive" }),
  });

  const applyPreset = (presetId: string) => {
    const preset = presets?.find(p => String(p.id) === presetId);
    if (!preset || !flags) return;
    const f = (preset as Record<string, unknown>).flags as Record<string, boolean> | undefined;
    const flagData = f || preset as unknown as Record<string, boolean>;
    update.mutate({
      ...flags,
      enableApplePay: flagData.enableApplePay ?? (preset as Record<string, boolean>).enableApplePay,
      enableCardPayment: flagData.enableCardPayment ?? (preset as Record<string, boolean>).enableCardPayment,
      enableCashPayment: flagData.enableCashPayment ?? (preset as Record<string, boolean>).enableCashPayment,
      enableDelivery: flagData.enableDelivery ?? (preset as Record<string, boolean>).enableDelivery,
      enablePickup: flagData.enablePickup ?? (preset as Record<string, boolean>).enablePickup,
      enableDineIn: flagData.enableDineIn ?? (preset as Record<string, boolean>).enableDineIn,
      enableArabic: flagData.enableArabic ?? (preset as Record<string, boolean>).enableArabic,
      enableScheduledOrders: flagData.enableScheduledOrders ?? (preset as Record<string, boolean>).enableScheduledOrders,
      enableLoyaltyPoints: flagData.enableLoyaltyPoints ?? (preset as Record<string, boolean>).enableLoyaltyPoints,
      enableReviews: flagData.enableReviews ?? (preset as Record<string, boolean>).enableReviews,
      enablePromos: flagData.enablePromos ?? (preset as Record<string, boolean>).enablePromos,
    });
  };

  const toggleFlag = (key: keyof FeatureFlags, value: boolean) => {
    if (!flags) return;
    update.mutate({ ...flags, [key]: value });
  };

  return (
    <AdminLayout title="Feature Flags">
      <div className="mb-2 text-sm text-muted-foreground">
        <Link href={`${base}/admin/tenants`}>Tenants</Link>
        <span className="mx-2">/</span>
        <Link href={`${base}/admin/tenants/${tenantId}`}>{tenant?.name}</Link>
        <span className="mx-2">/</span>
        Feature Flags
      </div>

      <div className="mt-6 space-y-4">
        {/* Preset selector */}
        {presets && (
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Wand2 className="w-4 h-4 text-primary shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Apply a preset configuration</p>
                  <p className="text-xs text-muted-foreground">Quickly configure flags for common business types</p>
                </div>
                <Select onValueChange={applyPreset}>
                  <SelectTrigger className="w-52">
                    <SelectValue placeholder="Choose preset..." />
                  </SelectTrigger>
                  <SelectContent>
                    {presets.map(p => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Flags */}
        {isLoading ? (
          <div className="space-y-3">
            {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Configuration Flags</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              {FLAG_FIELDS.map(({ key, label, description }) => (
                <div key={key} className="flex items-center justify-between py-3 gap-4">
                  <div>
                    <Label className="font-medium">{label}</Label>
                    <p className="text-xs text-muted-foreground">{description}</p>
                  </div>
                  <Switch
                    checked={!!(flags as Record<string, unknown>)?.[key]}
                    onCheckedChange={(v) => toggleFlag(key, v)}
                    disabled={update.isPending}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}
