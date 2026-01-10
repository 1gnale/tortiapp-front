import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Calendar, MapPin, Clock, Package, DollarSign } from 'lucide-react';

interface OrderDetailsDialogProps {
  orderId: string;
  isOpen: boolean;
  onClose: () => void;
  onStatusUpdated?: () => void;
}

interface OrderDetails {
  id: string;
  clientId: string;
  clientName: string;
  status: string;
  totalAmount: number;
  deliveryPrice: number;
  deliveryAddress: string;
  deliveryDate: string;
  deliveryTime: string;
  createdAt: string;
  items: Array<{
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
}

const STATUS_LABELS: Record<string, string> = {
  TO_DO: 'Por Hacer',
  DONE: 'Completado',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado'
};

const STATUS_OPTIONS = [
  { value: 'TO_DO', label: 'Por Hacer' },
  { value: 'DONE', label: 'Completado' },
  { value: 'DELIVERED', label: 'Entregado' },
  { value: 'CANCELLED', label: 'Cancelado' }
];

const STATUS_COLORS: Record<string, string> = {
  TO_DO: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  DONE: 'bg-blue-100 text-blue-800 border-blue-300',
  DELIVERED: 'bg-green-100 text-green-800 border-green-300',
  CANCELLED: 'bg-red-100 text-red-800 border-red-300'
};

export function OrderDetailsDialog({ orderId, isOpen, onClose, onStatusUpdated }: OrderDetailsDialogProps) {
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Fetch order details when dialog opens
  useEffect(() => {
    if (isOpen && orderId) {
      fetchOrderDetails();
    }
  }, [isOpen, orderId]);

  const fetchOrderDetails = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/orders/${orderId}`);
      if (response.data.success) {
        setOrder(response.data.data);
      } else {
        toast.error('Error al cargar detalles del pedido');
      }
    } catch (error) {
      toast.error('Error al cargar detalles del pedido');
      console.error('Error fetching order details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!order) return;

    setUpdatingStatus(true);
    try {
      const response = await api.patch(`/orders/${orderId}/status`, {
        status: newStatus
      });

      if (response.data.success) {
        toast.success('Estado actualizado correctamente');
        setOrder({ ...order, status: newStatus });
        onStatusUpdated?.();
      } else {
        toast.error(response.data.error || 'Error al actualizar estado');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Error al actualizar estado';
      toast.error(errorMessage);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const itemsTotal = order?.totalAmount || 0;
  const deliveryPrice = order?.deliveryPrice || 0;
  const grandTotal = itemsTotal + deliveryPrice;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detalles del Pedido #{orderId.slice(0, 8)}</DialogTitle>
          <DialogDescription>
            Información completa del pedido
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="py-8 text-center text-gray-500">Cargando...</div>
        ) : order ? (
          <div className="space-y-6">
            {/* Status Section */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Estado del pedido:</p>
                <Select
                  value={order.status}
                  onValueChange={handleStatusChange}
                  disabled={updatingStatus}
                >
                  <SelectTrigger className="w-[200px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Badge variant="outline" className={STATUS_COLORS[order.status]}>
                {STATUS_LABELS[order.status]}
              </Badge>
            </div>

            {/* Client Info */}
            <div className="border-t pt-4">
              <h3 className="font-semibold mb-2">Cliente</h3>
              <p className="text-sm">{order.clientName}</p>
              <p className="text-xs text-gray-500">ID: {order.clientId.slice(0, 8)}</p>
            </div>

            {/* Delivery Info */}
            <div className="border-t pt-4 space-y-2">
              <h3 className="font-semibold mb-2">Información de Entrega</h3>
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Dirección</p>
                  <p className="text-sm text-gray-600">{order.deliveryAddress}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-sm font-medium">Fecha</p>
                  <p className="text-sm text-gray-600">{formatDate(order.deliveryDate)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-sm font-medium">Hora</p>
                  <p className="text-sm text-gray-600">{order.deliveryTime}</p>
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="border-t pt-4">
              <div className="flex items-center gap-2 mb-3">
                <Package className="h-4 w-4 text-gray-500" />
                <h3 className="font-semibold">Productos ({order.items.length})</h3>
              </div>
              <div className="space-y-2">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between items-start p-2 bg-gray-50 rounded">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.description}</p>
                      <p className="text-xs text-gray-500">
                        {item.quantity} × {formatCurrency(item.unitPrice)}
                      </p>
                    </div>
                    <p className="font-semibold">{formatCurrency(item.subtotal)}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal productos:</span>
                <span className="font-medium">{formatCurrency(itemsTotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Envío:</span>
                <span className="font-medium">{formatCurrency(deliveryPrice)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total:</span>
                <span className="text-green-600">{formatCurrency(grandTotal)}</span>
              </div>
            </div>

            {/* Metadata */}
            <div className="border-t pt-4 text-xs text-gray-500">
              <p>Creado: {formatDate(order.createdAt)}</p>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center text-gray-500">No se pudo cargar el pedido</div>
        )}
      </DialogContent>
    </Dialog>
  );
}
