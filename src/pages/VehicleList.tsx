import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, Filter, Edit, Trash2, ChevronDown, ArrowUpDown, Eye, Download, X, FileText, FileSpreadsheet, Printer } from 'lucide-react';
import { vehicleService, Vehicle } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { SpinnerLoader } from '../components/PageLoader';

type SortKey = keyof Vehicle | 'none';
type SortDirection = 'asc' | 'desc';

interface Filters {
  brand: string;
  vehicleType: string;
  fuelType: string;
  transmission: string;
  ownership: string;
  purpose: string;
  currentFactory: string;
  insuranceStatus: string;
}

export const VehicleList: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('none');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [filters, setFilters] = useState<Filters>({
    brand: 'All',
    vehicleType: 'All',
    fuelType: 'All',
    transmission: 'All',
    ownership: 'All',
    purpose: 'All',
    currentFactory: 'All',
    insuranceStatus: 'All'
  });

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    setLoading(true);
    const data = await vehicleService.getAll();
    setVehicles(data);
    setLoading(false);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this vehicle?')) {
      await vehicleService.delete(id);
      fetchVehicles();
    }
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  // Get unique values for filter dropdowns
  const getUniqueValues = (key: keyof Vehicle) => {
    const values = vehicles.map(v => v[key]).filter(Boolean);
    return ['All', ...Array.from(new Set(values))];
  };

  const filteredVehicles = vehicles.filter(v => {
    const matchesSearch = 
      v.fleetId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.licenseNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.brand?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      v.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.chassisNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.vehicleType?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilters = 
      (filters.brand === 'All' || v.brand === filters.brand) &&
      (filters.vehicleType === 'All' || v.vehicleType === filters.vehicleType) &&
      (filters.fuelType === 'All' || v.fuelType === filters.fuelType) &&
      (filters.transmission === 'All' || v.transmission === filters.transmission) &&
      (filters.ownership === 'All' || v.leaseOrOwn === filters.ownership) &&
      (filters.purpose === 'All' || v.purposeOfUse === filters.purpose) &&
      (filters.currentFactory === 'All' || v.currentAvailableFactory === filters.currentFactory) &&
      (filters.insuranceStatus === 'All' || v.insuredMethod === filters.insuranceStatus);
    
    return matchesSearch && matchesFilters;
  });

  const sortedVehicles = [...filteredVehicles].sort((a, b) => {
    if (sortKey === 'none') return 0;
    
    const aValue = a[sortKey];
    const bValue = b[sortKey];
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }
    
    return 0;
  });

  const activeFilterCount = Object.values(filters).filter(v => v !== 'All').length;

  const clearAllFilters = () => {
    setFilters({
      brand: 'All',
      vehicleType: 'All',
      fuelType: 'All',
      transmission: 'All',
      ownership: 'All',
      purpose: 'All',
      currentFactory: 'All',
      insuranceStatus: 'All'
    });
  };

  // Export Functions
  const exportToCSV = () => {
    const headers = [
      'Fleet ID', 'License No', 'Vehicle Type', 'Brand', 'Model', 'Fuel Type',
      'Transmission', 'Chassis No', 'YOM', 'YOR', 'Registered Factory',
      'Current Factory', 'CR', 'CR Location', 'Purpose', 'Ownership',
      'Insurance', 'Valuation'
    ];

    const csvData = sortedVehicles.map(v => [
      v.fleetId || '',
      v.licenseNo || '',
      v.vehicleType || '',
      v.brand || '',
      v.model || '',
      v.fuelType || '',
      v.transmission || '',
      v.chassisNo || '',
      v.yearOfManufacture || '',
      v.yearOfRegistration || '',
      v.registeredFactory || '',
      v.currentAvailableFactory || '',
      v.certificateOfRegistration || '',
      v.crAvailableLocation || '',
      v.purposeOfUse || '',
      v.leaseOrOwn || '',
      v.insuredMethod || '',
      v.currentValuation || ''
    ]);

    const csv = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fleet-inventory-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportToPDF = () => {
    window.print();
  };

  const exportToExcel = () => {
    // Create HTML table for Excel
    const table = document.createElement('table');
    const thead = table.createTHead();
    const headerRow = thead.insertRow();
    
    const headers = [
      'Fleet ID', 'License No', 'Vehicle Type', 'Brand', 'Model', 'Fuel Type',
      'Transmission', 'Chassis No', 'YOM', 'YOR', 'Registered Factory',
      'Current Factory', 'CR', 'CR Location', 'Purpose', 'Ownership',
      'Insurance', 'Valuation'
    ];

    headers.forEach(header => {
      const th = document.createElement('th');
      th.textContent = header;
      headerRow.appendChild(th);
    });

    const tbody = table.createTBody();
    sortedVehicles.forEach(v => {
      const row = tbody.insertRow();
      [
        v.fleetId, v.licenseNo, v.vehicleType, v.brand, v.model, v.fuelType,
        v.transmission, v.chassisNo, v.yearOfManufacture, v.yearOfRegistration,
        v.registeredFactory, v.currentAvailableFactory, v.certificateOfRegistration,
        v.crAvailableLocation, v.purposeOfUse, v.leaseOrOwn, v.insuredMethod,
        v.currentValuation ? `$${v.currentValuation.toLocaleString()}` : ''
      ].forEach(value => {
        const cell = row.insertCell();
        cell.textContent = String(value || '—');
      });
    });

    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
        <head>
          <meta charset="utf-8">
          <style>
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; font-weight: bold; }
          </style>
        </head>
        <body>${table.outerHTML}</body>
      </html>
    `;

    const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fleet-inventory-${new Date().toISOString().split('T')[0]}.xls`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const SortHeader = ({ label, sortId }: { label: string; sortId: SortKey }) => (
    <button
      onClick={() => handleSort(sortId)}
      className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white transition-colors"
    >
      {label}
      {sortKey === sortId && (
        <ArrowUpDown className={`w-4 h-4 transition-transform ${sortDirection === 'desc' ? 'rotate-180' : ''}`} />
      )}
    </button>
  );

  const ActionButtons = ({ vehicle }: { vehicle: Vehicle }) => (
    <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          navigate(`/vehicles/${vehicle.fleetId}`);
        }}
        className="inline-flex items-center justify-center p-2 rounded-md text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
        title="View details"
        aria-label="View vehicle details"
      >
        <Eye className="w-4 h-4" />
      </button>
      {isAdmin && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/vehicles/edit/${vehicle.fleetId}`);
            }}
            className="inline-flex items-center justify-center p-2 rounded-md text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
            title="Edit vehicle"
            aria-label="Edit vehicle"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button 
            onClick={(e) => handleDelete(vehicle.fleetId!, e)} 
            className="inline-flex items-center justify-center p-2 rounded-md text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
            title="Delete vehicle"
            aria-label="Delete vehicle"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Print Styles */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print-area, .print-area * { visibility: visible; }
          .print-area { position: absolute; left: 0; top: 0; width: 100%; }
          .no-print { display: none !important; }
          table { font-size: 10px; }
          th, td { padding: 4px !important; }
        }
      `}</style>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 no-print">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Fleet Inventory</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Total <span className="font-semibold text-slate-900 dark:text-white">{vehicles.length}</span> vehicles registered in the system.
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex gap-2">
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            <FileSpreadsheet className="w-4 h-4" />
            CSV
          </button>
          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            <FileText className="w-4 h-4" />
            Excel
          </button>
          <button
            onClick={exportToPDF}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row gap-4 no-print">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by Fleet ID, License No, Brand, Model, Chassis No..." 
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white placeholder-slate-400"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowFilterPanel(!showFilterPanel)}
            className={`flex items-center gap-2 px-4 py-2.5 border rounded-lg text-sm font-medium transition-colors ${
              showFilterPanel || activeFilterCount > 0
                ? 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-500/10 dark:border-blue-500/30 dark:text-blue-400'
                : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            <Filter className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="bg-blue-600 text-white text-xs px-1.5 py-0.5 rounded-full">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Advanced Filter Panel */}
      {showFilterPanel && (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 no-print">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Advanced Filters</h3>
            <div className="flex gap-2">
              {activeFilterCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium"
                >
                  Clear All
                </button>
              )}
              <button
                onClick={() => setShowFilterPanel(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Brand</label>
              <select
                value={filters.brand}
                onChange={(e) => setFilters({ ...filters, brand: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              >
                {getUniqueValues('brand').map(value => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Vehicle Type</label>
              <select
                value={filters.vehicleType}
                onChange={(e) => setFilters({ ...filters, vehicleType: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              >
                {getUniqueValues('vehicleType').map(value => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Fuel Type</label>
              <select
                value={filters.fuelType}
                onChange={(e) => setFilters({ ...filters, fuelType: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              >
                {getUniqueValues('fuelType').map(value => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Transmission</label>
              <select
                value={filters.transmission}
                onChange={(e) => setFilters({ ...filters, transmission: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              >
                {getUniqueValues('transmission').map(value => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Ownership</label>
              <select
                value={filters.ownership}
                onChange={(e) => setFilters({ ...filters, ownership: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              >
                {getUniqueValues('leaseOrOwn').map(value => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Purpose</label>
              <select
                value={filters.purpose}
                onChange={(e) => setFilters({ ...filters, purpose: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              >
                {getUniqueValues('purposeOfUse').map(value => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Current Factory</label>
              <select
                value={filters.currentFactory}
                onChange={(e) => setFilters({ ...filters, currentFactory: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              >
                {getUniqueValues('currentAvailableFactory').map(value => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Insurance</label>
              <select
                value={filters.insuranceStatus}
                onChange={(e) => setFilters({ ...filters, insuranceStatus: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              >
                {getUniqueValues('insuredMethod').map(value => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Active Filters Display */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2 no-print">
          {Object.entries(filters).map(([key, value]) => {
            if (value === 'All') return null;
            return (
              <span
                key={key}
                className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 rounded-full text-sm"
              >
                <span className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>
                <span>{value}</span>
                <button
                  onClick={() => setFilters({ ...filters, [key]: 'All' })}
                  className="ml-1 hover:bg-blue-100 dark:hover:bg-blue-500/20 rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      {/* Table Container */}
      <div className="print-area">
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px] no-print">
            <div className="text-center">
              <SpinnerLoader size="lg" />
              <p className="mt-4 text-slate-500 dark:text-slate-400">Loading vehicles...</p>
            </div>
          </div>
        ) : sortedVehicles.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-lg border-2 border-dashed border-slate-200 dark:border-slate-700 no-print">
            <div className="text-5xl mb-4">🚗</div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">No vehicles found</h3>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Try adjusting your search or filter settings.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                  <th className="px-4 py-3 text-left text-xs">
                    <SortHeader label="Fleet ID" sortId="fleetId" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs">
                    <SortHeader label="License No" sortId="licenseNo" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs">
                    <SortHeader label="Vehicle Type" sortId="vehicleType" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs">
                    <SortHeader label="Brand" sortId="brand" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs">
                    <SortHeader label="Model" sortId="model" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs">
                    <SortHeader label="Fuel Type" sortId="fuelType" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs">
                    <SortHeader label="Transmission" sortId="transmission" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs">
                    <SortHeader label="Chassis No" sortId="chassisNo" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs">
                    <SortHeader label="YOM" sortId="yearOfManufacture" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs">
                    <SortHeader label="YOR" sortId="yearOfRegistration" />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Reg. Factory</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Current Factory</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">CR</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Location</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Purpose</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Ownership</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">Insurance</th>
                  <th className="px-4 py-3 text-left text-xs">
                    <SortHeader label="Valuation" sortId="currentValuation" />
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-slate-700 dark:text-slate-300 no-print">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700 bg-white dark:bg-slate-800">
                {sortedVehicles.map((vehicle) => (
                  <tr 
                    key={vehicle.fleetId}
                    onClick={() => navigate(`/vehicles/${vehicle.fleetId}`)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3">
                      <span className="text-sm font-medium text-slate-900 dark:text-white">{vehicle.fleetId || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-700 dark:text-slate-300">{vehicle.licenseNo || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-700 dark:text-slate-300">{vehicle.vehicleType || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">{vehicle.brand || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-700 dark:text-slate-300">{vehicle.model || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-700 dark:text-slate-300">{vehicle.fuelType || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-700 dark:text-slate-300">{vehicle.transmission || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-700 dark:text-slate-300 font-mono text-xs">{vehicle.chassisNo || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-medium text-slate-900 dark:text-white">{vehicle.yearOfManufacture || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-700 dark:text-slate-300">{vehicle.yearOfRegistration || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-700 dark:text-slate-300">{vehicle.registeredFactory || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-700 dark:text-slate-300">{vehicle.currentAvailableFactory || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-700 dark:text-slate-300">{vehicle.certificateOfRegistration || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-700 dark:text-slate-300">{vehicle.crAvailableLocation || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-700 dark:text-slate-300">{vehicle.purposeOfUse || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-700 dark:text-slate-300">{vehicle.leaseOrOwn || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-700 dark:text-slate-300">{vehicle.insuredMethod || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {vehicle.currentValuation ? `${vehicle.currentValuation.toLocaleString()}` : '—'}
                      </span>
                    </td>
                    
                    {/* Actions */}
                    <td className="px-4 py-3 no-print">
                      <ActionButtons vehicle={vehicle} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Results Counter */}
      {!loading && vehicles.length > 0 && (
        <div className="text-xs text-slate-500 dark:text-slate-400 text-center no-print">
          Showing <span className="font-semibold text-slate-700 dark:text-slate-300">{sortedVehicles.length}</span> of <span className="font-semibold text-slate-700 dark:text-slate-300">{vehicles.length}</span> vehicles
        </div>
      )}
    </div>
  );
};