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
  createUser,
  deleteUser,
  getUsers,
  type User,
  type UserPayload,
  updateUser,
} from '@/lib/api';
import { useAuth } from '@/components/auth/auth-context';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, RefreshCw, Trash2, PencilLine } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

const userSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  role: z.coerce.number().int().min(1).max(4),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof userSchema>;

type DialogState =
  | { mode: 'create'; open: boolean }
  | { mode: 'edit'; open: boolean; item: User };

export default function UsersPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<User[]>([]);
  const [dialog, setDialog] = useState<DialogState>({ mode: 'create', open: false });
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canManage = user?.role === 1;

  const form = useForm<FormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      role: 4,
      isActive: true,
    },
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getUsers(user?.token);
      setItems(data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to load users from the backend.';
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
      username: '',
      email: '',
      password: '',
      role: 4,
      isActive: true,
    });
  }, [form]);

  const openCreateDialog = () => {
    resetForm();
    setDialog({ mode: 'create', open: true });
  };

  const openEditDialog = (item: User) => {
    form.reset({
      username: item.username,
      email: item.email,
      password: '', // Don't pre-fill password
      role: item.role,
      isActive: item.isActive,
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
        const created = await createUser(values as UserPayload, user.token);
        setItems((prev) => [created, ...prev]);
        toast({
          title: 'User created',
          description: `"${created.username}" has been created successfully.`,
        });
      } else if (dialog.mode === 'edit' && dialog.item) {
        const updated = await updateUser(dialog.item.accountId, values as UserPayload, user.token);
        setItems((prev) =>
          prev.map((item) => (item.accountId === updated.accountId ? updated : item))
        );
        toast({
          title: 'User updated',
          description: `"${updated.username}" has been updated successfully.`,
        });
      }
      setDialog((prev) => ({ ...prev, open: false }));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to save user. Please try again.';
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
      await deleteUser(deleteTarget.accountId, user.token);
      setItems((prev) => prev.filter((item) => item.accountId !== deleteTarget.accountId));
      toast({
        title: 'User removed',
        description: `"${deleteTarget.username}" has been deleted.`,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to delete user. Please try again.';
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

  const getRoleName = (role: number) => {
    const roles: Record<number, string> = {
      1: 'Administrator',
      2: 'Moderator',
      3: 'DevOps',
      4: 'User',
    };
    return roles[role] || 'Unknown';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-headline text-3xl font-bold">Users</h1>
          <p className="text-muted-foreground">Manage system users and their permissions.</p>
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
                New User
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{dialog.mode === 'create' ? 'Add User' : 'Update User'}</DialogTitle>
                <DialogDescription>
                  {dialog.mode === 'create'
                    ? 'Fill in all required fields to create a new user.'
                    : 'Update the user details below.'}
                </DialogDescription>
              </DialogHeader>
              <form className="space-y-4" onSubmit={onSubmit} id="user-form">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input id="username" {...form.register('username')} placeholder="johndoe" />
                    {form.formState.errors.username && (
                      <p className="text-sm text-destructive">{form.formState.errors.username.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" {...form.register('email')} placeholder="user@example.com" />
                    {form.formState.errors.email && (
                      <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    {...form.register('password')}
                    placeholder={dialog.mode === 'edit' ? 'Leave blank to keep current password' : 'Enter password'}
                  />
                  {form.formState.errors.password && (
                    <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
                  )}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Input
                      id="role"
                      type="number"
                      min={1}
                      max={4}
                      {...form.register('role')}
                      placeholder="1=Admin, 2=Mod, 3=DevOps, 4=User"
                    />
                    {form.formState.errors.role && (
                      <p className="text-sm text-destructive">{form.formState.errors.role.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="isActive"
                        checked={form.watch('isActive')}
                        onCheckedChange={(checked) => form.setValue('isActive', checked === true)}
                      />
                      <Label htmlFor="isActive" className="cursor-pointer">Active</Label>
                    </div>
                  </div>
                </div>
              </form>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setDialog({ ...dialog, open: false })}>
                  Cancel
                </Button>
                <Button type="submit" form="user-form" disabled={submitting}>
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
          You are signed in as <strong>{user?.roleName}</strong>. User management actions are restricted to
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
                  <TableHead className="text-center font-semibold">Username</TableHead>
                  <TableHead className="text-center font-semibold">Email</TableHead>
                  <TableHead className="text-center font-semibold">Role</TableHead>
                  <TableHead className="text-center font-semibold">Status</TableHead>
                  <TableHead className="text-center font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading users…
                      </div>
                    </TableCell>
                  </TableRow>
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      No users found.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item.accountId} className="hover:bg-muted/30 transition-colors">
                      <TableCell className="text-center">{item.accountId}</TableCell>
                      <TableCell className="text-center font-medium">{item.username}</TableCell>
                      <TableCell className="text-center">{item.email}</TableCell>
                      <TableCell className="text-center">
                        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-primary/10 text-primary">
                          {getRoleName(item.role)}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                            item.isActive
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          )}
                        >
                          {item.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </TableCell>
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
            <AlertDialogTitle>Delete user</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteTarget?.username}"? This action cannot be undone.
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

