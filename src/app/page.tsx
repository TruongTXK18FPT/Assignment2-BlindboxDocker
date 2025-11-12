import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import SiteHeader from '@/components/site-header';
import { Sparkles } from '@/components/sparkles';
import { ArrowRight } from 'lucide-react';

const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-box');

export default function Home() {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-hero-gradient">
      <Sparkles />
      <SiteHeader />
      <main className="flex-1">
        <section className="container relative grid items-center gap-6 pb-8 pt-6 md:py-10">
          <div className="mx-auto flex max-w-[980px] flex-col items-center gap-4 text-center">
            <h1 className="font-headline text-3xl font-bold leading-tight tracking-tighter text-foreground/90 md:text-5xl lg:text-6xl">
              Discover the Magic <br className="hidden sm:inline" />
              Inside Every Box!
            </h1>
            <p className="max-w-[700px] text-lg text-foreground/70 sm:text-xl">
              Unbox joy and wonder with our exclusive collection of cute and
              collectible blind boxes. Your next favorite character is waiting for
              you.
            </p>
          </div>
          <div className="mx-auto flex gap-4">
            <Button asChild size="lg" className="rounded-full shadow-lg">
              <Link href="/shop">
                Shop Now <ArrowRight className="ml-2" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full bg-white/50 shadow-lg"
            >
              <Link href="#">Join Community</Link>
            </Button>
          </div>

          {heroImage && (
            <div className="relative mx-auto mt-8 w-full max-w-4xl">
              <div className="animate-[float_8s_ease-in-out_infinite]">
                <Image
                  src={heroImage.imageUrl}
                  alt={heroImage.description}
                  width={800}
                  height={600}
                  priority
                  data-ai-hint={heroImage.imageHint}
                  className="mx-auto"
                />
              </div>
              <FloatingItem id="hero-bunny" x={-50} y={150} delay="0s" />
              <FloatingItem id="hero-cat" x={700} y={100} delay="1s" />
              <FloatingItem id="hero-star" x={100} y={400} delay="2s" />
              <FloatingItem id="hero-heart" x={650} y={450} delay="3s" />
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function FloatingItem({
  id,
  x,
  y,
  delay,
}: {
  id: string;
  x: number;
  y: number;
  delay: string;
}) {
  const itemImage = PlaceHolderImages.find((img) => img.id === id);
  if (!itemImage) return null;

  return (
    <div
      className="absolute hidden animate-[float_6s_ease-in-out_infinite] md:block"
      style={{ left: x, top: y, animationDelay: delay }}
    >
      <Image
        src={itemImage.imageUrl}
        alt={itemImage.description}
        width={100}
        height={100}
        data-ai-hint={itemImage.imageHint}
        className="transform-gpu transition-transform hover:scale-110"
      />
    </div>
  );
}
