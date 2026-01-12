import React, { useState } from 'react';
import { LayoutDashboard, Truck, LogOut, Settings, Users, Wrench, Fuel, FileText, ShieldCheck, Package, Moon, Sun } from 'lucide-react';

export default function Sidebar() {
  const [activeItem, setActiveItem] = useState('/');
  const [isDark, setIsDark] = useState(true);

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', to: '/' },
    { icon: Truck, label: 'Fleet Inventory', to: '/vehicles' },
    { icon: Users, label: 'Drivers', to: '/drivers' },
    { icon: Wrench, label: 'Maintenance', to: '/maintenance' },
    { icon: Fuel, label: 'Fuel Tracking', to: '/fuel' },
    { icon: Package, label: 'Inventory', to: '/inventory' },
    { icon: ShieldCheck, label: 'Compliance', to: '/compliance' },
    { icon: FileText, label: 'Reports', to: '/reports' },
    { icon: Settings, label: 'Settings', to: '/settings' },
  ];

  return (
    <div className="flex h-screen w-64 flex-col bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 text-white shrink-0 transition-all duration-500 border-r border-slate-800/40 shadow-2xl relative overflow-hidden">
      {/* Animated background gradient orbs */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute top-20 -left-20 w-40 h-40 bg-blue-600/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 -right-20 w-40 h-40 bg-purple-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="flex items-center justify-between p-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg blur-lg opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
            <div className="relative bg-gradient-to-br from-blue-600 to-blue-700 p-2 rounded-lg shadow-lg">
              <Truck className="h-6 w-6 text-white transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3" />
            </div>
          </div>
          <div>
            <span className="text-xl font-bold bg-gradient-to-r from-white via-blue-100 to-slate-300 bg-clip-text text-transparent">FleetManager</span>
            <div className="text-[10px] text-slate-500 font-medium tracking-wider">MANAGEMENT SYSTEM</div>
          </div>
        </div>
        <button
          onClick={() => setIsDark(!isDark)}
          className="p-2 rounded-lg hover:bg-slate-800/60 transition-all duration-300 hover:scale-110"
        >
          {isDark ? <Sun className="h-5 w-5 text-slate-400" /> : <Moon className="h-5 w-5 text-slate-400" />}
        </button>
      </div>

      <nav className="flex-1 space-y-1.5 px-3 py-4 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent relative z-10">
        {navItems.map((item, index) => {
          const isActive = activeItem === item.to;
          return (
            <button
              key={item.to}
              onClick={() => setActiveItem(item.to)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 group relative overflow-hidden ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 via-blue-600 to-blue-700 text-white shadow-xl shadow-blue-500/40 scale-[1.02]'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-white hover:translate-x-1 hover:shadow-lg'
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {/* Active indicator line */}
              {isActive && (
                <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-cyan-400 to-blue-400 rounded-r-full shadow-lg shadow-cyan-400/50"></div>
              )}
              
              {/* Icon container with background */}
              <div className={`relative ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-blue-400'} transition-colors duration-300`}>
                <div className={`absolute inset-0 rounded-lg blur-md transition-opacity duration-300 ${isActive ? 'bg-white/20 opacity-100' : 'opacity-0 group-hover:opacity-30 bg-blue-400/30'}`}></div>
                <item.icon className="h-5 w-5 relative z-10 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3" />
              </div>

              <span className="relative z-10">{item.label}</span>

              {/* Hover shine effect */}
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/60 p-4 relative z-10 backdrop-blur-sm bg-slate-900/30">
        <button
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-400 transition-all duration-300 hover:bg-gradient-to-r hover:from-red-500/10 hover:to-red-600/10 hover:text-red-400 hover:translate-x-1 hover:shadow-lg hover:shadow-red-500/20 group relative overflow-hidden border border-transparent hover:border-red-500/20"
        >
          <div className="relative">
            <div className="absolute inset-0 rounded-lg blur-md bg-red-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <LogOut className="h-5 w-5 relative z-10 transition-transform duration-300 group-hover:scale-110 group-hover:-translate-x-1" />
          </div>
          <span className="relative z-10">Sign Out</span>
          
          {/* Hover shine effect */}
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
        </button>
      </div>
    </div>
  );
}