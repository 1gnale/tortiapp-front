import { CheckCircle, Truck, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface OrderStatsProps {
  stats: {
    completedLast24h: number;
    deliveredLast24h: number;
    pendingOrders: number;
  };
}

export function OrderStats({ stats }: OrderStatsProps) {
  const statCards = [
    {
      title: 'Completados (24h)',
      value: stats.completedLast24h,
      icon: CheckCircle,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Entregados (24h)',
      value: stats.deliveredLast24h,
      icon: Truck,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Por Hacer',
      value: stats.pendingOrders,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      {statCards.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <div className={`${stat.bgColor} p-3 rounded-full`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
