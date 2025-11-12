import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/icons';
import { Boxes, KeyRound, LayoutDashboard, ShoppingBag } from 'lucide-react';

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="container mt-4 flex h-16 items-center space-x-4 rounded-full border border-white/30 bg-white/50 shadow-lg backdrop-blur-md sm:justify-between sm:space-x-0">
        <div className="flex gap-6 md:gap-10">
          <Link href="/" className="flex items-center space-x-2">
            <Logo className="h-6 w-6 text-primary" />
            <span className="inline-block font-headline text-lg font-bold text-primary">
              BlindBoxVerse
            </span>
          </Link>
          <nav className="hidden gap-6 md:flex">
            <Link
              href="/shop"
              className="flex items-center text-lg font-medium text-foreground/60 transition-colors hover:text-foreground/80 sm:text-sm"
            >
              <ShoppingBag className="mr-2 h-4 w-4" /> Shop
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center text-lg font-medium text-foreground/60 transition-colors hover:text-foreground/80 sm:text-sm"
            >
              <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
            </Link>
          </nav>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <nav className="flex items-center space-x-1">
            <Button asChild className="rounded-full">
              <Link href="/login">
                <KeyRound className="mr-2 h-4 w-4" />
                Login
              </Link>
            </Button>
          </nav>
        </div>
      </div>
    </header>
  );
}
