import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  Settings, 
  LogOut, 
  Shield, 
  Bell, 
  HelpCircle, 
  ChevronDown,
  Moon,
  Sun,
  Activity,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Portal } from './Portal';

export function UserProfileDropdown() {
  const { user, logout, isAdmin } = useAuth();
  useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const menuItems = [
    { 
      icon: User, 
      label: 'My Profile', 
      to: '/settings', 
      description: 'View and edit your profile'
    },
    { 
      icon: Settings, 
      label: 'Settings', 
      to: '/settings', 
      description: 'App preferences'
    },
    { 
      icon: Bell, 
      label: 'Notifications', 
      to: '/settings', 
      description: 'Configure alerts'
    },
   
    
  ];

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 p-1.5 pr-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-300 group"
      >
        <div className="relative">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold text-sm shadow-lg shadow-blue-500/25 transition-transform group-hover:scale-105">
            {getInitials(user?.username || 'U')}
          </div>
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" />
        </div>
        <div className="hidden sm:block text-left">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 leading-tight">
            {user?.username}
          </p>
          <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
            {user?.role}
          </p>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 hidden sm:block ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <Portal>
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="fixed right-4 top-16 w-[calc(100vw-2rem)] sm:w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-[9999]"
            >
            {/* User Info Header */}
            <div className="p-4 bg-gradient-to-br from-blue-500 to-purple-600 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm text-white font-bold text-lg border border-white/30">
                  {getInitials(user?.username || 'U')}
                </div>
                <div>
                  <p className="font-bold text-lg">{user?.username}</p>
                  <p className="text-blue-100 text-sm">Fleet Management System</p>
                  <div className="flex items-center gap-1 mt-1">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isAdmin ? 'bg-amber-400 text-amber-900' : 'bg-white/20 text-white'}`}>
                      {user?.role}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-blue-100">
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                      Online
                    </span>
                  </div>
                </div>
              </div>
            </div>

           

            {/* Menu Items */}
            <div className="p-2 max-h-64 overflow-y-auto custom-scrollbar">
              {menuItems.map((item, index) => (
                <Link
                  key={index}
                  to={item.to}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group"
                >
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 group-hover:bg-slate-200 dark:group-hover:bg-slate-700 transition-colors">
                    <item.icon className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {item.label}
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">
                      {item.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Logout */}
            <div className="p-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => {
                  logout();
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-colors group"
              >
                <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30 group-hover:bg-red-200 dark:group-hover:bg-red-900/50 transition-colors">
                  <LogOut className="w-4 h-4" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium">Sign Out</p>
                  <p className="text-[11px] text-red-400 dark:text-red-500">
                    End your session
                  </p>
                </div>
              </button>
            </div>
          </motion.div>
          </Portal>
        )}
      </AnimatePresence>
    </div>
  );
}
