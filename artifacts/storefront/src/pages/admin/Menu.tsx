import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Link } from "wouter";
import { useState } from "react";
import { Plus, Pencil, Trash2, ChevronDown, ChevronUp, Star } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiFetch, type Tenant, type MenuCategory, type MenuItem } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function AdminMenu() {
  const { tenantId } = useParams();
  const { toast } = useToast();
  const qc = useQueryClient();
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const [itemOpen, setItemOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [selectedCat, setSelectedCat] = useState<string>("");
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [itemForm, setItemForm] = useState({
    name: "", nameAr: "", description: "", descriptionAr: "",
    price: "", calories: "", categoryId: "", isAvailable: true, isFeatured: false
  });
  const [catForm, setCatForm] = useState({ name: "", nameAr: "" });

  const { data: tenant } = useQuery({
    queryKey: ["tenant", tenantId],
    queryFn: () => apiFetch<Tenant>(`/tenants/${tenantId}`),
  });

  const { data: menu, isLoading } = useQuery({
    queryKey: ["menu", tenantId],
    queryFn: () => apiFetch<MenuCategory[]>(`/tenants/${tenantId}/menu`),
  });

  const createCat = useMutation({
    mutationFn: () => apiFetch(`/tenants/${tenantId}/menu/categories`, {
      method: "POST",
      body: JSON.stringify({ ...catForm, tenantId: Number(tenantId) }),
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["menu", tenantId] });
      setCatOpen(false);
      setCatForm({ name: "", nameAr: "" });
      toast({ title: "Category created" });
    },
    onError: (err) => toast({ title: "Error", description: String(err), variant: "destructive" }),
  });

  const createItem = useMutation({
    mutationFn: () => apiFetch(`/tenants/${tenantId}/menu/items`, {
      method: "POST",
      body: JSON.stringify({
        ...itemForm,
        tenantId: Number(tenantId),
        categoryId: Number(itemForm.categoryId),
        price: Number(itemForm.price),
        calories: itemForm.calories ? Number(itemForm.calories) : null,
      }),
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["menu", tenantId] });
      setItemOpen(false);
      setItemForm({ name: "", nameAr: "", description: "", descriptionAr: "", price: "", calories: "", categoryId: "", isAvailable: true, isFeatured: false });
      toast({ title: "Item created" });
    },
    onError: (err) => toast({ title: "Error", description: String(err), variant: "destructive" }),
  });

  const deleteItem = useMutation({
    mutationFn: (id: number) => apiFetch(`/tenants/${tenantId}/menu/items/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["menu", tenantId] });
      toast({ title: "Item deleted" });
    },
  });

  const toggleExpand = (id: number) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  return (
    <AdminLayout title="Menu">
      <div className="mb-2 text-sm text-muted-foreground">
        <Link href={`${base}/admin/tenants`}>Tenants</Link>
        <span className="mx-2">/</span>
        <Link href={`${base}/admin/tenants/${tenantId}`}>{tenant?.name}</Link>
        <span className="mx-2">/</span>
        Menu
      </div>

      <div className="flex items-center gap-2 my-4">
        <Button onClick={() => setCatOpen(true)} variant="outline">
          <Plus className="w-4 h-4 mr-1" /> Category
        </Button>
        <Button onClick={() => { setItemForm(f => ({ ...f, categoryId: String(menu?.[0]?.id || "") })); setItemOpen(true); }}>
          <Plus className="w-4 h-4 mr-1" /> Item
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1,2].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
      ) : !menu?.length ? (
        <div className="text-center py-16 text-muted-foreground">No menu categories yet.</div>
      ) : (
        <div className="space-y-3">
          {menu.map((cat) => (
            <Card key={cat.id}>
              <CardHeader className="py-3 px-4 cursor-pointer" onClick={() => toggleExpand(cat.id)}>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">{cat.name}</CardTitle>
                    {cat.nameAr && <p className="text-xs text-muted-foreground" dir="rtl">{cat.nameAr}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{cat.items.length} items</Badge>
                    {expanded[cat.id] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>
              </CardHeader>
              {expanded[cat.id] && (
                <CardContent className="pt-0 pb-3">
                  <div className="space-y-2">
                    {cat.items.map((item) => (
                      <div key={item.id} className="border rounded-lg p-3 flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{item.name}</span>
                            {item.isFeatured && <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />}
                            {!item.isAvailable && <Badge variant="outline" className="text-xs text-muted-foreground">Unavailable</Badge>}
                          </div>
                          {item.nameAr && <div className="text-xs text-muted-foreground" dir="rtl">{item.nameAr}</div>}
                          {item.description && <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{item.description}</div>}
                          <div className="font-bold text-primary text-sm mt-1">${parseFloat(item.price).toFixed(2)}</div>
                        </div>
                        <Button size="icon" variant="ghost" className="text-destructive h-7 w-7 shrink-0"
                          onClick={() => deleteItem.mutate(item.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    ))}
                    <Button size="sm" variant="ghost" className="w-full text-muted-foreground border-dashed border"
                      onClick={() => { setItemForm(f => ({ ...f, categoryId: String(cat.id) })); setItemOpen(true); }}>
                      <Plus className="w-3.5 h-3.5 mr-1" /> Add item to {cat.name}
                    </Button>
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Category dialog */}
      <Dialog open={catOpen} onOpenChange={setCatOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Category</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Name *</Label>
              <Input value={catForm.name} onChange={e => setCatForm({ ...catForm, name: e.target.value })} placeholder="Burgers" />
            </div>
            <div><Label>Name (Arabic)</Label>
              <Input value={catForm.nameAr} onChange={e => setCatForm({ ...catForm, nameAr: e.target.value })} dir="rtl" placeholder="برجر" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCatOpen(false)}>Cancel</Button>
            <Button onClick={() => createCat.mutate()} disabled={!catForm.name || createCat.isPending}>
              {createCat.isPending ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Item dialog */}
      <Dialog open={itemOpen} onOpenChange={setItemOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>New Menu Item</DialogTitle></DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            <div>
              <Label>Category *</Label>
              <Select value={itemForm.categoryId} onValueChange={v => setItemForm({ ...itemForm, categoryId: v })}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {menu?.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Name *</Label>
              <Input value={itemForm.name} onChange={e => setItemForm({ ...itemForm, name: e.target.value })} placeholder="Classic Burger" />
            </div>
            <div><Label>Name (Arabic)</Label>
              <Input value={itemForm.nameAr} onChange={e => setItemForm({ ...itemForm, nameAr: e.target.value })} dir="rtl" placeholder="برجر كلاسيكي" />
            </div>
            <div><Label>Description</Label>
              <Textarea value={itemForm.description} onChange={e => setItemForm({ ...itemForm, description: e.target.value })} placeholder="Item description..." rows={2} />
            </div>
            <div><Label>Description (Arabic)</Label>
              <Textarea value={itemForm.descriptionAr} onChange={e => setItemForm({ ...itemForm, descriptionAr: e.target.value })} dir="rtl" rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Price *</Label>
                <Input type="number" step="0.01" value={itemForm.price} onChange={e => setItemForm({ ...itemForm, price: e.target.value })} placeholder="12.99" />
              </div>
              <div><Label>Calories</Label>
                <Input type="number" value={itemForm.calories} onChange={e => setItemForm({ ...itemForm, calories: e.target.value })} placeholder="450" />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch checked={itemForm.isAvailable} onCheckedChange={v => setItemForm({ ...itemForm, isAvailable: v })} id="avail" />
                <Label htmlFor="avail">Available</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={itemForm.isFeatured} onCheckedChange={v => setItemForm({ ...itemForm, isFeatured: v })} id="feat" />
                <Label htmlFor="feat">Featured</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setItemOpen(false)}>Cancel</Button>
            <Button onClick={() => createItem.mutate()} disabled={!itemForm.name || !itemForm.price || !itemForm.categoryId || createItem.isPending}>
              {createItem.isPending ? "Creating..." : "Add Item"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
