import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export interface Vehicle {
  fleetId: string;
  licenseNo: string;
  vehicleType: string;
  brand: string;
  model: string;
  year: number;
  vin: string;
  licensePlate: string;
  fuelType: string;
  imageUrl?: string;
  lastMaintenance?: string;
  mileage: number;
  transmission: 'Manual' | 'Automatic' | 'Semi-Automatic';
  chassisNo: string;
  yearOfManufacture: number;
  yearOfRegistration: number;

  registeredFactory: string;
  currentAvailableFactory: string;
  crAvailableLocation: string;
  certificateOfRegistration: string;

  purposeOfUse: string;
  leaseOrOwn: 'Lease' | 'Own';
  insuredMethod: 'Fully' | '3rd Party';
  currentValuation: number;
  status: 'Active' | 'Retired' | 'Sold';



  
}

export interface Driver {
  _id: string;
  name: string;
  licenseNumber: string;
  phone: string;
  email: string;
  status: 'Active' | 'On Leave' | 'Inactive';
  vehicleId?: string;
}

export interface MaintenanceRecord {
  _id: string;
  vehicleId: string;
  vehicleName: string;
  date: string;
  serviceType: string;
  cost: number;
  status: 'Completed' | 'Pending' | 'In Progress';
  provider: string;
}

export interface FuelLog {
  _id: string;
  vehicleId: string;
  vehicleName: string;
  date: string;
  gallons: number;
  cost: number;
  mileage: number;
  location: string;
}

export interface InventoryItem {
  _id: string;
  partName: string;
  sku: string;
  category: string;
  supplier?: string;
  location?: string;

  quantity: number;
  minStock: number;
  maxStock?: number;
  reorderPoint?: number;
  leadTimeDays?: number;
  lastRestocked?: string;

  unitPrice: number;
}

export interface ComplianceRecord {
  _id: string;
  vehicleName: string;
  type: 'Insurance' | 'Registration' | 'Safety Inspection' | 'Emissions';
  expiryDate: string;
  status: 'Valid' | 'Expiring Soon' | 'Expired';
}

export interface Supplier {
  id: string;
  name: string;
  code: string;
  status: 'Active' | 'Inactive' | 'Suspended';
  rating: number;
  reviewCount: number;
  categories: string[];
  contact: {
    name: string;
    email: string;
    phone: string;
    position: string;
  };
  performance: {
    onTimeDelivery: number;
    qualityScore: number;
    responseTime: number;
  };
  financials: {
    paymentTerms: string;
    currency: string;
    creditLimit: number;
    totalOrders: number;
    totalValue: number;
  };
}

// Mock Data
let mockVehicles: Vehicle[] = [
  { fleetId: '1', licenseNo: 'BAT1234', vehicleType: 'SUV', brand: 'Toyota', model: 'Camry', chassisNo: '1HGBB2F5', year: 2022, vin: '1HGCM826', licensePlate: 'ABC-1234', transmission: 'Manual', fuelType: 'Hybrid', mileage: 15200, yearOfManufacture: 2022, yearOfRegistration: 2023, registeredFactory: 'Toyota Factory', currentAvailableFactory: 'Toyota Factory', crAvailableLocation: 'Toyota Factory', purposeOfUse: 'Business', leaseOrOwn: 'Own', insuredMethod: 'Fully', currentValuation: 25000, imageUrl: 'https://images.unsplash.com/photo-1621007947382-bb3c3968e3bb?auto=format&fit=crop&q=80&w=400', certificateOfRegistration: 'DTF', status: 'Active' },
  { fleetId: '2', licenseNo: 'TRK9876', vehicleType: 'Truck', brand: 'Ford', model: 'F-150', chassisNo: '1FTFW1E8', year: 2021, vin: '1FTFW1E8', licensePlate: 'TRK-9876', transmission: 'Automatic', fuelType: 'Gasoline', mileage: 45000, yearOfManufacture: 2021, yearOfRegistration: 2023, registeredFactory: 'Ford Factory', currentAvailableFactory: 'Ford Factory', crAvailableLocation: 'Ford Factory', purposeOfUse:'Business' , leaseOrOwn:'Lease' , insuredMethod:'3rd Party' , currentValuation : 35000 , imageUrl : "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&q=80&w=400", certificateOfRegistration: 'KTF', status: 'Active' },
  { fleetId: '3', licenseNo: 'EV5555', vehicleType: 'Electric Vehicle', brand: 'Tesla', model: 'Model 3', chassisNo:'5YJ3E1EA' , year : 2023 , vin:'5YJ3E1EA' , licensePlate:'EV-5555' , transmission:'Semi-Automatic' , fuelType:'Electric' , mileage : 5200 , yearOfManufacture : 2023 , yearOfRegistration : 2024 , registeredFactory : "Tesla Factory" , currentAvailableFactory : "Tesla Factory" , crAvailableLocation : "Tesla Factory" , purposeOfUse:"Business", leaseOrOwn:"Own", insuredMethod:"Fully", currentValuation : 45000, imageUrl : "https://images.unsplash.com/photo-1536700503339-1e4b06520771?auto=format&fit=crop&q=80&w=400", certificateOfRegistration: '789012', status: 'Active' },
];

let mockDrivers: Driver[] = [
  { _id: 'd1', name: 'John Doe', licenseNumber: 'D-123456', phone: '555-0101', email: 'john@fleet.com', status: 'Active', vehicleId: '1' },
  { _id: 'd2', name: 'Jane Smith', licenseNumber: 'D-789012', phone: '555-0102', email: 'jane@fleet.com', status: 'Active', vehicleId: '2' },
  { _id: 'd3', name: 'Mike Ross', licenseNumber: 'D-345678', phone: '555-0103', email: 'mike@fleet.com', status: 'On Leave' },
];

// legacy mockMaintenance removed; maintenanceService now uses localStorage-backed data.

let mockFuelLogs: FuelLog[] = [
  { _id: 'f1', vehicleId: '1', vehicleName: 'Toyota Camry', date: '2024-03-20', gallons: 12.5, cost: 45.25, mileage: 15150, location: 'Shell Station #4' },
  { _id: 'f2', vehicleId: '2', vehicleName: 'Ford F-150', date: '2024-03-22', gallons: 22.0, cost: 88.50, mileage: 44950, location: 'Truck Stop Exit 12' },
];

let mockInventory: InventoryItem[] = [
  {
    _id: 'i1',
    partName: 'Brake Pads (Front Set)',
    sku: 'BP-2024-FR',
    category: 'brakes',
    supplier: 'AutoParts Direct',
    location: 'Warehouse A - Shelf 12 / Bin 3',
    quantity: 12,
    minStock: 8,
    maxStock: 40,
    reorderPoint: 10,
    leadTimeDays: 3,
    lastRestocked: '2024-02-15',
    unitPrice: 45,
  },
  {
    _id: 'i2',
    partName: 'Oil Filter (Toyota)',
    sku: 'OF-TOY-01',
    category: 'filters',
    supplier: 'Fleet Supplies Co',
    location: 'Warehouse A - Shelf 03 / Bin 1',
    quantity: 24,
    minStock: 10,
    maxStock: 60,
    reorderPoint: 18,
    leadTimeDays: 2,
    lastRestocked: '2024-03-01',
    unitPrice: 15,
  },
  {
    _id: 'i3',
    partName: 'Wiper Blades (Universal 24")',
    sku: 'WB-UNI-24',
    category: 'body',
    supplier: 'Industrial Parts Inc',
    location: 'Warehouse B - Shelf 02 / Bin 4',
    quantity: 4,
    minStock: 8,
    maxStock: 30,
    reorderPoint: 10,
    leadTimeDays: 4,
    lastRestocked: '2024-01-20',
    unitPrice: 20,
  },
  {
    _id: 'i4',
    partName: 'Air Filter (Universal)',
    sku: 'AF-UNI-02',
    category: 'filters',
    supplier: 'AutoParts Direct',
    location: 'Warehouse A - Shelf 03 / Bin 2',
    quantity: 6,
    minStock: 12,
    maxStock: 50,
    reorderPoint: 14,
    leadTimeDays: 3,
    lastRestocked: '2024-02-04',
    unitPrice: 22,
  },
  {
    _id: 'i5',
    partName: 'Engine Oil (5W-30) - 1qt',
    sku: 'OIL-5W30-1Q',
    category: 'engine',
    supplier: 'Fleet Supplies Co',
    location: 'Warehouse A - Fluids Rack / Bay 1',
    quantity: 18,
    minStock: 24,
    maxStock: 120,
    reorderPoint: 30,
    leadTimeDays: 2,
    lastRestocked: '2024-03-10',
    unitPrice: 6.5,
  },
  {
    _id: 'i6',
    partName: 'Tire (All-Season 225/65R17)',
    sku: 'TIRE-AS-225-65-17',
    category: 'tires',
    supplier: 'Global Auto Supply',
    location: 'Tire Cage / Rack 2',
    quantity: 2,
    minStock: 6,
    maxStock: 20,
    reorderPoint: 6,
    leadTimeDays: 7,
    lastRestocked: '2024-02-01',
    unitPrice: 165,
  },
  {
    _id: 'i7',
    partName: 'Battery (12V 70Ah)',
    sku: 'BAT-12V-70',
    category: 'electrical',
    supplier: 'Industrial Parts Inc',
    location: 'Warehouse B - Shelf 06 / Bin 1',
    quantity: 0,
    minStock: 4,
    maxStock: 16,
    reorderPoint: 4,
    leadTimeDays: 5,
    lastRestocked: '2023-12-18',
    unitPrice: 140,
  },
  {
    _id: 'i8',
    partName: 'Brake Fluid DOT-4 - 1L',
    sku: 'BF-DOT4-1L',
    category: 'brakes',
    supplier: 'Fleet Supplies Co',
    location: 'Warehouse A - Fluids Rack / Bay 2',
    quantity: 7,
    minStock: 10,
    maxStock: 40,
    reorderPoint: 12,
    leadTimeDays: 2,
    lastRestocked: '2024-02-25',
    unitPrice: 9.75,
  },
  {
    _id: 'i9',
    partName: 'Spark Plug (NGK Iridium)',
    sku: 'SP-NGK-IR',
    category: 'engine',
    supplier: 'AutoParts Direct',
    location: 'Warehouse A - Shelf 05 / Bin 3',
    quantity: 16,
    minStock: 16,
    maxStock: 80,
    reorderPoint: 20,
    leadTimeDays: 3,
    lastRestocked: '2024-01-12',
    unitPrice: 8,
  },
  {
    _id: 'i10',
    partName: 'Headlight Bulb (H11)',
    sku: 'HL-H11-02',
    category: 'electrical',
    supplier: 'Global Auto Supply',
    location: 'Warehouse B - Shelf 01 / Bin 2',
    quantity: 9,
    minStock: 10,
    maxStock: 40,
    reorderPoint: 12,
    leadTimeDays: 6,
    lastRestocked: '2024-01-30',
    unitPrice: 18,
  },
];

// legacy mockCompliance removed; complianceService now uses localStorage-backed data.

let mockSuppliers: Supplier[] = [
  {
    id: 'SUP-001',
    name: 'AutoParts Direct',
    code: 'APD-HQ',
    status: 'Active',
    rating: 4.8,
    reviewCount: 156,
    categories: ['Engine Parts', 'Brakes', 'Filters'],
    contact: {
      name: 'Sarah Miller',
      email: 's.miller@autopartsdirect.com',
      phone: '+1 (555) 012-3456',
      position: 'Account Manager'
    },
    performance: {
      onTimeDelivery: 98.5,
      qualityScore: 4.9,
      responseTime: 2.4
    },
    financials: {
      paymentTerms: 'Net 30',
      currency: 'USD',
      creditLimit: 50000,
      totalOrders: 124,
      totalValue: 45670
    }
  },
  {
    id: 'SUP-002',
    name: 'Global Auto Supply',
    code: 'GAS-CORP',
    status: 'Active',
    rating: 4.2,
    reviewCount: 89,
    categories: ['Tires', 'Suspension', 'Body'],
    contact: {
      name: 'James Wilson',
      email: 'j.wilson@globalsupply.net',
      phone: '+1 (555) 987-6543',
      position: 'Sales Director'
    },
    performance: {
      onTimeDelivery: 92.1,
      qualityScore: 4.5,
      responseTime: 8.5
    },
    financials: {
      paymentTerms: 'Net 15',
      currency: 'USD',
      creditLimit: 25000,
      totalOrders: 45,
      totalValue: 28900
    }
  }
];

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const USE_MOCK = true;

export const vehicleService = {
  getAll: async () => { if (USE_MOCK) { await sleep(300); return [...mockVehicles]; } const res = await axios.get(`${API_URL}/vehicles`); return res.data; },
  getById: async (id: string) => { if (USE_MOCK) { await sleep(200); return mockVehicles.find(v => v.fleetId === id); } const res = await axios.get(`${API_URL}/vehicles/${id}`); return res.data; },
  create: async (data: any) => { if (USE_MOCK) { await sleep(400); const n = { ...data, _id: Date.now().toString() }; mockVehicles.push(n); return n; } const res = await axios.post(`${API_URL}/vehicles`, data); return res.data; },
  update: async (id: string, data: any) => { if (USE_MOCK) { await sleep(400); const i = mockVehicles.findIndex(v => v.fleetId === id); if (i !== -1) mockVehicles[i] = { ...mockVehicles[i], ...data }; return mockVehicles[i]; } const res = await axios.put(`${API_URL}/vehicles/${id}`, data); return res.data; },
  delete: async (id: string) => { if (USE_MOCK) { await sleep(300); mockVehicles = mockVehicles.filter(v => v.fleetId !== id); return; } await axios.delete(`${API_URL}/vehicles/${id}`); }
};

export const driverService = {
  getAll: async () => { await sleep(300); return [...mockDrivers]; }
};

// --- Advanced Maintenance & Work Orders ---
export interface MaintenanceSchedule {
  id: string;
  vehicleId: string;
  serviceName: string;
  intervalKm?: number;
  intervalMonths?: number;
  lastServiceKm: number;
  lastServiceDate: string;
  nextDueKm?: number;
  nextDueDate?: string;
  status: 'Upcoming' | 'Overdue' | 'Due Soon';
}

export interface MaintenanceTask {
  id: string;
  vehicleId: string;
  vehiclePlate: string;
  serviceType: 'Routine' | 'Repair' | 'Breakdown' | 'Tyre' | 'Battery' | 'Other';
  description: string;
  provider: string;
  date: string;
  nextServiceDate?: string;
  odometer: number;
  costs: {
    parts: number;
    labor: number;
    other: number;
  };
  totalCost: number;
  status: 'Pending' | 'In Progress' | 'Completed';
  technician?: string;
  partsUsed?: {
    partId: string;
    partName: string;
    quantity: number;
    unitPrice: number;
  }[];
  checklist?: {
    id: string;
    task: string;
    completed: boolean;
  }[];
}

const MAINTENANCE_KEY = 'fm_maintenance_v1';
const SCHEDULE_KEY = 'fm_maintenance_schedules_v1';

export const maintenanceService = {
  getSchedules: async (vehicleId?: string): Promise<MaintenanceSchedule[]> => {
    await sleep(200);
    const saved = localStorage.getItem(SCHEDULE_KEY);
    const schedules: MaintenanceSchedule[] = saved ? JSON.parse(saved) : [];
    return vehicleId ? schedules.filter(s => s.vehicleId === vehicleId) : schedules;
  },

  addSchedule: async (schedule: Omit<MaintenanceSchedule, 'id' | 'status'>) => {
    const schedules = await maintenanceService.getSchedules();
    const newSchedule = { 
      ...schedule, 
      id: Math.random().toString(36).substr(2, 9),
      status: 'Upcoming' as const
    };
    schedules.push(newSchedule);
    localStorage.setItem(SCHEDULE_KEY, JSON.stringify(schedules));
    return newSchedule;
  },

  getAll: async (): Promise<MaintenanceTask[]> => {
    await sleep(300);
    const stored = localStorage.getItem(MAINTENANCE_KEY);
    if (!stored) {
      const initial: MaintenanceTask[] = [
        {
          id: 'm1',
          vehicleId: '1',
          vehiclePlate: 'WP-CBA-1234',
          serviceType: 'Routine',
          description: 'Full engine oil change and filter replacement',
          provider: 'Toyota Lanka',
          date: '2024-03-01',
          nextServiceDate: '2024-09-01',
          odometer: 45000,
          costs: { parts: 15000, labor: 5000, other: 0 },
          totalCost: 20000,
          status: 'Completed'
        }
      ];
      localStorage.setItem(MAINTENANCE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(stored);
  },

  async add(task: Omit<MaintenanceTask, 'id' | 'totalCost'>) {
    const tasks = await this.getAll();
    const totalCost = task.costs.parts + task.costs.labor + task.costs.other;
    const newTask = { ...task, id: Math.random().toString(36).substr(2, 9), totalCost };
    tasks.unshift(newTask);
    localStorage.setItem(MAINTENANCE_KEY, JSON.stringify(tasks));
    return newTask;
  },

  async updateStatus(id: string, status: 'Pending' | 'In Progress' | 'Completed') {
    const tasks = await this.getAll();
    const index = tasks.findIndex(t => t.id === id);
    if (index !== -1) {
      tasks[index].status = status;
      localStorage.setItem(MAINTENANCE_KEY, JSON.stringify(tasks));
      return tasks[index];
    }
    return null;
  },

  async getByVehicle(vehicleId: string): Promise<MaintenanceTask[]> {
    const tasks = await this.getAll();
    return tasks.filter(t => t.vehicleId === vehicleId);
  }
};

export const fuelService = {
  getAll: async () => { await sleep(300); return [...mockFuelLogs]; }
};

export const inventoryService = {
  getAll: async () => { await sleep(300); return [...mockInventory]; }
};

export interface ComplianceDocument {
  id: string;
  vehicleReg: string;
  type: string;
  category: 'Vehicle' | 'Environmental' | 'Insurance' | 'Driver' | 'Other';
  certificateNo: string;
  province?: string;
  effectiveDate: string;
  expiryDate: string;
  status: 'Valid' | 'Expired' | 'Expiring' | 'Pending';
  authority: string;
  cost: number;
}

export const complianceService = {
  getAll: async (): Promise<ComplianceDocument[]> => {
    await sleep(300);
    const saved = localStorage.getItem('fm_compliance_docs_v2');
    if (saved) return JSON.parse(saved);
    
    const defaults: ComplianceDocument[] = [
      {
        id: '1',
        vehicleReg: 'WP CBA-1234',
        type: 'Revenue License',
        category: 'Vehicle',
        certificateNo: 'RL-WP-2024-001',
        province: 'Western',
        effectiveDate: '2023-06-15',
        expiryDate: '2024-06-14',
        status: 'Valid',
        cost: 15450,
        authority: 'DMT Western'
      },
      {
        id: '2',
        vehicleReg: 'CP KJ-4567',
        type: 'Emission Certificate',
        category: 'Environmental',
        certificateNo: 'VET-2024-9921',
        province: 'Central',
        effectiveDate: '2024-01-10',
        expiryDate: '2025-01-09',
        status: 'Valid',
        cost: 1250,
        authority: 'CleanCo VET'
      }
    ];
    localStorage.setItem('fm_compliance_docs_v2', JSON.stringify(defaults));
    return defaults;
  },
  getById: async (id: string): Promise<ComplianceDocument | undefined> => {
    const docs = await complianceService.getAll();
    return docs.find(d => d.id === id);
  },
  create: async (data: Omit<ComplianceDocument, 'id' | 'status'>) => {
    await sleep(500);
    const docs = await complianceService.getAll();
    const expiryDate = new Date(data.expiryDate);
    const now = new Date();
    const thirtyDays = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000));
    
    let status: 'Valid' | 'Expiring' | 'Expired' = 'Valid';
    if (expiryDate < now) status = 'Expired';
    else if (expiryDate < thirtyDays) status = 'Expiring';

    const newDoc: ComplianceDocument = { 
      ...data, 
      id: Math.random().toString(36).substr(2, 9),
      status 
    };
    docs.unshift(newDoc);
    localStorage.setItem('fm_compliance_docs_v2', JSON.stringify(docs));
    return newDoc;
  },
  update: async (id: string, data: Partial<ComplianceDocument>) => {
    await sleep(400);
    const docs = await complianceService.getAll();
    const index = docs.findIndex(d => d.id === id);
    if (index !== -1) {
      const updated = { ...docs[index], ...data };
      
      // Re-calculate status if expiry date changed
      if (data.expiryDate) {
        const expiryDate = new Date(data.expiryDate);
        const now = new Date();
        const thirtyDays = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000));
        
        if (expiryDate < now) updated.status = 'Expired';
        else if (expiryDate < thirtyDays) updated.status = 'Expiring';
        else updated.status = 'Valid';
      }
      
      docs[index] = updated;
      localStorage.setItem('fm_compliance_docs_v2', JSON.stringify(docs));
      return updated;
    }
    return null;
  }
};

export const supplierService = {
  getAll: async () => {
    await sleep(300);
    const saved = localStorage.getItem('fm_suppliers_v1');
    if (saved) return JSON.parse(saved);
    return [...mockSuppliers];
  },
  create: async (data: any) => {
    await sleep(500);
    const suppliers = await supplierService.getAll();
    const newSupplier = {
      ...data,
      id: `SUP-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      createdAt: new Date().toISOString()
    };
    suppliers.unshift(newSupplier);
    localStorage.setItem('fm_suppliers_v1', JSON.stringify(suppliers));
    return newSupplier;
  },
  update: async (id: string, data: any) => {
    await sleep(400);
    const suppliers = await supplierService.getAll();
    const index = suppliers.findIndex((s: Supplier) => s.id === id);
    if (index !== -1) {
      suppliers[index] = { ...suppliers[index], ...data };
      localStorage.setItem('fm_suppliers_v1', JSON.stringify(suppliers));
      return suppliers[index];
    }
    return null;
  },
  delete: async (id: string) => {
    await sleep(300);
    const suppliers = await supplierService.getAll();
    const filtered = suppliers.filter((s: Supplier) => s.id !== id);
    localStorage.setItem('fm_suppliers_v1', JSON.stringify(filtered));
  }
};

// Fuel Allocation Service (LKR / Liters)
export interface FuelAllocation {
  id: string;
  vehicleId: string;
  vehicleNo: string;
  monthlyQuotaLkr: number;
  monthlyQuotaLiters: number;
  remainingLkr: number;
  lastAllocationDate: string;
}

export interface FuelDailyLog {
  id: string;
  vehicleId: string;
  date: string;
  litersUsed: number;
  costLkr: number;
  mileageKm: number;
  efficiencyKmpl: number;
  driverId: string;
}

export const fuelManagementService = {
  getAllocations: async (): Promise<FuelAllocation[]> => {
    await sleep(300);
    const saved = localStorage.getItem('fm_fuel_allocations_v2');
    if (saved) return JSON.parse(saved);
    return [];
  },
  saveAllocation: async (alloc: Omit<FuelAllocation, 'id'>) => {
    await sleep(400);
    const current = await fuelManagementService.getAllocations();
    const index = current.findIndex(a => a.vehicleId === alloc.vehicleId);
    let updated;
    if (index !== -1) {
      updated = [...current];
      updated[index] = { ...current[index], ...alloc };
    } else {
      updated = [...current, { ...alloc, id: Date.now().toString() }];
    }
    localStorage.setItem('fm_fuel_allocations_v2', JSON.stringify(updated));
  },
  getDailyLogs: async (vehicleId: string): Promise<FuelDailyLog[]> => {
    await sleep(200);
    const saved = localStorage.getItem(`fm_fuel_daily_logs_${vehicleId}`);
    return saved ? JSON.parse(saved) : [];
  },
  addDailyLog: async (vehicleId: string, log: Omit<FuelDailyLog, 'id' | 'efficiencyKmpl'>) => {
    await sleep(400);
    const logs = await fuelManagementService.getDailyLogs(vehicleId);
    
    // Calculate efficiency
    let efficiency = 0;
    if (logs.length > 0) {
      const lastLog = logs[logs.length - 1];
      const diffKm = log.mileageKm - lastLog.mileageKm;
      if (diffKm > 0 && log.litersUsed > 0) {
        efficiency = diffKm / log.litersUsed;
      }
    }

    const newLog = { ...log, id: Date.now().toString(), efficiencyKmpl: efficiency };
    const updatedLogs = [...logs, newLog];
    localStorage.setItem(`fm_fuel_daily_logs_${vehicleId}`, JSON.stringify(updatedLogs));
    
    // Deduct from allocation
    const allocations = await fuelManagementService.getAllocations();
    const updatedAllocations = allocations.map(a => {
      if (a.vehicleId === vehicleId) {
        return { ...a, remainingLkr: a.remainingLkr - log.costLkr };
      }
      return a;
    });
    localStorage.setItem('fm_fuel_allocations_v2', JSON.stringify(updatedAllocations));
    return newLog;
  }
};

// Sold Vehicle Interface
export interface SoldVehicle {
  id: string;
  vehicleId: string;
  vehiclePlate: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: number;
  saleDate: string;
  salePrice: number;
  buyerName: string;
  buyerNIC: string;
  buyerAddress: string;
  buyerCity: string;
  buyerProvince: string;
  buyerPostalCode: string;
  buyerPhone: string;
  buyerEmail: string;
  paymentMethod: 'Cash' | 'Bank Transfer' | 'Cheque' | 'Leasing' | 'Installments';
  paymentStatus: 'Paid' | 'Partial' | 'Pending';
  amountPaid: number;
  balanceAmount: number;
  reason: string;
  odometer: number;
  condition: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  notes: string;
  documents: {
    saleAgreement: boolean;
    transferForm: boolean;
    insuranceTransfer: boolean;
    revenueLicenseTransfer: boolean;
  };
  createdAt: string;
  createdBy: string;
}

const SOLD_VEHICLES_KEY = 'fm_sold_vehicles_v1';

export const soldVehicleService = {
  getAll: async (): Promise<SoldVehicle[]> => {
    await sleep(300);
    const saved = localStorage.getItem(SOLD_VEHICLES_KEY);
    if (saved) return JSON.parse(saved);
    return [];
  },

  getById: async (id: string): Promise<SoldVehicle | null> => {
    const all = await soldVehicleService.getAll();
    return all.find(sv => sv.id === id) || null;
  },

  create: async (data: Omit<SoldVehicle, 'id' | 'createdAt'>): Promise<SoldVehicle> => {
    await sleep(400);
    const all = await soldVehicleService.getAll();
    const newSoldVehicle: SoldVehicle = {
      ...data,
      id: `sv${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    const updated = [...all, newSoldVehicle];
    localStorage.setItem(SOLD_VEHICLES_KEY, JSON.stringify(updated));
    
    // Update the vehicle status to Retired in the main vehicles list
    mockVehicles = mockVehicles.map(v => 
      v.fleetId === data.vehicleId ? { ...v, status: 'Retired' as const } : v
    );
    
    return newSoldVehicle;
  },

  update: async (id: string, data: Partial<SoldVehicle>): Promise<SoldVehicle | null> => {
    await sleep(300);
    const all = await soldVehicleService.getAll();
    const index = all.findIndex(sv => sv.id === id);
    if (index === -1) return null;
    all[index] = { ...all[index], ...data };
    localStorage.setItem(SOLD_VEHICLES_KEY, JSON.stringify(all));
    return all[index];
  },

  delete: async (id: string): Promise<boolean> => {
    await sleep(300);
    const all = await soldVehicleService.getAll();
    const filtered = all.filter(sv => sv.id !== id);
    localStorage.setItem(SOLD_VEHICLES_KEY, JSON.stringify(filtered));
    return true;
  },

  getTotalSalesValue: async (): Promise<number> => {
    const all = await soldVehicleService.getAll();
    return all.reduce((sum, sv) => sum + sv.salePrice, 0);
  }
};

