import { useState } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, TrendingUp, TrendingDown, ShoppingCart, Users, Package } from 'lucide-react';
import { CreateClientDialog } from '@/components/CreateClientDialog';
import { CreateOrderDialog } from '@/components/CreateOrderDialog';
import { CreateExpenseCategoryDialog } from '@/components/CreateExpenseCategoryDialog';
import { CreateExpenseDialog } from '@/components/CreateExpenseDialog';
import { OrdersList } from '@/components/OrdersList';
import { ClientsList } from '@/components/ClientsList';
import { ExpensesList } from '@/components/ExpensesList';

// Balance Section Component
function BalanceSection() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Balance</h2>
        <p className="text-sm text-muted-foreground">Vista general de tus finanzas</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">$0.00</div>
            <p className="text-xs text-muted-foreground">Este mes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gastos Totales</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">$0.00</div>
            <p className="text-xs text-muted-foreground">Este mes</p>
          </CardContent>
        </Card>

        <Card className="sm:col-span-2 lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Balance Neto</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">$0.00</div>
            <p className="text-xs text-muted-foreground">Este mes</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Resumen Financiero</CardTitle>
          <CardDescription>Próximamente: gráficos y análisis detallado</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Esta sección mostrará gráficos de ingresos, gastos y tendencias.
          </p>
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
