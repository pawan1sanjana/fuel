import React, { useEffect, useState, useMemo } from 'react';
import { 
  Package, Plus, Search, AlertTriangle, TrendingUp, TrendingDown, 
  Truck, Filter, Download, Upload, BarChart3, Bell, 
  ChevronRight, ArrowUpRight, ArrowDownRight, Edit, Trash2,
  Eye, EyeOff
} from 'lucide-react';
import { inventoryService, InventoryItem } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

interface StockAlert {
  id: string;
  itemName: string;
  currentStock: number;
  minStock: number;
  severity: 'critical' | 'warning' | 'info';
}

interface InventoryStats {
  totalItems: number;
  totalValue: number;
  lowStock: number;
  outOfStock: number;
  criticalItems: number;
  topSuppliers: { name: string; itemCount: number }[];
  monthlyUsage: { month: string; usage: number }[];
}

const Inventory: React.FC = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [stockAlerts, setStockAlerts] = useState<StockAlert[]>([]);
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [stats, setStats] = useState<InventoryStats | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const categories = useMemo(() => [
    { id: 'all', name: 'All Categories', icon: Package },
    { id: 'engine', name: 'Engine Parts', icon: Package },
    { id: 'tires', name: 'Tires & Wheels', icon: Package },
    { id: 'brakes', name: 'Brake System', icon: Package },
    { id: 'filters', name: 'Filters & Fluids', icon: Package },
    { id: 'electrical', name: 'Electrical', icon: Package },
    { id: 'body', name: 'Body Parts', icon: Package },
    { id: 'tools', name: 'Tools & Equipment', icon: Package },
  ], []);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await inventoryService.getAll();
        setItems(data as InventoryItem[]);
        
        // Calculate stats
        const totalItems = data.length;
        const totalValue = data.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
        const lowStock = data.filter(item => item.quantity <= item.minStock && item.quantity > 0).length;
        const outOfStock = data.filter(item => item.quantity === 0).length;
        const criticalItems = data.filter(item => item.quantity <= item.minStock * 0.5).length;
        
        // Top suppliers (mock data)
        const topSuppliers = [
          { name: 'AutoParts Direct', itemCount: 45 },
          { name: 'Fleet Supplies Co', itemCount: 32 },
          { name: 'Industrial Parts Inc', itemCount: 28 },
        ];
        
        // Monthly usage (mock data)
        const monthlyUsage = [
          { month: 'Jan', usage: 145 },
          { month: 'Feb', usage: 168 },
          { month: 'Mar', usage: 192 },
          { month: 'Apr', usage: 178 },
          { month: 'May', usage: 201 },
          { month: 'Jun', usage: 165 },
        ];
        
        setStats({
          totalItems,
          totalValue,
          lowStock,
          outOfStock,
          criticalItems,
          topSuppliers,
          monthlyUsage,
        });
        
        // Generate stock alerts
        const alerts: StockAlert[] = [];
        data.forEach(item => {
          if (item.quantity === 0) {
            alerts.push({
              id: item._id,
              itemName: item.partName,
              currentStock: item.quantity,
              minStock: item.minStock,
              severity: 'critical',
            });
          } else if (item.quantity <= item.minStock) {
            alerts.push({
              id: item._id,
              itemName: item.partName,
              currentStock: item.quantity,
              minStock: item.minStock,
              severity: 'warning',
            });
          }
        });
        setStockAlerts(alerts);
      } catch (error) {
        console.error('Failed to fetch inventory:', error);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const filteredItems = useMemo(() => {
    let filtered = items;
    
    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.partName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }
    
    if (showLowStockOnly) {
      filtered = filtered.filter(item => item.quantity <= item.minStock);
    }
    
    return filtered.sort((a, b) => {
      // Sort by stock status first, then by name
      const aStatus = a.quantity === 0 ? 0 : a.quantity <= a.minStock ? 1 : 2;
      const bStatus = b.quantity === 0 ? 0 : b.quantity <= b.minStock ? 1 : 2;
      if (aStatus !== bStatus) return aStatus - bStatus;
      return a.partName.localeCompare(b.partName);
    });
  }, [items, searchTerm, selectedCategory, showLowStockOnly]);

  const getStockStatusColor = (item: InventoryItem) => {
    if (item.quantity === 0) return 'text-red-500';
    if (item.quantity <= item.minStock) return 'text-amber-500';
    return 'text-green-500';
  };

  const getStockStatusBg = (item: InventoryItem) => {
    if (item.quantity === 0) return 'bg-red-100 dark:bg-red-900/20';
    if (item.quantity <= item.minStock) return 'bg-amber-100 dark:bg-amber-900/20';
    return 'bg-green-100 dark:bg-green-900/20';
  };

  const getStockPercentage = (item: InventoryItem) => {
    const percentage = (item.quantity / 30) * 100; // Assuming 30 is max stock level
    return Math.min(percentage, 100);
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Package className="w-8 h-8 text-blue-500" />
            Parts & Inventory
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm lg:text-base">
            Manage spare parts, tires, and maintenance supplies with real-time stock tracking
          </p>
        </div>
        

<div className="flex flex-wrap items-center gap-2 justify-end w-full">
  {isAdmin && (
    <button className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition text-xs font-medium">
      <Plus className="w-3 h-3" />
      Add
    </button>
  )}

  <button className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition text-xs font-medium">
    <Upload className="w-3 h-3" />
    Import
  </button>

  <button className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition text-xs font-medium">
    <Download className="w-3 h-3" />
    Export
  </button>

  <button
    onClick={() => setShowAdvanced(!showAdvanced)}
    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition text-xs font-medium ${
      showAdvanced
        ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
    }`}
  >
    <BarChart3 className="w-3 h-3" />
    {showAdvanced ? 'Hide' : 'Analyse'}
  </button>
</div>





        <div className="flex flex-wrap gap-3">
          {isAdmin && (
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all hover:scale-105 shadow-lg shadow-blue-500/20">
              <Plus className="w-4 h-4" />
              Add Item
            </button>
          )}



        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-4 rounded-xl text-white shadow-lg">
            <div className="flex items-center justify-between">
              <Package className="w-8 h-8 opacity-80" />
              <span className="text-2xl font-bold">{stats.totalItems}</span>
            </div>
            <p className="text-blue-100 text-sm font-medium">Total Items</p>
          </div>
          
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-4 rounded-xl text-white shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold">${stats.totalValue.toLocaleString()}</span>
            </div>
            <p className="text-emerald-100 text-sm font-medium">Total Value</p>
          </div>
          
          <div className="bg-gradient-to-br from-amber-500 to-amber-600 p-4 rounded-xl text-white shadow-lg">
            <div className="flex items-center justify-between">
              <AlertTriangle className="w-8 h-8 opacity-80" />
              <span className="text-2xl font-bold">{stats.lowStock}</span>
            </div>
            <p className="text-amber-100 text-sm font-medium">Low Stock</p>
          </div>
          
          <div className="bg-gradient-to-br from-red-500 to-red-600 p-4 rounded-xl text-white shadow-lg">
            <div className="flex items-center justify-between">
              <TrendingDown className="w-8 h-8 opacity-80" />
              <span className="text-2xl font-bold">{stats.outOfStock}</span>
            </div>
            <p className="text-red-100 text-sm font-medium">Out of Stock</p>
          </div>
          
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-4 rounded-xl text-white shadow-lg">
            <div className="flex items-center justify-between">
              <Bell className="w-8 h-8 opacity-80" />
              <span className="text-2xl font-bold">{stats.criticalItems}</span>
            </div>
            <p className="text-purple-100 text-sm font-medium">Critical Items</p>
          </div>
          
          <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 p-4 rounded-xl text-white shadow-lg">
            <div className="flex items-center justify-between">
              <Truck className="w-8 h-8 opacity-80" />
              <span className="text-2xl font-bold">{stats.topSuppliers.length}</span>
            </div>
            <p className="text-indigo-100 text-sm font-medium">Suppliers</p>
          </div>
        </div>
      )}

      {/* Advanced Analytics Section */}
      {showAdvanced && stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Top Suppliers */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5 text-blue-500" />
              Top Suppliers
            </h3>
            <div className="space-y-3">
              {stats.topSuppliers.map((supplier, index) => (
                <div key={supplier.name} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                      <span className="text-blue-600 dark:text-blue-400 font-bold text-sm">{index + 1}</span>
                    </div>
                    <span className="font-medium text-slate-700 dark:text-slate-200">{supplier.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 dark:text-slate-400 text-sm">{supplier.itemCount} items</span>
                    <div className="w-20 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${(supplier.itemCount / 50) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Usage Trend */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              Monthly Usage Trend
            </h3>
            <div className="space-y-3">
              {stats.monthlyUsage.map((month, index) => (
                <div key={month.month} className="flex items-center gap-3">
                  <span className="text-sm text-slate-500 dark:text-slate-400 w-12">{month.month}</span>
                  <div className="flex-1 h-8 bg-slate-200 dark:bg-slate-700 rounded-lg overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all ${
                        month.usage > 180 ? 'bg-green-500' : month.usage > 150 ? 'bg-blue-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${(month.usage / 250) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{month.usage}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Filters and Search */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 p-4 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search parts by name, SKU, or category..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select 
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Low Stock Toggle */}
          <button
            onClick={() => setShowLowStockOnly(!showLowStockOnly)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              showLowStockOnly 
                ? 'bg-amber-500 text-white hover:bg-amber-600 shadow-md shadow-amber-500/20' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            {showLowStockOnly ? 'Showing Low Stock Only' : 'Show Low Stock Items'}
            {showLowStockOnly && (
              <span className="ml-2 px-2 bg-white dark:bg-slate-900 rounded-full text-amber-600 text-xs font-bold">
                {stockAlerts.length}
              </span>
            )}
          </button>
        </div>

        {/* Stock Alerts */}
        {stockAlerts.length > 0 && (
          <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                  {stockAlerts.filter(a => a.severity === 'critical').length} critical and {stockAlerts.filter(a => a.severity === 'warning').length} warning items need attention
                </p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {stockAlerts.slice(0, 3).map(alert => (
                    <span key={alert.id} className="text-xs bg-white dark:bg-slate-900 px-2 py-1 rounded text-amber-700 dark:text-amber-300">
                      {alert.itemName}
                    </span>
                  ))}
                  {stockAlerts.length > 3 && (
                    <span className="text-xs text-amber-600 dark:text-amber-400">
                      +{stockAlerts.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Inventory Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-900/50 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Part Details</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Stock Status</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Location</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Supplier</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Unit Price</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-200 text-right">Total Value</th>
                {isAdmin && <th className="px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-200 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {loading ? (
                <tr><td colSpan={isAdmin ? 7 : 6} className="px-6 py-8 text-center text-slate-500">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    Loading inventory data...
                  </div>
                </td></tr>
              ) : filteredItems.length === 0 ? (
                <tr><td colSpan={isAdmin ? 7 : 6} className="px-6 py-8 text-center text-slate-500">
                  No items found matching your criteria
                </td></tr>
              ) : filteredItems.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 ${getStockStatusBg(item)} rounded-lg`}>
                          <Package className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-slate-900 dark:text-white">{item.partName}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">SKU: {item.sku}</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500">
                          Category: {categories.find(c => c.id === item.category)?.name || item.category}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className={`text-sm font-medium ${getStockStatusColor(item)}`}>
                          {item.quantity} units
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                          Min: {item.minStock}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all ${
                              item.quantity === 0 ? 'bg-red-500' : 
                              item.quantity <= item.minStock ? 'bg-amber-500' : 
                              'bg-green-500'
                            }`}
                            style={{ width: `${getStockPercentage(item)}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {getStockPercentage(item).toFixed(0)}%
                        </span>
                      </div>
                      {item.quantity <= item.minStock && item.quantity > 0 && (
                        <div className="flex items-center gap-1 mt-1">
                          <AlertTriangle className="w-3 h-3 text-amber-500" />
                          <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                            Order Soon
                          </span>
                        </div>
                      )}
                      {item.quantity === 0 && (
                        <div className="flex items-center gap-1 mt-1">
                          <TrendingDown className="w-3 h-3 text-red-500" />
                          <span className="text-xs text-red-600 dark:text-red-400 font-medium">
                            Out of Stock
                          </span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        <Eye className="w-3 h-3 inline mr-1" />
                        Warehouse A - Shelf 12
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        <Package className="w-3 h-3 inline mr-1" />
                        Bin 3
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                        {item.supplier || 'AutoParts Direct'}
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        Lead time: 2-3 days
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-slate-900 dark:text-white">
                      ${item.unitPrice.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      ${(item.quantity * item.unitPrice).toFixed(2)}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full text-slate-400 transition-colors" title="Edit">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-full text-slate-400 transition-colors" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Inventory;