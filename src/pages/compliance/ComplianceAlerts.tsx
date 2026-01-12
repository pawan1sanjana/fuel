import { useState, useEffect } from 'react';
import { 
  AlertTriangle, 
  Clock, 
  Calendar, 
  RefreshCw, 
  Search, 
  CheckCircle2,
  XCircle,
  ShieldAlert
} from 'lucide-react';
import { motion } from 'framer-motion';
import { complianceService, ComplianceDocument } from '../../services/api';

export default function ComplianceAlerts() {
  const [documents, setDocuments] = useState<ComplianceDocument[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'expired' | 'expiring'>('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await complianceService.getAll();
    setDocuments(data);
  };

  const getDaysRemaining = (expiryDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate);
    expiry.setHours(0, 0, 0, 0);
    const diffTime = expiry.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const filteredDocs = documents.filter(doc => {
    const daysRemaining = getDaysRemaining(doc.expiryDate);
    const isExpired = daysRemaining < 0;
    const isExpiring = daysRemaining >= 0 && daysRemaining <= 30;

    const matchesSearch = doc.vehicleReg.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.certificateNo.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter = filterStatus === 'all' || 
                         (filterStatus === 'expired' && isExpired) ||
                         (filterStatus === 'expiring' && isExpiring);

    return matchesSearch && matchesFilter && (isExpired || isExpiring);
  });

  const getStatusInfo = (expiryDate: string) => {
    const daysRemaining = getDaysRemaining(expiryDate);
    const isExpired = daysRemaining < 0;

    if (isExpired) {
      return {
        label: 'Expired',
        color: 'text-red-600 dark:text-red-400',
        bg: 'bg-red-100 dark:bg-red-900/30',
        icon: <XCircle className="w-5 h-5" />,
        subtext: `Overdue by ${Math.abs(daysRemaining)} days`
      };
    } else if (daysRemaining <= 15) {
      return {
        label: 'Critical',
        color: 'text-orange-600 dark:text-orange-400',
        bg: 'bg-orange-100 dark:bg-orange-900/30',
        icon: <AlertTriangle className="w-5 h-5" />,
        subtext: `Expires in ${daysRemaining} days`
      };
    } else {
      return {
        label: 'Expiring Soon',
        color: 'text-yellow-600 dark:text-yellow-400',
        bg: 'bg-yellow-100 dark:bg-yellow-900/30',
        icon: <Clock className="w-5 h-5" />,
        subtext: `Expires in ${daysRemaining} days`
      };
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-7 h-7 text-red-500" />
            Compliance Alerts
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Monitor and act on expiring Sri Lankan fleet documents
          </p>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-xl">
              <XCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Total Expired</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {documents.filter(d => getDaysRemaining(d.expiryDate) < 0).length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-xl">
              <AlertTriangle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Critical ({"<"}15 days)</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {documents.filter(d => {
                  const days = getDaysRemaining(d.expiryDate);
                  return days >= 0 && days <= 15;
                }).length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl">
              <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Expiring ({"<"}30 days)</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {documents.filter(d => {
                  const days = getDaysRemaining(d.expiryDate);
                  return days > 15 && days <= 30;
                }).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-center bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search vehicle or document type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === 'all' 
                ? 'bg-blue-600 text-white' 
                : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            All Alerts
          </button>
          <button
            onClick={() => setFilterStatus('expired')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === 'expired' 
                ? 'bg-red-600 text-white' 
                : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            Expired
          </button>
          <button
            onClick={() => setFilterStatus('expiring')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === 'expiring' 
                ? 'bg-orange-600 text-white' 
                : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            Expiring
          </button>
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-4">
        {filteredDocs.length > 0 ? (
          filteredDocs.map((doc) => {
            const status = getStatusInfo(doc.expiryDate);
            return (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-xl ${status.bg} ${status.color}`}>
                        {status.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-slate-900 dark:text-white text-lg">{doc.type}</h3>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${status.bg} ${status.color}`}>
                            {status.label}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1 font-medium text-blue-600 dark:text-blue-400">
                            Vehicle: {doc.vehicleReg}
                          </span>
                          <span>Cert: {doc.certificateNo}</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            Expired: {formatDate(doc.expiryDate)}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-2">
                      <p className={`text-sm font-bold ${status.color}`}>
                        {status.subtext}
                      </p>
                      <button 
                        onClick={() => window.location.href = `/compliance/renew?id=${doc.id}`}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors w-full md:w-auto justify-center"
                      >
                        <RefreshCw className="w-4 h-4" />
                        Renew Now
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">All Documents Valid</h3>
            <p className="text-slate-500 dark:text-slate-400">No expiring or expired documents found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}
