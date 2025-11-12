import type { Metadata } from 'next';
import Link from 'next/link';
import { getBlindBoxes, type BlindBox, getBrandById } from '@/lib/api';
import { formatPrice } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Shop - BlindBoxVerse',
  description: 'Browse the latest blind boxes synced from the backend services.',
};

export const dynamic = 'force-dynamic';

async function resolveBrands(blindBoxes: BlindBox[]) {
  const uniqueIds = Array.from(new Set(blindBoxes.map((item) => item.brandId)));
  const records = await Promise.all(
    uniqueIds.map(async (id) => {
      try {
        const brand = await getBrandById(id);
        return [id, brand.brandName] as const;
      } catch {
        return [id, `Brand #${id}`] as const;
      }
    })
  );
  return new Map(records);
}

export default async function ShopPage() {
  let blindBoxes: BlindBox[] = [];
  let error: string | null = null;

  try {
    blindBoxes = await getBlindBoxes();
  } catch (err) {
    error =
      err instanceof Error
        ? err.message
        : 'Unable to fetch blind boxes from the backend. Please try again later.';
  }

  const brandMap = blindBoxes.length > 0 ? await resolveBrands(blindBoxes) : new Map<number, string>();

  return (
    <div className="container py-10">
      <div className="mb-8 text-center">
        <h1 className="font-headline text-4xl font-bold">BlindBox Inventory</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Live data fetched directly from the microservices stack. Administrators can manage inventory from the{' '}
          <Link href="/dashboard/blindboxes" className="text-primary underline">
            dashboard
          </Link>
          .
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-6 text-center text-destructive">
          {error}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <table className="min-w-full text-left">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Brand</th>
                <th className="px-4 py-3 font-medium">Rarity</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Release Date</th>
              </tr>
            </thead>
            <tbody>
              {blindBoxes.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-muted-foreground">
                    No blind boxes available yet.
                  </td>
                </tr>
              ) : (
                blindBoxes.map((item) => (
                  <tr key={item.blindBoxId} className="border-t">
                    <td className="px-4 py-3">{item.blindBoxId}</td>
                    <td className="px-4 py-3 font-medium">{item.name}</td>
                    <td className="px-4 py-3">{item.categoryName}</td>
                    <td className="px-4 py-3">{brandMap.get(item.brandId) ?? `Brand #${item.brandId}`}</td>
                    <td className="px-4 py-3">{item.rarity}</td>
                    <td className="px-4 py-3">{formatPrice(item.price)}</td>
                    <td className="px-4 py-3">{item.stock}</td>
                    <td className="px-4 py-3">
                      {item.releaseDate ? new Date(item.releaseDate).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
