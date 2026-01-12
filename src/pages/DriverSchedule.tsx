import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, User, Truck, Plus, ChevronLeft, ChevronRight, Check, X } from 'lucide-react';

interface ScheduleEntry {
  id: string;
  driverId: string;
  driverName: string;
  vehicleId: string;
  vehicleName: string;
  date: string;
  startTime: string;
  endTime: string;
  route: string;
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
}

export function DriverSchedule() {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [viewMode, setViewMode] = useState<'week' | 'day'>('week');

  const schedules: ScheduleEntry[] = [
    { id: '1', driverId: 'd1', driverName: 'John Smith', vehicleId: 'v1', vehicleName: 'Ford F-150', date: '2024-03-18', startTime: '08:00', endTime: '16:00', route: 'Downtown Delivery', status: 'completed' },
    { id: '2', driverId: 'd2', driverName: 'Sarah Johnson', vehicleId: 'v2', vehicleName: 'Toyota Camry', date: '2024-03-18', startTime: '09:00', endTime: '17:00', route: 'Airport Shuttle', status: 'in-progress' },
    { id: '3', driverId: 'd3', driverName: 'Mike Wilson', vehicleId: 'v3', vehicleName: 'Tesla Model 3', date: '2024-03-19', startTime: '07:00', endTime: '15:00', route: 'Client Visits', status: 'scheduled' },
    { id: '4', driverId: 'd1', driverName: 'John Smith', vehicleId: 'v1', vehicleName: 'Ford F-150', date: '2024-03-20', startTime: '08:00', endTime: '16:00', route: 'Warehouse Run', status: 'scheduled' },
    { id: '5', driverId: 'd4', driverName: 'Emily Davis', vehicleId: 'v4', vehicleName: 'Sprinter Van', date: '2024-03-18', startTime: '06:00', endTime: '14:00', route: 'Morning Delivery', status: 'completed' },
  ];

  const drivers = [
    { id: 'd1', name: 'John Smith', status: 'active' },
    { id: 'd2', name: 'Sarah Johnson', status: 'active' },
    { id: 'd3', name: 'Mike Wilson', status: 'on-leave' },
    { id: 'd4', name: 'Emily Davis', status: 'active' },
  ];

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
      case 'in-progress': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800';
      case 'scheduled': return 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800';
      default: return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Driver Schedule</h1>
          <p className="text-slate-500 dark:text-slate-400">Manage driver assignments and shifts</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium">
          <Plus className="w-4 h-4" />
          Add Schedule
        </button>
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentWeek(new Date(currentWeek.setDate(currentWeek.getDate() - 7)))}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>
            <span className="text-lg font-semibold text-slate-900 dark:text-white min-w-[200px] text-center">
              Week of {currentWeek.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
            <button
              onClick={() => setCurrentWeek(new Date(currentWeek.setDate(currentWeek.getDate() + 7)))}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>
          </div>
          <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
            <button
              onClick={() => setViewMode('week')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === 'week' ? 'bg-white dark:bg-slate-700 shadow text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setViewMode('day')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === 'day' ? 'bg-white dark:bg-slate-700 shadow text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Day
            </button>
          </div>
        </div>
      </div>

      {/* Schedule Grid */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="p-4 text-left text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 w-48">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Driver
                  </div>
                </th>
                {weekDays.map(day => (
                  <th key={day} className="p-4 text-center text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {drivers.map((driver, driverIndex) => (
                <motion.tr
                  key={driver.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: driverIndex * 0.05 }}
                >
                  <td className="p-4 bg-slate-50 dark:bg-slate-900/30">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                        {driver.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white text-sm">{driver.name}</p>
                        <span className={`text-xs ${driver.status === 'active' ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {driver.status === 'active' ? '● Available' : '○ On Leave'}
                        </span>
                      </div>
                    </div>
                  </td>
                  {weekDays.map((day, dayIndex) => {
                    const daySchedule = schedules.find(s => s.driverId === driver.id && new Date(s.date).getDay() === (dayIndex + 1) % 7);
                    return (
                      <td key={day} className="p-2 h-24 align-top">
                        {daySchedule ? (
                          <div className={`p-2 rounded-lg border text-xs ${getStatusColor(daySchedule.status)} cursor-pointer hover:shadow-md transition-shadow`}>
                            <div className="flex items-center gap-1 mb-1">
                              <Clock className="w-3 h-3" />
                              <span className="font-semibold">{daySchedule.startTime} - {daySchedule.endTime}</span>
                            </div>
                            <p className="font-medium truncate">{daySchedule.route}</p>
                            <div className="flex items-center gap-1 mt-1 text-[10px] opacity-75">
                              <Truck className="w-3 h-3" />
                              {daySchedule.vehicleName}
                            </div>
                          </div>
                        ) : (
                          <div className="h-full flex items-center justify-center text-slate-300 dark:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg cursor-pointer transition-colors">
                            <Plus className="w-4 h-4" />
                          </div>
                        )}
                      </td>
                    );
                  })}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Today's Schedule Summary */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-500" />
          Today's Assignments
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {schedules.slice(0, 3).map((schedule, index) => (
            <motion.div
              key={schedule.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <span className="font-medium text-slate-900 dark:text-white text-sm">{schedule.driverName}</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${getStatusColor(schedule.status)}`}>
                  {schedule.status}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <Truck className="w-4 h-4" />
                  {schedule.vehicleName}
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <Clock className="w-4 h-4" />
                  {schedule.startTime} - {schedule.endTime}
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                {schedule.status === 'scheduled' && (
                  <>
                    <button className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-lg text-xs font-medium">
                      <Check className="w-3 h-3" />
                      Confirm
                    </button>
                    <button className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg text-xs font-medium">
                      <X className="w-3 h-3" />
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default DriverSchedule;
