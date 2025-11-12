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
  createCategory,
  deleteCategory,
  getCategories,
  type Category,
  type CategoryPayload,
  updateCategory,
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

const categorySchema = z.object({
  categoryName: z.string().min(1, 'Category name is required'),
  description: z.string().min(1, 'Description is required'),
  rarityLevel: z.string().min(1, 'Rarity level is required'),
  priceRange: z.string().min(1, 'Price range is required'),
});

type FormValues = z.infer<typeof categorySchema>;

type DialogState =
  | { mode: 'create'; open: boolean }
  | { mode: 'edit'; open: boolean; item: Category };

export default function CategoriesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<Category[]>([]);
  const [dialog, setDialog] = useState<DialogState>({ mode: 'create', open: false });
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canManage = user?.role === 1;

  const form = useForm<FormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      categoryName: '',
      description: '',
      rarityLevel: '',
      priceRange: '',
    },
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getCategories(user?.token);
      setItems(data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to load categories from the backend.';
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
      categoryName: '',
      description: '',
      rarityLevel: '',
      priceRange: '',
    });
  }, [form]);

  const openCreateDialog = () => {
    resetForm();
    setDialog({ mode: 'create', open: true });
  };

  const openEditDialog = (item: Category) => {
    form.reset({
      categoryName: item.categoryName,
      description: item.description,
      rarityLevel: item.rarityLevel,
      priceRange: item.priceRange,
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
        const created = await createCategory(values as CategoryPayload, user.token);
        setItems((prev) => [created, ...prev]);
        toast({
          title: 'Category created',
          description: `"${created.categoryName}" has been created successfully.`,
        });
      } else if (dialog.mode === 'edit' && dialog.item) {
        const updated = await updateCategory(
          dialog.item.categoryId,
          values as CategoryPayload,
          user.token
        );
        setItems((prev) =>
          prev.map((item) => (item.categoryId === updated.categoryId ? updated : item))
        );
        toast({
          title: 'Category updated',
          description: `"${updated.categoryName}" has been updated successfully.`,
        });
      }
      setDialog((prev) => ({ ...prev, open: false }));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to save category. Please try again.';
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
      await deleteCategory(deleteTarget.categoryId, user.token);
      setItems((prev) => prev.filter((item) => item.categoryId !== deleteTarget.categoryId));
      toast({
        title: 'Category removed',
        description: `"${deleteTarget.categoryName}" has been deleted.`,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to delete category. Please try again.';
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
          <h1 className="font-headline text-3xl font-bold">Categories</h1>
          <p className="text-muted-foreground">Manage blind box categories and their properties.</p>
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
                New Category
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{dialog.mode === 'create' ? 'Add Category' : 'Update Category'}</DialogTitle>
                <DialogDescription>
                  {dialog.mode === 'create'
                    ? 'Fill in all required fields to create a new category.'
                    : 'Update the category details below.'}
                </DialogDescription>
              </DialogHeader>
              <form className="space-y-4" onSubmit={onSubmit} id="category-form">
                <div className="space-y-2">
                  <Label htmlFor="categoryName">Category Name</Label>
                  <Input id="categoryName" {...form.register('categoryName')} placeholder="Anime" />
                  {form.formState.errors.categoryName && (
                    <p className="text-sm text-destructive">{form.formState.errors.categoryName.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    {...form.register('description')}
                    placeholder="Popular anime characters and themed mystery figures."
                  />
                  {form.formState.errors.description && (
                    <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>
                  )}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="rarityLevel">Rarity Level</Label>
                    <Input
                      id="rarityLevel"
                      {...form.register('rarityLevel')}
                      placeholder="Common to Legendary"
                    />
                    {form.formState.errors.rarityLevel && (
                      <p className="text-sm text-destructive">
                        {form.formState.errors.rarityLevel.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="priceRange">Price Range</Label>
                    <Input id="priceRange" {...form.register('priceRange')} placeholder="$15 - $100" />
                    {form.formState.errors.priceRange && (
                      <p className="text-sm text-destructive">{form.formState.errors.priceRange.message}</p>
                    )}
                  </div>
                </div>
              </form>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setDialog({ ...dialog, open: false })}>
                  Cancel
                </Button>
                <Button type="submit" form="category-form" disabled={submitting}>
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
          You are signed in as <strong>{user?.roleName}</strong>. Category management actions are restricted to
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
                  <TableHead className="text-center font-semibold">Category Name</TableHead>
                  <TableHead className="text-center font-semibold">Description</TableHead>
                  <TableHead className="text-center font-semibold">Rarity Level</TableHead>
                  <TableHead className="text-center font-semibold">Price Range</TableHead>
                  <TableHead className="text-center font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading categories…
                      </div>
                    </TableCell>
                  </TableRow>
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      No categories found.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item.categoryId} className="hover:bg-muted/30 transition-colors">
                      <TableCell className="text-center">{item.categoryId}</TableCell>
                      <TableCell className="text-center font-medium">{item.categoryName}</TableCell>
                      <TableCell className="text-center max-w-xs truncate">{item.description}</TableCell>
                      <TableCell className="text-center">
                        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-primary/10 text-primary">
                          {item.rarityLevel}
                        </span>
                      </TableCell>
                      <TableCell className="text-center font-semibold text-primary">{item.priceRange}</TableCell>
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
            <AlertDialogTitle>Delete category</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteTarget?.categoryName}"? This action cannot be undone.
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

