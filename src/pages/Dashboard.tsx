import React, { useEffect, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { 
  Truck, Wrench, Droplets, AlertTriangle, CheckCircle, 
  Calendar, DollarSign 
} from 'lucide-react';
import { vehicleService, maintenanceService, fuelService, Vehicle } from '../services/api';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalVehicles: 0,
    activeVehicles: 0,
    maintenanceVehicles: 0,
    totalMaintenanceCost: 0,
    totalFuelCost: 0,
  });

  const [fuelData, setFuelData] = useState<any[]>([]);
  const [maintenanceStatusData, setMaintenanceStatusData] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const vehicles = await vehicleService.getAll();
      const maintenance = await maintenanceService.getAll();
      const fuel = await fuelService.getAll();

      const mCost = maintenance.reduce((acc, curr) => acc + curr.cost, 0);
      const fCost = fuel.reduce((acc, curr) => acc + curr.cost, 0);

      setStats({
        totalVehicles: vehicles.length,
        activeVehicles: vehicles.filter((v: Vehicle) => v.status === 'Active').length,
        maintenanceVehicles: vehicles.filter((v: Vehicle) => v.status === 'Maintenance').length,
        totalMaintenanceCost: mCost,
        totalFuelCost: fCost,
      });

      // Prepare Chart Data
      setFuelData([
        { name: 'Mon', cost: 120 },
        { name: 'Tue', cost: 300 },
        { name: 'Wed', cost: 200 },
        { name: 'Thu', cost: 450 },
        { name: 'Fri', cost: 180 },
        { name: 'Sat', cost: 90 },
        { name: 'Sun', cost: 150 },
      ]);

      setMaintenanceStatusData([
        { name: 'Completed', value: 45, color: '#10B981' },
        { name: 'Pending', value: 15, color: '#F59E0B' },
        { name: 'In Progress', value: 10, color: '#3B82F6' },
      ]);
    };

    fetchData();
  }, []);

  const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 transition-all duration-300 hover:shadow-lg hover:scale-[1.02] hover:border-blue-200 dark:hover:border-blue-800">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl ${color} bg-opacity-10 transition-transform duration-300 hover:scale-110`}>
          <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
        </div>
        {trend && (
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full transition-all duration-300 ${trend > 0 ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'}`}>
            {trend > 0 ? '↑' : ''}{trend}%
          </span>
        )}
      </div>
      <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium transition-colors duration-300">{title}</h3>
      <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 transition-colors duration-300">{value}</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Fleet Overview</h1>
          <p className="text-slate-500 dark:text-slate-400">Real-time performance and analytics for your entire fleet.</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            <Calendar className="w-4 h-4" />
            Last 30 Days
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Vehicles" value={stats.totalVehicles} icon={Truck} color="bg-blue-500" trend={12} />
        <StatCard title="In Maintenance" value={stats.maintenanceVehicles} icon={Wrench} color="bg-amber-500" trend={-5} />
        <StatCard title="Maintenance Spend" value={`$${stats.totalMaintenanceCost}`} icon={DollarSign} color="bg-emerald-500" trend={8} />
        <StatCard title="Fuel Consumption" value={`$${stats.totalFuelCost}`} icon={Droplets} color="bg-purple-500" trend={15} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Weekly Fuel Spend</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fuelData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="cost" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Maintenance Status</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={maintenanceStatusData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                  {maintenanceStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Operational Alerts</h3>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">View All</button>
          </div>
          <div className="space-y-4">
            {[
              { icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-50', msg: 'Vehicle #204 (Ford F-150) - Brake wear detected', time: '2 hours ago' },
              { icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-50', msg: 'Insurance Expiring: Mercedes Sprinter in 3 days', time: '5 hours ago' },
              { icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50', msg: 'Scheduled maintenance completed: Toyota Camry', time: 'Yesterday' },
            ].map((alert, i) => (
              <div key={i} className="flex items-start gap-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50">
                <div className={`p-2 rounded-full ${alert.bg} dark:bg-opacity-10`}>
                  <alert.icon className={`w-5 h-5 ${alert.color}`} />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">{alert.msg}</p>
                  <p className="text-xs text-slate-400 mt-1">{alert.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Efficiency</h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-500 dark:text-slate-400">Fleet Utilization</span>
                <span className="font-semibold dark:text-white">84%</span>
              </div>
              <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 w-[84%]"></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-500 dark:text-slate-400">Safety Score</span>
                <span className="font-semibold dark:text-white">92.8</span>
              </div>
              <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-[92%]"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
