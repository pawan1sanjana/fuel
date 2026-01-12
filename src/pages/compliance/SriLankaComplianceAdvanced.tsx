import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, FileText, AlertTriangle, CheckCircle, Clock,
  Download, Search, Plus, Eye, Edit, RefreshCw, MapPin,
  Phone, Building, AlertCircle, XCircle,
  ChevronDown, BarChart3, PieChart, Activity,
  Truck, CreditCard, Stamp, Award, Flag, ExternalLink,
  Printer, Star, Gauge, Fuel, ShieldCheck, ShieldAlert,
  CalendarClock, Banknote, Landmark, Scale
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { complianceService, vehicleService, Vehicle } from '../../services/api';

// Sri Lanka specific types
interface ComplianceDocument {
  id: string;
  vehicleId: string;
  vehicleRegNo: string;
  vehicleMake: string;
  vehicleModel: string;
  type: string; // Used for document type name
  documentType?: string; 
  category: string;
  certificateNumber: string;
  certificateNo?: string;
  authority: string;
  issuingAuthority?: string;
  effectiveDate: string;
  issueDate?: string;
  expiryDate: string;
  status: 'Valid' | 'Expiring' | 'Expired' | 'Pending';
  cost: number;
  renewalCost?: number;
  lastRenewalDate?: string;
  nextRenewalDate?: string;
  responsiblePerson?: string;
  contactPhone?: string;
  notes?: string;
  attachments?: string[];
  province: string;
  district?: string;
  inspectionCenter?: string;
  inspectorName?: string;
  penaltyHistory?: PenaltyRecord[];
}

interface PenaltyRecord {
  id: string;
  date: string;
  type: string;
  amount: number;
  reason: string;
  paidStatus: boolean;
  receiptNo?: string;
}

// RenewalSchedule interface for future use
// interface RenewalSchedule {
//   id: string;
//   documentId: string;
//   vehicleRegNo: string;
//   documentType: string;
//   scheduledDate: string;
//   appointmentTime: string;
//   location: string;
//   status: 'scheduled' | 'completed' | 'missed' | 'rescheduled';
//   estimatedCost: number;
//   assignedTo: string;
// }

interface ComplianceStats {
  totalDocuments: number;
  validDocuments: number;
  expiringDocuments: number;
  expiredDocuments: number;
  pendingRenewals: number;
  complianceRate: number;
  totalCostYTD: number;
  totalPenalties: number;
  upcomingRenewals: number;
  averageRenewalCost: number;
}

interface InspectionCenter {
  id: string;
  name: string;
  type: string;
  address: string;
  district: string;
  province: string;
  phone: string;
  email: string;
  workingHours: string;
  services: string[];
  rating: number;
}

// Mock data for Sri Lanka
const sriLankaProvinces = [
  'Western Province',
  'Central Province', 
  'Southern Province',
  'Northern Province',
  'Eastern Province',
  'North Western Province',
  'North Central Province',
  'Uva Province',
  'Sabaragamuwa Province'
];

const sriLankaDistricts: Record<string, string[]> = {
  'Western Province': ['Colombo', 'Gampaha', 'Kalutara'],
  'Central Province': ['Kandy', 'Matale', 'Nuwara Eliya'],
  'Southern Province': ['Galle', 'Matara', 'Hambantota'],
  'Northern Province': ['Jaffna', 'Kilinochchi', 'Mannar', 'Mullaitivu', 'Vavuniya'],
  'Eastern Province': ['Ampara', 'Batticaloa', 'Trincomalee'],
  'North Western Province': ['Kurunegala', 'Puttalam'],
  'North Central Province': ['Anuradhapura', 'Polonnaruwa'],
  'Uva Province': ['Badulla', 'Monaragala'],
  'Sabaragamuwa Province': ['Ratnapura', 'Kegalle']
};

const documentTypes = [
  { 
    id: 'revenue_license', 
    name: 'Revenue License', 
    category: 'vehicle',
    authority: 'Department of Motor Traffic',
    validity: '1 year',
    baseCost: 15000,
    description: 'Annual vehicle registration tax',
    requirements: ['Insurance Certificate', 'Emission Certificate', 'Previous License'],
    penaltyPerMonth: 500,
    icon: Stamp
  },
  { 
    id: 'emission_certificate', 
    name: 'Emission Certificate (VET)', 
    category: 'vehicle',
    authority: 'Vehicle Emission Testing Centers',
    validity: '1 year',
    baseCost: 800,
    description: 'Vehicle emission testing certification',
    requirements: ['Vehicle Registration', 'Previous Certificate'],
    penaltyPerMonth: 1000,
    icon: Fuel
  },
  { 
    id: 'insurance_comprehensive', 
    name: 'Comprehensive Insurance', 
    category: 'vehicle',
    authority: 'Insurance Board of Sri Lanka',
    validity: '1 year',
    baseCost: 45000,
    description: 'Full vehicle insurance coverage',
    requirements: ['Vehicle Registration', 'Driver License'],
    penaltyPerMonth: 0,
    icon: Shield
  },
  { 
    id: 'insurance_third_party', 
    name: 'Third Party Insurance', 
    category: 'vehicle',
    authority: 'Insurance Board of Sri Lanka',
    validity: '1 year',
    baseCost: 8500,
    description: 'Mandatory third party liability coverage',
    requirements: ['Vehicle Registration'],
    penaltyPerMonth: 2500,
    icon: ShieldCheck
  },
  { 
    id: 'fitness_certificate', 
    name: 'Fitness Certificate', 
    category: 'vehicle',
    authority: 'Department of Motor Traffic',
    validity: '6 months',
    baseCost: 2500,
    description: 'Commercial vehicle fitness certification',
    requirements: ['Revenue License', 'Insurance', 'Vehicle Inspection'],
    penaltyPerMonth: 1500,
    icon: Gauge
  },
  { 
    id: 'route_permit', 
    name: 'Route Permit', 
    category: 'route',
    authority: 'National Transport Commission',
    validity: '1 year',
    baseCost: 12000,
    description: 'Commercial route operation permit',
    requirements: ['Fitness Certificate', 'Insurance', 'Company Registration'],
    penaltyPerMonth: 5000,
    icon: MapPin
  },
  { 
    id: 'driver_license', 
    name: 'Professional Driver License', 
    category: 'driver',
    authority: 'Department of Motor Traffic',
    validity: '8 years',
    baseCost: 3500,
    description: 'Commercial driving license',
    requirements: ['Medical Certificate', 'Identity Document', 'Driving Test'],
    penaltyPerMonth: 2000,
    icon: CreditCard
  },
  { 
    id: 'medical_certificate', 
    name: 'Driver Medical Certificate', 
    category: 'driver',
    authority: 'Government Medical Officer',
    validity: '1 year',
    baseCost: 1500,
    description: 'Driver fitness medical certification',
    requirements: ['Identity Document', 'Medical Examination'],
    penaltyPerMonth: 0,
    icon: Activity
  },
  { 
    id: 'eco_certificate', 
    name: 'Environmental Clearance', 
    category: 'environmental',
    authority: 'Central Environmental Authority',
    validity: '2 years',
    baseCost: 5000,
    description: 'Environmental compliance certification',
    requirements: ['Company Registration', 'Environmental Assessment'],
    penaltyPerMonth: 10000,
    icon: Award
  }
];

const inspectionCenters: InspectionCenter[] = [
  {
    id: '1',
    name: 'Werahera VET Center',
    type: 'VET Center',
    address: 'Werahera, Boralesgamuwa',
    district: 'Colombo',
    province: 'Western Province',
    phone: '+94 11 2508234',
    email: 'werahera.vet@motortraffic.gov.lk',
    workingHours: '8:00 AM - 4:00 PM (Mon-Fri)',
    services: ['Emission Testing', 'Smoke Test', 'Noise Level Test'],
    rating: 4.2
  },
  {
    id: '2',
    name: 'Narahenpita RMV Office',
    type: 'RMV Office',
    address: 'Narahenpita, Colombo 05',
    district: 'Colombo',
    province: 'Western Province',
    phone: '+94 11 2368986',
    email: 'narahenpita@motortraffic.gov.lk',
    workingHours: '8:30 AM - 4:30 PM (Mon-Fri)',
    services: ['Revenue License', 'Vehicle Registration', 'License Renewal'],
    rating: 3.8
  },
  {
    id: '3',
    name: 'Kandy DMT Office',
    type: 'DMT Office',
    address: 'Katugastota Road, Kandy',
    district: 'Kandy',
    province: 'Central Province',
    phone: '+94 81 2233456',
    email: 'kandy@motortraffic.gov.lk',
    workingHours: '8:30 AM - 4:30 PM (Mon-Fri)',
    services: ['Revenue License', 'Fitness Certificate', 'Vehicle Transfer'],
    rating: 4.0
  },
  {
    id: '4',
    name: 'Galle VET Center',
    type: 'VET Center',
    address: 'Wakwella Road, Galle',
    district: 'Galle',
    province: 'Southern Province',
    phone: '+94 91 2234567',
    email: 'galle.vet@motortraffic.gov.lk',
    workingHours: '8:00 AM - 4:00 PM (Mon-Fri)',
    services: ['Emission Testing', 'Vehicle Inspection'],
    rating: 4.5
  }
];

// Mock generation removed. Using complianceService.

const SriLankaComplianceAdvanced = () => {
  const { isAdmin } = useAuth();
  const [documents, setDocuments] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'documents' | 'renewals' | 'penalties'>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterProvince, setFilterProvince] = useState<string>('all');
  const [selectedDocument, setSelectedDocument] = useState<any | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedVehicle, setExpandedVehicle] = useState<string | null>(null);

  // New Document Form State
  const [formData, setFormData] = useState({
    vehicleId: '',
    type: 'Revenue License',
    category: 'Vehicle',
    certificateNumber: '',
    province: 'Western',
    effectiveDate: '',
    expiryDate: '',
    cost: 0,
    authority: ''
  });

  const fetchData = async () => {
    const [docs, vehs] = await Promise.all([
      complianceService.getAll(),
      vehicleService.getAll()
    ]);
    setDocuments(docs);
    setVehicles(vehs);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const vehicle = vehicles.find(v => v._id === formData.vehicleId);
      const docType = documentTypes.find(t => t.name === formData.type);
      
      await complianceService.create({
        ...formData,
        vehicleRegNo: vehicle?.licensePlate || formData.vehicleId,
        vehicleMake: vehicle?.make || '',
        vehicleModel: vehicle?.model || '',
        documentType: formData.type,
        issuingAuthority: formData.authority || docType?.authority || '',
        category: formData.category.toLowerCase()
      });
      
      await fetchData();
      setShowAddModal(false);
      setFormData({
        vehicleId: '',
        type: 'Revenue License',
        category: 'Vehicle',
        certificateNumber: '',
        province: 'Western',
        effectiveDate: '',
        expiryDate: '',
        cost: 0,
        authority: ''
      });
    } catch (error) {
      console.error('Failed to add document:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate stats
  const stats: ComplianceStats = useMemo(() => {
    const valid = documents.filter((d: any) => d.status === 'Valid').length;
    const expiring = documents.filter((d: any) => d.status === 'Expiring').length;
    const expired = documents.filter((d: any) => d.status === 'Expired').length;
    const totalCost = documents.reduce((sum, d) => sum + (Number(d.cost) || 0), 0);
    const totalPenalties = documents.reduce((sum, d) => 
      sum + (d.penaltyHistory?.reduce((pSum: number, p: any) => pSum + p.amount, 0) || 0), 0);

    return {
      totalDocuments: documents.length,
      validDocuments: valid,
      expiringDocuments: expiring,
      expiredDocuments: expired,
      pendingRenewals: expiring,
      complianceRate: documents.length > 0 ? Math.round(((valid + expiring) / documents.length) * 100) : 0,
      totalCostYTD: totalCost,
      totalPenalties: Math.round(totalPenalties),
      upcomingRenewals: expiring,
      averageRenewalCost: documents.length > 0 ? Math.round(totalCost / documents.length) : 0
    };
  }, [documents]);

  // Filter documents
  const filteredDocuments = useMemo(() => {
    return documents.filter(doc => {
      const matchesSearch = 
        (doc.vehicleRegNo || doc.vehicleId || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (doc.certificateNumber || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (doc.type || "").toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || doc.status === filterStatus;
      const matchesCategory = filterCategory === 'all' || doc.category === filterCategory;
      const matchesProvince = filterProvince === 'all' || doc.province === filterProvince;
      return matchesSearch && matchesStatus && matchesCategory && matchesProvince;
    });
  }, [documents, searchTerm, filterStatus, filterCategory, filterProvince]);

  // Group documents by vehicle
  const documentsByVehicle = useMemo(() => {
    const grouped: Record<string, ComplianceDocument[]> = {};
    filteredDocuments.forEach(doc => {
      if (!grouped[doc.vehicleRegNo]) {
        grouped[doc.vehicleRegNo] = [];
      }
      grouped[doc.vehicleRegNo].push(doc);
    });
    return grouped;
  }, [filteredDocuments]);

  const getStatusIcon = (status: string) => {
    const s = status.toLowerCase();
    switch (s) {
      case 'valid': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'expiring': return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'expired': return <XCircle className="h-5 w-5 text-red-500" />;
      case 'pending': return <Clock className="h-5 w-5 text-blue-500" />;
      default: return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    const styles: Record<string, string> = {
      valid: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      expiring: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      expired: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      pending: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
    };
    return styles[s] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  };

  const getDaysUntilExpiry = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    return Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getDocumentTypeName = (typeId: string) => {
    return documentTypes.find(t => t.id === typeId)?.name || typeId;
  };

  const getDocumentTypeIcon = (typeId: string) => {
    const docType = documentTypes.find(t => t.id === typeId);
    const IconComponent = docType?.icon || FileText;
    return <IconComponent className="h-5 w-5" />;
  };

  // Render Overview Tab
  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Compliance Rate</p>
              <p className="text-4xl font-bold mt-1">{stats.complianceRate}%</p>
              <p className="text-green-100 text-sm mt-2">
                {stats.validDocuments} of {stats.totalDocuments} valid
              </p>
            </div>
            <div className="bg-white/20 rounded-xl p-3">
              <ShieldCheck className="h-8 w-8" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100 text-sm font-medium">Expiring Soon</p>
              <p className="text-4xl font-bold mt-1">{stats.expiringDocuments}</p>
              <p className="text-yellow-100 text-sm mt-2">Within 30 days</p>
            </div>
            <div className="bg-white/20 rounded-xl p-3">
              <CalendarClock className="h-8 w-8" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-red-500 to-rose-600 rounded-2xl p-6 text-white shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm font-medium">Expired Documents</p>
              <p className="text-4xl font-bold mt-1">{stats.expiredDocuments}</p>
              <p className="text-red-100 text-sm mt-2">Requires immediate action</p>
            </div>
            <div className="bg-white/20 rounded-xl p-3">
              <ShieldAlert className="h-8 w-8" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Total Penalties</p>
              <p className="text-4xl font-bold mt-1">{formatCurrency(stats.totalPenalties)}</p>
              <p className="text-purple-100 text-sm mt-2">Year to date</p>
            </div>
            <div className="bg-white/20 rounded-xl p-3">
              <Banknote className="h-8 w-8" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Flag className="h-5 w-5 text-red-500" />
          🇱🇰 Sri Lanka Quick Actions
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <a
            href="https://www.motortraffic.gov.lk"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors group"
          >
            <div className="bg-blue-100 dark:bg-blue-900/30 rounded-full p-3 mb-2 group-hover:scale-110 transition-transform">
              <Landmark className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300 text-center">
              DMT Portal
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              motortraffic.gov.lk
            </span>
          </a>

          <a
            href="https://www.ntc.gov.lk"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors group"
          >
            <div className="bg-green-100 dark:bg-green-900/30 rounded-full p-3 mb-2 group-hover:scale-110 transition-transform">
              <Truck className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300 text-center">
              NTC Portal
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Route Permits
            </span>
          </a>

          <a
            href="https://www.ibsl.gov.lk"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors group"
          >
            <div className="bg-purple-100 dark:bg-purple-900/30 rounded-full p-3 mb-2 group-hover:scale-110 transition-transform">
              <Shield className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300 text-center">
              IBSL Portal
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Insurance Board
            </span>
          </a>

          <a
            href="https://www.cea.lk"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors group"
          >
            <div className="bg-teal-100 dark:bg-teal-900/30 rounded-full p-3 mb-2 group-hover:scale-110 transition-transform">
              <Award className="h-6 w-6 text-teal-600 dark:text-teal-400" />
            </div>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300 text-center">
              CEA Portal
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Environmental
            </span>
          </a>
        </div>
      </div>

      {/* Urgent Attention Required */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expiring Documents */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
            Expiring Soon
          </h3>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {documents
              .filter(d => d.status === 'expiring')
              .sort((a, b) => getDaysUntilExpiry(a.expiryDate) - getDaysUntilExpiry(b.expiryDate))
              .slice(0, 5)
              .map(doc => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-yellow-100 dark:bg-yellow-900/30 rounded-lg p-2">
                      {getDocumentTypeIcon(doc.documentType)}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white text-sm">
                        {getDocumentTypeName(doc.documentType)}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {doc.vehicleRegNo}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-yellow-600 dark:text-yellow-400">
                      {getDaysUntilExpiry(doc.expiryDate)} days
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(doc.expiryDate).toLocaleDateString('en-LK')}
                    </p>
                  </div>
                </div>
              ))}
            {documents.filter(d => d.status === 'expiring').length === 0 && (
              <p className="text-center text-slate-500 dark:text-slate-400 py-4">
                No documents expiring soon
              </p>
            )}
          </div>
        </div>

        {/* Expired Documents */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <XCircle className="h-5 w-5 text-red-500" />
            Expired - Action Required
          </h3>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {documents
              .filter(d => d.status === 'expired')
              .sort((a, b) => getDaysUntilExpiry(a.expiryDate) - getDaysUntilExpiry(b.expiryDate))
              .slice(0, 5)
              .map(doc => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-red-100 dark:bg-red-900/30 rounded-lg p-2">
                      {getDocumentTypeIcon(doc.documentType)}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white text-sm">
                        {getDocumentTypeName(doc.documentType)}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {doc.vehicleRegNo}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-red-600 dark:text-red-400">
                      {Math.abs(getDaysUntilExpiry(doc.expiryDate))} days overdue
                    </p>
                    <p className="text-xs text-red-500">
                      Penalty: {formatCurrency(
                        (documentTypes.find(t => t.id === doc.documentType)?.penaltyPerMonth || 0) *
                        Math.ceil(Math.abs(getDaysUntilExpiry(doc.expiryDate)) / 30)
                      )}
                    </p>
                  </div>
                </div>
              ))}
            {documents.filter(d => d.status === 'expired').length === 0 && (
              <p className="text-center text-slate-500 dark:text-slate-400 py-4">
                No expired documents
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Document Types Overview */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <FileText className="h-5 w-5 text-blue-500" />
          Document Types & Requirements
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documentTypes.map(docType => {
            const docsOfType = documents.filter(d => d.documentType === docType.id);
            const validCount = docsOfType.filter(d => d.status === 'valid').length;
            const IconComponent = docType.icon;
            
            return (
              <div
                key={docType.id}
                className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-3">
                  <div className="bg-blue-100 dark:bg-blue-900/30 rounded-lg p-2">
                    <IconComponent className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 dark:text-white text-sm">
                      {docType.name}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {docType.authority}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded">
                        {validCount}/{docsOfType.length} Valid
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatCurrency(docType.baseCost)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  // Render Documents Tab
  const renderDocuments = () => (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by vehicle, certificate number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2.5 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="valid">Valid</option>
            <option value="expiring">Expiring Soon</option>
            <option value="expired">Expired</option>
            <option value="pending">Pending</option>
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2.5 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Categories</option>
            <option value="vehicle">Vehicle</option>
            <option value="driver">Driver</option>
            <option value="route">Route</option>
            <option value="environmental">Environmental</option>
          </select>

          <select
            value={filterProvince}
            onChange={(e) => setFilterProvince(e.target.value)}
            className="px-4 py-2.5 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Provinces</option>
            {sriLankaProvinces.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          {isAdmin && (
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all"
            >
              <Plus className="h-5 w-5" />
              New Document
            </button>
          )}
        </div>
      </div>

      {/* Add Document Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">New Compliance Document</h2>
                  <p className="text-sm text-slate-500">Add vehicle or driver legal documents</p>
                </div>
                <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl">
                  <XCircle className="h-6 w-6 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleAddDocument} className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Vehicle</label>
                    <select
                      required
                      value={formData.vehicleId}
                      onChange={(e) => setFormData({ ...formData, vehicleId: e.target.value })}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 dark:bg-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="">Select Vehicle</option>
                      {vehicles.map(v => (
                        <option key={v._id} value={v._id}>{v.licensePlate} - {v.make} {v.model}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Document Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 dark:bg-slate-700 text-slate-900 dark:text-white"
                    >
                      {documentTypes.map(t => (
                        <option key={t.id} value={t.name}>{t.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Certificate Number</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. RL-WP-2024-..."
                      value={formData.certificateNumber}
                      onChange={(e) => setFormData({ ...formData, certificateNumber: e.target.value })}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 dark:bg-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Province</label>
                    <select
                      value={formData.province}
                      onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 dark:bg-slate-700 text-slate-900 dark:text-white"
                    >
                      {sriLankaProvinces.map(p => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Effective Date</label>
                    <input
                      type="date"
                      required
                      value={formData.effectiveDate}
                      onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 dark:bg-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Expiry Date</label>
                    <input
                      type="date"
                      required
                      value={formData.expiryDate}
                      onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 dark:bg-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Cost (LKR)</label>
                    <input
                      type="number"
                      value={formData.cost}
                      onChange={(e) => setFormData({ ...formData, cost: Number(e.target.value) })}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 dark:bg-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Authority</label>
                    <input
                      type="text"
                      placeholder="Issuing Authority"
                      value={formData.authority}
                      onChange={(e) => setFormData({ ...formData, authority: e.target.value })}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 dark:bg-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="mt-8 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 px-4 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-blue-500/20 disabled:opacity-50"
                  >
                    {isSubmitting ? 'Adding...' : 'Add Document'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Documents by Vehicle */}
      <div className="space-y-4">
        {Object.entries(documentsByVehicle).map(([regNo, docs]) => {
          const firstDoc = docs[0];
          const isExpanded = expandedVehicle === regNo;

          return (
            <motion.div
              key={regNo}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
            >
              {/* Vehicle Header */}
              <button
                onClick={() => setExpandedVehicle(isExpanded ? null : regNo)}
                className="w-full flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="bg-blue-100 dark:bg-blue-900/30 rounded-xl p-3">
                    <Truck className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-slate-900 dark:text-white">
                      {regNo}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {firstDoc.vehicleMake} {firstDoc.vehicleModel} • {firstDoc.province}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
            <span className="text-sm bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-lg">
              {docs.filter((d: any) => d.status.toLowerCase() === 'valid').length} Valid
            </span>
            {docs.filter((d: any) => d.status.toLowerCase() === 'expired').length > 0 && (
              <span className="text-sm bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-2 py-1 rounded-lg">
                {docs.filter((d: any) => d.status.toLowerCase() === 'expired').length} Expired
              </span>
            )}
          </div>
                  <ChevronDown
                    className={`h-5 w-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                  />
                </div>
              </button>

              {/* Documents List */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="border-t border-slate-200 dark:border-slate-700"
                  >
                    <div className="p-4 space-y-3">
                      {docs.map(doc => (
                        <div
                          key={doc.id}
                          className={`flex items-center justify-between p-4 rounded-xl border ${
                            doc.status === 'Expired'
                              ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800'
                              : doc.status === 'Expiring'
                              ? 'bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-800'
                              : 'bg-slate-50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-600'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`rounded-lg p-2 ${
                              doc.status === 'Expired'
                                ? 'bg-red-100 dark:bg-red-900/30'
                                : doc.status === 'Expiring'
                                ? 'bg-yellow-100 dark:bg-yellow-900/30'
                                : 'bg-blue-100 dark:bg-blue-900/30'
                            }`}>
                              {getDocumentTypeIcon(doc.type)}
                            </div>
                            <div>
                              <h4 className="font-medium text-slate-900 dark:text-white">
                                {doc.type}
                              </h4>
                              <p className="text-sm text-slate-600 dark:text-slate-400">
                                {doc.certificateNumber || doc.certificateNo} • {doc.authority || doc.issuingAuthority}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                                Issued: {new Date(doc.effectiveDate || doc.issueDate).toLocaleDateString('en-LK')} • 
                                Expires: {new Date(doc.expiryDate).toLocaleDateString('en-LK')}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-sm font-medium ${getStatusBadge(doc.status)}`}>
                                {getStatusIcon(doc.status)}
                                {doc.status === 'expired'
                                  ? `${Math.abs(getDaysUntilExpiry(doc.expiryDate))} days overdue`
                                  : doc.status === 'expiring'
                                  ? `${getDaysUntilExpiry(doc.expiryDate)} days left`
                                  : 'Valid'
                                }
                              </span>
                              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                                {formatCurrency(doc.cost)}
                              </p>
                            </div>

                            {isAdmin && (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => setSelectedDocument(doc)}
                                  className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <button className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg">
                                  <Edit className="h-4 w-4" />
                                </button>
                                <button className="p-2 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg">
                                  <RefreshCw className="h-4 w-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );

  // Render Inspection Centers Tab
  const renderCenters = () => (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <MapPin className="h-5 w-5 text-blue-500" />
          Authorized Inspection Centers in Sri Lanka
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {inspectionCenters.map(center => (
            <div
              key={center.id}
              className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl border border-slate-200 dark:border-slate-600"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-white">
                    {center.name}
                  </h4>
                  <span className="inline-block px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs rounded mt-1">
                    {center.type}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                  <span className="text-sm font-medium text-slate-900 dark:text-white">
                    {center.rating}
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <MapPin className="h-4 w-4" />
                  {center.address}, {center.district}
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <Phone className="h-4 w-4" />
                  {center.phone}
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <Clock className="h-4 w-4" />
                  {center.workingHours}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {center.services.map(service => (
                  <span
                    key={service}
                    className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs rounded"
                  >
                    {service}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Government Offices */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Landmark className="h-5 w-5 text-purple-500" />
          Government Regulatory Bodies
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-blue-100 dark:bg-blue-900/30 rounded-lg p-2">
                <Building className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h4 className="font-semibold text-slate-900 dark:text-white">
                Department of Motor Traffic
              </h4>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
              Vehicle registration, licensing, and road safety
            </p>
            <div className="space-y-1 text-sm">
              <p className="text-slate-600 dark:text-slate-400">📍 341, Elvitigala Mawatha, Colombo 05</p>
              <p className="text-slate-600 dark:text-slate-400">📞 +94 11 2508234</p>
            </div>
            <a
              href="https://www.motortraffic.gov.lk"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-3 text-blue-600 dark:text-blue-400 text-sm hover:underline"
            >
              Visit Website <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-green-100 dark:bg-green-900/30 rounded-lg p-2">
                <Truck className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <h4 className="font-semibold text-slate-900 dark:text-white">
                National Transport Commission
              </h4>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
              Route permits, public transport regulation
            </p>
            <div className="space-y-1 text-sm">
              <p className="text-slate-600 dark:text-slate-400">📍 No. 241, YMBA Building, Colombo 01</p>
              <p className="text-slate-600 dark:text-slate-400">📞 +94 11 2320827</p>
            </div>
            <a
              href="https://www.ntc.gov.lk"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-3 text-green-600 dark:text-green-400 text-sm hover:underline"
            >
              Visit Website <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl border border-purple-200 dark:border-purple-800">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-purple-100 dark:bg-purple-900/30 rounded-lg p-2">
                <Shield className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <h4 className="font-semibold text-slate-900 dark:text-white">
                Insurance Board of Sri Lanka
              </h4>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
              Insurance regulation and consumer protection
            </p>
            <div className="space-y-1 text-sm">
              <p className="text-slate-600 dark:text-slate-400">📍 Level 11, East Tower, WTC, Colombo 01</p>
              <p className="text-slate-600 dark:text-slate-400">📞 +94 11 2396184</p>
            </div>
            <a
              href="https://www.ibsl.gov.lk"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-3 text-purple-600 dark:text-purple-400 text-sm hover:underline"
            >
              Visit Website <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Penalty Structure */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Scale className="h-5 w-5 text-red-500" />
          Sri Lanka Motor Traffic Penalty Structure
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900 dark:text-white">Violation</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900 dark:text-white">Fine (LKR)</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900 dark:text-white">Additional Penalty</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100 dark:border-slate-700/50">
                <td className="py-3 px-4 text-sm text-slate-700 dark:text-slate-300">Expired Revenue License</td>
                <td className="py-3 px-4 text-sm font-semibold text-red-600 dark:text-red-400">Rs. 500 - 2,500</td>
                <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">Per month overdue</td>
              </tr>
              <tr className="border-b border-slate-100 dark:border-slate-700/50">
                <td className="py-3 px-4 text-sm text-slate-700 dark:text-slate-300">No Valid Insurance</td>
                <td className="py-3 px-4 text-sm font-semibold text-red-600 dark:text-red-400">Rs. 25,000</td>
                <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">Vehicle seizure possible</td>
              </tr>
              <tr className="border-b border-slate-100 dark:border-slate-700/50">
                <td className="py-3 px-4 text-sm text-slate-700 dark:text-slate-300">Expired Emission Certificate</td>
                <td className="py-3 px-4 text-sm font-semibold text-red-600 dark:text-red-400">Rs. 1,000</td>
                <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">Cannot renew revenue license</td>
              </tr>
              <tr className="border-b border-slate-100 dark:border-slate-700/50">
                <td className="py-3 px-4 text-sm text-slate-700 dark:text-slate-300">No Fitness Certificate (Commercial)</td>
                <td className="py-3 px-4 text-sm font-semibold text-red-600 dark:text-red-400">Rs. 1,500</td>
                <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">Operating ban</td>
              </tr>
              <tr className="border-b border-slate-100 dark:border-slate-700/50">
                <td className="py-3 px-4 text-sm text-slate-700 dark:text-slate-300">Operating Without Route Permit</td>
                <td className="py-3 px-4 text-sm font-semibold text-red-600 dark:text-red-400">Rs. 5,000 - 25,000</td>
                <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">License suspension</td>
              </tr>
              <tr>
                <td className="py-3 px-4 text-sm text-slate-700 dark:text-slate-300">Driving Without Valid License</td>
                <td className="py-3 px-4 text-sm font-semibold text-red-600 dark:text-red-400">Rs. 2,000</td>
                <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">Possible arrest</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <div className="bg-gradient-to-r from-red-500 to-yellow-500 rounded-xl p-2">
              <Shield className="h-8 w-8 text-white" />
            </div>
            🇱🇰 Sri Lanka Fleet Compliance
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Manage vehicle compliance with Sri Lankan Motor Traffic regulations
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
            <Download className="h-4 w-4" />
            Export Report
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
            <Printer className="h-4 w-4" />
            Print
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-1">
        <div className="flex flex-wrap gap-1">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'documents', label: 'Documents', icon: FileText },
            { id: 'renewals', label: 'Renewals', icon: RefreshCw },
            { id: 'penalties', label: 'Penalties', icon: AlertTriangle },
            { id: 'centers', label: 'Inspection Centers', icon: MapPin },
            { id: 'analytics', label: 'Analytics', icon: PieChart }
          ].map(tab => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <IconComponent className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'documents' && renderDocuments()}
          {activeTab === 'renewals' && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 text-center">
              <RefreshCw className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Renewal Management</h3>
              <p className="text-slate-600 dark:text-slate-400 mt-2">Schedule and track document renewals</p>
            </div>
          )}
          {activeTab === 'penalties' && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 text-center">
              <AlertTriangle className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Penalty Tracking</h3>
              <p className="text-slate-600 dark:text-slate-400 mt-2">Track fines and violations</p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Document Detail Modal */}
      <AnimatePresence>
        {selectedDocument && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedDocument(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    Document Details
                  </h2>
                  <button
                    onClick={() => setSelectedDocument(null)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
                  >
                    <XCircle className="h-5 w-5 text-slate-500" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-slate-500 dark:text-slate-400">Document Type</label>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {getDocumentTypeName(selectedDocument.documentType)}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500 dark:text-slate-400">Certificate No</label>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {selectedDocument.certificateNo}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500 dark:text-slate-400">Vehicle</label>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {selectedDocument.vehicleRegNo}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500 dark:text-slate-400">Status</label>
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-sm ${getStatusBadge(selectedDocument.status)}`}>
                      {getStatusIcon(selectedDocument.status)}
                      {selectedDocument.status.charAt(0).toUpperCase() + selectedDocument.status.slice(1)}
                    </span>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500 dark:text-slate-400">Issue Date</label>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {new Date(selectedDocument.issueDate).toLocaleDateString('en-LK')}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500 dark:text-slate-400">Expiry Date</label>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {new Date(selectedDocument.expiryDate).toLocaleDateString('en-LK')}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500 dark:text-slate-400">Province</label>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {selectedDocument.province}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500 dark:text-slate-400">District</label>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {selectedDocument.district}
                    </p>
                  </div>
                </div>

                {isAdmin && (
                  <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700">
                      <Edit className="h-4 w-4" />
                      Edit
                    </button>
                    <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700">
                      <RefreshCw className="h-4 w-4" />
                      Renew
                    </button>
                    <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700">
                      <Download className="h-4 w-4" />
                      Download
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SriLankaComplianceAdvanced;
