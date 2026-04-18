import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Link } from "wouter";
import { useState } from "react";
import { Plus, DollarSign, MapPin, Truck } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, type Tenant, type Branch, type DeliveryZone } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

type Payout = { id: number; branchId: number; amount: string; status: string; periodStart: string; periodEnd: string; notes: string | null };

export default function AdminBranchDetail() {
  const { tenantId, branchId } = useParams();
  const { toast } = useToast();
  const qc = useQueryClient();
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const [zoneOpen, setZoneOpen] = useState(false);
  const [payoutOpen, setPayoutOpen] = useState(false);
  const [zoneForm, setZoneForm] = useState({ name: "", deliveryFee: "", minimumOrder: "", estimatedMinutes: "30" });
  const [payoutForm, setPayoutForm] = useState({ amount: "", notes: "" });

  const { data: tenant } = useQuery({
    queryKey: ["tenant", tenantId],
    queryFn: () => apiFetch<Tenant>(`/tenants/${tenantId}`),
  });

  const { data: branch } = useQuery({
    queryKey: ["branch", branchId],
    queryFn: () => apiFetch<Branch>(`/tenants/${tenantId}/branches/${branchId}`),
  });

  const { data: zones, isLoading: zonesLoading } = useQuery({
    queryKey: ["zones", branchId],
    queryFn: () => apiFetch<DeliveryZone[]>(`/branches/${branchId}/delivery-zones`),
  });

  const { data: payouts, isLoading: payoutsLoading } = useQuery({
    queryKey: ["payouts", branchId],
    queryFn: () => apiFetch<Payout[]>(`/branches/${branchId}/payouts`),
  });

  const createZone = useMutation({
    mutationFn: () => apiFetch(`/branches/${branchId}/delivery-zones`, {
      method: "POST",
      body: JSON.stringify({ ...zoneForm, branchId: Number(branchId), deliveryFee: Number(zoneForm.deliveryFee), minimumOrder: Number(zoneForm.minimumOrder), estimatedMinutes: Number(zoneForm.estimatedMinutes) }),
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["zones", branchId] });
      setZoneOpen(false);
      toast({ title: "Delivery zone added" });
    },
    onError: (err) => toast({ title: "Error", description: String(err), variant: "destructive" }),
  });

  const createPayout = useMutation({
    mutationFn: () => apiFetch(`/branches/${branchId}/payouts`, {
      method: "POST",
      body: JSON.stringify({ branchId: Number(branchId), amount: Number(payoutForm.amount), notes: payoutForm.notes, status: "pending" }),
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payouts", branchId] });
      setPayoutOpen(false);
      toast({ title: "Payout created" });
    },
    onError: (err) => toast({ title: "Error", description: String(err), variant: "destructive" }),
  });

  return (
    <AdminLayout title={branch?.name || "Branch"}>
      <div className="mb-2 text-sm text-muted-foreground">
        <Link href={`${base}/admin/tenants`}>Tenants</Link>
        <span className="mx-2">/</span>
        <Link href={`${base}/admin/tenants/${tenantId}`}>{tenant?.name}</Link>
        <span className="mx-2">/</span>
        <Link href={`${base}/admin/tenants/${tenantId}/branches`}>Branches</Link>
        <span className="mx-2">/</span>
        {branch?.name}
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Delivery Zones */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Truck className="w-4 h-4 text-primary" /> Delivery Zones
            </CardTitle>
            <Button size="sm" onClick={() => setZoneOpen(true)}>
              <Plus className="w-3.5 h-3.5 mr-1" /> Add Zone
            </Button>
          </CardHeader>
          <CardContent>
            {zonesLoading ? <Skeleton className="h-20 w-full" /> : zones?.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No delivery zones configured.</p>
            ) : (
              <div className="space-y-2">
                {zones?.map((zone) => (
                  <div key={zone.id} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{zone.name}</span>
                      <Badge className={zone.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                        {zone.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1 grid grid-cols-3 gap-2">
                      <span>Fee: ${parseFloat(zone.deliveryFee).toFixed(2)}</span>
                      <span>Min: ${parseFloat(zone.minimumOrder).toFixed(2)}</span>
                      <span>ETA: {zone.estimatedMinutes}m</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payouts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-green-500" /> Payouts
            </CardTitle>
            <Button size="sm" onClick={() => setPayoutOpen(true)}>
              <Plus className="w-3.5 h-3.5 mr-1" /> New Payout
            </Button>
          </CardHeader>
          <CardContent>
            {payoutsLoading ? <Skeleton className="h-20 w-full" /> : payouts?.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No payouts yet.</p>
            ) : (
              <div className="space-y-2">
                {payouts?.map((p) => (
                  <div key={p.id} className="border rounded-lg p-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-sm">${parseFloat(p.amount).toFixed(2)}</div>
                      {p.notes && <div className="text-xs text-muted-foreground">{p.notes}</div>}
                    </div>
                    <Badge className={p.status === "completed" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                      {p.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delivery Zone Dialog */}
      <Dialog open={zoneOpen} onOpenChange={setZoneOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Delivery Zone</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Zone Name *</Label>
              <Input value={zoneForm.name} onChange={e => setZoneForm({ ...zoneForm, name: e.target.value })} placeholder="Zone 1 - Nearby" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Delivery Fee *</Label>
                <Input type="number" value={zoneForm.deliveryFee} onChange={e => setZoneForm({ ...zoneForm, deliveryFee: e.target.value })} placeholder="4.99" />
              </div>
              <div><Label>Minimum Order *</Label>
                <Input type="number" value={zoneForm.minimumOrder} onChange={e => setZoneForm({ ...zoneForm, minimumOrder: e.target.value })} placeholder="20.00" />
              </div>
            </div>
            <div><Label>Estimated Minutes *</Label>
              <Input type="number" value={zoneForm.estimatedMinutes} onChange={e => setZoneForm({ ...zoneForm, estimatedMinutes: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setZoneOpen(false)}>Cancel</Button>
            <Button onClick={() => createZone.mutate()} disabled={!zoneForm.name || !zoneForm.deliveryFee || createZone.isPending}>
              {createZone.isPending ? "Adding..." : "Add Zone"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payout Dialog */}
      <Dialog open={payoutOpen} onOpenChange={setPayoutOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create Payout</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Amount *</Label>
              <Input type="number" value={payoutForm.amount} onChange={e => setPayoutForm({ ...payoutForm, amount: e.target.value })} placeholder="500.00" />
            </div>
            <div><Label>Notes</Label>
              <Input value={payoutForm.notes} onChange={e => setPayoutForm({ ...payoutForm, notes: e.target.value })} placeholder="April payout" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayoutOpen(false)}>Cancel</Button>
            <Button onClick={() => createPayout.mutate()} disabled={!payoutForm.amount || createPayout.isPending}>
              {createPayout.isPending ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
