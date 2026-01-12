import React, { useState, useEffect } from 'react';
import { 
  Wrench, 
  Plus, 
  Search, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Filter,
  DollarSign,
  FileText,
  Printer,
  ChevronDown,
  ClipboardList,
  Box,
  Trash2
} from 'lucide-react';
import { maintenanceService, MaintenanceTask, vehicleService, Vehicle, inventoryService, InventoryItem } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from '../components/PageLoader';

export const Maintenance: React.FC = () => {
  const { isAdmin } = useAuth();
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');

  const [formData, setFormData] = useState({
    vehicleId: '',
    serviceType: 'Routine' as MaintenanceTask['serviceType'],
    description: '',
    provider: '',
    date: new Date().toISOString().split('T')[0],
    nextServiceDate: '',
    odometer: 0,
    costs: { parts: 0, labor: 0, other: 0 },
    status: 'Pending' as MaintenanceTask['status'],
    partsUsed: [] as { partId: string; partName: string; quantity: number; unitPrice: number; }[],
    checklist: [
      { id: '1', task: 'Engine Oil Check', completed: false },
      { id: '2', task: 'Brake Pad Inspection', completed: false },
      { id: '3', task: 'Tyre Pressure & Tread', completed: false },
      { id: '4', task: 'Battery Voltage Test', completed: false },
      { id: '5', task: 'Coolant Level Check', completed: false }
    ]
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [allTasks, allVehicles, allInventory] = await Promise.all([
        maintenanceService.getAll(),
        vehicleService.getAll(),
        inventoryService.getAll()
      ]);
      setTasks(allTasks);
      setVehicles(allVehicles);
      setInventory(allInventory);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPart = (partId: string) => {
    const part = inventory.find(p => p._id === partId);
    if (!part) return;

    const existing = formData.partsUsed.find(p => p.partId === partId);
    if (existing) {
      setFormData({
        ...formData,
        partsUsed: formData.partsUsed.map(p => p.partId === partId ? { ...p, quantity: p.quantity + 1 } : p)
      });
    } else {
      setFormData({
        ...formData,
        partsUsed: [...formData.partsUsed, { partId: part._id, partName: part.partName, quantity: 1, unitPrice: part.unitPrice }]
      });
    }
  };

  const calculateTotalPartsCost = () => {
    return formData.partsUsed.reduce((sum, p) => sum + (p.quantity * p.unitPrice), 0);
  };

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      costs: { ...prev.costs, parts: calculateTotalPartsCost() }
    }));
  }, [formData.partsUsed]);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const vehicle = vehicles.find(v => v._id === formData.vehicleId);
    if (!vehicle) return;

    await maintenanceService.add({
      ...formData,
      vehiclePlate: vehicle.licensePlate
    });
    setShowAddModal(false);
    loadData();
  };

  const handleUpdateStatus = async (id: string, newStatus: MaintenanceTask['status']) => {
    await maintenanceService.updateStatus(id, newStatus);
    loadData();
  };

  const toggleChecklist = (id: string) => {
    setFormData({
      ...formData,
      checklist: formData.checklist.map(item => item.id === id ? { ...item, completed: !item.completed } : item)
    });
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.vehiclePlate.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         task.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const generateReport = (vId: string) => {
    const vehicle = vehicles.find(v => v._id === vId);
    const vehicleTasks = tasks.filter(t => t.vehicleId === vId);
    const totalSpent = vehicleTasks.reduce((sum, t) => sum + t.totalCost, 0);

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Maintenance Report - ${vehicle?.licensePlate}</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 40px; color: #1e293b; }
              table { width: 100%; border-collapse: collapse; margin-top: 24px; }
              th, td { border: 1px solid #e2e8f0; padding: 12px; text-align: left; }
              th { background-color: #f8fafc; font-weight: 600; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; }
              .header { display: flex; justify-content: space-between; border-bottom: 2px solid #3b82f6; padding-bottom: 20px; margin-bottom: 30px; }
              .logo { font-size: 24px; font-weight: bold; color: #3b82f6; }
              .title { font-size: 20px; font-weight: 600; text-align: right; }
              .summary { margin-top: 40px; padding: 24px; background: #f1f5f9; border-radius: 12px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
              .stat { display: flex; flex-direction: column; }
              .stat-label { font-size: 12px; color: #64748b; text-transform: uppercase; margin-bottom: 4px; }
              .stat-value { font-size: 18px; font-weight: bold; }
              .timeline { margin-top: 40px; }
              .timeline-item { border-left: 2px solid #e2e8f0; padding-left: 20px; position: relative; padding-bottom: 20px; }
              .timeline-item::before { content: ''; width: 12px; height: 12px; background: #3b82f6; border-radius: 50%; position: absolute; left: -7px; top: 0; }
              @media print { .no-print { display: none; } }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="logo">FleetManager Pro</div>
              <div class="title">Maintenance Life-cycle Report</div>
            </div>
            
            <div style="margin-bottom: 30px;">
              <h2 style="margin: 0;">${vehicle?.make} ${vehicle?.model}</h2>
              <p style="color: #64748b; margin: 4px 0;">License Plate: <strong>${vehicle?.licensePlate}</strong> | VIN: ${vehicle?.vin}</p>
              <p style="color: #64748b; margin: 0;">Report Period: Since Inception | Generated: ${new Date().toLocaleDateString()}</p>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Service Type</th>
                  <th>Description</th>
                  <th>Odometer</th>
                  <th>Cost (LKR)</th>
                </tr>
              </thead>
              <tbody>
                ${vehicleTasks.map(t => `
                  <tr>
                    <td>${t.date}</td>
                    <td>${t.serviceType}</td>
                    <td>${t.description}</td>
                    <td>${t.odometer.toLocaleString()} km</td>
                    <td>${t.totalCost.toLocaleString()}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>

            <div class="summary">
              <div class="stat">
                <span class="stat-label">Total Events</span>
                <span class="stat-value">${vehicleTasks.length} Services</span>
              </div>
              <div class="stat">
                <span class="stat-label">Max Single Repair</span>
                <span class="stat-value">Rs. ${Math.max(...vehicleTasks.map(t => t.totalCost), 0).toLocaleString()}</span>
              </div>
              <div class="stat">
                <span class="stat-label">Total Cumulative Cost</span>
                <span class="stat-value" style="color: #2563eb;">Rs. ${totalSpent.toLocaleString()}</span>
              </div>
            </div>

            <div class="timeline">
              <h3>Maintenance Journey Timeline</h3>
              ${vehicleTasks.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(t => `
                <div class="timeline-item">
                  <div style="font-weight: bold;">${t.date} - ${t.serviceType}</div>
                  <div style="font-size: 13px; color: #64748b;">${t.description} @ ${t.odometer.toLocaleString()} km</div>
                  <div style="font-size: 12px; color: #3b82f6; margin-top: 4px;">Cost: Rs. ${t.totalCost.toLocaleString()}</div>
                </div>
              `).join('')}
            </div>

            <div style="margin-top: 50px; text-align: center; color: #94a3b8; font-size: 12px;">
              This is a computer-generated report from FleetManager Pro ERP.
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      setTimeout(() => printWindow.print(), 500);
    }
    setShowReportModal(false);
  };

  if (loading) return <PageLoader isVisible={true} />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Advanced Maintenance & Work Orders</h1>
          <p className="text-slate-500 dark:text-slate-400">Integrated vehicle lifecycle, parts management, and reporting.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowReportModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-all font-medium shadow-sm"
          >
            <Printer className="w-4 h-4" />
            Generate Report
          </button>
          {isAdmin && (
            <button 
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all font-medium shadow-lg shadow-blue-500/25"
            >
              <Plus className="w-4 h-4" />
              New Work Order
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Active Work Orders', value: tasks.filter(t => t.status !== 'Completed').length, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10' },
          { label: 'Completed (YTD)', value: tasks.filter(t => t.status === 'Completed').length, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Total Maintenance Spend', value: `Rs. ${tasks.reduce((sum, t) => sum + t.totalCost, 0).toLocaleString()}`, icon: DollarSign, color: 'text-blue-500', bg: 'bg-blue-500/10' },
          { label: 'Inventory Parts In-Use', value: tasks.reduce((sum, t) => sum + (t.partsUsed?.length || 0), 0), icon: Box, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{stat.label}</p>
                <p className={`text-xl font-bold mt-1 dark:text-white`}>{stat.value}</p>
              </div>
              <div className={`p-2 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by vehicle or description..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm"
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter className="w-4 h-4 text-slate-400" />
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Vehicle & Date</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Service Details</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Costs</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                    No maintenance records found.
                  </td>
                </tr>
              ) : filteredTasks.map((task) => (
                <tr key={task.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900 dark:text-white">{task.vehiclePlate}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <Calendar className="w-3 h-3" />
                      {task.date}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${
                        task.serviceType === 'Routine' ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' :
                        task.serviceType === 'Breakdown' ? 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400' :
                        'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                      }`}>
                        {task.serviceType}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 line-clamp-1">{task.description}</p>
                    <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                      <Wrench className="w-3 h-3" />
                      {task.provider}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900 dark:text-white">Rs. {task.totalCost.toLocaleString()}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Parts: {task.costs.parts.toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <select 
                        disabled={!isAdmin}
                        value={task.status}
                        onChange={(e) => handleUpdateStatus(task.id, e.target.value as any)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${
                          task.status === 'Completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' :
                          task.status === 'In Progress' ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' :
                          'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'
                        }`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => { setSelectedVehicleId(task.vehicleId); setShowReportModal(true); }}
                      className="p-2 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      title="View Full Report"
                    >
                      <FileText className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Work Order Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center sticky top-0 bg-white dark:bg-slate-800 z-10">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Create New Work Order</h2>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl">
                <Plus className="w-6 h-6 rotate-45 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleAddTask} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Vehicle Selection</label>
                      <select 
                        required
                        value={formData.vehicleId}
                        onChange={(e) => setFormData({...formData, vehicleId: e.target.value})}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white"
                      >
                        <option value="">Select a vehicle...</option>
                        {vehicles.map(v => (
                          <option key={v._id} value={v._id}>{v.licensePlate} - {v.make} {v.model}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Service Type</label>
                      <select 
                        value={formData.serviceType}
                        onChange={(e) => setFormData({...formData, serviceType: e.target.value as any})}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white"
                      >
                        <option value="Routine">Routine Service</option>
                        <option value="Repair">General Repair</option>
                        <option value="Breakdown">Breakdown</option>
                        <option value="Tyre">Tyre Related</option>
                        <option value="Battery">Battery Related</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Description of Work</label>
                    <textarea 
                      required
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white min-h-[80px]"
                      placeholder="Detail the tasks performed..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Service Provider / Garage</label>
                      <input 
                        type="text"
                        required
                        value={formData.provider}
                        onChange={(e) => setFormData({...formData, provider: e.target.value})}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white"
                        placeholder="e.g. Toyota Lanka, AutoMiraj"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Current Odometer (KM)</label>
                      <input 
                        type="number"
                        required
                        value={formData.odometer}
                        onChange={(e) => setFormData({...formData, odometer: parseInt(e.target.value)})}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl space-y-4 border border-slate-200 dark:border-slate-700">
                    <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm">
                      <ClipboardList className="w-4 h-4 text-blue-500" />
                      Maintenance Checklist
                    </h3>
                    <div className="grid grid-cols-1 gap-2">
                      {formData.checklist.map(item => (
                        <label key={item.id} className="flex items-center gap-3 p-2 hover:bg-white dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors group">
                          <input 
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => toggleChecklist(item.id)}
                            className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                          />
                          <span className={`text-sm ${item.completed ? 'text-slate-400 line-through' : 'text-slate-700 dark:text-slate-300'}`}>
                            {item.task}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl space-y-4 border border-slate-200 dark:border-slate-700">
                    <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm">
                      <Box className="w-4 h-4 text-indigo-500" />
                      Inventory Spare Parts
                    </h3>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-500">Select Part to Add</label>
                      <select 
                        onChange={(e) => { if (e.target.value) handleAddPart(e.target.value); e.target.value = ''; }}
                        className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                      >
                        <option value="">Choose part from inventory...</option>
                        {inventory.map(p => (
                          <option key={p._id} value={p._id}>{p.partName} (Stock: {p.quantity})</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2 mt-4 max-h-[150px] overflow-y-auto">
                      {formData.partsUsed.length === 0 ? (
                        <p className="text-xs text-slate-500 italic text-center py-4">No parts added to this work order yet.</p>
                      ) : (
                        formData.partsUsed.map(p => (
                          <div key={p.partId} className="flex items-center justify-between p-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700">
                            <div>
                              <div className="text-xs font-bold dark:text-white">{p.partName}</div>
                              <div className="text-[10px] text-slate-500">Qty: {p.quantity} x Rs. {p.unitPrice.toLocaleString()}</div>
                            </div>
                            <button 
                              type="button"
                              onClick={() => setFormData({...formData, partsUsed: formData.partsUsed.filter(item => item.partId !== p.partId)})}
                              className="p-1.5 text-slate-400 hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-500/5 p-4 rounded-2xl space-y-4 border border-blue-100 dark:border-blue-500/10">
                    <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm">
                      <DollarSign className="w-4 h-4 text-blue-500" />
                      Cost Summary (LKR)
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Parts Total</label>
                        <span className="text-sm font-bold text-slate-900 dark:text-white">Rs. {formData.costs.parts.toLocaleString()}</span>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Labor Cost</label>
                        <input 
                          type="number"
                          value={formData.costs.labor}
                          onChange={(e) => setFormData({...formData, costs: {...formData.costs, labor: parseInt(e.target.value) || 0}})}
                          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:text-white font-bold"
                          placeholder="0"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Other Fees</label>
                        <input 
                          type="number"
                          value={formData.costs.other}
                          onChange={(e) => setFormData({...formData, costs: {...formData.costs, other: parseInt(e.target.value) || 0}})}
                          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:text-white font-bold"
                          placeholder="0"
                        />
                      </div>
                      <div className="pt-3 border-t border-blue-100 dark:border-blue-500/10 flex justify-between items-center">
                        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">Total Estimated</span>
                        <span className="text-lg font-black text-blue-600">Rs. {(formData.costs.parts + formData.costs.labor + formData.costs.other).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4 sticky bottom-0 bg-white dark:bg-slate-800 py-4 border-t border-slate-100 dark:border-slate-700">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-6 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all font-bold"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all font-bold shadow-lg shadow-blue-500/25"
                >
                  Create Work Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vehicle Selection for Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-md shadow-2xl p-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Maintenance Lifecycle Report</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Select a vehicle to generate a comprehensive maintenance history report.</p>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Choose Vehicle</label>
                <div className="relative">
                  <select 
                    value={selectedVehicleId}
                    onChange={(e) => setSelectedVehicleId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 appearance-none focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white"
                  >
                    <option value="">Select a vehicle...</option>
                    {vehicles.map(v => (
                      <option key={v._id} value={v._id}>{v.licensePlate} - {v.make}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => setShowReportModal(false)}
                  className="flex-1 px-6 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button 
                  disabled={!selectedVehicleId}
                  onClick={() => generateReport(selectedVehicleId)}
                  className="flex-1 px-6 py-3 bg-blue-600 disabled:bg-slate-300 text-white rounded-xl font-bold shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2"
                >
                  <Printer className="w-4 h-4" />
                  Print Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
