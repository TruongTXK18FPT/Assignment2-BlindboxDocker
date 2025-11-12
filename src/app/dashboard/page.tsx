import StatsCards from '@/components/dashboard/stats-cards';
import SalesChart from '@/components/dashboard/sales-chart';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard - BlindBoxVerse',
};

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-headline text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, Admin! Here's what's happening.
        </p>
      </div>
      <StatsCards />
      <SalesChart />
    </div>
  );
}
