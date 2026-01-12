import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Archive,
  Plus,
  Search,
  Download,
  Eye,
  Trash2,
  X,
  Truck,
  User,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  FileText,
  DollarSign,
  CheckCircle,
  AlertCircle,
  Clock,
  Printer,
  Car,
  IdCard
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { vehicleService, soldVehicleService, SoldVehicle, Vehicle } from '../services/api';

const SRI_LANKA_PROVINCES = [
  'Western', 'Central', 'Southern', 'Northern', 'Eastern',
  'North Western', 'North Central', 'Uva', 'Sabaragamuwa'
];

const PAYMENT_METHODS = ['Cash', 'Bank Transfer', 'Cheque', 'Leasing', 'Installments'];
const CONDITIONS = ['Excellent', 'Good', 'Fair', 'Poor'];
const SALE_REASONS = [
  'High mileage - end of service life',
  'Fleet upgrade - replacing with newer model',
  'Maintenance costs too high',
  'Business downsizing',
  'Vehicle no longer needed',
  'Accident damage',
  'Other'
];

export default function RetiredVehicles() {
  const { isAdmin } = useAuth();
  const [soldVehicles, setSoldVehicles] = useState<SoldVehicle[]>([]);
  const [activeVehicles, setActiveVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<SoldVehicle | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    vehicleId: '',
    saleDate: new Date().toISOString().split('T')[0],
    salePrice: '',
    buyerName: '',
    buyerNIC: '',
    buyerAddress: '',
    buyerCity: '',
    buyerProvince: 'Western',
    buyerPostalCode: '',
    buyerPhone: '',
    buyerEmail: '',
    paymentMethod: 'Cash' as SoldVehicle['paymentMethod'],
    paymentStatus: 'Paid' as SoldVehicle['paymentStatus'],
    amountPaid: '',
    reason: '',
    odometer: '',
    condition: 'Good' as SoldVehicle['condition'],
    notes: '',
    documents: {
      saleAgreement: false,
      transferForm: false,
      insuranceTransfer: false,
      revenueLicenseTransfer: false
    }
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sold, vehicles] = await Promise.all([
        soldVehicleService.getAll(),
        vehicleService.getAll()
      ]);
      setSoldVehicles(sold);
      // Filter out already sold vehicles
      const soldIds = sold.map((s: SoldVehicle) => s.vehicleId);
      setActiveVehicles(vehicles.filter((v: Vehicle) => !soldIds.includes(v.fleetId) && v.status !== 'Retired'));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checkbox = e.target as HTMLInputElement;
      setFormData(prev => ({
        ...prev,
        documents: {
          ...prev.documents,
          [name]: checkbox.checked
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.vehicleId) return;

    setIsSubmitting(true);
    try {
      const vehicle = activeVehicles.find(v => v.fleetId === formData.vehicleId);
      if (!vehicle) return;

      const salePrice = parseFloat(formData.salePrice) || 0;
      const amountPaid = parseFloat(formData.amountPaid) || salePrice;

      await soldVehicleService.create({
        vehicleId: formData.vehicleId,
        vehiclePlate: vehicle.licensePlate,
        vehicleMake: vehicle.brand,
        vehicleModel: vehicle.model,
        vehicleYear: vehicle.year,
        saleDate: formData.saleDate,
        salePrice,
        buyerName: formData.buyerName,
        buyerNIC: formData.buyerNIC,
        buyerAddress: formData.buyerAddress,
        buyerCity: formData.buyerCity,
        buyerProvince: formData.buyerProvince,
        buyerPostalCode: formData.buyerPostalCode,
        buyerPhone: formData.buyerPhone,
        buyerEmail: formData.buyerEmail,
        paymentMethod: formData.paymentMethod,
        paymentStatus: formData.paymentStatus,
        amountPaid,
        balanceAmount: salePrice - amountPaid,
        reason: formData.reason,
        odometer: parseInt(formData.odometer) || vehicle.mileage,
        condition: formData.condition,
        notes: formData.notes,
        documents: formData.documents,
        createdBy: 'admin'
      });

      // Update vehicle status
      await vehicleService.update(formData.vehicleId, { status: 'Retired' });

      setShowAddModal(false);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error creating sold vehicle record:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      vehicleId: '',
      saleDate: new Date().toISOString().split('T')[0],
      salePrice: '',
      buyerName: '',
      buyerNIC: '',
      buyerAddress: '',
      buyerCity: '',
      buyerProvince: 'Western',
      buyerPostalCode: '',
      buyerPhone: '',
      buyerEmail: '',
      paymentMethod: 'Cash',
      paymentStatus: 'Paid',
      amountPaid: '',
      reason: '',
      odometer: '',
      condition: 'Good',
      notes: '',
      documents: {
        saleAgreement: false,
        transferForm: false,
        insuranceTransfer: false,
        revenueLicenseTransfer: false
      }
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this sale record?')) return;
    await soldVehicleService.delete(id);
    loadData();
  };

  const handleView = (vehicle: SoldVehicle) => {
    setSelectedVehicle(vehicle);
    setShowViewModal(true);
  };

  const filteredVehicles = soldVehicles.filter(sv => {
    const matchesSearch = 
      sv.vehiclePlate.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sv.buyerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sv.buyerNIC.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterStatus === 'all' || sv.paymentStatus === filterStatus;
    
    return matchesSearch && matchesFilter;
  });

  const totalSalesValue = soldVehicles.reduce((sum, sv) => sum + sv.salePrice, 0);
  const totalReceived = soldVehicles.reduce((sum, sv) => sum + sv.amountPaid, 0);
  const pendingPayments = soldVehicles.filter(sv => sv.paymentStatus !== 'Paid').length;

  const formatCurrency = (amount: number) => {
    return `Rs. ${amount.toLocaleString('en-LK')}`;
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'Paid': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'Partial': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'Pending': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'Excellent': return 'text-green-600 dark:text-green-400';
      case 'Good': return 'text-blue-600 dark:text-blue-400';
      case 'Fair': return 'text-yellow-600 dark:text-yellow-400';
      case 'Poor': return 'text-red-600 dark:text-red-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const printSaleReceipt = (vehicle: SoldVehicle) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Vehicle Sale Receipt - ${vehicle.vehiclePlate}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
          .header h1 { margin: 0; color: #1e40af; }
          .header p { margin: 5px 0; color: #666; }
          .section { margin-bottom: 25px; }
          .section-title { font-size: 14px; font-weight: bold; color: #1e40af; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 15px; }
          .row { display: flex; margin-bottom: 8px; }
          .label { width: 180px; color: #666; font-size: 13px; }
          .value { flex: 1; font-weight: 500; font-size: 13px; }
          .vehicle-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 20px; }
          .amount-box { background: #1e40af; color: white; padding: 15px; border-radius: 8px; text-align: center; margin: 20px 0; }
          .amount-box .label { color: #93c5fd; }
          .amount-box .value { font-size: 24px; font-weight: bold; }
          .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; display: flex; justify-content: space-between; }
          .signature { width: 200px; text-align: center; }
          .signature-line { border-top: 1px solid #333; margin-top: 50px; padding-top: 5px; }
          .documents { display: flex; flex-wrap: wrap; gap: 10px; }
          .doc-item { background: #f0f9ff; padding: 5px 10px; border-radius: 4px; font-size: 12px; }
          .doc-item.checked { background: #dcfce7; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🚛 FleetManager Pro</h1>
          <p>Vehicle Sale Receipt</p>
          <p style="font-size: 12px;">Receipt No: ${vehicle.id.toUpperCase()}</p>
        </div>

        <div class="vehicle-box">
          <div class="row">
            <span class="label">Vehicle:</span>
            <span class="value">${vehicle.vehicleYear} ${vehicle.vehicleMake} ${vehicle.vehicleModel}</span>
          </div>
          <div class="row">
            <span class="label">Registration Number:</span>
            <span class="value">${vehicle.vehiclePlate}</span>
          </div>
          <div class="row">
            <span class="label">Condition at Sale:</span>
            <span class="value">${vehicle.condition}</span>
          </div>
          <div class="row">
            <span class="label">Odometer Reading:</span>
            <span class="value">${vehicle.odometer.toLocaleString()} km</span>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Buyer Information</div>
          <div class="row">
            <span class="label">Name:</span>
            <span class="value">${vehicle.buyerName}</span>
          </div>
          <div class="row">
            <span class="label">NIC Number:</span>
            <span class="value">${vehicle.buyerNIC}</span>
          </div>
          <div class="row">
            <span class="label">Address:</span>
            <span class="value">${vehicle.buyerAddress}, ${vehicle.buyerCity}, ${vehicle.buyerProvince} ${vehicle.buyerPostalCode}</span>
          </div>
          <div class="row">
            <span class="label">Phone:</span>
            <span class="value">${vehicle.buyerPhone}</span>
          </div>
          <div class="row">
            <span class="label">Email:</span>
            <span class="value">${vehicle.buyerEmail || 'N/A'}</span>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Payment Details</div>
          <div class="row">
            <span class="label">Sale Date:</span>
            <span class="value">${new Date(vehicle.saleDate).toLocaleDateString('en-LK', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <div class="row">
            <span class="label">Payment Method:</span>
            <span class="value">${vehicle.paymentMethod}</span>
          </div>
          <div class="row">
            <span class="label">Payment Status:</span>
            <span class="value">${vehicle.paymentStatus}</span>
          </div>
        </div>

        <div class="amount-box">
          <div class="label">Sale Price</div>
          <div class="value">Rs. ${vehicle.salePrice.toLocaleString('en-LK')}</div>
          ${vehicle.balanceAmount > 0 ? `<div style="margin-top: 10px; font-size: 14px;">Balance Due: Rs. ${vehicle.balanceAmount.toLocaleString('en-LK')}</div>` : ''}
        </div>

        <div class="section">
          <div class="section-title">Documents Transferred</div>
          <div class="documents">
            <span class="doc-item ${vehicle.documents.saleAgreement ? 'checked' : ''}">${vehicle.documents.saleAgreement ? '✓' : '○'} Sale Agreement</span>
            <span class="doc-item ${vehicle.documents.transferForm ? 'checked' : ''}">${vehicle.documents.transferForm ? '✓' : '○'} Transfer Form</span>
            <span class="doc-item ${vehicle.documents.insuranceTransfer ? 'checked' : ''}">${vehicle.documents.insuranceTransfer ? '✓' : '○'} Insurance Transfer</span>
            <span class="doc-item ${vehicle.documents.revenueLicenseTransfer ? 'checked' : ''}">${vehicle.documents.revenueLicenseTransfer ? '✓' : '○'} Revenue License Transfer</span>
          </div>
        </div>

        ${vehicle.notes ? `
        <div class="section">
          <div class="section-title">Notes</div>
          <p style="font-size: 13px; color: #666;">${vehicle.notes}</p>
        </div>
        ` : ''}

        <div class="footer">
          <div class="signature">
            <div class="signature-line">Seller Signature</div>
          </div>
          <div class="signature">
            <div class="signature-line">Buyer Signature</div>
          </div>
        </div>

        <script>window.print();</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
              <Archive className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            Retired / Sold Vehicles
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Manage sold vehicles and track buyer information
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-medium hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg shadow-purple-500/25"
          >
            <Plus className="h-5 w-5" />
            Mark Vehicle as Sold
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Total Sold</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{soldVehicles.length}</p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
              <Car className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Total Sales Value</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{formatCurrency(totalSalesValue)}</p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-xl">
              <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Amount Received</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{formatCurrency(totalReceived)}</p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
              <CheckCircle className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Pending Payments</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{pendingPayments}</p>
            </div>
            <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-xl">
              <Clock className="h-6 w-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by plate number, buyer name, or NIC..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            >
              <option value="all">All Payment Status</option>
              <option value="Paid">Paid</option>
              <option value="Partial">Partial</option>
              <option value="Pending">Pending</option>
            </select>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-all">
              <Download className="h-5 w-5" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Vehicles List */}
      {filteredVehicles.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-12 border border-slate-200 dark:border-slate-700 text-center"
        >
          <Archive className="h-16 w-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">No Sold Vehicles</h3>
          <p className="text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {isAdmin 
              ? "Click 'Mark Vehicle as Sold' to add a vehicle to this list when it's sold."
              : "No vehicles have been marked as sold yet."}
          </p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <AnimatePresence>
            {filteredVehicles.map((vehicle, index) => (
              <motion.div
                key={vehicle.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden hover:shadow-md transition-all"
              >
                <div className="p-5">
                  {/* Vehicle Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
                        <Truck className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-white">
                          {vehicle.vehicleYear} {vehicle.vehicleMake} {vehicle.vehicleModel}
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 font-mono">
                          {vehicle.vehiclePlate}
                        </p>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(vehicle.paymentStatus)}`}>
                      {vehicle.paymentStatus}
                    </span>
                  </div>

                  {/* Buyer Info */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <User className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-700 dark:text-slate-300">{vehicle.buyerName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <IdCard className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-700 dark:text-slate-300">{vehicle.buyerNIC}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-700 dark:text-slate-300 truncate">
                        {vehicle.buyerCity}, {vehicle.buyerProvince}
                      </span>
                    </div>
                  </div>

                  {/* Sale Details */}
                  <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg mb-4">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Sale Date</p>
                      <p className="font-medium text-slate-900 dark:text-white">
                        {new Date(vehicle.saleDate).toLocaleDateString('en-LK')}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Sale Price</p>
                      <p className="font-semibold text-green-600 dark:text-green-400">
                        {formatCurrency(vehicle.salePrice)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Payment Method</p>
                      <p className="font-medium text-slate-900 dark:text-white">{vehicle.paymentMethod}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Condition</p>
                      <p className={`font-medium ${getConditionColor(vehicle.condition)}`}>{vehicle.condition}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleView(vehicle)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-all text-sm"
                    >
                      <Eye className="h-4 w-4" />
                      View
                    </button>
                    <button
                      onClick={() => printSaleReceipt(vehicle)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-all text-sm"
                    >
                      <Printer className="h-4 w-4" />
                      Print
                    </button>
                    {isAdmin && (
                      <button
                        onClick={() => handleDelete(vehicle.id)}
                        className="flex items-center justify-center gap-2 px-3 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-all text-sm"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add Sale Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-700">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">Mark Vehicle as Sold</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Enter the buyer details and sale information</p>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>

              {/* Modal Body */}
              <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-140px)]">
                <div className="p-5 space-y-6">
                  {/* Vehicle Selection */}
                  <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4">
                    <label className="block text-sm font-medium text-purple-900 dark:text-purple-300 mb-2">
                      Select Vehicle from Fleet *
                    </label>
                    <select
                      name="vehicleId"
                      value={formData.vehicleId}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 rounded-lg border border-purple-200 dark:border-purple-700 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    >
                      <option value="">-- Select a Vehicle --</option>
                      {activeVehicles.map(vehicle => (
                        <option key={vehicle.fleetId} value={vehicle.fleetId}>
                          {vehicle.licensePlate} - {vehicle.year} {vehicle.brand} {vehicle.model}
                        </option>
                      ))}
                    </select>
                    {activeVehicles.length === 0 && (
                      <p className="text-sm text-orange-600 dark:text-orange-400 mt-2">
                        No active vehicles available to sell.
                      </p>
                    )}
                  </div>

                  {/* Buyer Information */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Buyer Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
                        <input
                          type="text"
                          name="buyerName"
                          value={formData.buyerName}
                          onChange={handleInputChange}
                          required
                          placeholder="e.g., Nimal Jayawardena"
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">NIC Number *</label>
                        <input
                          type="text"
                          name="buyerNIC"
                          value={formData.buyerNIC}
                          onChange={handleInputChange}
                          required
                          placeholder="e.g., 812345678V or 199012345678"
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">Address *</label>
                        <input
                          type="text"
                          name="buyerAddress"
                          value={formData.buyerAddress}
                          onChange={handleInputChange}
                          required
                          placeholder="e.g., 45/2, Galle Road"
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">City *</label>
                        <input
                          type="text"
                          name="buyerCity"
                          value={formData.buyerCity}
                          onChange={handleInputChange}
                          required
                          placeholder="e.g., Colombo"
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">Province *</label>
                        <select
                          name="buyerProvince"
                          value={formData.buyerProvince}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        >
                          {SRI_LANKA_PROVINCES.map(province => (
                            <option key={province} value={province}>{province}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">Postal Code</label>
                        <input
                          type="text"
                          name="buyerPostalCode"
                          value={formData.buyerPostalCode}
                          onChange={handleInputChange}
                          placeholder="e.g., 10200"
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">Phone Number *</label>
                        <input
                          type="tel"
                          name="buyerPhone"
                          value={formData.buyerPhone}
                          onChange={handleInputChange}
                          required
                          placeholder="e.g., +94 77 123 4567"
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">Email</label>
                        <input
                          type="email"
                          name="buyerEmail"
                          value={formData.buyerEmail}
                          onChange={handleInputChange}
                          placeholder="e.g., buyer@email.com"
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Sale Details */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      Sale Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">Sale Date *</label>
                        <input
                          type="date"
                          name="saleDate"
                          value={formData.saleDate}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">Sale Price (LKR) *</label>
                        <input
                          type="number"
                          name="salePrice"
                          value={formData.salePrice}
                          onChange={handleInputChange}
                          required
                          min="0"
                          placeholder="e.g., 4500000"
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">Payment Method *</label>
                        <select
                          name="paymentMethod"
                          value={formData.paymentMethod}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        >
                          {PAYMENT_METHODS.map(method => (
                            <option key={method} value={method}>{method}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">Payment Status *</label>
                        <select
                          name="paymentStatus"
                          value={formData.paymentStatus}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        >
                          <option value="Paid">Paid</option>
                          <option value="Partial">Partial</option>
                          <option value="Pending">Pending</option>
                        </select>
                      </div>
                      {formData.paymentStatus !== 'Paid' && (
                        <div>
                          <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">Amount Paid (LKR)</label>
                          <input
                            type="number"
                            name="amountPaid"
                            value={formData.amountPaid}
                            onChange={handleInputChange}
                            min="0"
                            placeholder="Enter amount paid"
                            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Vehicle Condition */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                      <Car className="h-4 w-4" />
                      Vehicle Condition at Sale
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">Condition *</label>
                        <select
                          name="condition"
                          value={formData.condition}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        >
                          {CONDITIONS.map(condition => (
                            <option key={condition} value={condition}>{condition}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">Odometer (km)</label>
                        <input
                          type="number"
                          name="odometer"
                          value={formData.odometer}
                          onChange={handleInputChange}
                          min="0"
                          placeholder="Current mileage"
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">Reason for Sale</label>
                        <select
                          name="reason"
                          value={formData.reason}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        >
                          <option value="">Select reason</option>
                          {SALE_REASONS.map(reason => (
                            <option key={reason} value={reason}>{reason}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Documents */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Documents Transferred
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { key: 'saleAgreement', label: 'Sale Agreement' },
                        { key: 'transferForm', label: 'Transfer Form (MTA 1)' },
                        { key: 'insuranceTransfer', label: 'Insurance Transfer' },
                        { key: 'revenueLicenseTransfer', label: 'Revenue License' }
                      ].map(doc => (
                        <label
                          key={doc.key}
                          className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all ${
                            formData.documents[doc.key as keyof typeof formData.documents]
                              ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                              : 'border-slate-300 dark:border-slate-600 hover:border-purple-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            name={doc.key}
                            checked={formData.documents[doc.key as keyof typeof formData.documents]}
                            onChange={handleInputChange}
                            className="w-4 h-4 rounded border-slate-300 text-green-600 focus:ring-green-500"
                          />
                          <span className="text-sm text-slate-700 dark:text-slate-300">{doc.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-sm text-slate-700 dark:text-slate-300 mb-1">Additional Notes</label>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      rows={3}
                      placeholder="Any additional notes about the sale..."
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                    />
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex gap-3 p-5 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 px-4 py-2.5 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !formData.vehicleId}
                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-medium hover:from-purple-700 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4" />
                        Confirm Sale
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* View Details Modal */}
      <AnimatePresence>
        {showViewModal && selectedVehicle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowViewModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
                <div>
                  <h2 className="text-xl font-bold">Sale Details</h2>
                  <p className="text-purple-100 text-sm mt-1">
                    {selectedVehicle.vehicleYear} {selectedVehicle.vehicleMake} {selectedVehicle.vehicleModel}
                  </p>
                </div>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 overflow-y-auto max-h-[calc(90vh-140px)] space-y-6">
                {/* Vehicle Info */}
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Truck className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    <h3 className="font-semibold text-purple-900 dark:text-purple-300">Vehicle Information</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Registration:</span>
                      <span className="ml-2 font-medium text-slate-900 dark:text-white">{selectedVehicle.vehiclePlate}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Condition:</span>
                      <span className={`ml-2 font-medium ${getConditionColor(selectedVehicle.condition)}`}>{selectedVehicle.condition}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Odometer:</span>
                      <span className="ml-2 font-medium text-slate-900 dark:text-white">{selectedVehicle.odometer.toLocaleString()} km</span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Reason:</span>
                      <span className="ml-2 font-medium text-slate-900 dark:text-white">{selectedVehicle.reason || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                {/* Buyer Info */}
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <h3 className="font-semibold text-slate-900 dark:text-white">Buyer Information</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-900 dark:text-white">{selectedVehicle.buyerName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <IdCard className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-900 dark:text-white">{selectedVehicle.buyerNIC}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-900 dark:text-white">{selectedVehicle.buyerPhone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-900 dark:text-white">{selectedVehicle.buyerEmail || 'N/A'}</span>
                    </div>
                    <div className="md:col-span-2 flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-slate-400 mt-0.5" />
                      <span className="text-slate-900 dark:text-white">
                        {selectedVehicle.buyerAddress}, {selectedVehicle.buyerCity}, {selectedVehicle.buyerProvince} {selectedVehicle.buyerPostalCode}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Payment Info */}
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <CreditCard className="h-5 w-5 text-green-600 dark:text-green-400" />
                    <h3 className="font-semibold text-slate-900 dark:text-white">Payment Details</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 text-center">
                      <p className="text-sm text-green-600 dark:text-green-400">Sale Price</p>
                      <p className="text-xl font-bold text-green-700 dark:text-green-300">{formatCurrency(selectedVehicle.salePrice)}</p>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 text-center">
                      <p className="text-sm text-blue-600 dark:text-blue-400">Amount Paid</p>
                      <p className="text-xl font-bold text-blue-700 dark:text-blue-300">{formatCurrency(selectedVehicle.amountPaid)}</p>
                    </div>
                    {selectedVehicle.balanceAmount > 0 && (
                      <div className="col-span-2 bg-red-50 dark:bg-red-900/20 rounded-lg p-3 text-center">
                        <p className="text-sm text-red-600 dark:text-red-400">Balance Due</p>
                        <p className="text-xl font-bold text-red-700 dark:text-red-300">{formatCurrency(selectedVehicle.balanceAmount)}</p>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-3 mt-4 text-sm">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Sale Date:</span>
                      <p className="font-medium text-slate-900 dark:text-white">
                        {new Date(selectedVehicle.saleDate).toLocaleDateString('en-LK')}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Payment Method:</span>
                      <p className="font-medium text-slate-900 dark:text-white">{selectedVehicle.paymentMethod}</p>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Status:</span>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${getPaymentStatusColor(selectedVehicle.paymentStatus)}`}>
                        {selectedVehicle.paymentStatus}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Documents */}
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <FileText className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                    <h3 className="font-semibold text-slate-900 dark:text-white">Documents Transferred</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { key: 'saleAgreement', label: 'Sale Agreement' },
                      { key: 'transferForm', label: 'Transfer Form (MTA 1)' },
                      { key: 'insuranceTransfer', label: 'Insurance Transfer' },
                      { key: 'revenueLicenseTransfer', label: 'Revenue License Transfer' }
                    ].map(doc => (
                      <div
                        key={doc.key}
                        className={`flex items-center gap-2 p-2 rounded-lg ${
                          selectedVehicle.documents[doc.key as keyof typeof selectedVehicle.documents]
                            ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {selectedVehicle.documents[doc.key as keyof typeof selectedVehicle.documents] ? (
                          <CheckCircle className="h-4 w-4" />
                        ) : (
                          <AlertCircle className="h-4 w-4" />
                        )}
                        <span className="text-sm">{doc.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                {selectedVehicle.notes && (
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Notes</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3">
                      {selectedVehicle.notes}
                    </p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex gap-3 p-5 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                <button
                  onClick={() => setShowViewModal(false)}
                  className="flex-1 px-4 py-2.5 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    printSaleReceipt(selectedVehicle);
                    setShowViewModal(false);
                  }}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-medium hover:from-blue-700 hover:to-indigo-700 transition-all"
                >
                  <Printer className="h-4 w-4" />
                  Print Receipt
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}