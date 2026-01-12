import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Login } from './pages/Login';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { VehicleList } from './pages/VehicleList';
import { VehicleForm } from './pages/VehicleForm';
import { VehicleTracking } from './pages/VehicleTracking';
import { RoutePlanning } from './pages/RoutePlanning';
import { Drivers } from './pages/Drivers';
import { DriverSchedule } from './pages/DriverSchedule';
import { DriverPerformance } from './pages/DriverPerformance';
import { Maintenance } from './pages/Maintenance';
import { MaintenanceSchedulePage } from './pages/maintenance/MaintenanceSchedule';
import { FuelTracking } from './pages/FuelTracking';
import { Reports } from './pages/Reports';
import ComplianceDashboard from './pages/compliance/ComplianceDashboard';
import ComplianceAlerts from './pages/compliance/ComplianceAlerts';
import ComplianceDocuments from './pages/compliance/ComplianceDocuments';
import DocumentRenewal from './pages/compliance/DocumentRenewal';
import ComplianceViolations from './pages/compliance/ComplianceViolations';
import Inventory from './pages/Inventory';
import Settings from './pages/Settings';
import { ItemIssue } from './pages/inventory/ItemIssue';
import { ItemRegistration } from './pages/inventory/ItemRegistration';
import LowStockAlerts from './pages/inventory/LowStockAlerts';
import Suppliers from './pages/inventory/Suppliers';
import VehicleRegistration from './pages/VehicleRegistration';
import RetiredVehicles from './pages/RetiredVehicles';

// Placeholder component for pages under development
function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6">
        <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      </div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{title}</h1>
      <p className="text-slate-500 dark:text-slate-400 max-w-md">{description}</p>
      <p className="mt-4 text-sm text-blue-600 dark:text-blue-400 font-medium">Coming Soon</p>
    </div>
  );
}

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Layout />
                </PrivateRoute>
              }
            >
              {/* Dashboard */}
              <Route index element={<Dashboard />} />
              
              {/* Fleet / Vehicles */}
              <Route path="vehicles" element={<VehicleList />} />
              <Route path="vehicles/new" element={<VehicleForm />} />
              <Route path="vehicles/edit/:id" element={<VehicleForm />} />
              <Route path="vehicles/registration" element={<VehicleRegistration />} />
              <Route path="vehicles/retired" element={<RetiredVehicles />} />
              <Route path="vehicles/tracking" element={<VehicleTracking />} />
              <Route path="vehicles/routes" element={<RoutePlanning />} />
              
              {/* Drivers */}
              <Route path="drivers" element={<Drivers />} />
              <Route path="drivers/new" element={<PlaceholderPage title="Add Driver" description="Add a new driver to your fleet management system." />} />
              <Route path="drivers/schedule" element={<DriverSchedule />} />
              <Route path="drivers/performance" element={<DriverPerformance />} />
              <Route path="drivers/training" element={<PlaceholderPage title="Training Records" description="Manage driver training certifications and compliance records." />} />
              
              {/* Maintenance */}
              <Route path="maintenance" element={<Maintenance />} />
              <Route path="maintenance/schedule" element={<MaintenanceSchedulePage />} />
              <Route path="maintenance/pending" element={<PlaceholderPage title="Pending Tasks" description="View and manage pending maintenance tasks and work orders." />} />
              <Route path="maintenance/providers" element={<PlaceholderPage title="Service Providers" description="Manage your network of service providers and vendors." />} />
              <Route path="maintenance/costs" element={<PlaceholderPage title="Cost Analysis" description="Analyze maintenance costs and identify optimization opportunities." />} />
              
              {/* Fuel */}
              <Route path="fuel" element={<FuelTracking />} />
              <Route path="fuel/add" element={<PlaceholderPage title="Add Fuel Record" description="Record a new fuel purchase or charging session." />} />
              <Route path="fuel/analytics" element={<PlaceholderPage title="Fuel Analytics" description="In-depth fuel consumption analytics and reporting." />} />
              <Route path="fuel/electric" element={<PlaceholderPage title="Electric Charging" description="Manage electric vehicle charging stations and records." />} />
              <Route path="fuel/efficiency" element={<PlaceholderPage title="Efficiency Reports" description="Track and improve fleet fuel efficiency." />} />
              
              {/* Inventory */}
              <Route path="inventory" element={<Inventory />} />
              <Route path="inventory/issue" element={<ItemIssue />} />
              <Route path="inventory/register" element={<ItemRegistration />} />
              <Route path="inventory/alerts" element={<LowStockAlerts />} />
              <Route path="inventory/suppliers" element={<Suppliers />} />
              
              {/* Compliance */}
              <Route path="compliance" element={<ComplianceDashboard />} />
              <Route path="compliance/alerts" element={<ComplianceAlerts />} />
              <Route path="compliance/documents" element={<ComplianceDocuments />} />
              <Route path="compliance/renew" element={<DocumentRenewal />} />
              <Route path="compliance/violations" element={<ComplianceViolations />} />
              <Route path="compliance/audits" element={<PlaceholderPage title="Audits" description="Manage compliance audits and inspection records." />} />
              
              {/* Reports */}
              <Route path="reports" element={<Reports />} />
              <Route path="reports/fleet" element={<PlaceholderPage title="Fleet Reports" description="Comprehensive fleet performance and utilization reports." />} />
              <Route path="reports/financial" element={<PlaceholderPage title="Financial Reports" description="Cost analysis and financial performance reports." />} />
              <Route path="reports/operations" element={<PlaceholderPage title="Operations Reports" description="Daily operations and logistics reporting." />} />
              <Route path="reports/custom" element={<PlaceholderPage title="Custom Reports" description="Build custom reports with your preferred metrics." />} />
              
              {/* Settings */}
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}