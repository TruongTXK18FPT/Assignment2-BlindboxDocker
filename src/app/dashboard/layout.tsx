'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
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
  Users,
  Tags,
  Folder,
  Gift,
  LayoutDashboard,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Logo } from '@/components/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/dashboard/users', icon: Users, label: 'Users' },
  { href: '/dashboard/brands', icon: Tags, label: 'Brands' },
  { href: '/dashboard/categories', icon: Folder, label: 'Categories' },
  { href: '/dashboard/blindboxes', icon: Gift, label: 'BlindBoxes' },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const adminAvatar = PlaceHolderImages.find((img) => img.id === 'admin-avatar');

  return (
    <SidebarProvider>
      <div className="md:bg-muted/40">
        <Sidebar
          variant="inset"
          className="border-none bg-transparent shadow-none"
        >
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
                    >
                      <Link href={item.href}>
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
                      {adminAvatar && (
                        <AvatarImage
                          src={adminAvatar.imageUrl}
                          alt="Admin"
                          data-ai-hint={adminAvatar.imageHint}
                        />
                      )}
                      <AvatarFallback>A</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 text-left">
                      <p className="font-semibold">Admin</p>
                      <p className="text-xs text-muted-foreground">
                        admin@example.com
                      </p>
                    </div>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  <DropdownMenuItem>
                    <Link href="/" className="flex w-full items-center">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarFooter>
          </div>
        </Sidebar>
        <SidebarInset>
          <header className="flex h-16 items-center justify-between gap-4 border-b bg-background/50 px-6 backdrop-blur-sm md:justify-end">
            <SidebarTrigger className="md:hidden" />
            {/* Can add breadcrumbs or other header content here */}
          </header>
          <main className="flex-1 bg-background p-6">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
