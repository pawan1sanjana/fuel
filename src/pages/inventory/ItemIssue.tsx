import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Package, ArrowLeft, User, Calendar, Search, Plus, Minus, Save, AlertCircle } from 'lucide-react';

interface IssueItem {
  partId: string;
  partName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  availableStock: number;
}

export function ItemIssue() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    issueDate: new Date().toISOString().split('T')[0],
    issuedTo: '',
    vehicleId: '',
    department: '',
    purpose: '',
    notes: '',
  });

  const [selectedItems, setSelectedItems] = useState<IssueItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  // Mock inventory data
  const availableParts = [
    { partId: '1', partName: 'Brake Pads', sku: 'BP-2024', availableStock: 12, unitPrice: 45 },
    { partId: '2', partName: 'Oil Filter', sku: 'OF-Toyota', availableStock: 24, unitPrice: 15 },
    { partId: '3', partName: 'Wiper Blades', sku: 'WB-Uni', availableStock: 8, unitPrice: 20 },
    { partId: '4', partName: 'Air Filter', sku: 'AF-2024', availableStock: 15, unitPrice: 25 },
    { partId: '5', partName: 'Spark Plugs', sku: 'SP-NGK', availableStock: 30, unitPrice: 8 },
  ];

  const filteredParts = availableParts.filter(part =>
    part.partName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    part.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddItem = (part: typeof availableParts[0]) => {
    const existingItem = selectedItems.find(item => item.partId === part.partId);
    if (existingItem) {
      if (existingItem.quantity < part.availableStock) {
        setSelectedItems(items =>
          items.map(item =>
            item.partId === part.partId
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        );
      }
    } else {
      setSelectedItems([...selectedItems, {
        ...part,
        quantity: 1
      }]);
    }
    setShowSearch(false);
    setSearchTerm('');
  };

  const updateQuantity = (partId: string, delta: number) => {
    setSelectedItems(items =>
      items.map(item => {
        if (item.partId === partId) {
          const newQuantity = item.quantity + delta;
          if (newQuantity <= 0) return item;
          if (newQuantity > item.availableStock) return item;
          return { ...item, quantity: newQuantity };
        }
        return item;
      }).filter(item => item.quantity > 0)
    );
  };

  const removeItem = (partId: string) => {
    setSelectedItems(items => items.filter(item => item.partId !== partId));
  };

  const getTotalCost = () => {
    return selectedItems.reduce((total, item) => total + (item.quantity * item.unitPrice), 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      alert('Please add at least one item to issue');
      return;
    }
    // Here you would normally send the data to your backend
    alert('Items issued successfully!');
    navigate('/inventory');
  };

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <div className="mb-4 rounded-full bg-red-100 dark:bg-red-900/30 p-4">
          <AlertCircle className="h-12 w-12 text-red-600 dark:text-red-400" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Access Denied</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">You do not have permission to issue inventory items.</p>
        <Link to="/inventory" className="mt-6 font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700">
          Go back to inventory
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/inventory" className="rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Issue Inventory Items</h1>
          <p className="text-slate-500 dark:text-slate-400">Record item issuance from inventory</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Issue Details */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Issue Details</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Issue Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="date"
                  required
                  value={formData.issueDate}
                  onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Issued To (Employee)
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="John Smith"
                  value={formData.issuedTo}
                  onChange={(e) => setFormData({ ...formData, issuedTo: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Vehicle / Equipment
              </label>
              <select
                required
                value={formData.vehicleId}
                onChange={(e) => setFormData({ ...formData, vehicleId: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
              >
                <option value="">Select Vehicle</option>
                <option value="1">2022 Toyota Camry (ABC-1234)</option>
                <option value="2">2021 Ford F-150 (TRK-9876)</option>
                <option value="3">2023 Tesla Model 3 (EV-5555)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Department
              </label>
              <select
                required
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
              >
                <option value="">Select Department</option>
                <option value="maintenance">Maintenance</option>
                <option value="operations">Operations</option>
                <option value="logistics">Logistics</option>
                <option value="safety">Safety</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Purpose / Reason
              </label>
              <input
                type="text"
                required
                placeholder="Scheduled maintenance for vehicle"
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Additional Notes
              </label>
              <textarea
                rows={3}
                placeholder="Any additional information..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Item Selection */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Items to Issue</h3>
            <button
              type="button"
              onClick={() => setShowSearch(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Item
            </button>
          </div>

          {/* Search Modal */}
          {showSearch && (
            <div className="mb-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700">
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Search parts by name or SKU..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => {setShowSearch(false); setSearchTerm('');}}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              </div>
              <div className="max-h-48 overflow-y-auto space-y-2">
                {filteredParts.map(part => (
                  <button
                    key={part.partId}
                    type="button"
                    onClick={() => handleAddItem(part)}
                    className="w-full flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors text-left"
                  >
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">{part.partName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">SKU: {part.sku} • Stock: {part.availableStock}</p>
                    </div>
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">${part.unitPrice}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Selected Items */}
          {selectedItems.length === 0 ? (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400">
              <Package className="w-12 h-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
              <p>No items selected for issuance</p>
              <p className="text-sm mt-1">Click "Add Item" to start</p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedItems.map(item => (
                <div key={item.partId} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-white dark:bg-slate-800 rounded-lg">
                      <Package className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">{item.partName}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">SKU: {item.sku} • ${item.unitPrice} each</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.partId, -1)}
                        className="p-1 rounded bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-12 text-center font-semibold dark:text-white">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.partId, 1)}
                        disabled={item.quantity >= item.availableStock}
                        className="p-1 rounded bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 disabled:opacity-50"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-slate-900 dark:text-white">${(item.quantity * item.unitPrice).toFixed(2)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.partId)}
                      className="text-red-500 hover:text-red-600 ml-2"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}

              {/* Total */}
              <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-slate-900 dark:text-white">Total Value:</span>
                  <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">${getTotalCost().toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Link
            to="/inventory"
            className="px-6 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 dark:text-white transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={selectedItems.length === 0}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4" />
            Issue Items
          </button>
        </div>
      </form>
    </div>
  );
}