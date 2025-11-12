import Image from 'next/image';
import Link from 'next/link';
import type { BlindBox, Rarity } from '@/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ShoppingCart } from 'lucide-react';

const rarityColors: Record<Rarity, string> = {
  Common: 'bg-gray-200 text-gray-800',
  Rare: 'bg-blue-200 text-blue-800',
  Legendary: 'bg-purple-300 text-purple-900',
};

export default function BlindBoxCard({ box }: { box: BlindBox }) {
  const image = PlaceHolderImages.find((img) => img.id === box.image);

  return (
    <Link href={`/shop/${box.id}`} className="group">
      <Card className="h-full overflow-hidden transition-all duration-300 ease-in-out group-hover:-translate-y-2 group-hover:shadow-2xl group-hover:shadow-primary/20">
        <CardHeader className="p-0">
          {image && (
            <div className="relative aspect-square w-full">
              <Image
                src={image.imageUrl}
                alt={box.name}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                data-ai-hint={image.imageHint}
              />
            </div>
          )}
          <Badge
            className={cn(
              'absolute right-3 top-3 border-none',
              rarityColors[box.rarity]
            )}
          >
            {box.rarity}
          </Badge>
        </CardHeader>
        <CardContent className="p-4">
          <p className="text-sm text-muted-foreground">{box.category}</p>
          <CardTitle className="mt-1 font-headline text-lg">
            {box.name}
          </CardTitle>
          <p className="mt-2 text-xl font-semibold text-primary">
            {box.price.toLocaleString()}đ
          </p>
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <Button className="w-full rounded-full shadow-lg transition-shadow group-hover:shadow-primary/50">
            <ShoppingCart className="mr-2" />
            Add to Cart
          </Button>
        </CardFooter>
      </Card>
    </Link>
  );
}
