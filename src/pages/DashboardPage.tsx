import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DollarSign, TrendingUp, TrendingDown, ShoppingCart, Users, Package, Filter } from 'lucide-react';
import { CreateClientDialog } from '@/components/CreateClientDialog';
import { CreateOrderDialog } from '@/components/CreateOrderDialog';
import { CreateExpenseCategoryDialog } from '@/components/CreateExpenseCategoryDialog';
import { CreateExpenseDialog } from '@/components/CreateExpenseDialog';
import { OrdersList } from '@/components/OrdersList';
import { ClientsList } from '@/components/ClientsList';
import { ExpensesList } from '@/components/ExpensesList';
import { api } from '@/lib/api';
import { toast } from 'sonner';

type Period = 'week' | 'month' | 'semester' | 'year';

const PERIOD_LABELS: Record<Period, string> = {
  week: 'Semanal',
  month: 'Mensual',
  semester: 'Semestral',
  year: 'Anual'
};

// Balance Section Component
function BalanceSection() {
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('month');
  const [loading, setLoading] = useState(true);
  const [income, setIncome] = useState(0);
  const [expenses, setExpenses] = useState(0);
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    fetchBalanceData();
  }, [selectedPeriod]);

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

  const fetchBalanceData = async () => {
    setLoading(true);
    try {
      const startDate = getDateRange(selectedPeriod);

      // Fetch orders and expenses in parallel
      const [ordersResponse, expensesResponse] = await Promise.all([
        api.get('/orders'),
        api.get('/expenses')
      ]);

      if (ordersResponse.data.success && expensesResponse.data.success) {
        const orders = ordersResponse.data.data;
        const expensesData = expensesResponse.data.data;

        // Calculate income from delivered orders
        const deliveredOrders = orders.filter((order: any) => {
          const orderDate = new Date(order.createdAt);
          return order.status === 'DELIVERED' && orderDate >= startDate;
        });

        const totalIncome = deliveredOrders.reduce((sum: number, order: any) => {
          return sum + order.totalAmount + order.deliveryPrice;
        }, 0);

        // Calculate expenses in period
        const periodExpenses = expensesData.filter((expense: any) => {
          const expenseDate = new Date(expense.date);
          return expenseDate >= startDate;
        });

        const totalExpenses = periodExpenses.reduce((sum: number, expense: any) => {
          return sum + expense.amount;
        }, 0);

        setIncome(totalIncome);
        setExpenses(totalExpenses);
        setBalance(totalIncome - totalExpenses);
      }
    } catch (error) {
      console.error('Error fetching balance data:', error);
      toast.error('Error al cargar datos del balance');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(amount);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Balance</h2>
        <p className="text-sm text-muted-foreground">Vista general de tus finanzas</p>
      </div>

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

      {/* Balance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {loading ? '...' : formatCurrency(income)}
            </div>
            <p className="text-xs text-muted-foreground">Pedidos entregados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gastos</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {loading ? '...' : formatCurrency(expenses)}
            </div>
            <p className="text-xs text-muted-foreground">Total de gastos</p>
          </CardContent>
        </Card>

        <Card className="sm:col-span-3 lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Balance Neto</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${balance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
              {loading ? '...' : formatCurrency(balance)}
            </div>
            <p className="text-xs text-muted-foreground">{PERIOD_LABELS[selectedPeriod]}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Resumen Financiero</CardTitle>
          <CardDescription>Balance detallado del período seleccionado</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Ingresos totales:</span>
              <span className="font-medium text-green-600">{formatCurrency(income)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Gastos totales:</span>
              <span className="font-medium text-red-600">{formatCurrency(expenses)}</span>
            </div>
            <div className="border-t pt-2 flex justify-between font-bold">
              <span>Balance neto:</span>
              <span className={balance >= 0 ? 'text-blue-600' : 'text-red-600'}>
                {formatCurrency(balance)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Pedidos Section Component
function PedidosSection() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleOrderCreated = () => {
    // Trigger refresh by changing key
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Pedidos</h2>
          <p className="text-sm text-muted-foreground">Gestiona tus pedidos</p>
        </div>
        <CreateOrderDialog onOrderCreated={handleOrderCreated} />
      </div>

      {/* Orders List */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Todos los Pedidos</h3>
        <OrdersList key={refreshKey} />
      </div>
    </div>
  );
}

// Clientes Section Component
function ClientesSection() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Clientes</h2>
          <p className="text-sm text-muted-foreground">Administra tu cartera de clientes</p>
        </div>
        <CreateClientDialog />
      </div>

      {/* Clients List */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Todos los Clientes</h3>
        <ClientsList />
      </div>
    </div>
  );
}

// Gastos Section Component
function GastosSection() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Gastos</h2>
          <p className="text-sm text-muted-foreground">Controla y gestiona tus gastos</p>
        </div>
        <div className="flex gap-2">
          <CreateExpenseCategoryDialog onCategoryCreated={handleRefresh} />
          <CreateExpenseDialog onExpenseCreated={handleRefresh} />
        </div>
      </div>

      {/* Expenses List */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Historial de Gastos</h3>
        <ExpensesList key={refreshKey} />
      </div>
    </div>
  );
}

export function DashboardPage() {
  return (
    <DashboardLayout>
      {({ activeSection }: { activeSection: string }) => (
        <div className="flex-1">
          {(() => {
            switch (activeSection) {
              case 'balance':
                return <BalanceSection />;
              case 'pedidos':
                return <PedidosSection />;
              case 'clientes':
                return <ClientesSection />;
              case 'gastos':
                return <GastosSection />;
              default:
                return <BalanceSection />;
            }
          })()}
        </div>
      )}
    </DashboardLayout>
  );
}
