'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  Gift,
  LogOut,
  Shield,
  Users,
  Tags,
  Folder,
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Logo } from '@/components/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/components/auth/auth-context';
import { useToast } from '@/hooks/use-toast';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
  { href: '/dashboard/blindboxes', icon: Gift, label: 'BlindBoxes' },
  { href: '/dashboard/users', icon: Users, label: 'Users', disabled: false },
  { href: '/dashboard/brands', icon: Tags, label: 'Brands', disabled: false },
  { href: '/dashboard/categories', icon: Folder, label: 'Categories', disabled: false },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading, signOut, hasRole } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        toast({
          title: 'Authentication required',
          description: 'Please sign in to continue.',
          variant: 'destructive',
        });
        router.replace('/login');
      } else if (!hasRole(1, 2)) {
        toast({
          title: 'Insufficient permissions',
          description: 'Dashboard access is limited to administrators and moderators.',
          variant: 'destructive',
        });
        router.replace('/shop');
      }
    }
  }, [loading, user, hasRole, router, toast]);

  if (loading || !user || !hasRole(1, 2)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30">
        <div className="flex items-center gap-3 rounded-xl bg-white px-6 py-4 shadow-lg">
          <Shield className="h-6 w-6 animate-pulse text-primary" />
          <p className="font-medium text-muted-foreground">Validating access…</p>
        </div>
      </div>
    );
  }

  const initials = user.email.charAt(0).toUpperCase();

  return (
    <SidebarProvider>
      <div className="md:bg-muted/40">
        <Sidebar variant="inset" className="border-none bg-transparent shadow-none">
          <div className="flex h-full flex-col rounded-2xl bg-card shadow-xl">
            <SidebarHeader className="p-4">
              <Link href="/" className="flex items-center gap-2">
                <Logo className="h-8 w-8 text-primary" />
                <span className="font-headline text-xl font-bold text-primary">
                  BlindBoxVerse
                </span>
              </Link>
            </SidebarHeader>
            <SidebarContent className="p-4">
              <SidebarMenu>
                {navItems.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.href}
                      tooltip={item.label}
                      disabled={item.disabled}
                    >
                      <Link href={item.disabled ? '#' : item.href} aria-disabled={item.disabled}>
                        <item.icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarContent>
            <SidebarFooter className="p-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <div className="flex cursor-pointer items-center gap-3 rounded-lg p-2 transition-colors hover:bg-accent">
                    <Avatar>
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 text-left">
                      <p className="font-semibold">
                        {user.email.split('@')[0]}
                      </p>
                      <p className="text-xs text-muted-foreground">{user.roleName}</p>
                    </div>
                    <LogOut className="h-4 w-4 text-muted-foreground" />
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <DropdownMenuItem
                    onClick={() => {
                      signOut();
                      router.push('/login');
                    }}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarFooter>
          </div>
        </Sidebar>
        <SidebarInset>
          <header className="flex h-16 items-center justify-between gap-4 border-b bg-background/50 px-6 backdrop-blur-sm md:justify-end">
            <SidebarTrigger className="md:hidden" />
          </header>
          <main className="flex-1 bg-background p-6 overflow-auto">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
