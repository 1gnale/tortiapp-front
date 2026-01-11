import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Loader2, Package, Calendar, Eye, Search, Filter } from 'lucide-react';
import { OrderDetailsDialog } from './OrderDetailsDialog';
import { OrderStats } from './OrderStats';

interface Order {
  id: string;
  clientId: string;
  clientName: string;
  status: string;
  totalAmount: number;
  deliveryPrice: number;
  createdAt: string;
  itemCount: number;
}

interface OrderStatsData {
  completedLast24h: number;
  deliveredLast24h: number;
  pendingOrders: number;
}

const STATUS_LABELS: Record<string, string> = {
  ALL: 'Todos',
  TO_DO: 'Por Hacer',
  DONE: 'Completado',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado'
};

const STATUS_COLORS: Record<string, string> = {
  TO_DO: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  DONE: 'bg-blue-100 text-blue-800 border-blue-300',
  DELIVERED: 'bg-green-100 text-green-800 border-green-300',
  CANCELLED: 'bg-red-100 text-red-800 border-red-300'
};

const FILTER_BUTTONS: Array<{ value: string; label: string; color?: string }> = [
  { value: 'ALL', label: 'Todos' },
  { value: 'TO_DO', label: 'Por Hacer', color: 'border-yellow-500' },
  { value: 'DONE', label: 'Completado', color: 'border-blue-500' },
  { value: 'DELIVERED', label: 'Entregado', color: 'border-green-500' },
  { value: 'CANCELLED', label: 'Cancelado', color: 'border-red-500' }
];

export function OrdersList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<OrderStatsData>({ completedLast24h: 0, deliveredLast24h: 0, pendingOrders: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  
  // Filter states
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/orders');
      
      if (response.data.success) {
        setOrders(response.data.data);
        setStats(response.data.stats || { completedLast24h: 0, deliveredLast24h: 0, pendingOrders: 0 });
      } else {
        setError('Error al cargar pedidos');
        toast.error('Error al cargar pedidos');
      }
    } catch (error) {
      setError('Error al conectar con el servidor');
      toast.error('Error al cargar pedidos');
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(amount);
  };
  
  const calculateTotal = (order: Order) => {
    return order.totalAmount + order.deliveryPrice;
  };

  const handleViewDetails = (orderId: string) => {
    setSelectedOrderId(orderId);
  };

  const handleCloseDialog = () => {
    setSelectedOrderId(null);
  };

  const handleStatusUpdated = () => {
    // Refresh orders list when status is updated
    fetchOrders();
  };

  // Filter and search logic
  const filteredOrders = orders.filter((order) => {
    // Status filter
    const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;
    
    // Search filter (by client name)
    const matchesSearch = searchQuery === '' || 
      order.clientName.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        <span className="ml-2 text-gray-600">Cargando pedidos...</span>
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

  if (orders.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No hay pedidos
            </h3>
            <p className="text-gray-600">
              Comienza creando tu primer pedido
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Statistics Cards */}
        <OrderStats stats={stats} />

        {/* Search and Filters */}
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Buscar por cliente..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Status Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-600">Estado:</span>
            {FILTER_BUTTONS.map((filter) => (
              <Button
                key={filter.value}
                variant={statusFilter === filter.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter(filter.value)}
                className={statusFilter === filter.value ? '' : filter.color}
              >
                {filter.label}
              </Button>
            ))}
          </div>

          {/* Results count */}
          <div className="text-sm text-gray-600">
            Mostrando {filteredOrders.length} de {orders.length} pedidos
          </div>
        </div>

        {/* Orders Grid */}
        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No se encontraron pedidos
                </h3>
                <p className="text-gray-600">
                  Intenta cambiar los filtros o la búsqueda
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOrders.map((order) => (
              <Card key={order.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base font-semibold">
                        Pedido #{order.id.slice(0, 8)}
                      </CardTitle>
                      <CardDescription className="text-xs mt-1">
                        Cliente: {order.clientName}
                      </CardDescription>
                    </div>
                    <Badge 
                      variant="outline" 
                      className={STATUS_COLORS[order.status] || 'bg-gray-100'}
                    >
                      {STATUS_LABELS[order.status] || order.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Total:</span>
                    <span className="text-lg font-bold text-green-600">
                      {formatCurrency(calculateTotal(order))}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Productos:</span>
                    <span className="font-medium">{order.itemCount}</span>
                  </div>
                  <div className="flex items-center text-xs text-gray-500 pt-2 border-t">
                    <Calendar className="h-3 w-3 mr-1" />
                    {formatDate(order.createdAt)}
                  </div>
                  
                  {/* Action Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full mt-2"
                    onClick={() => handleViewDetails(order.id)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Ver Detalles
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Details Dialog */}
      {selectedOrderId && (
        <OrderDetailsDialog
          orderId={selectedOrderId}
          isOpen={!!selectedOrderId}
          onClose={handleCloseDialog}
          onStatusUpdated={handleStatusUpdated}
        />
      )}
    </>
  );
}
