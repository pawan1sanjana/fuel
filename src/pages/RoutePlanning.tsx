import { useState } from 'react';
import { motion } from 'framer-motion';
import { Map, Navigation, Clock, MapPin, Plus, Play, Pause, RotateCcw, CheckCircle } from 'lucide-react';

interface Route {
  id: string;
  name: string;
  vehicle: string;
  driver: string;
  stops: number;
  distance: string;
  duration: string;
  status: 'active' | 'completed' | 'scheduled' | 'draft';
  progress: number;
}

export function RoutePlanning() {
  const [activeTab, setActiveTab] = useState<'routes' | 'create'>('routes');

  const routes: Route[] = [
    { id: '1', name: 'Downtown Delivery Run', vehicle: 'Ford F-150', driver: 'John Smith', stops: 8, distance: '45 mi', duration: '3h 20m', status: 'active', progress: 62 },
    { id: '2', name: 'Airport Shuttle Route', vehicle: 'Mercedes Sprinter', driver: 'Sarah Johnson', stops: 4, distance: '28 mi', duration: '1h 45m', status: 'scheduled', progress: 0 },
    { id: '3', name: 'Warehouse Circuit', vehicle: 'Chevrolet Express', driver: 'Mike Wilson', stops: 6, distance: '52 mi', duration: '4h 10m', status: 'completed', progress: 100 },
    { id: '4', name: 'Client Visit Tour', vehicle: 'Toyota Camry', driver: 'Emily Davis', stops: 5, distance: '35 mi', duration: '2h 30m', status: 'draft', progress: 0 },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400';
      case 'completed': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400';
      case 'scheduled': return 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400';
      default: return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-400';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Route Planning</h1>
          <p className="text-slate-500 dark:text-slate-400">Plan and optimize delivery routes</p>
        </div>
        <button
          onClick={() => setActiveTab('create')}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
        >
          <Plus className="w-4 h-4" />
          Create Route
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
        <button
          onClick={() => setActiveTab('routes')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'routes' 
              ? 'bg-white dark:bg-slate-700 shadow text-slate-900 dark:text-white' 
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Active Routes
        </button>
        <button
          onClick={() => setActiveTab('create')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'create' 
              ? 'bg-white dark:bg-slate-700 shadow text-slate-900 dark:text-white' 
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Create New
        </button>
      </div>

      {activeTab === 'routes' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Routes List */}
          <div className="space-y-4">
            {routes.map((route, index) => (
              <motion.div
                key={route.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">{route.name}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{route.vehicle} • {route.driver}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(route.status)}`}>
                    {route.status}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                    <MapPin className="w-4 h-4 text-blue-500 mx-auto mb-1" />
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{route.stops}</p>
                    <p className="text-xs text-slate-500">Stops</p>
                  </div>
                  <div className="text-center p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                    <Navigation className="w-4 h-4 text-emerald-500 mx-auto mb-1" />
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{route.distance}</p>
                    <p className="text-xs text-slate-500">Distance</p>
                  </div>
                  <div className="text-center p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                    <Clock className="w-4 h-4 text-purple-500 mx-auto mb-1" />
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{route.duration}</p>
                    <p className="text-xs text-slate-500">Duration</p>
                  </div>
                </div>

                {route.status === 'active' && (
                  <div className="mb-4">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500">Progress</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">{route.progress}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${route.progress}%` }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className="h-full bg-gradient-to-r from-blue-500 to-emerald-500"
                      />
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  {route.status === 'active' && (
                    <>
                      <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded-lg text-sm font-medium hover:bg-amber-200 dark:hover:bg-amber-900/50 transition-colors">
                        <Pause className="w-4 h-4" />
                        Pause
                      </button>
                      <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg text-sm font-medium hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors">
                        <Navigation className="w-4 h-4" />
                        Track
                      </button>
                    </>
                  )}
                  {route.status === 'scheduled' && (
                    <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-lg text-sm font-medium hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition-colors">
                      <Play className="w-4 h-4" />
                      Start Route
                    </button>
                  )}
                  {route.status === 'completed' && (
                    <>
                      <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
                        <RotateCcw className="w-4 h-4" />
                        Repeat
                      </button>
                      <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg text-sm font-medium">
                        <CheckCircle className="w-4 h-4" />
                        View Report
                      </button>
                    </>
                  )}
                  {route.status === 'draft' && (
                    <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                      Edit Draft
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Map Preview */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-700">
              <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Map className="w-5 h-5 text-blue-500" />
                Route Map
              </h3>
            </div>
            <div className="h-[500px] bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
              <div className="text-center">
                <Map className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400 font-medium">Route Visualization</p>
                <p className="text-sm text-slate-400 dark:text-slate-500 mt-1 max-w-xs mx-auto">
                  Select a route to view its path and stops on the map
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Create Route Form */
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Create New Route</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Route Name
              </label>
              <input
                type="text"
                placeholder="e.g., Morning Delivery Route"
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Assign Vehicle
              </label>
              <select className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white">
                <option value="">Select Vehicle</option>
                <option value="1">Ford F-150 (TRK-9876)</option>
                <option value="2">Mercedes Sprinter (VAN-1111)</option>
                <option value="3">Toyota Camry (ABC-1234)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Assign Driver
              </label>
              <select className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white">
                <option value="">Select Driver</option>
                <option value="1">John Smith</option>
                <option value="2">Sarah Johnson</option>
                <option value="3">Mike Wilson</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Schedule Date
              </label>
              <input
                type="date"
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Stops (Enter addresses, one per line)
              </label>
              <textarea
                rows={4}
                placeholder="123 Main St, City, State&#10;456 Oak Ave, City, State&#10;789 Pine Rd, City, State"
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
              />
            </div>
          </div>
          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setActiveTab('routes')}
              className="px-6 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 dark:text-white"
            >
              Cancel
            </button>
            <button className="px-6 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600">
              Save as Draft
            </button>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Create & Schedule
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default RoutePlanning;
