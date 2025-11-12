'use client';
import { useState, useEffect } from 'react';
import { SparkleIcon } from '@/components/icons';
import { cn } from '@/lib/utils';

const random = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min)) + min;

export function Sparkles() {
  const [sparkles, setSparkles] = useState<
    {
      id: number;
      top: string;
      left: string;
      size: number;
      delay: number;
      duration: number;
    }[]
  >([]);

  useEffect(() => {
    const generateSparkles = () => {
      const newSparkles = Array.from({ length: 20 }).map((_, i) => ({
        id: i,
        top: `${random(0, 100)}%`,
        left: `${random(0, 100)}%`,
        size: random(20, 40),
        delay: random(0, 2),
        duration: random(2, 4),
      }));
      setSparkles(newSparkles);
    };

    generateSparkles();
  }, []);

  return (
    <div className="absolute inset-0 z-0">
      {sparkles.map(({ id, top, left, size, delay, duration }) => (
        <div
          key={id}
          className={cn(
            'pointer-events-none absolute text-primary opacity-0 animate-sparkle'
          )}
          style={{
            top,
            left,
            width: size,
            height: size,
            animationDelay: `${delay}s`,
            animationDuration: `${duration}s`,
          }}
        >
          <SparkleIcon className="h-full w-full" />
        </div>
      ))}
    </div>
  );
}
