/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  WashingMachine, 
  Users, 
  Settings, 
  Plus, 
  Search, 
  ChevronRight,
  TrendingUp,
  Clock,
  Package,
  CheckCircle2,
  AlertCircle,
  Trash2,
  CircleDot,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

type OrderStatus = 'Recibido' | 'Lavando' | 'Listo' | 'Entregado';
type MachineType = 'Lavadora' | 'Secadora' | 'Industrial';
type MachineStatus = 'Libre' | 'En uso' | 'Mantenimiento';

interface Customer {
  id: string;
  name: string;
  phone: string;
}

interface Machine {
  id: string;
  name: string;
  type: MachineType;
  status: MachineStatus;
  cycles: number;
}

interface LaundryItem {
  id: string;
  name: string;
  price: number;
}

interface OrderItem {
  itemId: string;
  quantity: number;
}

interface Order {
  id: string;
  customerId: string;
  items: OrderItem[];
  machineId: string;
  total: number;
  status: OrderStatus;
  createdAt: Date;
}

// --- Initial Data ---

const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'María García', phone: '600-123-456' },
  { id: 'c2', name: 'Juan López', phone: '600-987-654' },
  { id: 'c3', name: 'Ana Torres', phone: '600-111-222' },
];

const INITIAL_MACHINES: Machine[] = [
  { id: 'm1', name: 'Lavadora A', type: 'Lavadora', status: 'En uso', cycles: 124 },
  { id: 'm2', name: 'Lavadora B', type: 'Lavadora', status: 'Libre', cycles: 89 },
  { id: 'm3', name: 'Secadora 1', type: 'Secadora', status: 'Libre', cycles: 156 },
  { id: 'm4', name: 'Industrial X', type: 'Industrial', status: 'Mantenimiento', cycles: 312 },
];

const INITIAL_ITEMS: LaundryItem[] = [
  { id: 'i1', name: 'Camisa', price: 15 },
  { id: 'i2', name: 'Pantalón', price: 20 },
  { id: 'i3', name: 'Vestido', price: 30 },
  { id: 'i4', name: 'Sábana', price: 35 },
  { id: 'i5', name: 'Toalla', price: 10 },
  { id: 'i6', name: 'Abrigo', price: 50 },
];

const INITIAL_ORDERS: Order[] = [
  { 
    id: 'ORD-001', 
    customerId: 'c1', 
    items: [{ itemId: 'i1', quantity: 3 }, { itemId: 'i2', quantity: 2 }], 
    machineId: 'm1', 
    total: 85, 
    status: 'Lavando', 
    createdAt: new Date() 
  },
  { 
    id: 'ORD-002', 
    customerId: 'c2', 
    items: [{ itemId: 'i4', quantity: 1 }], 
    machineId: 'm2', 
    total: 35, 
    status: 'Listo', 
    createdAt: new Date(Date.now() - 3600000) 
  },
  { 
    id: 'ORD-003', 
    customerId: 'c3', 
    items: [{ itemId: 'i6', quantity: 1 }], 
    machineId: 'm3', 
    total: 50, 
    status: 'Entregado', 
    createdAt: new Date(Date.now() - 7200000) 
  },
];

// --- Components ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'Dashboard' | 'Pedidos' | 'Máquinas' | 'Clientes' | 'Administrador'>('Dashboard');
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [machines, setMachines] = useState<Machine[]>(INITIAL_MACHINES);
  const [items, setItems] = useState<LaundryItem[]>(INITIAL_ITEMS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);

  // Modals state
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);

  // --- Actions ---

  const addCustomer = (name: string, phone: string) => {
    const newCustomer = { id: `c${Date.now()}`, name, phone };
    setCustomers([...customers, newCustomer]);
  };

  const addOrder = (customerId: string, selectedItems: OrderItem[], machineId: string) => {
    const total = selectedItems.reduce((acc, curr) => {
      const item = items.find(i => i.id === curr.itemId);
      return acc + (item?.price || 0) * curr.quantity;
    }, 0);

    const newOrder: Order = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerId,
      items: selectedItems,
      machineId,
      total,
      status: 'Recibido',
      createdAt: new Date(),
    };

    setOrders([newOrder, ...orders]);
    
    // Update machine status
    setMachines(prev => prev.map(m => m.id === machineId ? { ...m, status: 'En uso', cycles: m.cycles + 1 } : m));
  };

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));

    // If order is delivered or finished, we could theoretically free the machine, 
    // but the logic says "At the end of the process". For simplicity, if status is 'Listo' or 'Entregado', free it.
    if (newStatus === 'Listo' || newStatus === 'Entregado') {
      setMachines(prev => prev.map(m => m.id === order.machineId ? { ...m, status: 'Libre' } : m));
    } else if (newStatus === 'Lavando') {
      setMachines(prev => prev.map(m => m.id === order.machineId ? { ...m, status: 'En uso' } : m));
    }
  };

  const addItem = (name: string, price: number) => {
    setItems([...items, { id: `i${Date.now()}`, name, price }]);
  };

  const removeItem = (id: string) => {
    setItems(items.filter(i => i.id !== id));
  };

  const updateItemPrice = (id: string, price: number) => {
    setItems(items.map(i => i.id === id ? { ...i, price } : i));
  };

  const addMachine = (name: string, type: MachineType) => {
    setMachines([...machines, { id: `m${Date.now()}`, name, type, status: 'Libre', cycles: 0 }]);
  };

  const removeMachine = (id: string) => {
    setMachines(machines.filter(m => m.id !== id));
  };

  const updateMachineStatus = (id: string, status: MachineStatus) => {
    setMachines(machines.map(m => m.id === id ? { ...m, status } : m));
  };

  // --- Derived Metrics ---

  const metrics = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const ordersToday = orders.filter(o => new Date(o.createdAt) >= today);
    const incomeToday = ordersToday.reduce((acc, curr) => acc + curr.total, 0);
    const itemsToday = ordersToday.reduce((acc, curr) => acc + curr.items.reduce((a, c) => a + c.quantity, 0), 0);
    const activeOrders = orders.filter(o => o.status !== 'Entregado').length;
    const machinesInUse = machines.filter(m => m.status === 'En uso').length;

    return { incomeToday, itemsToday, activeOrders, machinesInUse, totalMachines: machines.length };
  }, [orders, machines]);

  // --- Rendering Helpers ---

  const getStatusColor = (status: OrderStatus | MachineStatus) => {
    switch (status) {
      case 'Listo':
      case 'Entregado':
      case 'Libre': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Lavando':
      case 'En uso': return 'bg-sky-100 text-sky-700 border-sky-200';
      case 'Mantenimiento': return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'Recibido': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="flex h-screen bg-[#f8fafc]">
      {/* Sidebar */}
      <nav className="w-[200px] bg-sidebar border-r border-blue-900 flex flex-col text-white">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8 px-2">
            <div className="bg-secondary p-2 rounded-lg">
              <WashingMachine className="text-white w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold tracking-tight">LavaPro Admin</h1>
          </div>

          <div className="space-y-0.5">
            <SidebarItem 
              icon={<LayoutDashboard size={20} />} 
              label="Dashboard" 
              active={activeTab === 'Dashboard'} 
              onClick={() => setActiveTab('Dashboard')} 
            />
            <SidebarItem 
              icon={<ShoppingBag size={20} />} 
              label="Pedidos" 
              active={activeTab === 'Pedidos'} 
              onClick={() => setActiveTab('Pedidos')} 
            />
            <SidebarItem 
              icon={<WashingMachine size={20} />} 
              label="Máquinas" 
              active={activeTab === 'Máquinas'} 
              onClick={() => setActiveTab('Máquinas')} 
            />
            <SidebarItem 
              icon={<Users size={20} />} 
              label="Clientes" 
              active={activeTab === 'Clientes'} 
              onClick={() => setActiveTab('Clientes')} 
            />
            <SidebarItem 
              icon={<Settings size={20} />} 
              label="Administrador" 
              active={activeTab === 'Administrador'} 
              onClick={() => setActiveTab('Administrador')} 
            />
          </div>
        </div>

        <div className="mt-auto p-4 border-t border-blue-800">
          <p className="text-[10px] opacity-50 uppercase tracking-widest">v2.4.0 • 2023</p>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'Dashboard' && (
              <DashboardView metrics={metrics} orders={orders} customers={customers} />
            )}
            {activeTab === 'Pedidos' && (
              <OrdersView 
                orders={orders} 
                customers={customers} 
                machines={machines}
                updateStatus={updateOrderStatus} 
                onNewOrder={() => setIsOrderModalOpen(true)}
              />
            )}
            {activeTab === 'Máquinas' && (
              <MachinesView machines={machines} />
            )}
            {activeTab === 'Clientes' && (
              <CustomersView 
                customers={customers} 
                orders={orders}
                onNewCustomer={() => setIsCustomerModalOpen(true)}
              />
            )}
            {activeTab === 'Administrador' && (
              <AdminView 
                items={items} 
                machines={machines}
                onAddItem={addItem}
                onRemoveItem={removeItem}
                onUpdatePrice={updateItemPrice}
                onAddMachine={addMachine}
                onRemoveMachine={removeMachine}
                onUpdateMachineStatus={updateMachineStatus}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Modals */}
      {isOrderModalOpen && (
        <OrderModal 
          customers={customers} 
          machines={machines} 
          items={items} 
          onClose={() => setIsOrderModalOpen(false)}
          onSave={addOrder}
        />
      )}
      {isCustomerModalOpen && (
        <CustomerModal 
          onClose={() => setIsCustomerModalOpen(false)}
          onSave={addCustomer}
        />
      )}
    </div>
  );
}

// --- View Components ---

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
        active 
          ? 'bg-white/10 opacity-100' 
          : 'opacity-70 hover:bg-white/5 hover:opacity-100'
      }`}
    >
      <span className="w-5">{icon}</span>
      {label}
    </button>
  );
}

function DashboardView({ metrics, orders, customers }: { metrics: any, orders: Order[], customers: Customer[] }) {
  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Vista General</h2>
          <p className="text-sm text-slate-500">Hoy, 24 de Octubre</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          icon={<TrendingUp className="text-emerald-600" />} 
          label="Ingresos hoy" 
          value={`$${metrics.incomeToday.toLocaleString()}`} 
          trend="+12%" 
        />
        <MetricCard 
          icon={<Package className="text-blue-600" />} 
          label="Prendas lavadas" 
          value={metrics.itemsToday.toString()} 
          trend="+5%" 
        />
        <MetricCard 
          icon={<Clock className="text-amber-600" />} 
          label="Pedidos activos" 
          value={metrics.activeOrders.toString()} 
        />
        <MetricCard 
          icon={<WashingMachine className="text-slate-600" />} 
          label="Máquinas en uso" 
          value={`${metrics.machinesInUse}/${metrics.totalMachines}`} 
          progress={(metrics.machinesInUse / metrics.totalMachines) * 100}
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sleek">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-700">Últimos Pedidos</h3>
          <button className="text-secondary font-semibold text-sm hover:underline">
            Ver todos
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-slate-500 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Cliente</th>
                <th className="px-6 py-4">Prendas</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 italic-data-rows">
              {recentOrders.map(order => (
                <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-mono font-medium text-primary">{order.id}</td>
                  <td className="px-6 py-4 font-medium">{customers.find(c => c.id === order.customerId)?.name}</td>
                  <td className="px-6 py-4 text-slate-500">{order.items.reduce((a, c) => a + c.quantity, 0)} prendas</td>
                  <td className="px-6 py-4 font-mono font-semibold">${order.total}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function OrdersView({ orders, customers, machines, updateStatus, onNewOrder }: { orders: Order[], customers: Customer[], machines: Machine[], updateStatus: any, onNewOrder: () => void }) {
  const [filter, setFilter] = useState<OrderStatus | 'Todos'>('Todos');

  const filteredOrders = useMemo(() => {
    if (filter === 'Todos') return orders;
    return orders.filter(o => o.status === filter);
  }, [orders, filter]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Pedidos</h2>
          <p className="text-sm text-slate-500">Gestión de servicios activos.</p>
        </div>
        <button 
          onClick={onNewOrder}
          className="bg-secondary hover:bg-primary text-white font-bold py-2 px-6 rounded-lg shadow-sm transition-all flex items-center gap-2 transform active:scale-95"
        >
          <Plus size={18} /> Nuevo pedido
        </button>
      </div>

      <div className="flex gap-2">
        {['Todos', 'Recibido', 'Lavando', 'Listo', 'Entregado'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === f 
                ? 'bg-slate-900 text-white' 
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sleek">
        <table className="w-full text-sm text-left">
          <thead className="text-slate-500 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
            <tr>
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">Cliente</th>
              <th className="px-6 py-4">Cant.</th>
              <th className="px-6 py-4">Máquina</th>
              <th className="px-6 py-4">Total</th>
              <th className="px-6 py-4">Estado</th>
              <th className="px-6 py-4">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredOrders.map(order => (
              <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-mono font-medium text-blue-600">{order.id}</td>
                <td className="px-6 py-4 font-medium">{customers.find(c => c.id === order.customerId)?.name}</td>
                <td className="px-6 py-4 text-slate-500">{order.items.reduce((a, c) => a + c.quantity, 0)}</td>
                <td className="px-6 py-4 text-slate-500">{machines.find(m => m.id === order.machineId)?.name}</td>
                <td className="px-6 py-4 font-mono font-bold">${order.total}</td>
                <td className="px-6 py-4">
                  <StatusBadge status={order.status} />
                </td>
                <td className="px-6 py-4">
                  <select 
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className="bg-transparent border border-slate-200 rounded px-2 py-1 text-xs outline-none focus:border-blue-500"
                  >
                    <option value="Recibido">Recibido</option>
                    <option value="Lavando">Lavando</option>
                    <option value="Listo">Listo</option>
                    <option value="Entregado">Entregado</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MachinesView({ machines }: { machines: Machine[] }) {
  return (
    <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Estado de Máquinas</h2>
          <p className="text-sm text-slate-500">Supervisión en tiempo real de la capacidad instalada.</p>
        </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {machines.map(machine => (
          <MachineCard key={machine.id} machine={machine} />
        ))}
      </div>
    </div>
  );
}

function CustomersView({ customers, orders, onNewCustomer }: { customers: Customer[], orders: Order[], onNewCustomer: () => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Clientes</h2>
          <p className="text-sm text-slate-500">Directorio de clientes y su consumo.</p>
        </div>
        <button 
          onClick={onNewCustomer}
          className="bg-primary hover:bg-sidebar text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition-all flex items-center gap-2"
        >
          <Plus size={18} /> Nuevo cliente
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sleek">
        <table className="w-full text-sm text-left">
          <thead className="text-slate-500 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
            <tr>
              <th className="px-6 py-4">Nombre</th>
              <th className="px-6 py-4">Teléfono</th>
              <th className="px-6 py-4">Pedidos</th>
              <th className="px-6 py-4">Gasto Histórico</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {customers.map(customer => {
              const customerOrders = orders.filter(o => o.customerId === customer.id);
              const totalSpent = customerOrders.reduce((a, c) => a + c.total, 0);
              return (
                <tr key={customer.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-semibold">{customer.name}</td>
                  <td className="px-6 py-4 font-mono text-slate-500">{customer.phone}</td>
                  <td className="px-6 py-4">{customerOrders.length}</td>
                  <td className="px-6 py-4 font-mono font-bold text-emerald-600">${totalSpent}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminView({ 
  items, 
  machines, 
  onAddItem, 
  onRemoveItem, 
  onUpdatePrice, 
  onAddMachine, 
  onRemoveMachine, 
  onUpdateMachineStatus 
}: any) {
  const [newItem, setNewItem] = useState({ name: '', price: '' });
  const [newMachine, setNewMachine] = useState({ name: '', type: 'Lavadora' });

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItem.name && newItem.price) {
      onAddItem(newItem.name, Number(newItem.price));
      setNewItem({ name: '', price: '' });
    }
  };

  const handleAddMachine = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMachine.name) {
      onAddMachine(newMachine.name, newMachine.type);
      setNewMachine({ name: '', type: 'Lavadora' });
    }
  };

  return (
    <div className="space-y-12">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Administración</h2>
          <p className="text-sm text-slate-500">Configuración del sistema y servicios.</p>
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Precios Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={20} className="text-secondary" />
            <h3 className="text-lg font-bold text-slate-700">Catálogo de Precios</h3>
          </div>
          
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            {items.map((item: any) => (
              <div key={item.id} className="flex items-center gap-4 group">
                <input 
                  className="flex-1 bg-slate-50 border border-slate-100 rounded-lg px-4 py-2 text-sm font-medium focus:bg-white focus:border-blue-300 transition-all"
                  value={item.name}
                  readOnly
                />
                <div className="flex items-center bg-slate-50 border border-slate-100 rounded-lg px-2 group-focus-within:border-blue-300 transition-all">
                  <span className="text-slate-400 font-mono pl-2">$</span>
                  <input 
                    type="number"
                    className="w-20 bg-transparent px-2 py-2 text-sm font-mono font-bold outline-none"
                    value={item.price}
                    onChange={(e) => onUpdatePrice(item.id, Number(e.target.value))}
                  />
                </div>
                <button 
                  onClick={() => onRemoveItem(item.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}

            <form onSubmit={handleAddItem} className="pt-4 border-t border-slate-100 flex gap-4">
              <input 
                placeholder="Nueva prenda..."
                className="flex-1 border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:border-blue-500"
                value={newItem.name}
                onChange={e => setNewItem({...newItem, name: e.target.value})}
              />
              <input 
                type="number"
                placeholder="Precio"
                className="w-24 border border-slate-200 rounded-lg px-4 py-2 text-sm font-mono outline-none focus:border-blue-500"
                value={newItem.price}
                onChange={e => setNewItem({...newItem, price: e.target.value})}
              />
              <button className="bg-secondary text-white p-2 rounded-lg hover:bg-primary transition-colors">
                <Plus size={20} />
              </button>
            </form>
          </div>
        </section>

        {/* Máquinas Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 mb-4">
            <WashingMachine size={20} className="text-secondary" />
            <h3 className="text-lg font-bold text-slate-700">Gestión de Equipamiento</h3>
          </div>
          
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            {machines.map((machine: any) => (
              <div key={machine.id} className="flex items-center gap-4">
                <div className="flex-1">
                  <p className="text-sm font-bold">{machine.name}</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest">{machine.type}</p>
                </div>
                <select 
                  className={`text-xs px-2 py-1 rounded border font-medium outline-none ${
                    machine.status === 'Libre' ? 'border-emerald-200 text-emerald-700 bg-emerald-50' :
                    machine.status === 'En uso' ? 'border-blue-200 text-blue-700 bg-blue-50' :
                    'border-rose-200 text-rose-700 bg-rose-50'
                  }`}
                  value={machine.status}
                  onChange={(e) => onUpdateMachineStatus(machine.id, e.target.value)}
                >
                  <option value="Libre">Libre</option>
                  <option value="En uso">Ocupada</option>
                  <option value="Mantenimiento">Mantenimiento</option>
                </select>
                <button 
                  onClick={() => onRemoveMachine(machine.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}

            <form onSubmit={handleAddMachine} className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex gap-4">
                <input 
                  placeholder="Nombre de máquina (ej: Lavadora C)..."
                  className="flex-1 border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:border-blue-500"
                  value={newMachine.name}
                  onChange={e => setNewMachine({...newMachine, name: e.target.value})}
                />
                <select 
                  className="border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:border-blue-500"
                  value={newMachine.type}
                  onChange={e => setNewMachine({...newMachine, type: e.target.value as any})}
                >
                  <option value="Lavadora">Lavadora</option>
                  <option value="Secadora">Secadora</option>
                  <option value="Industrial">Industrial</option>
                </select>
                <button className="bg-slate-900 text-white p-2 rounded-lg hover:bg-slate-800 transition-colors">
                  <Plus size={20} />
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}

// --- UI Elements ---

function MetricCard({ icon, label, value, trend, progress }: any) {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sleek flex flex-col gap-1">
      <span className="text-[11px] text-slate-500 uppercase font-black tracking-wider">{label}</span>
      <div className="flex items-center justify-between">
        <span className="text-2xl font-bold text-slate-800">{value}</span>
        {icon}
      </div>
      {trend && (
        <span className="text-[10px] font-bold text-emerald-600 self-end mt-1">
          {trend}
        </span>
      )}
      {progress !== undefined && (
        <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className={`h-full ${progress > 80 ? 'bg-secondary' : 'bg-primary'}`}
          />
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const base = "px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-tight shadow-sm";
  switch (status) {
    case 'Listo':
    case 'Entregado':
    case 'Libre': return <span className={`${base} bg-[#dcfce7] text-[#166534]`}>{status}</span>;
    case 'Lavando':
    case 'En uso': return <span className={`${base} bg-[#dbeafe] text-[#1e40af]`}>{status}</span>;
    case 'Mantenimiento': return <span className={`${base} bg-[#fee2e2] text-[#991b1b]`}>Avería</span>;
    case 'Recibido': return <span className={`${base} bg-[#fef9c3] text-[#854d0e]`}>{status}</span>;
    default: return <span className={`${base} bg-slate-100 text-slate-700`}>{status}</span>;
  }
}

function MachineCard({ machine }: { machine: Machine, key?: string }) {
  const getProgress = (status: string) => {
    if (status === 'Libre') return 0;
    if (status === 'Mantenimiento') return 100;
    return 65; 
  };

  const getIcon = (type: MachineType) => {
    switch (type) {
      case 'Industrial': return <CircleDot size={20} className="text-slate-400" />;
      case 'Secadora': return <Clock size={20} className="text-slate-400" />;
      default: return <WashingMachine size={20} className="text-slate-400" />;
    }
  };

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sleek group hover:border-secondary transition-all">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full ${
            machine.status === 'Libre' ? 'bg-green-500' :
            machine.status === 'En uso' ? 'bg-blue-500 animate-pulse' :
            'bg-red-500'
          }`} />
          <div>
            <div className="text-sm font-bold text-slate-800">{machine.name}</div>
            <div className="text-[10px] text-slate-400 uppercase font-medium">{machine.type}</div>
          </div>
        </div>
        <StatusBadge status={machine.status} />
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-[11px] text-slate-400 mb-1">
          <span>Ciclos</span>
          <span className="font-bold">{machine.cycles}</span>
        </div>
        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${getProgress(machine.status)}%` }}
            className={`h-full ${
              machine.status === 'Libre' ? 'bg-slate-200' :
              machine.status === 'En uso' ? 'bg-secondary' :
              'bg-primary'
            }`}
          />
        </div>
      </div>
    </div>
  );
}

// --- Modals ---

function OrderModal({ customers, machines, items, onClose, onSave }: any) {
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [selectedMachineId, setSelectedMachineId] = useState('');
  const [selectedItems, setSelectedItems] = useState<OrderItem[]>([]);

  // Filter available machines
  const availableMachines = machines.filter((m: Machine) => m.status !== 'Mantenimiento');
  
  // Auto-select first available machine if none selected
  React.useEffect(() => {
    if (!selectedMachineId && availableMachines.length > 0) {
      setSelectedMachineId(availableMachines[0].id);
    }
  }, [availableMachines, selectedMachineId]);

  const toggleItem = (itemId: string) => {
    const existing = selectedItems.find(i => i.itemId === itemId);
    if (existing) {
      setSelectedItems(selectedItems.filter(i => i.itemId !== itemId));
    } else {
      setSelectedItems([...selectedItems, { itemId, quantity: 1 }]);
    }
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setSelectedItems(prev => prev.map(i => {
      if (i.itemId === itemId) {
        return { ...i, quantity: Math.max(1, i.quantity + delta) };
      }
      return i;
    }));
  };

  const total = useMemo(() => {
    return selectedItems.reduce((acc, curr) => {
      const item = items.find((i: any) => i.id === curr.itemId);
      return acc + (item?.price || 0) * curr.quantity;
    }, 0);
  }, [selectedItems, items]);

  const handleSave = () => {
    if (!selectedCustomerId || !selectedMachineId || selectedItems.length === 0) return;
    onSave(selectedCustomerId, selectedItems, selectedMachineId);
    onClose();
  };

  return (
    <ModalWrapper title="Crear Nuevo Pedido" onClose={onClose}>
      <div className="space-y-6">
        {/* Cliente */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cliente</label>
          <select 
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
            value={selectedCustomerId}
            onChange={e => setSelectedCustomerId(e.target.value)}
          >
            {customers.map((c: any) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Máquina */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Máquina Asignada</label>
          <select 
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
            value={selectedMachineId}
            onChange={e => setSelectedMachineId(e.target.value)}
          >
            {availableMachines.map((m: Machine) => (
              <option key={m.id} value={m.id}>{m.name} ({m.type} - {m.status})</option>
            ))}
          </select>
        </div>

        {/* Prendas */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Prendas</label>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 max-h-60 overflow-y-auto space-y-2">
            {items.map((item: LaundryItem) => {
              const isSelected = selectedItems.some(i => i.itemId === item.id);
              const orderItem = selectedItems.find(i => i.itemId === item.id);
              
              return (
                <div key={item.id} className="flex items-center gap-4 bg-white p-3 rounded-lg border border-slate-100">
                  <input 
                    type="checkbox" 
                    checked={isSelected}
                    onChange={() => toggleItem(item.id)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{item.name}</p>
                    <p className="text-xs text-slate-500 font-mono">${item.price}</p>
                  </div>
                  {isSelected && (
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateQuantity(item.id, -1)} className="w-6 h-6 flex items-center justify-center bg-slate-100 rounded hover:bg-slate-200 transition-colors">-</button>
                      <span className="w-8 text-center text-sm font-bold font-mono">{orderItem?.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, 1)} className="w-6 h-6 flex items-center justify-center bg-slate-100 rounded hover:bg-slate-200 transition-colors">+</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Total */}
        <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Estrellas</p>
            <p className="text-3xl font-mono font-black text-slate-900">${total}</p>
          </div>
          <button 
            disabled={selectedItems.length === 0}
            onClick={handleSave}
            className="bg-secondary hover:bg-primary disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-10 rounded-lg shadow-sm transition-all"
          >
            Confirmar Pedido
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}

function CustomerModal({ onClose, onSave }: any) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSave = () => {
    if (name && phone) {
      onSave(name, phone);
      onClose();
    }
  };

  return (
    <ModalWrapper title="Registrar Cliente" onClose={onClose}>
      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nombre Completo</label>
          <input 
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Ej: Roberto Pérez"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Teléfono / WhatsApp</label>
          <input 
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-blue-500 font-mono"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="Ej: 600-000-000"
          />
        </div>
        <button 
          onClick={handleSave}
          className="w-full bg-primary text-white font-bold py-3 rounded-lg shadow-sm transition-all"
        >
          Guardar Cliente
        </button>
      </div>
    </ModalWrapper>
  );
}

function ModalWrapper({ children, title, onClose }: { children: React.ReactNode, title: string, onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl"
      >
        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={24} />
          </button>
        </div>
        <div className="p-8">
          {children}
        </div>
      </motion.div>
    </div>
  );
}
