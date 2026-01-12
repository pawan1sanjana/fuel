import { useState, useEffect } from 'react';
import { 
  FileText, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Download, 
  RefreshCw,
  Calendar,
  Building2,
  Car,
  ChevronRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { complianceService, ComplianceDocument } from '../../services/api';

export default function ComplianceDocuments() {
  const [documents, setDocuments] = useState<ComplianceDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const data = await complianceService.getAll();
    setDocuments(data);
    setLoading(false);
  };

  const filteredDocs = documents.filter(doc => {
    const matchesSearch = doc.vehicleReg.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.certificateNo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || doc.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Valid':
        return <span className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> Valid</span>;
      case 'Expiring':
        return <span className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1"><Calendar className="w-3 h-3" /> Expiring</span>;
      case 'Expired':
        return <span className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Expired</span>;
      default:
        return <span className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 px-2.5 py-1 rounded-full text-xs font-bold">Pending</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-7 h-7 text-blue-500" />
            Compliance Registry
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Manage all legal documents and certifications for your Sri Lankan fleet
          </p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Add Document
        </button>
      </div>

      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search vehicle reg, certificate no..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex gap-2">
          <select 
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
          >
            <option value="all">All Categories</option>
            <option value="Vehicle">Vehicle Docs</option>
            <option value="Environmental">Environmental</option>
            <option value="Insurance">Insurance</option>
            <option value="Driver">Driver Docs</option>
          </select>
          <button className="p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-400 hover:text-blue-500 transition-colors">
            <Filter className="w-5 h-5" />
          </button>
          <button className="p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-400 hover:text-blue-500 transition-colors">
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Documents List */}
      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : filteredDocs.length > 0 ? (
          filteredDocs.map((doc, index) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden hover:shadow-md transition-shadow group"
            >
              <div className="p-5 flex flex-col lg:flex-row lg:items-center gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white leading-tight">{doc.type}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">{doc.category}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Car className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-700 dark:text-slate-300 font-medium">{doc.vehicleReg}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Search className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-700 dark:text-slate-300 font-mono text-xs">{doc.certificateNo}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Building2 className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-700 dark:text-slate-300 truncate max-w-[120px]">{doc.authority}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-8 lg:border-l lg:border-slate-100 dark:lg:border-slate-700 lg:pl-8">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter mb-1">Validity Period</span>
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                      <span>{new Date(doc.effectiveDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</span>
                      <ChevronRight className="w-3 h-3 text-slate-300" />
                      <span>{new Date(doc.expiryDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="mb-2">{getStatusBadge(doc.status)}</div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">LKR {doc.cost.toLocaleString()}</span>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => window.location.href = `/compliance/renew?id=${doc.id}`}
                      className="p-2 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg transition-colors group-hover:text-blue-600"
                    >
                      <RefreshCw className="w-5 h-5" />
                    </button>
                    <button className="p-2 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg transition-colors">
                      <MoreVertical className="w-5 h-5 text-slate-400" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="bg-white dark:bg-slate-800 border border-dashed border-slate-300 dark:border-slate-700 rounded-3xl p-16 text-center">
            <FileText className="w-16 h-16 text-slate-200 dark:text-slate-700 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No documents found</h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">Start by adding your fleet's revenue licenses, insurance policies, and other legal documents.</p>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="mt-6 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" /> Add First Document
            </button>
          </div>
        )}
      </div>

      {/* Add Document Modal - Simple Version */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Add New Document</h2>
                {/* Form placeholder */}
                <p className="text-slate-500 dark:text-slate-400 mb-8">This would be a full form to add a new document to the fleet.</p>
                <div className="flex gap-4">
                  <button onClick={() => setIsModalOpen(false)} className="flex-1 py-3 px-6 border border-slate-200 dark:border-slate-700 rounded-xl font-bold">Cancel</button>
                  <button onClick={() => setIsModalOpen(false)} className="flex-1 py-3 px-6 bg-blue-600 text-white rounded-xl font-bold">Save Document</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
