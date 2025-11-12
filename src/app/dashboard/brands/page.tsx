'use client';

import { useCallback, useEffect, useState } from 'react';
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
  createBrand,
  deleteBrand,
  getBrands,
  type Brand,
  type BrandPayload,
  updateBrand,
} from '@/lib/api';
import { useAuth } from '@/components/auth/auth-context';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, RefreshCw, Trash2, PencilLine } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const brandSchema = z.object({
  brandName: z.string().min(1, 'Brand name is required'),
  countryOfOrigin: z.string().min(1, 'Country of origin is required'),
});

type FormValues = z.infer<typeof brandSchema>;

type DialogState =
  | { mode: 'create'; open: boolean }
  | { mode: 'edit'; open: boolean; item: Brand };

export default function BrandsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<Brand[]>([]);
  const [dialog, setDialog] = useState<DialogState>({ mode: 'create', open: false });
  const [deleteTarget, setDeleteTarget] = useState<Brand | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canManage = user?.role === 1;

  const form = useForm<FormValues>({
    resolver: zodResolver(brandSchema),
    defaultValues: {
      brandName: '',
      countryOfOrigin: '',
    },
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getBrands(user?.token);
      setItems(data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to load brands from the backend.';
      toast({
        title: 'Unable to load data',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [user?.token, toast]);

  useEffect(() => {
    fetchData().catch((error) => console.error(error));
  }, [fetchData]);

  const resetForm = useCallback(() => {
    form.reset({
      brandName: '',
      countryOfOrigin: '',
    });
  }, [form]);

  const openCreateDialog = () => {
    resetForm();
    setDialog({ mode: 'create', open: true });
  };

  const openEditDialog = (item: Brand) => {
    form.reset({
      brandName: item.brandName,
      countryOfOrigin: item.countryOfOrigin,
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
        const created = await createBrand(values as BrandPayload, user.token);
        setItems((prev) => [created, ...prev]);
        toast({
          title: 'Brand created',
          description: `"${created.brandName}" has been created successfully.`,
        });
      } else if (dialog.mode === 'edit' && dialog.item) {
        const updated = await updateBrand(dialog.item.brandId, values as BrandPayload, user.token);
        setItems((prev) =>
          prev.map((item) => (item.brandId === updated.brandId ? updated : item))
        );
        toast({
          title: 'Brand updated',
          description: `"${updated.brandName}" has been updated successfully.`,
        });
      }
      setDialog((prev) => ({ ...prev, open: false }));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to save brand. Please try again.';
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
      await deleteBrand(deleteTarget.brandId, user.token);
      setItems((prev) => prev.filter((item) => item.brandId !== deleteTarget.brandId));
      toast({
        title: 'Brand removed',
        description: `"${deleteTarget.brandName}" has been deleted.`,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to delete brand. Please try again.';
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
          <h1 className="font-headline text-3xl font-bold">Brands</h1>
          <p className="text-muted-foreground">Manage brand information and details.</p>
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
                New Brand
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{dialog.mode === 'create' ? 'Add Brand' : 'Update Brand'}</DialogTitle>
                <DialogDescription>
                  {dialog.mode === 'create'
                    ? 'Fill in all required fields to create a new brand.'
                    : 'Update the brand details below.'}
                </DialogDescription>
              </DialogHeader>
              <form className="space-y-4" onSubmit={onSubmit} id="brand-form">
                <div className="space-y-2">
                  <Label htmlFor="brandName">Brand Name</Label>
                  <Input id="brandName" {...form.register('brandName')} placeholder="POP MART" />
                  {form.formState.errors.brandName && (
                    <p className="text-sm text-destructive">{form.formState.errors.brandName.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="countryOfOrigin">Country of Origin</Label>
                  <Input
                    id="countryOfOrigin"
                    {...form.register('countryOfOrigin')}
                    placeholder="China"
                  />
                  {form.formState.errors.countryOfOrigin && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.countryOfOrigin.message}
                    </p>
                  )}
                </div>
              </form>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setDialog({ ...dialog, open: false })}>
                  Cancel
                </Button>
                <Button type="submit" form="brand-form" disabled={submitting}>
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
          You are signed in as <strong>{user?.roleName}</strong>. Brand management actions are restricted to
          administrators.
        </div>
      )}

      <div className="flex justify-center">
        <div className="w-full max-w-7xl overflow-hidden rounded-xl border bg-card shadow-lg">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-center font-semibold">ID</TableHead>
                  <TableHead className="text-center font-semibold">Brand Name</TableHead>
                  <TableHead className="text-center font-semibold">Country of Origin</TableHead>
                  <TableHead className="text-center font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading brands…
                      </div>
                    </TableCell>
                  </TableRow>
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                      No brands found.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item.brandId} className="hover:bg-muted/30 transition-colors">
                      <TableCell className="text-center">{item.brandId}</TableCell>
                      <TableCell className="text-center font-medium">{item.brandName}</TableCell>
                      <TableCell className="text-center">{item.countryOfOrigin}</TableCell>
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
            <AlertDialogTitle>Delete brand</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteTarget?.brandName}"? This action cannot be undone.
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

