'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AtSign, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/components/auth/auth-context';
import { useToast } from '@/hooks/use-toast';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const quickLogins: Array<{ label: string; email: string; password: string }> = [
  { label: 'Admin', email: 'admin@blindboxes.vn', password: '@2' },
  { label: 'Moderator', email: 'michel@blindboxes.vn', password: '@2' },
];

export default function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const { signIn, user, loading } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 1 || user.role === 2) {
        router.replace('/dashboard/blindboxes');
      } else {
        router.replace('/shop');
      }
    }
  }, [loading, user, router]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      setSubmitting(true);
      const user = await signIn(values);
      toast({
        title: 'Login successful',
        description: `Welcome back, ${user.email}!`,
      });
      if (user.role === 1 || user.role === 2) {
        router.push('/dashboard/blindboxes');
      } else {
        router.push('/shop');
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Login failed. Please try again.';
      toast({
        title: 'Login failed',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  });

  const handleQuickFill = (email: string, password: string) => {
    setValue('email', email);
    setValue('password', password);
  };

  return (
    <Card className="shadow-2xl shadow-primary/10">
      <CardHeader>
        <CardTitle>Login</CardTitle>
        <CardDescription>
          Enter your credentials to access your account.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form id="login-form" className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="admin@blindboxes.vn"
                className="pl-10"
                autoComplete="email"
                {...register('email')}
              />
            </div>
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className="pl-10"
                autoComplete="current-password"
                {...register('password')}
              />
            </div>
            {errors.password && (
              <p className="text-sm text-destructive">{errors.password.message}</p>
            )}
          </div>
        </form>
        <Button
          className="w-full rounded-full"
          type="submit"
          form="login-form"
          disabled={submitting || loading || !!user}
        >
          {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {submitting ? 'Signing in...' : 'Login'}
        </Button>
      </CardContent>
      <CardFooter className="flex-col gap-4">
        <Separator />
        <p className="text-sm text-muted-foreground">Quick test login:</p>
        <div className="grid w-full grid-cols-2 gap-2">
          {quickLogins.map((item) => (
            <Button
              key={item.label}
              type="button"
              variant="outline"
              onClick={() => handleQuickFill(item.email, item.password)}
            >
              {item.label}
            </Button>
          ))}
          <Button variant="outline" asChild>
            <Link href="/">Back to Home</Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
