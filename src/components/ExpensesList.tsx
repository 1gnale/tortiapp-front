import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2, Receipt, Calendar, DollarSign, Filter } from 'lucide-react';

interface Expense {
  id: string;
  categoryId: string;
  amount: number;
  date: string;
  description: string;
}

type Period = 'week' | 'month' | 'semester' | 'year';

const PERIOD_LABELS: Record<Period, string> = {
  week: 'Semanal',
  month: 'Mensual',
  semester: 'Semestral',
  year: 'Anual'
};

export function ExpensesList() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('month');

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/expenses');
      
      if (response.data.success) {
        setExpenses(response.data.data);
      } else {
        setError('Error al cargar gastos');
        toast.error('Error al cargar gastos');
      }
    } catch (error) {
      setError('Error al conectar con el servidor');
      toast.error('Error al cargar gastos');
      console.error('Error fetching expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDateRange = (period: Period): Date => {
    const now = new Date();
    switch (period) {
      case 'week':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case 'month':
        return new Date(now.getFullYear(), now.getMonth(), 1);
      case 'semester':
        return new Date(now.getFullYear(), now.getMonth() - 6, 1);
      case 'year':
        return new Date(now.getFullYear(), 0, 1);
    }
  };

  const filteredExpenses = expenses.filter(exp => {
    const expenseDate = new Date(exp.date);
    const startDate = getDateRange(selectedPeriod);
    return expenseDate >= startDate;
  });

  const stats = {
    total: filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0),
    count: filteredExpenses.length
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        <span className="ml-2 text-gray-600">Cargando gastos...</span>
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

  return (
    <div className="space-y-4">
      {/* Period Filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="h-4 w-4 text-gray-500" />
        <span className="text-sm text-gray-600">Período:</span>
        {(Object.keys(PERIOD_LABELS) as Period[]).map((period) => (
          <Button
            key={period}
            variant={selectedPeriod === period ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedPeriod(period)}
          >
            {PERIOD_LABELS[period]}
          </Button>
        ))}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total {PERIOD_LABELS[selectedPeriod]}</p>
                <p className="text-3xl font-bold text-red-600">{formatCurrency(stats.total)}</p>
              </div>
              <div className="bg-red-50 p-3 rounded-full">
                <DollarSign className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Gastos {PERIOD_LABELS[selectedPeriod]}</p>
                <p className="text-3xl font-bold">{stats.count}</p>
              </div>
              <div className="bg-orange-50 p-3 rounded-full">
                <Receipt className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Expenses List */}
      {filteredExpenses.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <Receipt className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No hay gastos en este período
              </h3>
              <p className="text-gray-600">
                No se encontraron gastos para el período seleccionado
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredExpenses.map((expense) => (
            <Card key={expense.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-base font-semibold">
                      {expense.description}
                    </CardTitle>
                    <CardDescription className="text-xs mt-1">
                      ID: {expense.id.slice(0, 8)}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                    Gasto
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Monto:</span>
                  <span className="text-lg font-bold text-red-600">
                    {formatCurrency(expense.amount)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500 pt-2 border-t">
                  <Calendar className="h-3 w-3" />
                  {formatDate(expense.date)}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
