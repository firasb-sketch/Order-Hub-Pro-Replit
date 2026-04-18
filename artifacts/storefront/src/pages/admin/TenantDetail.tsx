import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Link } from "wouter";
import { GitBranch, UtensilsCrossed, Flag, Palette, ChevronRight } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiFetch, type Tenant } from "@/lib/api";

const SECTIONS = [
  { label: "Branches", description: "Manage locations, delivery zones, and payouts", icon: GitBranch, href: "/branches" },
  { label: "Menu", description: "Categories and items with Arabic support", icon: UtensilsCrossed, href: "/menu" },
  { label: "Feature Flags", description: "Toggle payments, delivery, ordering modes", icon: Flag, href: "/feature-flags" },
  { label: "Theme", description: "Customize brand colors and style", icon: Palette, href: "/theme" },
];

export default function AdminTenantDetail() {
  const { tenantId } = useParams();
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");

  const { data: tenant } = useQuery({
    queryKey: ["tenant", tenantId],
    queryFn: () => apiFetch<Tenant>(`/tenants/${tenantId}`),
  });

  return (
    <AdminLayout title={tenant?.name || "Tenant"}>
      <div className="mb-2">
        <Link href={`${base}/admin/tenants`} className="text-sm text-muted-foreground hover:text-foreground">
          Tenants
        </Link>
        <span className="text-muted-foreground mx-2">/</span>
        <span className="text-sm">{tenant?.name}</span>
      </div>

      <div className="mt-6">
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-xl font-bold text-primary">
              {tenant?.name?.[0]}
            </div>
            <div>
              <h2 className="font-bold text-lg">{tenant?.name}</h2>
              <p className="text-sm text-muted-foreground">
                slug: {tenant?.slug} &bull; {tenant?.currency} &bull; {tenant?.status}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {SECTIONS.map((s) => (
            <Card key={s.label} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-4">
                <Link href={`${base}/admin/tenants/${tenantId}${s.href}`} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
                      <s.icon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="font-semibold text-sm">{s.label}</div>
                      <div className="text-xs text-muted-foreground">{s.description}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
