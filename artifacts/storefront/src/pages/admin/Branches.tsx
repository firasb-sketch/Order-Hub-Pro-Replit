import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Link } from "wouter";
import { useState } from "react";
import { Plus, MapPin, Phone, Truck, Store, Edit } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, type Tenant, type Branch } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function AdminBranches() {
  const { tenantId } = useParams();
  const { toast } = useToast();
  const qc = useQueryClient();
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", nameAr: "", address: "", phone: "" });

  const { data: tenant } = useQuery({
    queryKey: ["tenant", tenantId],
    queryFn: () => apiFetch<Tenant>(`/tenants/${tenantId}`),
  });

  const { data: branches, isLoading } = useQuery({
    queryKey: ["branches", tenantId],
    queryFn: () => apiFetch<Branch[]>(`/tenants/${tenantId}/branches`),
  });

  const create = useMutation({
    mutationFn: () => apiFetch<Branch>(`/tenants/${tenantId}/branches`, {
      method: "POST",
      body: JSON.stringify({ ...form, tenantId: Number(tenantId) }),
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["branches", tenantId] });
      setOpen(false);
      setForm({ name: "", nameAr: "", address: "", phone: "" });
      toast({ title: "Branch created" });
    },
    onError: (err) => toast({ title: "Error", description: String(err), variant: "destructive" }),
  });

  return (
    <AdminLayout title="Branches">
      <div className="mb-2 text-sm text-muted-foreground">
        <Link href={`${base}/admin/tenants`}>Tenants</Link>
        <span className="mx-2">/</span>
        <Link href={`${base}/admin/tenants/${tenantId}`}>{tenant?.name}</Link>
        <span className="mx-2">/</span>
        Branches
      </div>

      <div className="flex items-center justify-between my-4">
        <p className="text-muted-foreground text-sm">{branches?.length ?? 0} branches</p>
        <Button onClick={() => setOpen(true)}>
          <Plus className="w-4 h-4 mr-2" /> New Branch
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1,2].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      ) : (
        <div className="space-y-3">
          {branches?.map((branch) => (
            <Card key={branch.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                    <Store className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <div className="font-semibold">{branch.name}</div>
                    {branch.address && (
                      <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" /> {branch.address}
                      </div>
                    )}
                    {branch.phone && (
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <Phone className="w-3 h-3" /> {branch.phone}
                      </div>
                    )}
                    <div className="flex gap-1.5 mt-1.5">
                      {branch.acceptsDelivery && <Badge variant="outline" className="text-xs py-0">Delivery</Badge>}
                      {branch.acceptsPickup && <Badge variant="outline" className="text-xs py-0">Pickup</Badge>}
                      {branch.acceptsDineIn && <Badge variant="outline" className="text-xs py-0">Dine-in</Badge>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge className={branch.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                    {branch.isActive ? "Active" : "Inactive"}
                  </Badge>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={`${base}/admin/tenants/${tenantId}/branches/${branch.id}`}>
                      <Edit className="w-3.5 h-3.5 mr-1" /> Manage
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Branch</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Branch Name *</Label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Main Branch" />
            </div>
            <div>
              <Label>Name (Arabic)</Label>
              <Input value={form.nameAr} onChange={e => setForm({ ...form, nameAr: e.target.value })} dir="rtl" placeholder="الفرع الرئيسي" />
            </div>
            <div>
              <Label>Address</Label>
              <Input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="123 Main St, City" />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+1 555 000 0000" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => create.mutate()} disabled={!form.name || create.isPending}>
              {create.isPending ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
