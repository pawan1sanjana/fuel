import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Shield, 
  FileText, 
  AlertCircle, 
  CheckCircle, 
  Calendar, 
  Clock,
  ExternalLink,
  Download,
  Car,
  UserCheck,
  FileSearch,
  Ticket,
  AlertTriangle
} from 'lucide-react';

interface Document {
  id: string;
  name: string;
  vehicleReg: string;
  category: 'Revenue License' | 'Emission Certificate' | 'Insurance' | 'Fitness Certificate' | 'Driver License';
  issueDate: string;
  expiryDate: string;
  status: 'valid' | 'expired' | 'warning';
  issuingAuthority: string;
  certificateNo: string;
}

const SriLankaCompliance: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [stats, setStats] = useState({
    validDocs: 0,
    expiringSoon: 0,
    expiredDocs: 0,
    complianceRate: 0
  });

  // Sri Lanka-specific document data
  useEffect(() => {
    const mockDocuments: Document[] = [
      {
        id: 'RL-2024-001',
        name: 'Revenue License - TX-9901',
        vehicleReg: 'CBA-1234',
        category: 'Revenue License',
        issueDate: '2024-01-15',
        expiryDate: '2024-12-31',
        status: 'valid',
        issuingAuthority: 'Department of Motor Traffic, Colombo',
        certificateNo: 'RL-CO-2024-56789'
      },
      {
        id: 'EM-2024-002',
        name: 'Emission Certificate - Van-02',
        vehicleReg: 'WP-KJ-4567',
        category: 'Emission Certificate',
        issueDate: '2023-08-20',
        expiryDate: '2023-11-20',
        status: 'expired',
        issuingAuthority: 'Vehicle Emission Testing Centre - Kandy',
        certificateNo: 'VET-KAN-2023-1234'
      },
      {
        id: 'INS-2024-003',
        name: 'Vehicle Insurance - Car-03',
        vehicleReg: 'CBA-5678',
        category: 'Insurance',
        issueDate: '2024-02-01',
        expiryDate: '2025-01-31',
        status: 'valid',
        issuingAuthority: 'Ceylinco Insurance PLC',
        certificateNo: 'CI-VEH-2024-78945'
      },
      {
        id: 'FC-2024-004',
        name: 'Fitness Certificate - Truck-04',
        vehicleReg: 'EP-TR-7890',
        category: 'Fitness Certificate',
        issueDate: '2024-03-10',
        expiryDate: '2024-12-10',
        status: 'warning',
        issuingAuthority: 'Motor Traffic Dept - Ratnapura',
        certificateNo: 'FIT-RAT-2024-567'
      },
      {
        id: 'DL-2024-005',
        name: 'Driver License - Nimal Perera',
        vehicleReg: 'N/A',
        category: 'Driver License',
        issueDate: '2020-05-15',
        expiryDate: '2025-05-15',
        status: 'valid',
        issuingAuthority: 'RMV - Gampaha',
        certificateNo: 'DL-B-2020-123456'
      },
      {
        id: 'RL-2024-006',
        name: 'Revenue License - Bus-06',
        vehicleReg: 'NC-BUS-2345',
        category: 'Revenue License',
        issueDate: '2024-01-01',
        expiryDate: '2024-06-30',
        status: 'warning',
        issuingAuthority: 'Department of Motor Traffic, Jaffna',
        certificateNo: 'RL-JAF-2024-89012'
      }
    ];
    setDocuments(mockDocuments);

    // Calculate stats
    const valid = mockDocuments.filter(d => d.status === 'valid').length;
    const expired = mockDocuments.filter(d => d.status === 'expired').length;
    const warning = mockDocuments.filter(d => d.status === 'warning').length;
    const complianceRate = Math.round((valid / mockDocuments.length) * 100);

    setStats({
      validDocs: valid,
      expiringSoon: warning,
      expiredDocs: expired,
      complianceRate: complianceRate
    });
  }, []);

  const getDaysUntilExpiry = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.vehicleReg.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.certificateNo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || doc.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'valid': return 'bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600';
      case 'expired': return 'bg-red-100 dark:bg-red-900/20 text-red-600';
      case 'warning': return 'bg-amber-100 dark:bg-amber-900/20 text-amber-600';
      default: return 'bg-gray-100 dark:bg-gray-900/20 text-gray-600';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch(category) {
      case 'Revenue License': return <FileText className="w-5 h-5 text-blue-500" />;
      case 'Emission Certificate': return <Car className="w-5 h-5 text-green-500" />;
      case 'Insurance': return <Shield className="w-5 h-5 text-purple-500" />;
      case 'Fitness Certificate': return <FileSearch className="w-5 h-5 text-orange-500" />;
      case 'Driver License': return <UserCheck className="w-5 h-5 text-cyan-500" />;
      default: return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Sri Lanka Vehicle Compliance</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage Revenue Licenses, Emission Certificates, Insurance & Regulatory Documents</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors flex items-center gap-2 w-fit">
          <Shield className="w-4 h-4" />
          Verify All Documents
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Compliance Rate', value: `${stats.complianceRate}%`, color: 'text-emerald-500', bg: 'bg-emerald-500/10', icon: CheckCircle },
          { label: 'Valid Documents', value: stats.validDocs.toString(), color: 'text-emerald-500', bg: 'bg-emerald-500/10', icon: CheckCircle },
          { label: 'Expiring Soon', value: stats.expiringSoon.toString(), color: 'text-amber-500', bg: 'bg-amber-500/10', icon: Clock },
          { label: 'Expired Documents', value: stats.expiredDocs.toString(), color: 'text-red-500', bg: 'bg-red-500/10', icon: AlertCircle },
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

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-lg">
              <Ticket className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="font-semibold text-blue-900 dark:text-blue-100">Revenue License Renewal</h3>
              <p className="text-sm text-blue-700 dark:text-blue-300">Renew through www.motortraffic.gov.lk</p>
            </div>
          </div>
        </div>
        <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-800 rounded-lg">
              <Car className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h3 className="font-semibold text-green-900 dark:text-green-100">Emission Testing</h3>
              <p className="text-sm text-green-700 dark:text-green-300">Test at VET centers islandwide</p>
            </div>
          </div>
        </div>
        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-200 dark:border-purple-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-800 rounded-lg">
              <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h3 className="font-semibold text-purple-900 dark:text-purple-100">Insurance Coverage</h3>
              <p className="text-sm text-purple-700 dark:text-purple-300">Third party & comprehensive policies</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by vehicle, document number, or certificate..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Categories</option>
            <option value="Revenue License">Revenue License</option>
            <option value="Emission Certificate">Emission Certificate</option>
            <option value="Insurance">Insurance</option>
            <option value="Fitness Certificate">Fitness Certificate</option>
            <option value="Driver License">Driver License</option>
          </select>
        </div>
      </div>

      {/* Documents Table */}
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
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Document</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Vehicle</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Certificate No</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Expiry Date</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
              {filteredDocuments.map((doc) => {
                const daysUntilExpiry = getDaysUntilExpiry(doc.expiryDate);
                return (
                  <tr key={doc.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {getCategoryIcon(doc.category)}
                        <div>
                          <span className="text-sm font-medium text-gray-900 dark:text-white block">{doc.name}</span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">{doc.issuingAuthority}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">{doc.vehicleReg}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-medium px-2 py-1 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 rounded-md">
                        {doc.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-mono text-gray-900 dark:text-white">{doc.certificateNo}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                        <div>
                          <span className="text-sm text-gray-900 dark:text-white block">{doc.expiryDate}</span>
                          <span className={`text-xs ${
                            daysUntilExpiry > 30 ? 'text-emerald-600' : 
                            daysUntilExpiry > 0 ? 'text-amber-600' : 'text-red-600'
                          }`}>
                            {daysUntilExpiry > 0 ? `${daysUntilExpiry} days left` : 'Expired'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(doc.status)}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          doc.status === 'valid' ? 'bg-emerald-600' :
                          doc.status === 'expired' ? 'bg-red-600' : 'bg-amber-600'
                        }`} />
                        {doc.status === 'valid' ? 'Valid' :
                         doc.status === 'expired' ? 'Expired' : 'Expiring Soon'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg">
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sri Lanka Specific Info */}
      <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-1" />
          <div>
            <h3 className="font-semibold text-amber-900 dark:text-amber-100">Sri Lanka Motor Traffic Regulations</h3>
            <p className="text-sm text-amber-800 dark:text-amber-300 mt-1">
              All vehicles must maintain valid Revenue License, Emission Certificate, and Insurance. 
              Commercial vehicles require Fitness Certificates. Driving without valid documents can result 
              in fines from Rs. 2,000 to Rs. 25,000 and/or license suspension.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SriLankaCompliance;
