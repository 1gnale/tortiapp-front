import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Plus, Trash2, UserPlus } from 'lucide-react';

const orderItemSchema = z.object({
  description: z.string().min(1, 'Descripción requerida'),
  quantity: z.number().int().positive('Cantidad debe ser positiva'),
  unitPrice: z.number().nonnegative('Precio no puede ser negativo'),
});

const orderSchema = z.object({
  clientId: z.uuid('Selecciona un cliente'),
  deliveryAddress: z.string().min(1, 'Dirección requerida').max(500),
  deliveryDate: z.string().min(1, 'Fecha requerida'),
  deliveryTime: z.string().min(1, 'Hora requerida'),
  deliveryPrice: z.number().nonnegative('El precio no puede ser negativo'),
  items: z.array(orderItemSchema).min(1, 'Agrega al menos un producto'),
});

type OrderFormData = z.infer<typeof orderSchema>;

interface Client {
  id: string;
  name: string;
  phone: string;
}

interface CreateOrderDialogProps {
  onOrderCreated?: () => void;
}

// Inline Create Client Component
function InlineCreateClient({ onClientCreated }: { onClientCreated: (client: Client) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !phone.trim()) {
      toast.error('Nombre y teléfono son requeridos');
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.post('/clients', { name, phone });
      
      if (response.data.success) {
        const newClient = response.data.data;
        toast.success('Cliente creado exitosamente');
        onClientCreated(newClient);
        setName('');
        setPhone('');
        setIsOpen(false);
      } else {
        toast.error(response.data.error || 'Error al crear cliente');
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Error al crear cliente');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="w-full mt-2" type="button">
          <UserPlus className="h-4 w-4 mr-2" />
          Crear Nuevo Cliente
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Crear Cliente Rápido</DialogTitle>
          <DialogDescription>
            Agrega un nuevo cliente sin salir del formulario
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="quick-name">Nombre</Label>
              <Input
                id="quick-name"
                placeholder="Juan Pérez"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="quick-phone">Teléfono</Label>
              <Input
                id="quick-phone"
                placeholder="1234567890"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Creando...' : 'Crear Cliente'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function CreateOrderDialog({ onOrderCreated }: CreateOrderDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [loadingClients, setLoadingClients] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control,
    watch,
    setValue,
  } = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      items: [{ description: '', quantity: 1, unitPrice: 0 }],
      deliveryPrice: 1500,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const items = watch('items');
  const deliveryPrice = watch('deliveryPrice') || 0;
  
  const itemsTotal = items?.reduce((sum, item) => {
    const quantity = Number(item.quantity) || 0;
    const unitPrice = Number(item.unitPrice) || 0;
    return sum + quantity * unitPrice;
  }, 0) || 0;
  
  const total = itemsTotal + deliveryPrice;

  // Fetch clients when dialog opens
  useEffect(() => {
    if (isOpen) {
      fetchClients();
    }
  }, [isOpen]);

  const fetchClients = async () => {
    setLoadingClients(true);
    try {
      const response = await api.get('/clients');
      if (response.data.success) {
        setClients(response.data.data);
      }
    } catch (error) {
      toast.error('Error al cargar clientes');
    } finally {
      setLoadingClients(false);
    }
  };

  const handleClientCreated = (newClient: Client) => {
    // Add to clients list
    setClients((prev) => [...prev, newClient]);
    // Auto-select the new client
    setValue('clientId', newClient.id);
    toast.success(`Cliente "${newClient.name}" agregado y seleccionado`);
  };

  const onSubmit = async (data: OrderFormData) => {
    setIsLoading(true);
    try {
      const response = await api.post('/orders', data);
      
      if (response.data.success) {
        toast.success('Pedido creado exitosamente');
        reset();
        setIsOpen(false);
        onOrderCreated?.();
      } else {
        toast.error(response.data.error || 'Error al crear pedido');
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Error al crear pedido');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>Crear Pedido</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Crear Nuevo Pedido</DialogTitle>
          <DialogDescription>
            Completa la información del pedido
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-4 py-4">
            {/* Client Selector with Create Option */}
            <div className="grid gap-2">
              <Label htmlFor="clientId">Cliente</Label>
              <Select
                disabled={isLoading || loadingClients}
                onValueChange={(value) => setValue('clientId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name} - {client.phone}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.clientId && (
                <p className="text-sm text-red-600">{errors.clientId.message}</p>
              )}
              {/* Inline Create Client Button */}
              <InlineCreateClient onClientCreated={handleClientCreated} />
            </div>

            {/* Delivery Info */}
            <div className="grid gap-2">
              <Label htmlFor="deliveryAddress">Dirección de Entrega</Label>
              <Input
                id="deliveryAddress"
                placeholder="Calle 123, Ciudad"
                {...register('deliveryAddress')}
                disabled={isLoading}
              />
              {errors.deliveryAddress && (
                <p className="text-sm text-red-600">{errors.deliveryAddress.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="deliveryDate">Fecha de Entrega</Label>
                <Input
                  id="deliveryDate"
                  type="date"
                  {...register('deliveryDate')}
                  disabled={isLoading}
                />
                {errors.deliveryDate && (
                  <p className="text-sm text-red-600">{errors.deliveryDate.message}</p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="deliveryTime">Hora de Entrega</Label>
                <Input
                  id="deliveryTime"
                  type="time"
                  {...register('deliveryTime')}
                  disabled={isLoading}
                />
                {errors.deliveryTime && (
                  <p className="text-sm text-red-600">{errors.deliveryTime.message}</p>
                )}
              </div>
            </div>

            {/* Delivery Price */}
            <div className="grid gap-2">
              <Label htmlFor="deliveryPrice">Precio de Envío</Label>
              <Input
                id="deliveryPrice"
                type="number"
                step="0.01"
                placeholder="1500.00"
                {...register('deliveryPrice', { valueAsNumber: true })}
                disabled={isLoading}
              />
              {errors.deliveryPrice && (
                <p className="text-sm text-red-600">{errors.deliveryPrice.message}</p>
              )}
            </div>

            {/* Order Items */}
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label>Productos</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ description: '', quantity: 1, unitPrice: 0 })}
                  disabled={isLoading}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar
                </Button>
              </div>

              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-12 gap-2 items-start">
                  <div className="col-span-5">
                    <Input
                      placeholder="Descripción"
                      {...register(`items.${index}.description`)}
                      disabled={isLoading}
                    />
                    {errors.items?.[index]?.description && (
                      <p className="text-xs text-red-600">
                        {errors.items[index]?.description?.message}
                      </p>
                    )}
                  </div>
                  <div className="col-span-2">
                    <Input
                      type="number"
                      placeholder="Cant."
                      {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                      disabled={isLoading}
                    />
                  </div>
                  <div className="col-span-4">
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Precio"
                      {...register(`items.${index}.unitPrice`, { valueAsNumber: true })}
                      disabled={isLoading}
                    />
                  </div>
                  <div className="col-span-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(index)}
                      disabled={fields.length === 1 || isLoading}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              ))}
              {errors.items?.root && (
                <p className="text-sm text-red-600">{errors.items.root.message}</p>
              )}
            </div>

            {/* Total */}
            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal productos:</span>
                <span className="font-medium">${itemsTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Envío:</span>
                <span className="font-medium">${deliveryPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total:</span>
                <span className="text-green-600">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Creando...' : 'Crear Pedido'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
