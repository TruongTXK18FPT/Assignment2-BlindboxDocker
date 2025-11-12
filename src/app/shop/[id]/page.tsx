import { blindBoxes } from '@/lib/data';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import RelatedProducts from '@/components/shop/related-products';
import { RaritySuggestions } from '@/components/shop/rarity-suggestions';
import type { Metadata } from 'next';

type Props = {
  params: { id: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const box = blindBoxes.find((b) => b.id === params.id);
  if (!box) {
    return {
      title: 'Not Found',
    };
  }
  return {
    title: `${box.name} - BlindBoxVerse`,
    description: box.description,
  };
}

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const box = blindBoxes.find((b) => b.id === params.id);

  if (!box) {
    notFound();
  }

  const image = PlaceHolderImages.find((img) => img.id === box.image);

  return (
    <div className="container py-10">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="group relative">
          {image && (
            <Card className="overflow-hidden">
              <Image
                src={image.imageUrl}
                alt={box.name}
                width={600}
                height={600}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                data-ai-hint={image.imageHint}
              />
            </Card>
          )}
        </div>
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-3xl">{box.name}</CardTitle>
              <CardDescription className="text-lg">{box.category} by {box.brand}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-6 text-3xl font-bold text-primary">
                {box.price.toLocaleString()}đ
              </p>
              <Tabs defaultValue="description" className="w-full">
                <TabsList>
                  <TabsTrigger value="description">Description</TabsTrigger>
                  <TabsTrigger value="brand">Brand Info</TabsTrigger>
                  <TabsTrigger value="rarity">Rarity Stats</TabsTrigger>
                </TabsList>
                <TabsContent value="description" className="mt-4 text-base">
                  {box.description}
                </TabsContent>
                <TabsContent value="brand" className="mt-4 text-base">
                  {box.brandInfo}
                </TabsContent>
                <TabsContent value="rarity" className="mt-4 space-y-4 text-base">
                  <p>{box.rarityStats}</p>
                  <RaritySuggestions rarityStats={box.rarityStats} />
                </TabsContent>
              </Tabs>
              <Button size="lg" className="mt-8 w-full animate-pulse-glow rounded-full text-lg">
                Buy Now
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      <RelatedProducts currentBoxId={box.id} />
    </div>
  );
}

export async function generateStaticParams() {
  return blindBoxes.map((box) => ({
    id: box.id,
  }));
}
