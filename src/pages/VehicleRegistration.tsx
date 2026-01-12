import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  Trash2,
  Download,
  Eye,
  Folder,
  Search,
  Filter,
  X,
  Plus,
  Car,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

type DocumentCategory = 'vehicle_registration' | 'insurance' | 'license' | 'maintenance' | 'other';

type StoredDocument = {
  id: string;
  name: string;
  category: DocumentCategory;
  size: number;
  type: string;
  uploadedAt: string;
  vehicleId?: string;
  vehicleName?: string;
  notes?: string;
  base64Data: string;
};

type Vehicle = {
  id: string;
  name: string;
  plate: string;
  model: string;
};

const CATEGORIES: { value: DocumentCategory; label: string; color: string }[] = [
  { value: 'vehicle_registration', label: 'Vehicle Registration', color: 'blue' },
  { value: 'insurance', label: 'Insurance', color: 'green' },
  { value: 'license', label: 'License', color: 'purple' },
  { value: 'maintenance', label: 'Maintenance', color: 'orange' },
  { value: 'other', label: 'Other', color: 'gray' },
];

const MOCK_VEHICLES: Vehicle[] = [
  { id: 'v1', name: 'Toyota Camry', plate: 'ABC-123', model: '2022' },
  { id: 'v2', name: 'Honda Civic', plate: 'XYZ-789', model: '2021' },
  { id: 'v3', name: 'Ford F-150', plate: 'DEF-456', model: '2023' },
];

export default function DocumentUploadManager() {
  const [documents, setDocuments] = useState<StoredDocument[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>(MOCK_VEHICLES);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [viewingDoc, setViewingDoc] = useState<StoredDocument | null>(null);
  
  // Upload form state
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory>('vehicle_registration');
  const [selectedVehicle, setSelectedVehicle] = useState<string>(MOCK_VEHICLES[0]?.id || '');
  const [notes, setNotes] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  
  // Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<DocumentCategory | 'all'>('all');
  const [filterVehicle, setFilterVehicle] = useState<string>('all');
  const [expandedVehicle, setExpandedVehicle] = useState<string | null>(vehicles[0]?.id || null);
  
  // View state
  const [viewMode, setViewMode] = useState<'list' | 'vehicle'>('vehicle');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    setLoading(true);
    setError('');
    try {
      const docs: StoredDocument[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('doc:')) {
          try {
            const value = localStorage.getItem(key);
            if (value) {
              docs.push(JSON.parse(value));
            }
          } catch (err) {
            console.error(`Error loading document ${key}:`, err);
          }
        }
      }
      docs.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
      setDocuments(docs);
    } catch (err) {
      console.error('Error loading documents:', err);
      setError('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    
    const fileArray = Array.from(files);
    const validFiles: File[] = [];
    let hasError = false;

    for (const file of fileArray) {
      if (file.size > 5 * 1024 * 1024) {
        setError(`File "${file.name}" exceeds 5MB limit`);
        hasError = true;
      } else {
        validFiles.push(file);
      }
    }

    if (!hasError) {
      setSelectedFiles(prev => [...prev, ...validFiles]);
      setError('');
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      setError('Please select at least one file to upload');
      return;
    }

    if (!selectedVehicle) {
      setError('Please select a vehicle');
      return;
    }

    setUploading(true);
    setError('');
    setSuccess('');

    try {
      const vehicle = vehicles.find(v => v.id === selectedVehicle);
      const uploadedDocs: StoredDocument[] = [];

      for (const file of selectedFiles) {
        const base64Data = await fileToBase64(file);
        
        const doc: StoredDocument = {
          id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name: file.name,
          category: selectedCategory,
          size: file.size,
          type: file.type || 'application/octet-stream',
          uploadedAt: new Date().toISOString(),
          vehicleId: selectedVehicle,
          vehicleName: vehicle?.name,
          notes: notes.trim() || undefined,
          base64Data,
        };

        localStorage.setItem(`doc:${doc.id}`, JSON.stringify(doc));
        uploadedDocs.push(doc);
      }

      setSuccess(`${uploadedDocs.length} document${uploadedDocs.length > 1 ? 's' : ''} uploaded successfully!`);
      setDocuments(prev => [...uploadedDocs, ...prev]);
      
      // Reset form
      setSelectedFiles([]);
      setNotes('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Upload error:', err);
      setError('Failed to upload documents');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (doc: StoredDocument) => {
    if (!confirm(`Are you sure you want to delete "${doc.name}"?`)) return;

    try {
      localStorage.removeItem(`doc:${doc.id}`);
      setDocuments(prev => prev.filter(d => d.id !== doc.id));
      setSuccess('Document deleted successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Delete error:', err);
      setError('Failed to delete document');
    }
  };

  const handleDownload = (doc: StoredDocument) => {
    try {
      const byteCharacters = atob(doc.base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: doc.type });
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error:', err);
      setError('Failed to download document');
    }
  };

  const handleView = (doc: StoredDocument) => {
    setViewingDoc(doc);
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.vehicleName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.notes?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || doc.category === filterCategory;
    const matchesVehicle = filterVehicle === 'all' || doc.vehicleId === filterVehicle;
    return matchesSearch && matchesCategory && matchesVehicle;
  });

  const getDocumentsByVehicle = (vehicleId: string) => {
    return documents.filter(doc => doc.vehicleId === vehicleId);
  };

  const getCategoryColor = (category: DocumentCategory) => {
    return CATEGORIES.find(c => c.value === category)?.color || 'gray';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const DocumentViewerModal = () => {
    if (!viewingDoc) return null;

    const isImage = viewingDoc.type.startsWith('image/');
    const isPDF = viewingDoc.type === 'application/pdf';

    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
        <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-slate-900 dark:text-white truncate">{viewingDoc.name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {viewingDoc.vehicleName} • {formatFileSize(viewingDoc.size)} • {formatDate(viewingDoc.uploadedAt)}
              </p>
            </div>
            <button
              onClick={() => setViewingDoc(null)}
              className="ml-4 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              <X className="h-5 w-5 text-slate-700 dark:text-slate-200" />
            </button>
          </div>
          
          <div className="flex-1 overflow-auto p-4 bg-slate-50 dark:bg-slate-900">
            {isImage ? (
              <img
                src={`data:${viewingDoc.type};base64,${viewingDoc.base64Data}`}
                alt={viewingDoc.name}
                className="max-w-full h-auto mx-auto"
              />
            ) : isPDF ? (
              <iframe
                src={`data:application/pdf;base64,${viewingDoc.base64Data}`}
                className="w-full h-full min-h-[500px]"
                title={viewingDoc.name}
              />
            ) : (
              <div className="text-center py-12">
                <FileText className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-600 dark:text-slate-400">Preview not available for this file type</p>
                <button
                  onClick={() => handleDownload(viewingDoc)}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Download to View
                </button>
              </div>
            )}
          </div>
          
          <div className="p-4 border-t border-slate-200 dark:border-slate-700 flex gap-3">
            <button
              onClick={() => handleDownload(viewingDoc)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download
            </button>
            <button
              onClick={() => setViewingDoc(null)}
              className="px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  const DocumentRow = ({ doc }: { doc: StoredDocument }) => {
    const categoryInfo = CATEGORIES.find(c => c.value === doc.category);
    return (
      <div className="p-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/30">
            <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-semibold text-slate-900 dark:text-white truncate">{doc.name}</h3>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-${categoryInfo?.color}-100 dark:bg-${categoryInfo?.color}-900/30 text-${categoryInfo?.color}-700 dark:text-${categoryInfo?.color}-400`}>
                    {categoryInfo?.label}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {formatFileSize(doc.size)}
                  </span>
                </div>
                {doc.notes && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-1">
                    {doc.notes}
                  </p>
                )}
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {formatDate(doc.uploadedAt)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleView(doc)}
                  className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200"
                  title="View"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDownload(doc)}
                  className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200"
                  title="Download"
                >
                  <Download className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(doc)}
                  className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (viewingDoc) {
    return <DocumentViewerModal />;
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Document Manager</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">Upload, store, and manage your vehicle documents securely</p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-red-800 dark:text-red-300">{error}</p>
          </div>
          <button onClick={() => setError('')} className="text-red-600 dark:text-red-400">
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {success && (
        <div className="rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-4 flex items-start gap-3">
          <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-green-800 dark:text-green-300">{success}</p>
          </div>
          <button onClick={() => setSuccess('')} className="text-green-600 dark:text-green-400">
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Upload Section */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-6">
        <div className="flex items-center gap-2">
          <Upload className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Upload Documents</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
              Select Vehicle *
            </label>
            <select
              value={selectedVehicle}
              onChange={(e) => setSelectedVehicle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/30 outline-none"
            >
              <option value="">Choose a vehicle...</option>
              {vehicles.map(vehicle => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.name} ({vehicle.plate})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
              Category *
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as DocumentCategory)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/30 outline-none"
            >
              {CATEGORIES.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
            Notes (Optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add any relevant notes about these documents..."
            rows={2}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/30 outline-none resize-none"
          />
        </div>

        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFileSelect(e.dataTransfer.files);
          }}
          className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 text-center cursor-pointer hover:border-blue-500 dark:hover:border-blue-400 transition-colors bg-slate-50 dark:bg-slate-900/30"
        >
          <Upload className="h-12 w-12 text-slate-400 mx-auto mb-4" />
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">Drop files here or click to browse</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              PDF, images, or documents • Max 5MB per file • Upload multiple files at once
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            accept="application/pdf,image/*,.doc,.docx,.xls,.xlsx"
            onChange={(e) => handleFileSelect(e.target.files)}
          />
        </div>

        {/* Selected Files List */}
        {selectedFiles.length > 0 && (
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 space-y-2">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''} selected
            </p>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {selectedFiles.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between bg-white dark:bg-slate-800 p-2 rounded-lg">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                    <span className="text-sm text-slate-700 dark:text-slate-300 truncate">{file.name}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 flex-shrink-0">
                      ({formatFileSize(file.size)})
                    </span>
                  </div>
                  <button
                    onClick={() => removeFile(idx)}
                    className="ml-2 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={selectedFiles.length === 0 || uploading || !selectedVehicle}
          className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
        >
          {uploading ? (
            <>Uploading...</>
          ) : (
            <>
              <Upload className="h-5 w-5" />
              Upload {selectedFiles.length > 0 ? `${selectedFiles.length} Document${selectedFiles.length > 1 ? 's' : ''}` : 'Documents'}
            </>
          )}
        </button>
      </div>

      {/* View Mode Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setViewMode('vehicle')}
          className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
            viewMode === 'vehicle'
              ? 'bg-blue-600 text-white'
              : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
          }`}
        >
          <Car className="h-4 w-4 inline mr-2" />
          By Vehicle
        </button>
        <button
          onClick={() => setViewMode('list')}
          className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
            viewMode === 'list'
              ? 'bg-blue-600 text-white'
              : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
          }`}
        >
          <FileText className="h-4 w-4 inline mr-2" />
          List View
        </button>
      </div>

      {/* Vehicle-Based View */}
      {viewMode === 'vehicle' && (
        <div className="space-y-4">
          {vehicles.map(vehicle => {
            const vehicleDocs = getDocumentsByVehicle(vehicle.id);
            const isExpanded = expandedVehicle === vehicle.id;

            return (
              <div key={vehicle.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                <button
                  onClick={() => setExpandedVehicle(isExpanded ? null : vehicle.id)}
                  className="w-full p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Car className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <div className="text-left">
                      <h3 className="font-bold text-slate-900 dark:text-white">{vehicle.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{vehicle.plate} • {vehicle.model}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                      {vehicleDocs.length} document{vehicleDocs.length !== 1 ? 's' : ''}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-slate-200 dark:border-slate-700 divide-y divide-slate-200 dark:divide-slate-700">
                    {vehicleDocs.length === 0 ? (
                      <div className="p-8 text-center">
                        <FileText className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                        <p className="text-slate-600 dark:text-slate-400">No documents for this vehicle</p>
                      </div>
                    ) : (
                      vehicleDocs.map(doc => <DocumentRow key={doc.id} doc={doc} />)
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 mb-4">
              <Folder className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">All Documents</h2>
              <span className="ml-auto text-sm text-slate-500 dark:text-slate-400">
                {filteredDocuments.length} document{filteredDocuments.length !== 1 ? 's' : ''}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search documents..."
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/30 outline-none"
                />
              </div>

              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value as DocumentCategory | 'all')}
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/30 outline-none"
                >
                  <option value="all">All Categories</option>
                  {CATEGORIES.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>

              <div className="relative">
                <Car className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <select
                  value={filterVehicle}
                  onChange={(e) => setFilterVehicle(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/30 outline-none"
                >
                  <option value="all">All Vehicles</option>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {loading ? (
              <div className="p-12 text-center">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
                <p className="mt-4 text-slate-600 dark:text-slate-400">Loading documents...</p>
              </div>
            ) : filteredDocuments.length === 0 ? (
              <div className="p-12 text-center">
                <FileText className="h-16 w-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-600 dark:text-slate-400">
                  {searchTerm || filterCategory !== 'all' || filterVehicle !== 'all'
                    ? 'No documents match your filters'
                    : 'No documents uploaded yet'}
                </p>
              </div>
            ) : (
              filteredDocuments.map(doc => <DocumentRow key={doc.id} doc={doc} />)
            )}
          </div>
        </div>
      )}
    </div>
  );
}