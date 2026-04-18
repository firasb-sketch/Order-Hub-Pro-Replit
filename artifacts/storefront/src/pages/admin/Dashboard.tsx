import { useQuery } from "@tanstack/react-query";
import { Store, GitBranch, ShoppingBag, DollarSign, TrendingUp, Clock } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, type DashboardSummary, type Order } from "@/lib/api";
import { Badge } from "@/components/ui/badge";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-orange-100 text-orange-800",
  out_for_delivery: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function AdminDashboard() {
  const { data: summary, isLoading } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: () => apiFetch<DashboardSummary>("/dashboard/summary"),
  });

  const { data: recentOrders } = useQuery({
    queryKey: ["orders-recent"],
    queryFn: () => apiFetch<Order[]>("/orders?limit=5"),
  });

  const statCards = [
    { label: "Total Tenants", value: summary?.totalTenants, icon: Store, sub: `${summary?.activeTenants} active`, color: "text-primary" },
    { label: "Total Branches", value: summary?.totalBranches, icon: GitBranch, sub: "Across all tenants", color: "text-blue-500" },
    { label: "Total Orders", value: summary?.totalOrders, icon: ShoppingBag, sub: `${summary?.ordersToday} today`, color: "text-green-500" },
    { label: "Total Revenue", value: summary ? `$${summary.totalRevenue.toFixed(2)}` : undefined, icon: DollarSign, sub: `$${summary?.revenueToday?.toFixed(2) ?? "0.00"} today`, color: "text-yellow-500" },
    { label: "Pending Orders", value: summary?.pendingOrders, icon: Clock, sub: "Awaiting action", color: "text-red-500" },
  ];

  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-6">
        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {statCards.map((card) => (
            <Card key={card.label}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{card.label}</p>
                    {isLoading ? (
                      <Skeleton className="h-8 w-16 mt-1" />
                    ) : (
                      <p className="text-2xl font-bold mt-1">{card.value ?? "—"}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">{card.sub}</p>
                  </div>
                  <card.icon className={`w-5 h-5 ${card.color} shrink-0 mt-0.5`} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent orders */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Recent Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!recentOrders ? (
              <div className="space-y-2">
                {[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : recentOrders.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">No orders yet.</p>
            ) : (
              <div className="divide-y">
                {recentOrders.map((order) => (
                  <div key={order.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-medium text-sm">Order #{order.id} &mdash; {order.customerName}</div>
                      <div className="text-xs text-muted-foreground">
                        {order.items.length} items &bull; {order.paymentMethod.replace(/_/g, " ")}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <Badge className={STATUS_COLORS[order.status] || ""}>
                        {order.status.replace(/_/g, " ")}
                      </Badge>
                      <span className="font-semibold text-sm">${parseFloat(order.totalAmount).toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
