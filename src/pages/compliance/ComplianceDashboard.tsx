import { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  FileText, 
  RefreshCw, 
  AlertOctagon,
  ArrowRight,
  ShieldAlert,
  Calendar,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { complianceService, ComplianceDocument } from '../../services/api';
import { useNavigate } from 'react-router-dom';

export default function ComplianceDashboard() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<ComplianceDocument[]>([]);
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

  const expiredCount = documents.filter(d => getDaysRemaining(d.expiryDate) < 0).length;
  const expiringCount = documents.filter(d => {
    const days = getDaysRemaining(d.expiryDate);
    return days >= 0 && days <= 30;
  }).length;
  const complianceRate = documents.length > 0 
    ? Math.round(((documents.length - expiredCount) / documents.length) * 100) 
    : 100;

  const quickLinks = [
    { label: 'Expiry Alerts', icon: AlertTriangle, to: '/compliance/alerts', color: 'text-orange-500', bg: 'bg-orange-100 dark:bg-orange-900/30', count: expiringCount + expiredCount },
    { label: 'Document Registry', icon: FileText, to: '/compliance/documents', color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30', count: documents.length },
    { label: 'Renew Documents', icon: RefreshCw, to: '/compliance/renew', color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30' },
    { label: 'Traffic Violations', icon: AlertOctagon, to: '/compliance/violations', color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30' },
  ];

  const govPortals = [
    { name: 'DMT Portal', url: 'https://motortraffic.gov.lk' },
    { name: 'NTC Portal', url: 'https://ntc.gov.lk' },
    { name: 'IBSL Portal', url: 'https://ibsl.gov.lk' }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="w-7 h-7 text-green-500" />
          Sri Lanka Compliance Dashboard
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          Centralized management for your fleet's legal requirements
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full border-4 border-blue-500 flex items-center justify-center mb-4">
            <span className="text-xl font-bold text-slate-900 dark:text-white">{complianceRate}%</span>
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white">Overall Compliance</h3>
          <p className="text-xs text-slate-500">Fleet legal status</p>
        </div>
        
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden group hover:border-orange-500/50 transition-colors cursor-pointer" onClick={() => navigate('/compliance/alerts')}>
          <div className="absolute top-0 right-0 p-2 opacity-5 group-hover:opacity-10 transition-opacity">
            <AlertTriangle className="w-16 h-16" />
          </div>
          <p className="text-sm text-slate-500 mb-1">Attention Required</p>
          <p className="text-3xl font-bold text-orange-500">{expiringCount + expiredCount}</p>
          <div className="mt-4 flex items-center text-xs text-orange-600 font-bold uppercase gap-1">
            View Alerts <ChevronRight className="w-3 h-3" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <p className="text-sm text-slate-500 mb-1">Total Documents</p>
          <p className="text-3xl font-bold text-blue-600">{documents.length}</p>
          <div className="mt-4 h-1.5 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full" style={{ width: '100%' }}></div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <p className="text-sm text-slate-500 mb-1">Pending Renewals</p>
          <p className="text-3xl font-bold text-purple-600">{expiredCount}</p>
          <p className="text-xs text-slate-400 mt-4 italic">Action recommended today</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Navigation */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Compliance Modules</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quickLinks.map((link) => (
              <motion.button
                key={link.label}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(link.to)}
                className="flex items-center gap-4 p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm text-left group transition-all hover:shadow-md"
              >
                <div className={`p-4 rounded-2xl ${link.bg} ${link.color} transition-transform group-hover:scale-110`}>
                  <link.icon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900 dark:text-white">{link.label}</h3>
                  <p className="text-xs text-slate-500">Access and manage {link.label.toLowerCase()}</p>
                </div>
                {link.count !== undefined && (
                  <div className="bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded-lg text-xs font-bold text-slate-600">
                    {link.count}
                  </div>
                )}
                <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
              </motion.button>
            ))}
          </div>
          
          <div className="bg-blue-600 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl shadow-blue-500/20">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <ShieldAlert className="w-32 h-32" />
            </div>
            <div className="relative z-10">
              <h3 className="text-xl font-bold mb-2">Automated Expiry Alerts</h3>
              <p className="text-blue-100 max-w-md text-sm mb-6">
                Our system automatically tracks all Sri Lankan revenue licenses, insurance, and VET certificates. Get notified 30 days before they expire.
              </p>
              <button onClick={() => navigate('/compliance/alerts')} className="px-6 py-3 bg-white text-blue-600 rounded-xl font-bold text-sm shadow-lg hover:bg-blue-50 transition-colors">
                Check Expiry Alerts
              </button>
            </div>
          </div>
        </div>

        {/* Resources */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <ExternalLink className="w-5 h-5 text-blue-500" />
              Government Portals
            </h3>
            <div className="space-y-3">
              {govPortals.map(portal => (
                <a 
                  key={portal.name}
                  href={portal.url} 
                  target="_blank" 
                  rel="noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors border border-transparent hover:border-blue-200 group"
                >
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{portal.name}</span>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500" />
                </a>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-purple-500" />
              Upcoming Tasks
            </h3>
            <div className="space-y-4">
              {documents.filter(d => getDaysRemaining(d.expiryDate) > 0 && getDaysRemaining(d.expiryDate) <= 30).slice(0, 3).map(doc => (
                <div key={doc.id} className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2"></div>
                  <div>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{doc.type}</p>
                    <p className="text-xs text-slate-500">{doc.vehicleReg} • Expires in {getDaysRemaining(doc.expiryDate)} days</p>
                  </div>
                </div>
              ))}
              {expiringCount === 0 && (
                <p className="text-sm text-slate-500 italic">No tasks for next 30 days.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
