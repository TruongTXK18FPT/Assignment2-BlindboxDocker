import { blindBoxes } from '@/lib/data';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import BlindBoxCard from './blind-box-card';

export default function RelatedProducts({
  currentBoxId,
}: {
  currentBoxId: string;
}) {
  const related = blindBoxes.filter((box) => box.id !== currentBoxId);

  return (
    <section className="mt-16">
      <h2 className="mb-6 text-center font-headline text-3xl font-bold">
        You may also like
      </h2>
      <Carousel
        opts={{
          align: 'start',
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent>
          {related.map((box) => (
            <CarouselItem key={box.id} className="md:basis-1/2 lg:basis-1/3">
              <div className="p-1">
                <BlindBoxCard box={box} />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </section>
  );
}
