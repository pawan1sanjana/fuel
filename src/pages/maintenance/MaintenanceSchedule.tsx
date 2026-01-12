import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Filter,
  Wrench,
  ChevronRight,
  TrendingUp,
  RotateCcw
} from 'lucide-react';
import { maintenanceService, MaintenanceSchedule, vehicleService, Vehicle } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from '../../components/PageLoader';

export const MaintenanceSchedulePage: React.FC = () => {
  const { isAdmin } = useAuth();
  const [schedules, setSchedules] = useState<MaintenanceSchedule[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    vehicleId: '',
    serviceName: 'Oil Change',
    intervalKm: 5000,
    intervalMonths: 6,
    lastServiceKm: 0,
    lastServiceDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [allSchedules, allVehicles] = await Promise.all([
        maintenanceService.getSchedules(),
        vehicleService.getAll()
      ]);
      setSchedules(allSchedules);
      setVehicles(allVehicles);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    await maintenanceService.addSchedule(formData);
    setShowAddModal(false);
    loadData();
  };

  const getVehiclePlate = (vId: string) => {
    return vehicles.find(v => v._id === vId)?.licensePlate || 'Unknown';
  };

  if (loading) return <PageLoader isVisible={true} />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Preventive Maintenance Scheduler</h1>
          <p className="text-slate-500 dark:text-slate-400">Set up recurring service intervals based on time and mileage.</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all font-medium shadow-lg shadow-blue-500/25"
          >
            <Plus className="w-4 h-4" />
            Add Schedule
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Clock className="w-24 h-24 text-blue-600" />
          </div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Upcoming Tasks</h3>
          <p className="text-3xl font-black text-slate-900 dark:text-white">
            {schedules.filter(s => s.status === 'Upcoming').length}
          </p>
          <div className="mt-4 flex items-center gap-2 text-blue-600 text-xs font-bold">
            <TrendingUp className="w-4 h-4" />
            Next 30 Days
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <AlertTriangle className="w-24 h-24 text-amber-600" />
          </div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Overdue</h3>
          <p className="text-3xl font-black text-slate-900 dark:text-white">
            {schedules.filter(s => s.status === 'Overdue').length}
          </p>
          <div className="mt-4 flex items-center gap-2 text-amber-600 text-xs font-bold">
            <AlertTriangle className="w-4 h-4" />
            Requires Action
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <CheckCircle2 className="w-24 h-24 text-emerald-600" />
          </div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Compliance</h3>
          <p className="text-3xl font-black text-slate-900 dark:text-white">92%</p>
          <div className="mt-4 flex items-center gap-2 text-emerald-600 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4" />
            Operational Ready
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by vehicle or service..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm dark:text-white"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm outline-none dark:text-white">
              <option>All Status</option>
              <option>Upcoming</option>
              <option>Overdue</option>
              <option>Due Soon</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
          {schedules.length === 0 ? (
            <div className="col-span-full py-20 text-center text-slate-500">
              <RotateCcw className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>No maintenance schedules defined yet.</p>
            </div>
          ) : schedules.map(schedule => (
            <div key={schedule.id} className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-5 border border-slate-100 dark:border-slate-700 hover:border-blue-500 transition-all group">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                  <Wrench className="w-6 h-6 text-blue-600" />
                </div>
                <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  schedule.status === 'Overdue' ? 'bg-red-100 text-red-700' :
                  schedule.status === 'Due Soon' ? 'bg-amber-100 text-amber-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {schedule.status}
                </div>
              </div>
              
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">{schedule.serviceName}</h3>
              <p className="text-sm text-slate-500 font-medium flex items-center gap-2 mb-4">
                {getVehiclePlate(schedule.vehicleId)}
                <ChevronRight className="w-3 h-3" />
                Next: {schedule.nextDueKm?.toLocaleString()} KM
              </p>

              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Interval</span>
                  <span className="font-bold dark:text-white">{schedule.intervalKm?.toLocaleString()} KM / {schedule.intervalMonths} Months</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Last Service</span>
                  <span className="font-bold dark:text-white">{schedule.lastServiceDate}</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div className="bg-blue-600 h-full rounded-full w-3/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Schedule Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-lg shadow-2xl">
            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">New Service Schedule</h2>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl">
                <Plus className="w-6 h-6 rotate-45 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleAddSchedule} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Vehicle</label>
                <select 
                  required
                  value={formData.vehicleId}
                  onChange={(e) => setFormData({...formData, vehicleId: e.target.value})}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 outline-none dark:text-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select vehicle...</option>
                  {vehicles.map(v => (
                    <option key={v._id} value={v._id}>{v.licensePlate} - {v.make}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Service Name</label>
                  <input 
                    type="text"
                    required
                    value={formData.serviceName}
                    onChange={(e) => setFormData({...formData, serviceName: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 outline-none dark:text-white focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g. Engine Oil Change"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Interval (KM)</label>
                  <input 
                    type="number"
                    value={formData.intervalKm}
                    onChange={(e) => setFormData({...formData, intervalKm: parseInt(e.target.value)})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 outline-none dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Last Service Date</label>
                  <input 
                    type="date"
                    required
                    value={formData.lastServiceDate}
                    onChange={(e) => setFormData({...formData, lastServiceDate: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 outline-none dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Last Service KM</label>
                  <input 
                    type="number"
                    required
                    value={formData.lastServiceKm}
                    onChange={(e) => setFormData({...formData, lastServiceKm: parseInt(e.target.value)})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 outline-none dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-6">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-6 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-2xl font-bold"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-500/25"
                >
                  Save Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
