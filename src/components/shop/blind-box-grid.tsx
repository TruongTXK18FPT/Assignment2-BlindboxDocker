import { blindBoxes } from '@/lib/data';
import BlindBoxCard from './blind-box-card';

export default function BlindBoxGrid({
  searchParams,
}: {
  searchParams?: {
    query?: string;
    brands?: string;
    categories?: string;
    rarity?: string;
    price?: string;
  };
}) {
  let filteredBoxes = [...blindBoxes];

  if (searchParams?.brands) {
    const brands = searchParams.brands.split(',');
    filteredBoxes = filteredBoxes.filter((box) => brands.includes(box.brand));
  }
  if (searchParams?.rarity) {
    filteredBoxes = filteredBoxes.filter(
      (box) => box.rarity === searchParams.rarity
    );
  }
  if (searchParams?.price) {
    const maxPrice = parseInt(searchParams.price);
    filteredBoxes = filteredBoxes.filter((box) => box.price <= maxPrice);
  }

  if (filteredBoxes.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/20">
        <h3 className="font-headline text-xl font-semibold">No boxes found!</h3>
        <p className="text-muted-foreground">Try adjusting your filters.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {filteredBoxes.map((box) => (
        <BlindBoxCard key={box.id} box={box} />
      ))}
    </div>
  );
}
