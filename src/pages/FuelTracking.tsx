import { useState } from 'react';
import { Fuel, TrendingUp, TrendingDown, DollarSign, Calendar, BarChart3, Car } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface FuelRecord {
  id: string;
  vehicleId: string;
  vehicleName: string;
  driverName: string;
  date: string;
  quantity: number; // in gallons
  costPerGallon: number;
  totalCost: number;
  mileage: number;
  location: string;
  paymentMethod: 'Company Card' | 'Cash' | 'Personal Card';
  fuelType: 'Regular' | 'Premium' | 'Diesel' | 'Electric';
}

export function FuelTracking() {
  const { isAdmin } = useAuth();
  const [selectedVehicle, setSelectedVehicle] = useState<string>('all');
  const [dateRange, setDateRange] = useState<string>('week');

  // Mock data
  const [fuelRecords] = useState<FuelRecord[]>([
    {
      id: '1',
      vehicleId: '1',
      vehicleName: '2022 Toyota Camry',
      driverName: 'John Smith',
      date: '2024-02-10',
      quantity: 12.5,
      costPerGallon: 3.45,
      totalCost: 43.13,
      mileage: 15800,
      location: 'Shell Station - Main St',
      paymentMethod: 'Company Card',
      fuelType: 'Regular'
    },
    {
      id: '2',
      vehicleId: '2',
      vehicleName: '2021 Ford F-150',
      driverName: 'Sarah Johnson',
      date: '2024-02-09',
      quantity: 25.3,
      costPerGallon: 3.89,
      totalCost: 98.42,
      mileage: 45500,
      location: 'Chevron - Highway 101',
      paymentMethod: 'Company Card',
      fuelType: 'Premium'
    },
    {
      id: '3',
      vehicleId: '3',
      vehicleName: '2023 Tesla Model 3',
      driverName: 'Mike Wilson',
      date: '2024-02-08',
      quantity: 50, // kWh for electric
      costPerGallon: 0.12, // cost per kWh
      totalCost: 6.00,
      mileage: 5200,
      location: 'Supercharger - Downtown',
      paymentMethod: 'Company Card',
      fuelType: 'Electric'
    },
    {
      id: '4',
      vehicleId: '1',
      vehicleName: '2022 Toyota Camry',
      driverName: 'John Smith',
      date: '2024-02-05',
      quantity: 11.8,
      costPerGallon: 3.42,
      totalCost: 40.36,
      mileage: 15400,
      location: 'BP Station - Oak Ave',
      paymentMethod: 'Personal Card',
      fuelType: 'Regular'
    }
  ]);

  // Calculate statistics
  const totalFuelCost = fuelRecords.reduce((sum, record) => sum + record.totalCost, 0);
  const totalQuantity = fuelRecords.filter(r => r.fuelType !== 'Electric').reduce((sum, record) => sum + record.quantity, 0);
  const avgCostPerGallon = fuelRecords.filter(r => r.fuelType !== 'Electric').reduce((sum, record) => sum + record.costPerGallon, 0) / fuelRecords.filter(r => r.fuelType !== 'Electric').length;
  
  // Calculate fuel efficiency
  const fuelEfficiency = fuelRecords.map(record => {
    if (record.fuelType === 'Electric') {
      return { vehicle: record.vehicleName, mpg: (record.mileage / record.quantity) * 3.4 }; // Miles per kWh equivalent
    }
    return { vehicle: record.vehicleName, mpg: 400 / record.quantity }; // Rough MPG calculation
  });

  const bestEfficiency = Math.max(...fuelEfficiency.map(e => e.mpg));

  const stats = [
    {
      label: 'Total Fuel Cost',
      value: `$${totalFuelCost.toFixed(2)}`,
      change: '+12.5%',
      trend: 'up',
      icon: DollarSign,
      color: 'bg-blue-500'
    },
    {
      label: 'Total Gallons',
      value: totalQuantity.toFixed(1),
      change: '+8.3%',
      trend: 'up',
      icon: Fuel,
      color: 'bg-orange-500'
    },
    {
      label: 'Avg Cost/Gallon',
      value: `$${avgCostPerGallon.toFixed(2)}`,
      change: '+3.2%',
      trend: 'up',
      icon: TrendingUp,
      color: 'bg-purple-500'
    },
    {
      label: 'Best MPG',
      value: bestEfficiency.toFixed(1),
      change: '+5.1%',
      trend: 'up',
      icon: BarChart3,
      color: 'bg-green-500'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Fuel Tracking</h1>
          <p className="text-slate-500 dark:text-slate-400">Monitor fuel consumption and costs across your fleet</p>
        </div>
        {isAdmin && (
          <button className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">
            <Fuel className="h-5 w-5" />
            Add Fuel Record
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl bg-white dark:bg-slate-800 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
                <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
                <div className="mt-2 flex items-center gap-1">
                  {stat.trend === 'up' ? (
                    <TrendingUp className="h-4 w-4 text-green-500" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-500" />
                  )}
                  <span className={`text-sm font-medium ${stat.trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {stat.change}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">vs last {dateRange}</span>
                </div>
              </div>
              <div className={`rounded-lg ${stat.color} p-3 text-white`}>
                <stat.icon className="h-6 w-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="rounded-xl bg-white dark:bg-slate-800 p-4 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            <select
              value={selectedVehicle}
              onChange={(e) => setSelectedVehicle(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="all">All Vehicles</option>
              <option value="1">Toyota Camry</option>
              <option value="2">Ford F-150</option>
              <option value="3">Tesla Model 3</option>
            </select>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="year">This Year</option>
            </select>
          </div>
        </div>
      </div>

      {/* Fuel Records Table */}
      <div className="rounded-xl bg-white dark:bg-slate-800 p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">Recent Fuel Records</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Vehicle</th>
                <th className="px-4 py-3 font-medium">Driver</th>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 font-medium">Fuel Type</th>
                <th className="px-4 py-3 font-medium">Quantity</th>
                <th className="px-4 py-3 font-medium">Cost</th>
                <th className="px-4 py-3 font-medium">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {fuelRecords.map((record) => (
                <tr key={record.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(record.date).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Car className="h-4 w-4 text-slate-400" />
                      <span className="font-medium text-slate-900 dark:text-white">{record.vehicleName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{record.driverName}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{record.location}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                      record.fuelType === 'Electric' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' :
                      record.fuelType === 'Diesel' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300' :
                      record.fuelType === 'Premium' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300' :
                      'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                    }`}>
                      {record.fuelType}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {record.quantity} {record.fuelType === 'Electric' ? 'kWh' : 'gal'}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                    ${record.totalCost.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-1 text-xs ${
                      record.paymentMethod === 'Company Card' ? 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300' :
                      'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300'
                    }`}>
                      {record.paymentMethod}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Fuel Efficiency Chart Placeholder */}
      <div className="rounded-xl bg-white dark:bg-slate-800 p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">Fuel Efficiency by Vehicle</h3>
        <div className="grid gap-4">
          {fuelEfficiency.slice(0, 3).map((item, idx) => (
            <div key={idx} className="flex items-center gap-4">
              <div className="w-32 text-sm font-medium text-slate-600 dark:text-slate-400">{item.vehicle}</div>
              <div className="flex-1">
                <div className="h-8 rounded-lg bg-slate-100 dark:bg-slate-700 relative overflow-hidden">
                  <div 
                    className="absolute left-0 top-0 h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg"
                    style={{ width: `${(item.mpg / bestEfficiency) * 100}%` }}
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-white">
                    {item.mpg.toFixed(1)} MPG
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}