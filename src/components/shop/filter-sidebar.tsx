'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Slider } from '@/components/ui/slider';
import { brands, rarities } from '@/lib/data';

function FilterSidebarContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [priceRange, setPriceRange] = useState<number[] | null>(null);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedRarity, setSelectedRarity] = useState('');

  useEffect(() => {
    const brandsParam = searchParams.get('brands');
    const categoriesParam = searchParams.get('categories');
    const rarityParam = searchParams.get('rarity');
    const priceParam = searchParams.get('price');

    setSelectedBrands(brandsParam ? brandsParam.split(',') : []);
    setSelectedCategories(categoriesParam ? categoriesParam.split(',') : []);
    setSelectedRarity(rarityParam || '');

    if (priceParam) {
      setPriceRange([Number.parseInt(priceParam, 10)]);
    } else {
      setPriceRange([500000]);
    }
  }, [searchParams]);

  const createQueryString = useCallback(
    (paramsToUpdate: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [name, value] of Object.entries(paramsToUpdate)) {
        if (value) {
          params.set(name, value);
        } else {
          params.delete(name);
        }
      }
      return params.toString();
    },
    [searchParams]
  );

  const handleFilterChange = (
    type: 'brands' | 'categories' | 'rarity' | 'price',
    value: string | string[] | number[]
  ) => {
    let queryValue: string | null = null;
    if (Array.isArray(value)) {
      queryValue = value.length > 0 ? value.join(',') : null;
    } else {
      queryValue = value.toString();
    }
    router.push(pathname + '?' + createQueryString({ [type]: queryValue }));
  };

  const handleMultiSelectChange = (
    type: 'brands' | 'categories',
    id: string,
    checked: boolean
  ) => {
    const currentSelection =
      type === 'brands' ? selectedBrands : selectedCategories;
    const newSelection = checked
      ? [...currentSelection, id]
      : currentSelection.filter((item) => item !== id);
    handleFilterChange(type, newSelection);
  };

  const clearFilters = () => {
    router.push(pathname);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Filters</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="mb-2 font-headline font-semibold">Brand</h3>
          <div className="space-y-2">
            {brands.map((brand) => (
              <div key={brand.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`brand-${brand.id}`}
                  checked={selectedBrands.includes(brand.id)}
                  onCheckedChange={(checked) =>
                    handleMultiSelectChange('brands', brand.id, !!checked)
                  }
                />
                <Label htmlFor={`brand-${brand.id}`}>{brand.name}</Label>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-2 font-headline font-semibold">Rarity</h3>
          <RadioGroup
            value={selectedRarity}
            onValueChange={(value) => handleFilterChange('rarity', value)}
          >
            {rarities.map((rarity) => (
              <div key={rarity} className="flex items-center space-x-2">
                <RadioGroupItem value={rarity} id={`rarity-${rarity}`} />
                <Label htmlFor={`rarity-${rarity}`}>{rarity}</Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div>
          <h3 className="mb-2 font-headline font-semibold">Price Range</h3>
          {priceRange !== null && (
            <>
              <Slider
                value={priceRange}
                onValueChange={(value) => setPriceRange(value)}
                onValueCommit={(value) => handleFilterChange('price', value)}
                max={500000}
                step={10000}
              />
              <p className="mt-2 text-sm text-muted-foreground">
                Up to {priceRange[0].toLocaleString('en-US')}đ
              </p>
            </>
          )}
        </div>

        <Button variant="ghost" onClick={clearFilters} className="w-full">
          Clear All Filters
        </Button>
      </CardContent>
    </Card>
  );
}

export default function FilterSidebar() {
  return (
    <Suspense
      fallback={
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Loading filters…</p>
          </CardContent>
        </Card>
      }
    >
      <FilterSidebarContent />
    </Suspense>
  );
}
