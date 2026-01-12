import { useState, useEffect } from 'react';
import { Users, Truck, Settings, Activity, Shield, Database, Zap, AlertTriangle, TrendingUp, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface User {
  id: string;
  username: string;
  email: string;
  role: 'Admin' | 'User';
  status: 'Active' | 'Inactive';
  lastActive: string;
}

interface SystemHealth {
  cpu: number;
  memory: number;
  storage: number;
  status: 'healthy' | 'warning' | 'critical';
}

export default function AdminDashboard() {
  const { user: currentUser } = useAuth();
  const [users] = useState<User[]>([
    { id: '1', username: 'admin', email: 'admin@fleet.com', role: 'Admin', status: 'Active', lastActive: 'Just now' },
    { id: '2', username: 'john_driver', email: 'john@fleet.com', role: 'User', status: 'Active', lastActive: '5 min ago' },
    { id: '3', username: 'jane_mechanic', email: 'jane@fleet.com', role: 'User', status: 'Active', lastActive: '1 hour ago' },
    { id: '4', username: 'mike_dispatcher', email: 'mike@fleet.com', role: 'User', status: 'Inactive', lastActive: '3 days ago' },
  ]);

  const [systemHealth, setSystemHealth] = useState<SystemHealth>({
    cpu: 45,
    memory: 62,
    storage: 78,
    status: 'healthy',
  });

  const [stats] = useState({
    totalUsers: 156,
    activeUsers: 142,
    totalVehicles: 48,
    activeVehicles: 36,
    pendingRequests: 5,
    systemAlerts: 2,
  });

  const [recentActivity] = useState([
    { id: 1, type: 'user', message: 'New user registered: john_driver', time: '5 min ago', status: 'success' },
    { id: 2, type: 'system', message: 'Database backup completed', time: '1 hour ago', status: 'success' },
    { id: 3, type: 'alert', message: 'High memory usage detected', time: '2 hours ago', status: 'warning' },
    { id: 4, type: 'vehicle', message: 'Vehicle Truck-04 maintenance scheduled', time: '3 hours ago', status: 'info' },
    { id: 5, type: 'security', message: 'Failed login attempt detected', time: '5 hours ago', status: 'error' },
  ]);

  useEffect(() => {
    // Simulate real-time system updates
    const interval = setInterval(() => {
      setSystemHealth(prev => ({
        cpu: Math.min(100, Math.max(0, prev.cpu + (Math.random() - 0.5) * 10)),
        memory: Math.min(100, Math.max(0, prev.memory + (Math.random() - 0.5) * 5)),
        storage: prev.storage,
        status: prev.cpu > 80 || prev.memory > 85 ? 'critical' : prev.cpu > 60 || prev.memory > 70 ? 'warning' : 'healthy',
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getHealthColor = (value: number) => {
    if (value > 80) return 'bg-red-500';
    if (value > 60) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'error': return <XCircle className="w-5 h-5 text-red-500" />;
      default: return <Clock className="w-5 h-5 text-blue-500" />;
    }
  };

  if (currentUser?.role !== 'Admin') {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="text-center p-8 bg-white dark:bg-slate-800 rounded-2xl shadow-xl max-w-md">
          <Shield className="w-16 h-16 text-amber-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold dark:text-white mb-2">Access Denied</h2>
          <p className="text-slate-600 dark:text-slate-400">
            You don't have permission to access the Admin Dashboard.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
              <Shield className="w-8 h-8" />
              Admin Dashboard
            </h1>
            <p className="text-blue-100">Manage your fleet system settings and monitor performance</p>
          </div>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${
            systemHealth.status === 'healthy' ? 'bg-emerald-500' :
            systemHealth.status === 'warning' ? 'bg-amber-500' : 'bg-red-500'
          }`}>
            <Activity className="w-5 h-5" />
            <span className="font-semibold">System {systemHealth.status}</span>
          </div>
        </div>
      </div>

      {/* System Health */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold dark:text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-500" />
              CPU Usage
            </h3>
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {Math.round(systemHealth.cpu)}%
            </span>
          </div>
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className={`h-full ${getHealthColor(systemHealth.cpu)} transition-all duration-500`}
              style={{ width: `${systemHealth.cpu}%` }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold dark:text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-purple-500" />
              Memory
            </h3>
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {Math.round(systemHealth.memory)}%
            </span>
          </div>
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className={`h-full ${getHealthColor(systemHealth.memory)} transition-all duration-500`}
              style={{ width: `${systemHealth.memory}%` }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold dark:text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-500" />
              Storage
            </h3>
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {Math.round(systemHealth.storage)}%
            </span>
          </div>
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className={`h-full ${getHealthColor(systemHealth.storage)} transition-all duration-500`}
              style={{ width: `${systemHealth.storage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-5 text-white shadow-lg">
          <Users className="w-8 h-8 mb-2 opacity-80" />
          <p className="text-3xl font-bold">{stats.totalUsers}</p>
          <p className="text-blue-100 text-sm">Total Users</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-5 text-white shadow-lg">
          <CheckCircle className="w-8 h-8 mb-2 opacity-80" />
          <p className="text-3xl font-bold">{stats.activeUsers}</p>
          <p className="text-emerald-100 text-sm">Active Users</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-5 text-white shadow-lg">
          <Truck className="w-8 h-8 mb-2 opacity-80" />
          <p className="text-3xl font-bold">{stats.totalVehicles}</p>
          <p className="text-purple-100 text-sm">Total Vehicles</p>
        </div>

        <div className="bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl p-5 text-white shadow-lg">
          <Activity className="w-8 h-8 mb-2 opacity-80" />
          <p className="text-3xl font-bold">{stats.activeVehicles}</p>
          <p className="text-cyan-100 text-sm">Active Now</p>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl p-5 text-white shadow-lg">
          <Clock className="w-8 h-8 mb-2 opacity-80" />
          <p className="text-3xl font-bold">{stats.pendingRequests}</p>
          <p className="text-amber-100 text-sm">Pending</p>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-5 text-white shadow-lg">
          <AlertTriangle className="w-8 h-8 mb-2 opacity-80" />
          <p className="text-3xl font-bold">{stats.systemAlerts}</p>
          <p className="text-red-100 text-sm">Alerts</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Management */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
          <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <h2 className="text-xl font-bold dark:text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-blue-500" />
              User Management
            </h2>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition-colors">
              Add User
            </button>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-xl hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold dark:text-white">{user.username}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      user.role === 'Admin'
                        ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                    }`}>
                      {user.role}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      user.status === 'Active'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300'
                        : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                    }`}>
                      {user.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
          <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <h2 className="text-xl font-bold dark:text-white flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-purple-500" />
              Recent Activity
            </h2>
            <button className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium">
              View All
            </button>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-4 p-4 bg-slate-50 dark:bg-slate-900 rounded-xl hover:shadow-md transition-shadow"
                >
                  <div className="flex-shrink-0 mt-0.5">
                    {getStatusIcon(activity.status)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm dark:text-white">{activity.message}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{activity.time}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-[10px] font-medium uppercase ${
                    activity.type === 'user' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' :
                    activity.type === 'system' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300' :
                    activity.type === 'alert' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300' :
                    activity.type === 'vehicle' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300' :
                    'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                  }`}>
                    {activity.type}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold dark:text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-slate-500" />
            Quick Actions
          </h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group">
              <Users className="w-8 h-8 text-blue-500 mb-2 group-hover:scale-110 transition-transform" />
              <p className="font-semibold dark:text-white">Manage Users</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Add, edit, or remove users</p>
            </button>

            <button className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group">
              <Truck className="w-8 h-8 text-purple-500 mb-2 group-hover:scale-110 transition-transform" />
              <p className="font-semibold dark:text-white">Fleet Settings</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Configure vehicle parameters</p>
            </button>

            <button className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group">
              <Shield className="w-8 h-8 text-emerald-500 mb-2 group-hover:scale-110 transition-transform" />
              <p className="font-semibold dark:text-white">Security</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Manage permissions and access</p>
            </button>

            <button className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group">
              <Database className="w-8 h-8 text-amber-500 mb-2 group-hover:scale-110 transition-transform" />
              <p className="font-semibold dark:text-white">System Backup</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Backup and restore data</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
