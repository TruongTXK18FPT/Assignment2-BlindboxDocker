import BlindBoxGrid from '@/components/shop/blind-box-grid';
import FilterSidebar from '@/components/shop/filter-sidebar';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shop - BlindBoxVerse',
  description: 'Browse our magical collection of blind boxes.',
};

export default function ShopPage({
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
  return (
    <div className="container py-10">
      <div className="mb-8 text-center">
        <h1 className="font-headline text-4xl font-bold">Our Collection</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Find your next treasure.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
        <aside className="md:col-span-1">
          <FilterSidebar />
        </aside>
        <section className="md:col-span-3">
          <BlindBoxGrid searchParams={searchParams} />
        </section>
      </div>
    </div>
  );
}
