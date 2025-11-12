import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBlindBoxes, getBrandById } from '@/lib/api';
import { formatPrice } from '@/lib/utils';

type Props = {
  params: { id: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const id = Number(params.id);
    if (Number.isNaN(id)) {
      return { title: 'Not Found' };
    }
    const items = await getBlindBoxes();
    const box = items.find((b) => b.blindBoxId === id);
    if (!box) {
      return { title: 'Not Found' };
    }
    return {
      title: `${box.name} - BlindBoxVerse`,
      description: `${box.name} (${box.rarity}) from category ${box.categoryName}`,
    };
  } catch {
    return { title: 'BlindBox Detail' };
  }
}

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({ params }: { params: { id: string } }) {
  const blindBoxId = Number(params.id);
  if (Number.isNaN(blindBoxId)) {
    notFound();
  }

  let item = null;
  try {
    const items = await getBlindBoxes();
    item = items.find((b) => b.blindBoxId === blindBoxId) ?? null;
  } catch (error) {
    console.error('Failed to load blind boxes', error);
  }

  if (!item) {
    notFound();
  }

  let brandName = `Brand #${item.brandId}`;
  try {
    const brand = await getBrandById(item.brandId);
    brandName = brand.brandName;
  } catch {
    // ignore and fallback
  }

  return (
    <div className="container py-10">
      <div className="mb-6">
        <Link href="/shop" className="text-sm text-primary underline">
          ← Back to inventory
        </Link>
      </div>
      <div className="space-y-6 rounded-2xl border bg-card p-6 shadow-lg">
        <div>
          <h1 className="font-headline text-3xl font-bold">{item.name}</h1>
          <p className="text-muted-foreground">
            Category: {item.categoryName} · Brand: {brandName}
          </p>
        </div>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-sm text-muted-foreground">BlindBox ID</dt>
            <dd className="text-lg font-semibold">{item.blindBoxId}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Rarity</dt>
            <dd className="text-lg font-semibold">{item.rarity}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Price</dt>
            <dd className="text-lg font-semibold">{formatPrice(item.price)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Stock</dt>
            <dd className="text-lg font-semibold">{item.stock}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Release Date</dt>
            <dd className="text-lg font-semibold">
              {item.releaseDate ? new Date(item.releaseDate).toLocaleDateString() : '—'}
            </dd>
          </div>
        </dl>
        <p className="rounded-lg border border-dashed border-muted-foreground/40 bg-muted/20 p-4 text-sm text-muted-foreground">
          This information is fetched directly from the BlindBox microservice and includes the associated
          category name through the SQL join logic defined in the backend.
        </p>
      </div>
    </div>
  );
}
