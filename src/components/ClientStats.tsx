import { Users, UserPlus, UserCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface ClientStatsProps {
  stats: {
    totalClients: number;
    newClientsThisMonth: number;
    activeClients: number;
  };
}

export function ClientStats({ stats }: ClientStatsProps) {
  const statCards = [
    {
      title: 'Total Clientes',
      value: stats.totalClients,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Nuevos (Este Mes)',
      value: stats.newClientsThisMonth,
      icon: UserPlus,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Activos (Último Mes)',
      value: stats.activeClients,
      icon: UserCheck,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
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
