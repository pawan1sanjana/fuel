import React from 'react';
import { motion } from 'framer-motion';
import { 
  Shield, 
  FileText, 
  AlertCircle, 
  CheckCircle, 
  Calendar, 
  Clock,
  ExternalLink,
  Download
} from 'lucide-react';

const Compliance: React.FC = () => {
  const documents = [
    { id: 1, name: 'Vehicle Insurance - TX-9901', expiry: '2024-12-15', status: 'valid', category: 'Insurance' },
    { id: 2, name: 'Emissions Certificate - Van-02', expiry: '2023-11-20', status: 'expired', category: 'Permit' },
    { id: 3, name: 'Driver License - John Doe', expiry: '2025-05-10', status: 'valid', category: 'License' },
    { id: 4, name: 'Road Tax - Truck-04', expiry: '2024-01-30', status: 'warning', category: 'Tax' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Compliance & Safety</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage permits, insurance, and regulatory documents.</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors flex items-center gap-2 w-fit">
          <Shield className="w-4 h-4" />
          Verify Documents
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Documents Valid', value: '85%', color: 'text-emerald-500', bg: 'bg-emerald-500/10', icon: CheckCircle },
          { label: 'Expiring Soon', value: '12', color: 'text-amber-500', bg: 'bg-amber-500/10', icon: Clock },
          { label: 'Critical Actions', value: '3', color: 'text-red-500', bg: 'bg-red-500/10', icon: AlertCircle },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <span className={`text-2xl font-bold ${stat.color}`}>{stat.value}</span>
            </div>
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{stat.label}</h3>
          </motion.div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Document Registry</h2>
          <div className="flex gap-2">
            <button className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg">
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-700/50">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Document Name</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Expiry Date</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
              {documents.map((doc) => (
                <tr key={doc.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-blue-500" />
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{doc.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-medium px-2 py-1 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 rounded-md">
                      {doc.category}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                      <Calendar className="w-4 h-4" />
                      {doc.expiry}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      doc.status === 'valid' ? 'bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600' :
                      doc.status === 'expired' ? 'bg-red-100 dark:bg-red-900/20 text-red-600' :
                      'bg-amber-100 dark:bg-amber-900/20 text-amber-600'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        doc.status === 'valid' ? 'bg-emerald-600' :
                        doc.status === 'expired' ? 'bg-red-600' : 'bg-amber-600'
                      }`} />
                      {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg">
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Compliance;
