'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  createBlindBox,
  deleteBlindBox,
  getBlindBoxes,
  getBrandById,
  type BlindBox,
  type BlindBoxPayload,
  type Brand,
  updateBlindBox,
} from '@/lib/api';
import { useAuth } from '@/components/auth/auth-context';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, RefreshCw, Trash2, PencilLine } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn, formatPrice } from '@/lib/utils';

const blindBoxSchema = z.object({
  name: z.string().min(11, 'Name must be greater than 10 characters'),
  categoryId: z.coerce.number().int().min(1, 'Category is required'),
  brandId: z.coerce.number().int().min(1, 'Brand is required'),
  rarity: z.string().min(1, 'Rarity is required'),
  price: z.coerce.number().min(0, 'Price must be positive'),
  stock: z.coerce
    .number()
    .int('Stock must be an integer')
    .min(1, 'Stock must be at least 1')
    .max(100, 'Stock must be at most 100'),
});

type FormValues = z.infer<typeof blindBoxSchema>;

type DialogState =
  | { mode: 'create'; open: boolean }
  | { mode: 'edit'; open: boolean; item: BlindBox };

export default function BlindBoxesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<BlindBox[]>([]);
  const [brands, setBrands] = useState<Record<number, Brand>>({});
  const [dialog, setDialog] = useState<DialogState>({ mode: 'create', open: false });
  const [deleteTarget, setDeleteTarget] = useState<BlindBox | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canManage = user?.role === 1;

  const form = useForm<FormValues>({
    resolver: zodResolver(blindBoxSchema),
    defaultValues: {
      name: '',
      categoryId: 1,
      brandId: 1,
      rarity: '',
      price: 0,
      stock: 1,
    },
  });

  const loadBrands = useCallback(async (blindBoxes: BlindBox[]) => {
    const uniqueBrandIds = Array.from(new Set(blindBoxes.map((box) => box.brandId)));
    const entries = await Promise.all(
      uniqueBrandIds.map(async (brandId) => {
        try {
          const brand = await getBrandById(brandId);
          return [brandId, brand] as const;
        } catch (error) {
          console.error('Failed to fetch brand', brandId, error);
          return [brandId, undefined] as const;
        }
      })
    );
    const mapped = entries.reduce<Record<number, Brand>>((acc, [id, brand]) => {
      if (brand) {
        acc[id] = brand;
      }
      return acc;
    }, {});
    setBrands(mapped);
  }, []);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getBlindBoxes();
      const sorted = [...data].sort((a, b) => b.blindBoxId - a.blindBoxId);
      setItems(sorted);
      await loadBrands(sorted);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to load blind boxes from the backend.';
      toast({
        title: 'Unable to load data',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [loadBrands, toast]);

  useEffect(() => {
    fetchData().catch((error) => console.error(error));
  }, [fetchData]);

  const categoryOptions = useMemo(() => {
    const map = new Map<number, string>();
    items.forEach((item) => {
      if (!map.has(item.categoryId)) {
        map.set(item.categoryId, item.categoryName);
      }
    });
    return Array.from(map.entries()).map(([value, label]) => ({ value, label }));
  }, [items]);

  const brandOptions = useMemo(() => {
    return Object.values(brands).map((brand) => ({
      value: brand.brandId,
      label: brand.brandName,
    }));
  }, [brands]);

  const resetForm = useCallback(() => {
    form.reset({
      name: '',
      categoryId: categoryOptions[0]?.value ?? 1,
      brandId: brandOptions[0]?.value ?? 1,
      rarity: '',
      price: 0,
      stock: 1,
    });
  }, [form, categoryOptions, brandOptions]);

  const openCreateDialog = () => {
    resetForm();
    setDialog({ mode: 'create', open: true });
  };

  const openEditDialog = (item: BlindBox) => {
    form.reset({
      name: item.name,
      categoryId: item.categoryId,
      brandId: item.brandId,
      rarity: item.rarity,
      price: item.price,
      stock: item.stock,
    });
    setDialog({ mode: 'edit', open: true, item });
  };

  const onSubmit = form.handleSubmit(async (values) => {
    if (!user?.token) {
      toast({
        title: 'Authentication required',
        description: 'Please sign in again to perform this action.',
        variant: 'destructive',
      });
      return;
    }
    setSubmitting(true);
    try {
      if (dialog.mode === 'create') {
        const created = await createBlindBox(values as BlindBoxPayload, user.token);
        setItems((prev) => {
          const next = [created, ...prev.filter((item) => item.blindBoxId !== created.blindBoxId)];
          loadBrands(next).catch((error) => console.error('Failed to refresh brands', error));
          return next;
        });
        toast({
          title: 'Blind box created',
          description: `“${created.name}” is now available and will appear at the top of the list.`,
        });
      } else if (dialog.mode === 'edit' && dialog.item) {
        const updated = await updateBlindBox(dialog.item.blindBoxId, values as BlindBoxPayload, user.token);
        setItems((prev) => {
          const next = prev
            .map((item) => (item.blindBoxId === updated.blindBoxId ? updated : item))
            .sort((a, b) => b.blindBoxId - a.blindBoxId);
          loadBrands(next).catch((error) => console.error('Failed to refresh brands', error));
          return next;
        });
        toast({
          title: 'Blind box updated',
          description: `“${updated.name}” has been updated successfully.`,
        });
      }
      setDialog((prev) => ({ ...prev, open: false }));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to save blind box. Please try again.';
      toast({
        title: 'Operation failed',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  });

  const confirmDelete = async () => {
    if (!deleteTarget || !user?.token) return;
    setSubmitting(true);
    try {
      await deleteBlindBox(deleteTarget.blindBoxId, user.token);
      setItems((prev) => {
        const next = prev.filter((item) => item.blindBoxId !== deleteTarget.blindBoxId);
        loadBrands(next).catch((error) => console.error('Failed to refresh brands', error));
        return next;
      });
      toast({
        title: 'Blind box removed',
        description: `“${deleteTarget.name}” has been deleted from all services.`,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to delete blind box. Please try again.';
      toast({
        title: 'Deletion failed',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-headline text-3xl font-bold">BlindBoxes</h1>
          <p className="text-muted-foreground">
            View and manage inventory synchronized across microservices.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchData} disabled={loading}>
            <RefreshCw className={cn('mr-2 h-4 w-4', loading && 'animate-spin')} />
            Refresh
          </Button>
          <Dialog open={dialog.open} onOpenChange={(open) => setDialog((prev) => ({ ...prev, open }))}>
            <DialogTrigger asChild>
              <Button onClick={openCreateDialog} disabled={!canManage}>
                <Plus className="mr-2 h-4 w-4" />
                New BlindBox
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{dialog.mode === 'create' ? 'Add BlindBox' : 'Update BlindBox'}</DialogTitle>
                <DialogDescription>
                  {dialog.mode === 'create'
                    ? 'Fill in all required fields. Release date will be set to today automatically.'
                    : 'Update the details below. Release date will be refreshed to today.'}
                </DialogDescription>
              </DialogHeader>
              <form className="space-y-4" onSubmit={onSubmit} id="blindbox-form">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" {...form.register('name')} placeholder="Mystic Creatures Series 2" />
                  {form.formState.errors.name && (
                    <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
                  )}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="categoryId">Category</Label>
                    <Input
                      id="categoryId"
                      list="category-options"
                      {...form.register('categoryId')}
                      placeholder="Enter category id"
                    />
                    <datalist id="category-options">
                      {categoryOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </datalist>
                    {form.formState.errors.categoryId && (
                      <p className="text-sm text-destructive">
                        {form.formState.errors.categoryId.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="brandId">Brand</Label>
                    <Input
                      id="brandId"
                      list="brand-options"
                      {...form.register('brandId')}
                      placeholder="Enter brand id"
                    />
                    <datalist id="brand-options">
                      {brandOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </datalist>
                    {form.formState.errors.brandId && (
                      <p className="text-sm text-destructive">{form.formState.errors.brandId.message}</p>
                    )}
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="rarity">Rarity</Label>
                    <Input id="rarity" {...form.register('rarity')} placeholder="e.g. Legendary" />
                    {form.formState.errors.rarity && (
                      <p className="text-sm text-destructive">{form.formState.errors.rarity.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price">Price</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min={0}
                      {...form.register('price')}
                      placeholder="99.99"
                    />
                    {form.formState.errors.price && (
                      <p className="text-sm text-destructive">{form.formState.errors.price.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stock">Stock</Label>
                    <Input id="stock" type="number" min={1} max={100} {...form.register('stock')} />
                    {form.formState.errors.stock && (
                      <p className="text-sm text-destructive">{form.formState.errors.stock.message}</p>
                    )}
                  </div>
                </div>
              </form>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setDialog({ ...dialog, open: false })}>
                  Cancel
                </Button>
                <Button type="submit" form="blindbox-form" disabled={submitting}>
                  {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  {dialog.mode === 'create' ? 'Create' : 'Save changes'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      {!canManage && (
        <div className="rounded-xl border border-dashed border-yellow-400/50 bg-yellow-100/40 p-4 text-sm text-yellow-900">
          You are signed in as <strong>{user?.roleName}</strong>. Blind box management actions are restricted to
          administrators, so the controls below are read-only for your role.
        </div>
      )}

      <div className="flex justify-center">
        <div className="w-full max-w-7xl overflow-hidden rounded-xl border bg-card shadow-lg">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-center font-semibold">ID</TableHead>
                  <TableHead className="text-center font-semibold">Name</TableHead>
                  <TableHead className="text-center font-semibold">Category</TableHead>
                  <TableHead className="text-center font-semibold">Brand</TableHead>
                  <TableHead className="text-center font-semibold">Rarity</TableHead>
                  <TableHead className="text-center font-semibold">Price</TableHead>
                  <TableHead className="text-center font-semibold">Stock</TableHead>
                  <TableHead className="text-center font-semibold">Release Date</TableHead>
                  <TableHead className="text-center font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-24 text-center">
                      <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading blind boxes…
                      </div>
                    </TableCell>
                  </TableRow>
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                      No blind boxes found.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item.blindBoxId} className="hover:bg-muted/30 transition-colors">
                      <TableCell className="text-center">{item.blindBoxId}</TableCell>
                      <TableCell className="text-center font-medium">{item.name}</TableCell>
                      <TableCell className="text-center">{item.categoryName}</TableCell>
                      <TableCell className="text-center">{brands[item.brandId]?.brandName ?? `Brand #${item.brandId}`}</TableCell>
                      <TableCell className="text-center">
                        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-primary/10 text-primary">
                          {item.rarity}
                        </span>
                      </TableCell>
                      <TableCell className="text-center font-semibold text-primary">{formatPrice(item.price)}</TableCell>
                      <TableCell className="text-center">{item.stock}</TableCell>
                      <TableCell className="text-center">{new Date(item.releaseDate).toLocaleDateString()}</TableCell>
                      <TableCell className="text-center">
                        <div className="flex justify-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(item)}
                            disabled={!canManage}
                            className="hover:bg-primary/10"
                          >
                            <PencilLine className="mr-1 h-4 w-4" />
                            Edit
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setDeleteTarget(item)}
                            disabled={!canManage}
                            className="hover:bg-destructive/90"
                          >
                            <Trash2 className="mr-1 h-4 w-4" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete blind box</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete “{deleteTarget?.name}”? This will also remove it from the Brand
              service.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} disabled={submitting}>
              {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

