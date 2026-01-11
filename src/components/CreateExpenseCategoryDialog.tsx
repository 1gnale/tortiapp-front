import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';

const categorySchema = z.object({
  name: z.string().min(1, 'El nombre es requerido')
});

type CategoryFormData = z.infer<typeof categorySchema>;

interface CreateExpenseCategoryDialogProps {
  onCategoryCreated?: () => void;
}

export function CreateExpenseCategoryDialog({ onCategoryCreated }: CreateExpenseCategoryDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema)
  });

  const onSubmit = async (data: CategoryFormData) => {
    setIsSubmitting(true);
    try {
      const response = await api.post('/expense-categories', data);
      
      if (response.data.success) {
        toast.success('Categoría creada exitosamente');
        reset();
        setOpen(false);
        onCategoryCreated?.();
      } else {
        toast.error(response.data.error || 'Error al crear categoría');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Error al crear categoría');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Nueva Categoría
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crear Categoría de Gasto</DialogTitle>
          <DialogDescription>
            Agrega una nueva categoría para organizar tus gastos
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="name">Nombre de la Categoría</Label>
            <Input
              id="name"
              placeholder="ej: Insumos, Transporte, Servicios..."
              {...register('name')}
            />
            {errors.name && (
              <p className="text-sm text-red-600 mt-1">{errors.name.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creando...' : 'Crear Categoría'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
