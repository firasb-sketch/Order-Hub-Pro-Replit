import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "wouter";
import { Plus, ExternalLink, Store, ChevronRight, Globe, Edit } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiFetch, type Tenant } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminTenants() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", nameAr: "", slug: "", currency: "USD", defaultLanguage: "en" });

  const { data: tenants, isLoading } = useQuery({
    queryKey: ["tenants"],
    queryFn: () => apiFetch<Tenant[]>("/tenants"),
  });

  const create = useMutation({
    mutationFn: () => apiFetch<Tenant>("/tenants", { method: "POST", body: JSON.stringify(form) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tenants"] });
      setOpen(false);
      setForm({ name: "", nameAr: "", slug: "", currency: "USD", defaultLanguage: "en" });
      toast({ title: "Tenant created" });
    },
    onError: (err) => toast({ title: "Error", description: String(err), variant: "destructive" }),
  });

  return (
    <AdminLayout title="Tenants">
      <div className="flex items-center justify-between mb-6">
        <p className="text-muted-foreground text-sm">{tenants?.length ?? 0} tenants</p>
        <Button onClick={() => setOpen(true)}>
          <Plus className="w-4 h-4 mr-2" /> New Tenant
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
        </div>
      ) : (
        <div className="space-y-3">
          {tenants?.map((tenant) => (
            <Card key={tenant.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Store className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-semibold">{tenant.name}</div>
                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                      <Globe className="w-3 h-3" />
                      /{tenant.slug} &bull; {tenant.currency}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge className={tenant.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                    {tenant.status}
                  </Badge>
                  <Button variant="outline" size="sm" asChild>
                    <a href={`${base}/restaurant/${tenant.slug}`} target="_blank">
                      <ExternalLink className="w-3.5 h-3.5 mr-1" /> View
                    </a>
                  </Button>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={`${base}/admin/tenants/${tenant.id}`}>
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
            <DialogTitle>Create Tenant</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Name (English) *</Label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="My Restaurant" />
            </div>
            <div>
              <Label>Name (Arabic)</Label>
              <Input value={form.nameAr} onChange={e => setForm({ ...form, nameAr: e.target.value })} placeholder="مطعمي" dir="rtl" />
            </div>
            <div>
              <Label>Slug (URL identifier) *</Label>
              <Input value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} placeholder="my-restaurant" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Currency</Label>
                <Select value={form.currency} onValueChange={v => setForm({ ...form, currency: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="SAR">SAR</SelectItem>
                    <SelectItem value="AED">AED</SelectItem>
                    <SelectItem value="GBP">GBP</SelectItem>
                    <SelectItem value="EUR">EUR</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Default Language</Label>
                <Select value={form.defaultLanguage} onValueChange={v => setForm({ ...form, defaultLanguage: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="ar">Arabic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => create.mutate()} disabled={!form.name || !form.slug || create.isPending}>
              {create.isPending ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
