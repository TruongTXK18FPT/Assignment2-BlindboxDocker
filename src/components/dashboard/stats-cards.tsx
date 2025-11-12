import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Gift, ShoppingCart, Users, TrendingUp } from 'lucide-react';

const stats = [
  {
    title: 'Total Boxes',
    value: '1,250',
    icon: Gift,
    change: '+12 since last month',
  },
  {
    title: 'Sold Today',
    value: '82',
    icon: ShoppingCart,
    change: '+5 today',
  },
  {
    title: 'New Users',
    value: '31',
    icon: Users,
    change: '+3 this week',
  },
  {
    title: 'Top Brand',
    value: 'CuteCritters',
    icon: TrendingUp,
    change: 'Most popular',
  },
];

export default function StatsCards() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card
          key={stat.title}
          className="border-white/30 bg-white/20 backdrop-blur-lg"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.change}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
