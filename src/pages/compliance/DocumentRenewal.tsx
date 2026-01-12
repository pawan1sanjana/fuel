import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  RefreshCw, 
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Clock,
  Car,
  FileText
} from 'lucide-react';
import { motion } from 'framer-motion';
import { complianceService, ComplianceDocument } from '../../services/api';

export default function DocumentRenewal() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const documentId = searchParams.get('id');
  
  const [document, setDocument] = useState<ComplianceDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    effectiveDate: '',
    expiryDate: '',
    certificateNo: '',
    cost: 0,
    authority: ''
  });

  useEffect(() => {
    if (documentId) {
      loadDocument();
    } else {
      setLoading(false);
    }
  }, [documentId]);

  const loadDocument = async () => {
    const data = await complianceService.getById(documentId!);
    if (data) {
      setDocument(data);
      setFormData({
        effectiveDate: new Date().toISOString().split('T')[0],
        expiryDate: '',
        certificateNo: data.certificateNo,
        cost: data.cost,
        authority: data.authority
      });
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!documentId) return;

    setIsSubmitting(true);
    try {
      await complianceService.update(documentId, {
        ...formData,
        status: 'Valid' // Will be re-calculated by service
      });
      setSuccess(true);
      setTimeout(() => navigate('/compliance/alerts'), 2000);
    } catch (error) {
      console.error('Renewal failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
    </div>
  );

  if (!document) return (
    <div className="text-center py-12">
      <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Document Not Found</h2>
      <p className="text-slate-500 dark:text-slate-400 mt-2">The document you are trying to renew could not be located.</p>
      <button onClick={() => navigate('/compliance/alerts')} className="mt-6 text-blue-600 font-semibold hover:underline flex items-center gap-2 mx-auto">
        <ArrowLeft className="w-4 h-4" /> Back to Alerts
      </button>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button 
        onClick={() => navigate('/compliance/alerts')}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Alerts
      </button>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <RefreshCw className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Renew Document</h1>
              <p className="opacity-80">Update validity for {document.type}</p>
            </div>
          </div>
        </div>

        <div className="p-8">
          {success ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Renewal Successful!</h2>
              <p className="text-slate-500 dark:text-slate-400">The document has been updated and your fleet is compliant.</p>
              <p className="text-sm text-blue-600 mt-4">Redirecting to alerts...</p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Document Info Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <Car className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Vehicle</p>
                    <p className="font-semibold text-slate-900 dark:text-white">{document.vehicleReg}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Document Type</p>
                    <p className="font-semibold text-slate-900 dark:text-white">{document.type}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Effective Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="date"
                      required
                      value={formData.effectiveDate}
                      onChange={(e) => setFormData({...formData, effectiveDate: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Expiry Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="date"
                      required
                      value={formData.expiryDate}
                      onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">New Certificate Number</label>
                <input
                  type="text"
                  required
                  value={formData.certificateNo}
                  onChange={(e) => setFormData({...formData, certificateNo: e.target.value})}
                  placeholder="Enter new certificate number"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Renewal Cost (LKR)</label>
                  <input
                    type="number"
                    required
                    value={formData.cost}
                    onChange={(e) => setFormData({...formData, cost: Number(e.target.value)})}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Issuing Authority</label>
                  <input
                    type="text"
                    required
                    value={formData.authority}
                    onChange={(e) => setFormData({...formData, authority: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/compliance/alerts')}
                  className="flex-1 py-3 px-6 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <Clock className="w-5 h-5" />
                  )}
                  Update Validity
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
