import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Link } from "wouter";
import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, type Tenant, type TenantTheme } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const PRESETS = [
  { name: "Warm Red", primary: "#e63946", secondary: "#f4a261", accent: "#2a9d8f" },
  { name: "Royal Blue", primary: "#1d3557", secondary: "#457b9d", accent: "#e63946" },
  { name: "Emerald", primary: "#2d6a4f", secondary: "#40916c", accent: "#d4a017" },
  { name: "Amber", primary: "#d4a017", secondary: "#e9c46a", accent: "#e76f51" },
  { name: "Midnight", primary: "#2b2d42", secondary: "#8d99ae", accent: "#ef233c" },
  { name: "Saffron", primary: "#8B4513", secondary: "#D4AF37", accent: "#2F4F4F" },
];

export default function AdminTheme() {
  const { tenantId } = useParams();
  const { toast } = useToast();
  const qc = useQueryClient();
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const [form, setForm] = useState({ primaryColor: "#e63946", secondaryColor: "#f4a261", accentColor: "#2a9d8f", darkMode: false });

  const { data: tenant } = useQuery({
    queryKey: ["tenant", tenantId],
    queryFn: () => apiFetch<Tenant>(`/tenants/${tenantId}`),
  });

  const { data: theme, isLoading } = useQuery({
    queryKey: ["theme", tenantId],
    queryFn: () => apiFetch<TenantTheme>(`/tenants/${tenantId}/theme`),
  });

  useEffect(() => {
    if (theme) {
      setForm({
        primaryColor: theme.primaryColor,
        secondaryColor: theme.secondaryColor,
        accentColor: theme.accentColor,
        darkMode: theme.darkMode,
      });
    }
  }, [theme]);

  const update = useMutation({
    mutationFn: () => apiFetch(`/tenants/${tenantId}/theme`, {
      method: "PUT",
      body: JSON.stringify(form),
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["theme", tenantId] });
      toast({ title: "Theme saved" });
    },
    onError: (err) => toast({ title: "Error", description: String(err), variant: "destructive" }),
  });

  return (
    <AdminLayout title="Theme">
      <div className="mb-2 text-sm text-muted-foreground">
        <Link href={`${base}/admin/tenants`}>Tenants</Link>
        <span className="mx-2">/</span>
        <Link href={`${base}/admin/tenants/${tenantId}`}>{tenant?.name}</Link>
        <span className="mx-2">/</span>
        Theme
      </div>

      <div className="mt-6 max-w-lg space-y-4">
        {/* Presets */}
        <Card>
          <CardHeader><CardTitle className="text-base">Color Presets</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.name}
                  onClick={() => setForm(f => ({ ...f, primaryColor: p.primary, secondaryColor: p.secondary, accentColor: p.accent }))}
                  className="rounded-lg p-2 border hover:border-primary transition-colors text-left"
                >
                  <div className="flex gap-1 mb-1.5">
                    <div className="w-5 h-5 rounded-full" style={{ backgroundColor: p.primary }} />
                    <div className="w-5 h-5 rounded-full" style={{ backgroundColor: p.secondary }} />
                    <div className="w-5 h-5 rounded-full" style={{ backgroundColor: p.accent }} />
                  </div>
                  <span className="text-xs">{p.name}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Color pickers */}
        <Card>
          <CardHeader><CardTitle className="text-base">Custom Colors</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? <Skeleton className="h-32 w-full" /> : (
              <>
                {[
                  { label: "Primary Color", key: "primaryColor" as const },
                  { label: "Secondary Color", key: "secondaryColor" as const },
                  { label: "Accent Color", key: "accentColor" as const },
                ].map(({ label, key }) => (
                  <div key={key} className="flex items-center justify-between gap-4">
                    <div>
                      <Label>{label}</Label>
                      <p className="text-xs text-muted-foreground font-mono">{form[key]}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg border" style={{ backgroundColor: form[key] }} />
                      <input
                        type="color"
                        value={form[key]}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        className="w-9 h-9 rounded cursor-pointer border"
                      />
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-2 border-t">
                  <Label>Dark Mode Default</Label>
                  <Switch checked={form.darkMode} onCheckedChange={v => setForm({ ...form, darkMode: v })} />
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Preview */}
        <Card>
          <CardHeader><CardTitle className="text-base">Preview</CardTitle></CardHeader>
          <CardContent>
            <div className="rounded-xl p-4 border" style={{ backgroundColor: form.secondaryColor + "22" }}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full" style={{ backgroundColor: form.primaryColor }} />
                <span className="font-semibold" style={{ color: form.primaryColor }}>{tenant?.name}</span>
              </div>
              <button
                className="px-4 py-2 rounded-lg text-white text-sm font-medium"
                style={{ backgroundColor: form.primaryColor }}
              >
                Order Now
              </button>
              <button
                className="ml-2 px-4 py-2 rounded-lg text-white text-sm font-medium"
                style={{ backgroundColor: form.accentColor }}
              >
                View Menu
              </button>
            </div>
          </CardContent>
        </Card>

        <Button onClick={() => update.mutate()} disabled={update.isPending} className="w-full">
          {update.isPending ? "Saving..." : "Save Theme"}
        </Button>
      </div>
    </AdminLayout>
  );
}
