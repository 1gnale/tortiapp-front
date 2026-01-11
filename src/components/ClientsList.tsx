import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, Users, Phone } from 'lucide-react';
import { ClientStats } from './ClientStats';

interface Client {
  id: string;
  name: string;
  phone: string;
}

interface ClientStatsData {
  totalClients: number;
  newClientsThisMonth: number;
  activeClients: number;
}

export function ClientsList() {
  const [clients, setClients] = useState<Client[]>([]);
  const [stats, setStats] = useState<ClientStatsData>({ 
    totalClients: 0, 
    newClientsThisMonth: 0, 
    activeClients: 0 
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/clients');
      
      if (response.data.success) {
        setClients(response.data.data);
        setStats(response.data.stats || { totalClients: 0, newClientsThisMonth: 0, activeClients: 0 });
      } else {
        setError('Error al cargar clientes');
        toast.error('Error al cargar clientes');
      }
    } catch (error) {
      setError('Error al conectar con el servidor');
      toast.error('Error al cargar clientes');
      console.error('Error fetching clients:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        <span className="ml-2 text-gray-600">Cargando clientes...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-8">
          <p className="text-center text-red-600">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (clients.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No hay clientes
            </h3>
            <p className="text-gray-600">
              Comienza creando tu primer cliente
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Statistics Cards */}
      <ClientStats stats={stats} />

      {/* Clients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {clients.map((client) => (
          <Card key={client.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-base font-semibold">
                    {client.name}
                  </CardTitle>
                  <CardDescription className="text-xs mt-1">
                    ID: {client.id.slice(0, 8)}
                  </CardDescription>
                </div>
                <div className="bg-blue-50 p-2 rounded-full">
                  <Users className="h-4 w-4 text-blue-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-gray-500" />
                <span className="text-gray-700">{client.phone}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
