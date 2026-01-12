import { useState } from 'react';
import { 
  LayoutDashboard, Truck, LogOut, Settings, Users, Wrench, Fuel, 
  FileText, ShieldCheck, Package, ChevronDown,
  ClipboardList, UserPlus, Calendar, BarChart3, AlertCircle,
  FileBarChart, Archive, PlusCircle, Search, BookOpen, DollarSign,
  Clock, Map, Navigation, Activity, Hammer, Battery, Gauge, Zap
} from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface SubMenuItem {
  icon: any;
  label: string;
  to: string;
  adminOnly?: boolean;
}

interface NavItem {
  icon: any;
  label: string;
  to?: string;
  subItems?: SubMenuItem[];
}

export function SidebarWithSubmenu() {
  const { logout, isAdmin } = useAuth();
  const location = useLocation();
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['Fleet', 'Maintenance']);

  const navItems: NavItem[] = [
    { icon: LayoutDashboard, label: 'Dashboard', to: '/' },
    { 
      icon: Truck, 
      label: 'Fleet', 
      subItems: [
        { icon: Package, label: 'Fleet Inventory', to: '/vehicles' },
        { icon: PlusCircle, label: 'Add Vehicle', to: '/vehicles/new', adminOnly: true },
        { icon: ClipboardList, label: 'Documents Manager', to: '/vehicles/registration', adminOnly: true },
        { icon: Archive, label: 'Retired Vehicles', to: '/vehicles/retired' },
        { icon: Activity, label: 'Vehicle Tracking', to: '/vehicles/tracking' },
        { icon: Map, label: 'Route Planning', to: '/vehicles/routes' },
      ]
    },
    { 
      icon: Users, 
      label: 'Personnel',
      subItems: [
        { icon: Users, label: 'Drivers', to: '/drivers' },
        { icon: UserPlus, label: 'Add Driver', to: '/drivers/new', adminOnly: true },
        { icon: Calendar, label: 'Schedule', to: '/drivers/schedule' },
        { icon: FileBarChart, label: 'Performance', to: '/drivers/performance' },
        { icon: BookOpen, label: 'Training', to: '/drivers/training' },
      ]
    },
    { 
      icon: Wrench, 
      label: 'Maintenance',
      subItems: [
        { icon: ClipboardList, label: 'Service Records', to: '/maintenance' },
        { icon: Calendar, label: 'Schedule Service', to: '/maintenance/schedule', adminOnly: true },
        { icon: AlertCircle, label: 'Pending Tasks', to: '/maintenance/pending' },
        { icon: Hammer, label: 'Service Providers', to: '/maintenance/providers' },
        { icon: DollarSign, label: 'Cost Analysis', to: '/maintenance/costs' },
      ]
    },
    { 
      icon: Fuel, 
      label: 'Fuel & Energy',
      subItems: [
        { icon: Fuel, label: 'Fuel Tracking', to: '/fuel' },
        { icon: PlusCircle, label: 'Add Record', to: '/fuel/add', adminOnly: true },
        { icon: BarChart3, label: 'Analytics', to: '/fuel/analytics' },
        { icon: Battery, label: 'Electric Charging', to: '/fuel/electric' },
        { icon: Gauge, label: 'Efficiency', to: '/fuel/efficiency' },
      ]
    },
    { 
      icon: Package, 
      label: 'Inventory',
      subItems: [
        { icon: Package, label: 'Parts Inventory', to: '/inventory' },
        { icon: PlusCircle, label: 'Issue Item', to: '/inventory/issue', adminOnly: true },
        { icon: Archive, label: 'Item Registration', to: '/inventory/register', adminOnly: true },
        { icon: AlertCircle, label: 'Low Stock', to: '/inventory/alerts' },
        { icon: Search, label: 'Supplier Management', to: '/inventory/suppliers' },
      ]
    },
    { 
      icon: ShieldCheck, 
      label: 'Compliance',
      subItems: [
        { icon: ShieldCheck, label: 'Overview', to: '/compliance' },
        { icon: FileText, label: 'Documents', to: '/compliance/documents' },
        { icon: Clock, label: 'Expiry Tracking', to: '/compliance/expiry' },
        { icon: AlertCircle, label: 'Violations', to: '/compliance/violations' },
        { icon: Zap, label: 'Audits', to: '/compliance/audits' },
      ]
    },
    { 
      icon: FileText, 
      label: 'Reports',
      subItems: [
        { icon: BarChart3, label: 'Analytics', to: '/reports' },
        { icon: FileBarChart, label: 'Fleet Reports', to: '/reports/fleet' },
        { icon: DollarSign, label: 'Financial', to: '/reports/financial' },
        { icon: Activity, label: 'Operations', to: '/reports/operations' },
        { icon: Navigation, label: 'Custom Reports', to: '/reports/custom' },
      ]
    },
    { icon: Settings, label: 'Settings', to: '/settings' },
  ];

  const toggleExpand = (label: string) => {
    setExpandedMenus(prev => 
      prev.includes(label) 
        ? prev.filter(item => item !== label)
        : [...prev, label]
    );
  };

  const isActiveRoute = (path: string) => location.pathname === path;
  
  const isParentActive = (subItems?: SubMenuItem[]) => {
    if (!subItems) return false;
    return subItems.some(item => location.pathname.startsWith(item.to));
  };

  return (
    <div className="flex h-screen w-72 flex-col bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 dark:from-slate-950 dark:via-slate-950 dark:to-black text-white shrink-0 transition-all duration-500">
      <div className="flex items-center justify-between p-6">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Truck className="h-8 w-8 text-blue-400 transition-transform duration-300 hover:scale-110" />
            <div className="absolute inset-0 bg-blue-400 rounded-lg blur-xl opacity-20 animate-pulse"></div>
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">FleetManager Pro</span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => {
          const hasSubItems = item.subItems && item.subItems.length > 0;
          const isExpanded = expandedMenus.includes(item.label);
          const isActive = item.to ? isActiveRoute(item.to) : isParentActive(item.subItems);

          if (hasSubItems) {
            return (
              <div key={item.label} className="space-y-1">
                <button
                  onClick={() => toggleExpand(item.label)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-300 group ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600/20 to-blue-700/20 text-blue-400 border border-blue-500/30'
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
                    {item.label}
                  </div>
                  <div className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                    <ChevronDown className="h-4 w-4" />
                  </div>
                </button>
                
                {isExpanded && (
                  <div className="ml-4 space-y-0.5 animate-fadeIn">
                    {item.subItems?.map((subItem) => {
                      if (subItem.adminOnly && !isAdmin) return null;
                      
                      return (
                        <NavLink
                          key={subItem.to}
                          to={subItem.to}
                          className={({ isActive }) =>
                            `flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-all duration-300 group ${
                              isActive
                                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30'
                                : 'text-slate-500 hover:bg-slate-800/50 hover:text-slate-300 hover:translate-x-1'
                            }`
                          }
                        >
                          <subItem.icon className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
                          {subItem.label}
                          {subItem.adminOnly && (
                            <span className="ml-auto text-[10px] px-1.5 py-0.5 bg-amber-500/20 text-amber-400 rounded">
                              Admin
                            </span>
                          )}
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to!}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-300 group ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white hover:translate-x-1'
                }`
              }
            >
              <item.icon className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/50 p-4">
        <button
          onClick={() => {
            logout();
            window.location.href = '/login';
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition-all duration-300 hover:bg-red-500/10 hover:text-red-400 hover:translate-x-1 group"
        >
          <LogOut className="h-5 w-5 transition-transform duration-300 group-hover:-translate-x-1" />
          Sign Out
        </button>
      </div>
    </div>
  );
}