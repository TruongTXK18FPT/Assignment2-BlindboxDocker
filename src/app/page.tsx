import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import SiteHeader from '@/components/site-header';
import { Sparkles } from '@/components/sparkles';
import { ArrowRight, Sparkles as SparklesIcon } from 'lucide-react';

const galleryImages = [
  {
    src: '/doremon.jpg',
    alt: 'Doraemon Collection',
    title: 'Doraemon',
    description: 'Classic anime characters',
  },
  {
    src: '/genshin.jpg',
    alt: 'Genshin Impact Collection',
    title: 'Genshin Impact',
    description: 'Epic adventure series',
  },
  {
    src: '/mimi.jpg',
    alt: 'Mimi Collection',
    title: 'Mimi',
    description: 'Cute and adorable',
  },
  {
    src: '/popmart.jpg',
    alt: 'POP MART Collection',
    title: 'POP MART',
    description: 'Premium collectibles',
  },
];

export default function Home() {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-hero-gradient">
      <Sparkles />
      <SiteHeader />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="container relative grid items-center gap-8 pb-12 pt-8 md:py-16">
          <div className="mx-auto flex max-w-[980px] flex-col items-center gap-6 text-center">
            <div className="flex items-center gap-2 text-primary">
              <SparklesIcon className="h-6 w-6 animate-pulse" />
              <span className="text-sm font-semibold uppercase tracking-wider">Welcome to</span>
              <SparklesIcon className="h-6 w-6 animate-pulse" />
            </div>
            <h1 className="font-headline text-4xl font-bold leading-tight tracking-tighter text-foreground/90 drop-shadow-sm md:text-5xl lg:text-7xl">
              Discover the Magic <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-primary to-pink-400 bg-clip-text text-transparent">
                Inside Every Box!
              </span>
            </h1>
            <p className="max-w-[700px] text-lg text-foreground/70 sm:text-xl">
              Unbox joy and wonder with our exclusive collection of cute and
              collectible blind boxes. Your next favorite character is waiting for
              you.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" className="rounded-full shadow-lg hover:shadow-xl transition-all">
                <Link href="/shop">
                  Shop Now <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full bg-white/50 shadow-lg hover:bg-white/70 transition-all backdrop-blur-sm"
              >
                <Link href="#">Join Community</Link>
              </Button>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative mx-auto mt-12 w-full max-w-5xl">
            <div className="relative overflow-hidden rounded-3xl shadow-2xl animate-[float_8s_ease-in-out_infinite]">
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent z-10 rounded-3xl" />
              <Image
                src="/blindbox.jpg"
                alt="Blind Box Collection"
                width={1200}
                height={800}
                priority
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </section>

        {/* Gallery Section */}
        <section className="container py-16 md:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="mb-12 text-center">
              <h2 className="font-headline text-3xl font-bold text-foreground/90 md:text-4xl lg:text-5xl mb-4">
                Explore Our <span className="text-primary">Collections</span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Discover amazing characters and collectibles from your favorite series
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {galleryImages.map((image, index) => (
                <div
                  key={image.src}
                  className="group relative overflow-hidden rounded-2xl bg-card shadow-lg transition-all duration-300 hover:shadow-2xl hover:-translate-y-2"
                  style={{
                    animationDelay: `${index * 0.1}s`,
                  }}
                >
                  <div className="relative aspect-square overflow-hidden">
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <h3 className="font-headline text-xl font-bold mb-1">{image.title}</h3>
                    <p className="text-sm text-white/80">{image.description}</p>
                  </div>
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="rounded-full bg-primary/90 p-2 backdrop-blur-sm">
                      <ArrowRight className="h-4 w-4 text-white" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="container py-16 md:py-24">
          <div className="mx-auto max-w-4xl rounded-3xl bg-gradient-to-r from-primary/20 to-pink-400/20 p-8 md:p-12 text-center backdrop-blur-sm border border-primary/20">
            <h2 className="font-headline text-3xl font-bold text-foreground/90 mb-4 md:text-4xl">
              Ready to Start Collecting?
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join thousands of collectors and discover your next favorite character
            </p>
            <Button asChild size="lg" className="rounded-full shadow-lg">
              <Link href="/shop">
                Browse Collection <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}
