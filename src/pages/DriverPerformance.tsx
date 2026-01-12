import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import { TrendingUp, Award, AlertTriangle, Clock, Fuel, Shield, Star } from 'lucide-react';

interface DriverMetrics {
  id: string;
  name: string;
  avatar: string;
  overallScore: number;
  safetyScore: number;
  efficiencyScore: number;
  punctualityScore: number;
  customerRating: number;
  tripsCompleted: number;
  totalMiles: number;
  fuelEfficiency: number;
  incidents: number;
  trend: 'up' | 'down' | 'stable';
}

export function DriverPerformance() {
  const [selectedDriver, setSelectedDriver] = useState<string>('d1');
  const [timeRange, setTimeRange] = useState('month');

  const drivers: DriverMetrics[] = [
    { id: 'd1', name: 'John Smith', avatar: 'JS', overallScore: 92, safetyScore: 95, efficiencyScore: 88, punctualityScore: 94, customerRating: 4.8, tripsCompleted: 145, totalMiles: 4520, fuelEfficiency: 28.5, incidents: 0, trend: 'up' },
    { id: 'd2', name: 'Sarah Johnson', avatar: 'SJ', overallScore: 88, safetyScore: 90, efficiencyScore: 85, punctualityScore: 92, customerRating: 4.6, tripsCompleted: 132, totalMiles: 3890, fuelEfficiency: 26.2, incidents: 1, trend: 'stable' },
    { id: 'd3', name: 'Mike Wilson', avatar: 'MW', overallScore: 85, safetyScore: 82, efficiencyScore: 90, punctualityScore: 88, customerRating: 4.5, tripsCompleted: 128, totalMiles: 4100, fuelEfficiency: 30.1, incidents: 2, trend: 'down' },
    { id: 'd4', name: 'Emily Davis', avatar: 'ED', overallScore: 94, safetyScore: 98, efficiencyScore: 92, punctualityScore: 96, customerRating: 4.9, tripsCompleted: 156, totalMiles: 4850, fuelEfficiency: 29.8, incidents: 0, trend: 'up' },
  ];

  const selected = drivers.find(d => d.id === selectedDriver) || drivers[0];

  const radarData = [
    { subject: 'Safety', value: selected.safetyScore, fullMark: 100 },
    { subject: 'Efficiency', value: selected.efficiencyScore, fullMark: 100 },
    { subject: 'Punctuality', value: selected.punctualityScore, fullMark: 100 },
    { subject: 'Customer', value: selected.customerRating * 20, fullMark: 100 },
    { subject: 'Experience', value: Math.min(selected.tripsCompleted / 2, 100), fullMark: 100 },
  ];

  const monthlyData = [
    { month: 'Jan', score: 85 },
    { month: 'Feb', score: 88 },
    { month: 'Mar', score: 87 },
    { month: 'Apr', score: 90 },
    { month: 'May', score: 89 },
    { month: 'Jun', score: selected.overallScore },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-500';
    if (score >= 75) return 'text-blue-500';
    if (score >= 60) return 'text-amber-500';
    return 'text-red-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 90) return 'bg-emerald-100 dark:bg-emerald-900/30';
    if (score >= 75) return 'bg-blue-100 dark:bg-blue-900/30';
    if (score >= 60) return 'bg-amber-100 dark:bg-amber-900/30';
    return 'bg-red-100 dark:bg-red-900/30';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Driver Performance</h1>
          <p className="text-slate-500 dark:text-slate-400">Track and analyze driver metrics</p>
        </div>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
        >
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="quarter">This Quarter</option>
          <option value="year">This Year</option>
        </select>
      </div>

      {/* Driver Selection & Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-3">
          <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            Leaderboard
          </h3>
          {drivers.sort((a, b) => b.overallScore - a.overallScore).map((driver, index) => (
            <motion.button
              key={driver.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => setSelectedDriver(driver.id)}
              className={`w-full p-4 rounded-xl text-left transition-all ${
                selectedDriver === driver.id
                  ? 'bg-blue-50 dark:bg-blue-900/30 border-2 border-blue-500'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                    {driver.avatar}
                  </div>
                  {index < 3 && (
                    <div className={`absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      index === 0 ? 'bg-amber-400 text-amber-900' :
                      index === 1 ? 'bg-slate-300 text-slate-700' :
                      'bg-orange-400 text-orange-900'
                    }`}>
                      {index + 1}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900 dark:text-white">{driver.name}</p>
                  <div className="flex items-center gap-2">
                    <span className={`text-lg font-bold ${getScoreColor(driver.overallScore)}`}>
                      {driver.overallScore}
                    </span>
                    {driver.trend === 'up' && <TrendingUp className="w-4 h-4 text-emerald-500" />}
                    {driver.trend === 'down' && <TrendingUp className="w-4 h-4 text-red-500 rotate-180" />}
                  </div>
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Performance Details */}
        <div className="lg:col-span-3 space-y-6">
          {/* Selected Driver Header */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl">
                  {selected.avatar}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">{selected.name}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-4 h-4 ${i < Math.floor(selected.customerRating) ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`} />
                      ))}
                    </div>
                    <span className="text-sm text-slate-600 dark:text-slate-400">{selected.customerRating}</span>
                  </div>
                </div>
              </div>
              <div className={`p-4 rounded-xl ${getScoreBg(selected.overallScore)}`}>
                <p className="text-xs text-slate-600 dark:text-slate-400 uppercase font-medium">Overall Score</p>
                <p className={`text-3xl font-bold ${getScoreColor(selected.overallScore)}`}>{selected.overallScore}</p>
              </div>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Trips', value: selected.tripsCompleted, icon: TrendingUp, color: 'text-blue-500' },
              { label: 'Total Miles', value: selected.totalMiles.toLocaleString(), icon: Clock, color: 'text-emerald-500' },
              { label: 'MPG', value: selected.fuelEfficiency, icon: Fuel, color: 'text-purple-500' },
              { label: 'Incidents', value: selected.incidents, icon: AlertTriangle, color: selected.incidents === 0 ? 'text-emerald-500' : 'text-red-500' },
            ].map((metric, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <metric.icon className={`w-5 h-5 ${metric.color}`} />
                </div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{metric.value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{metric.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Radar Chart */}
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Skills Breakdown</h3>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <Radar name="Score" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Trend Chart */}
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Performance Trend</h3>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} domain={[70, 100]} />
                    <Tooltip />
                    <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Score Breakdown */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Score Breakdown</h3>
            <div className="space-y-4">
              {[
                { label: 'Safety Score', value: selected.safetyScore, icon: Shield },
                { label: 'Efficiency', value: selected.efficiencyScore, icon: Fuel },
                { label: 'Punctuality', value: selected.punctualityScore, icon: Clock },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700">
                    <item.icon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{item.label}</span>
                      <span className={`text-sm font-bold ${getScoreColor(item.value)}`}>{item.value}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.value}%` }}
                        transition={{ duration: 0.8, delay: i * 0.2 }}
                        className={`h-full ${item.value >= 90 ? 'bg-emerald-500' : item.value >= 75 ? 'bg-blue-500' : 'bg-amber-500'}`}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DriverPerformance;
