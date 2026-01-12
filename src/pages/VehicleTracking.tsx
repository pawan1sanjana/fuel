import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Navigation, Truck, Clock, Fuel, AlertTriangle, Signal, RefreshCw } from 'lucide-react';

interface VehicleLocation {
  id: string;
  name: string;
  plate: string;
  driver: string;
  lat: number;
  lng: number;
  speed: number;
  heading: string;
  status: 'moving' | 'idle' | 'stopped' | 'offline';
  fuel: number;
  lastUpdate: Date;
}

export function VehicleTracking() {
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const vehicles: VehicleLocation[] = [
    { id: '1', name: 'Toyota Camry', plate: 'ABC-1234', driver: 'John Smith', lat: 40.7128, lng: -74.0060, speed: 45, heading: 'NE', status: 'moving', fuel: 72, lastUpdate: new Date() },
    { id: '2', name: 'Ford F-150', plate: 'TRK-9876', driver: 'Sarah Johnson', lat: 40.7589, lng: -73.9851, speed: 0, heading: 'N', status: 'idle', fuel: 45, lastUpdate: new Date(Date.now() - 5 * 60000) },
    { id: '3', name: 'Tesla Model 3', plate: 'EV-5555', driver: 'Mike Wilson', lat: 40.7484, lng: -73.9857, speed: 62, heading: 'S', status: 'moving', fuel: 85, lastUpdate: new Date() },
    { id: '4', name: 'Mercedes Sprinter', plate: 'VAN-1111', driver: 'Emily Davis', lat: 40.7614, lng: -73.9776, speed: 0, heading: 'W', status: 'stopped', fuel: 23, lastUpdate: new Date(Date.now() - 15 * 60000) },
    { id: '5', name: 'Chevrolet Express', plate: 'DEL-2222', driver: 'James Brown', lat: 40.7282, lng: -73.7949, speed: 0, heading: '-', status: 'offline', fuel: 56, lastUpdate: new Date(Date.now() - 2 * 3600000) },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'moving': return 'bg-emerald-500';
      case 'idle': return 'bg-amber-500';
      case 'stopped': return 'bg-blue-500';
      default: return 'bg-slate-400';
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'moving': return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400';
      case 'idle': return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400';
      case 'stopped': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400';
      default: return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-400';
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1500);
  };

  const stats = [
    { label: 'Active Vehicles', value: vehicles.filter(v => v.status === 'moving').length, color: 'text-emerald-500' },
    { label: 'Idle', value: vehicles.filter(v => v.status === 'idle').length, color: 'text-amber-500' },
    { label: 'Stopped', value: vehicles.filter(v => v.status === 'stopped').length, color: 'text-blue-500' },
    { label: 'Offline', value: vehicles.filter(v => v.status === 'offline').length, color: 'text-slate-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Vehicle Tracking</h1>
          <p className="text-slate-500 dark:text-slate-400">Real-time GPS tracking of your fleet</p>
        </div>
        <button
          onClick={handleRefresh}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700"
          >
            <p className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Placeholder */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-500" />
              Live Map View
            </h3>
            <span className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
              <Signal className="w-3 h-3" />
              Live
            </span>
          </div>
          <div className="relative h-[400px] bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <p className="text-slate-500 dark:text-slate-400 font-medium">Interactive Map</p>
              <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
                Connect a mapping service (Google Maps, Mapbox) to view live locations
              </p>
            </div>
            {/* Vehicle markers overlay */}
            <div className="absolute inset-0 p-8">
              {vehicles.filter(v => v.status !== 'offline').map((vehicle, i) => (
                <motion.div
                  key={vehicle.id}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className="absolute cursor-pointer"
                  style={{
                    left: `${20 + (i * 15)}%`,
                    top: `${30 + (i * 10)}%`,
                  }}
                  onClick={() => setSelectedVehicle(vehicle.id)}
                >
                  <div className={`p-2 rounded-full ${getStatusColor(vehicle.status)} shadow-lg`}>
                    <Truck className="w-4 h-4 text-white" />
                  </div>
                  {vehicle.status === 'moving' && (
                    <div className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-30" />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Vehicle List */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
          <div className="p-4 border-b border-slate-200 dark:border-slate-700">
            <h3 className="font-semibold text-slate-900 dark:text-white">Fleet Status</h3>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-700 max-h-[400px] overflow-y-auto custom-scrollbar">
            {vehicles.map((vehicle) => (
              <motion.div
                key={vehicle.id}
                whileHover={{ backgroundColor: 'rgba(59, 130, 246, 0.05)' }}
                className={`p-4 cursor-pointer transition-colors ${selectedVehicle === vehicle.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                onClick={() => setSelectedVehicle(vehicle.id)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${getStatusBg(vehicle.status)}`}>
                      <Truck className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white text-sm">{vehicle.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{vehicle.plate}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${getStatusBg(vehicle.status)}`}>
                    {vehicle.status}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Navigation className="w-3 h-3" />
                    {vehicle.speed} mph {vehicle.heading}
                  </span>
                  <span className="flex items-center gap-1">
                    <Fuel className="w-3 h-3" />
                    {vehicle.fuel}%
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {vehicle.lastUpdate.toLocaleTimeString()}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Alerts */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          Active Alerts
        </h3>
        <div className="space-y-3">
          {[
            { type: 'warning', message: 'VAN-1111 has been stopped for 15+ minutes', time: '15m ago' },
            { type: 'info', message: 'DEL-2222 went offline - last seen 2 hours ago', time: '2h ago' },
            { type: 'warning', message: 'TRK-9876 fuel level below 50%', time: '5m ago' },
          ].map((alert, i) => (
            <div key={i} className={`p-3 rounded-lg flex items-center gap-3 ${alert.type === 'warning' ? 'bg-amber-50 dark:bg-amber-900/20' : 'bg-blue-50 dark:bg-blue-900/20'}`}>
              <AlertTriangle className={`w-4 h-4 ${alert.type === 'warning' ? 'text-amber-500' : 'text-blue-500'}`} />
              <span className="flex-1 text-sm text-slate-700 dark:text-slate-300">{alert.message}</span>
              <span className="text-xs text-slate-400">{alert.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default VehicleTracking;
