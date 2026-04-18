import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Search, Filter } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, type Order } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-orange-100 text-orange-800",
  out_for_delivery: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const STATUS_TRANSITIONS: Record<string, string> = {
  pending: "confirmed",
  confirmed: "preparing",
  preparing: "out_for_delivery",
  out_for_delivery: "delivered",
};

export default function AdminOrders() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<Order | null>(null);

  const { data: orders, isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: () => apiFetch<Order[]>("/orders"),
    refetchInterval: 15000,
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiFetch(`/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onSuccess: (_, { id, status }) => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      if (selected?.id === id) setSelected(prev => prev ? { ...prev, status } : null);
      toast({ title: `Order updated to ${status}` });
    },
    onError: (err) => toast({ title: "Error", description: String(err), variant: "destructive" }),
  });

  const filtered = orders?.filter(o => {
    const matchSearch = !search || o.customerName.toLowerCase().includes(search.toLowerCase()) || String(o.id).includes(search);
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <AdminLayout title="Orders">
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by customer or order ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="preparing">Preparing</SelectItem>
            <SelectItem value="out_for_delivery">Out for Delivery</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
        </div>
      ) : !filtered?.length ? (
        <div className="text-center py-16 text-muted-foreground">No orders found.</div>
      ) : (
        <div className="space-y-2">
          {filtered.map((order) => (
            <Card
              key={order.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelected(order)}
            >
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-sm">
                    Order #{order.id} &mdash; {order.customerName}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {order.items.length} items &bull; {order.paymentMethod.replace(/_/g, " ")} &bull; {order.paymentStatus}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Badge className={STATUS_COLORS[order.status] || ""}>
                    {order.status.replace(/_/g, " ")}
                  </Badge>
                  <span className="font-bold text-sm">${parseFloat(order.totalAmount).toFixed(2)}</span>
                  {STATUS_TRANSITIONS[order.status] && (
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateStatus.mutate({ id: order.id, status: STATUS_TRANSITIONS[order.status] });
                      }}
                      disabled={updateStatus.isPending}
                    >
                      Mark {STATUS_TRANSITIONS[order.status].replace(/_/g, " ")}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Order detail dialog */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        {selected && (
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Order #{selected.id}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{selected.customerName}</span>
                <Badge className={STATUS_COLORS[selected.status] || ""}>
                  {selected.status.replace(/_/g, " ")}
                </Badge>
              </div>
              {selected.customerPhone && (
                <div className="text-sm text-muted-foreground">{selected.customerPhone}</div>
              )}
              {selected.customerAddress && (
                <div className="text-sm text-muted-foreground">Delivering to: {selected.customerAddress}</div>
              )}
              <Separator />
              <div className="space-y-1.5">
                {selected.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span>{item.quantity}x {item.menuItemName}</span>
                    <span>${item.subtotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <Separator />
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>${parseFloat(selected.totalAmount).toFixed(2)}</span>
              </div>
              {selected.notes && (
                <div className="bg-muted rounded-lg p-2 text-sm">
                  <span className="text-muted-foreground">Note: </span>{selected.notes}
                </div>
              )}
              {STATUS_TRANSITIONS[selected.status] && (
                <Button
                  className="w-full"
                  onClick={() => updateStatus.mutate({ id: selected.id, status: STATUS_TRANSITIONS[selected.status] })}
                  disabled={updateStatus.isPending}
                >
                  Advance to: {STATUS_TRANSITIONS[selected.status].replace(/_/g, " ")}
                </Button>
              )}
            </div>
          </DialogContent>
        )}
      </Dialog>
    </AdminLayout>
  );
}
