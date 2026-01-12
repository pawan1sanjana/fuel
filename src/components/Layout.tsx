import { Outlet, useLocation } from 'react-router-dom';
import { SidebarWithSubmenu } from './SidebarWithSubmenu';
import { ThemeToggle } from './ThemeToggle';
import { ScrollToTop } from './ScrollToTop';
import { PageLoader } from './PageLoader';
import Footer from './Footer';
import { Menu } from 'lucide-react';
import NotificationBell from './NotificationBell';
import { UserProfileDropdown } from './UserProfileDropdown';
import { useState, useEffect } from 'react';

export function Layout() {
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 400);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    // Add more path mappings as needed
  };

  const getBreadcrumb = () => {
    const path = location.pathname;
    if (path === '/') return null;
    
    const parts = path.split('/').filter(Boolean);
    if (parts.length <= 1) return null;
    
    return (
      <span className="text-slate-400 dark:text-slate-500 text-sm font-normal ml-2">
        / {parts[0].charAt(0).toUpperCase() + parts[0].slice(1)}
      </span>
    );
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <PageLoader isVisible={isLoading} message="Loading..." />
      
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 dark:bg-black/70 z-40 lg:hidden transition-colors duration-300"
          onClick={() => setSidebarOpen(false)}
          role="button"
          tabIndex={-1}
        />
      )}
      
      {/* Sidebar */}
      <div
        className={`
          fixed lg:static inset-y-0 left-0 z-50 transform transition-transform duration-300 lg:transform-none
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <SidebarWithSubmenu />
      </div>

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header 
          className="flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 backdrop-blur-sm transition-all duration-300"
          style={{ opacity: isLoading ? 0.6 : 1 }}
        >
          <div className="flex items-center gap-4 flex-1">
            {/* Mobile menu button */}
            <button
              onClick={() => setSidebarOpen((v) => !v)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 lg:hidden transition-colors duration-200"
              aria-label="Toggle sidebar menu"
            >
              <Menu className="w-5 h-5 text-slate-700 dark:text-slate-300" />
            </button>

            <div className="hidden md:block">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50 transition-colors duration-300">
                {getPageTitle()}
                {getBreadcrumb()}
              </h2>
            </div>
          </div>
          
          <div className="flex items-center gap-2 lg:gap-3 ml-2 sm:ml-4">
            {/* Theme Toggle - visible on larger screens */}
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>

            {/* Notification Bell */}
            <NotificationBell />

            {/* Divider */}
            <div className="hidden sm:block h-8 w-px bg-slate-300 dark:bg-slate-700 mx-1 transition-colors duration-300" />

            {/* User Profile Dropdown */}
            <UserProfileDropdown />
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-4 lg:p-6 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
          <div className={`transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
            <Outlet />
          </div>
        </main>

        {/* Footer */}
        <Footer />
      </div>
      
      <ScrollToTop />
    </div>
  );
}