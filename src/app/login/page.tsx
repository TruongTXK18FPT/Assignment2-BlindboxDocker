import Link from 'next/link';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import LoginForm from '@/components/auth/login-form';
import { Logo } from '@/components/icons';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Login - BlindBoxVerse',
};

export default function LoginPage() {
  const bunnyImage = PlaceHolderImages.find((img) => img.id === 'login-bunny');
  const catImage = PlaceHolderImages.find((img) => img.id === 'login-cat');

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-auth-gradient p-4">
      {bunnyImage && (
        <Image
          src={bunnyImage.imageUrl}
          alt={bunnyImage.description}
          width={150}
          height={150}
          data-ai-hint={bunnyImage.imageHint}
          className="pointer-events-none absolute bottom-0 left-0 hidden animate-float md:block"
        />
      )}
      {catImage && (
        <Image
          src={catImage.imageUrl}
          alt={catImage.description}
          width={150}
          height={150}
          data-ai-hint={catImage.imageHint}
          className="pointer-events-none absolute right-0 top-0 hidden animate-[float_8s_ease-in-out_infinite] md:block"
        />
      )}

      <div className="absolute left-8 top-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-primary transition-opacity hover:opacity-80"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </div>

      <div className="z-10 w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <Link href="/" className="mb-4 flex items-center space-x-2">
            <Logo className="h-10 w-10 text-primary" />
          </Link>
          <h1 className="font-headline text-3xl font-bold">Welcome Back!</h1>
          <p className="text-muted-foreground">
            Sign in to continue your magical journey.
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
