import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { vehicleService } from '../services/api';
import { ArrowLeft, ShieldAlert, Upload, X, Eye } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SpinnerLoader } from '../components/PageLoader';
import { number } from 'framer-motion';

// Extended Vehicle interface
interface Vehicle {
  _id?: string;
  fleetId: string;
  licenseNo: string;
  vehicleType: string;
  brand: string;
  model: string;
  year: number;
  fuelType: string;
  imageUrl?: string;
  lastMaintenance?: string;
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
  
}

export function VehicleForm() {
  const { isAdmin } = useAuth();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  useEffect(() => {
    if (!isAdmin) {
      // Redirect or show access denied
    }
  }, [isAdmin]);

  const [formData, setFormData] = useState<Partial<Vehicle>>({
    fleetId: '',
    licenseNo: '',
    vehicleType: 'Sedan',
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    chassisNo: '',
    yearOfManufacture: new Date().getFullYear(),
    yearOfRegistration: new Date().getFullYear(),
    registeredFactory: '',
    currentAvailableFactory: '',
    certificateOfRegistration: '',
    crAvailableLocation: '',
    purposeOfUse: 'Commercial',
    leaseOrOwn: 'Own',
    insuredMethod: 'Fully',
    currentValuation: 0,
    imageUrl: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [showValidationPopup, setShowValidationPopup] = useState(false);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(true);

  useEffect(() => {
    if (isEdit && id && isAdmin) {
      loadVehicle(id);
    }
  }, [id, isEdit, isAdmin]);

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <div className="mb-4 rounded-full bg-red-100 p-4 dark:bg-red-900/20">
          <ShieldAlert className="h-12 w-12 text-red-600 dark:text-red-400" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Access Denied</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">You do not have permission to manage vehicles.</p>
        <Link to="/vehicles" className="mt-6 font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
          Go back to fleet list
        </Link>
      </div>
    );
  }

  const loadVehicle = async (vehicleId: string) => {
    try {
      setLoading(true);
      const vehicle = await vehicleService.getById(vehicleId);
      if (vehicle) {
        setFormData(vehicle);
        if (vehicle.imageUrl) {
          setImagePreview(vehicle.imageUrl);
        }
      }
    } catch (err) {
      setError('Failed to load vehicle');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const target = e.target as HTMLInputElement;
      setFormData((prev) => ({
        ...prev,
        [name]: target.checked,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === 'number' ? Number(value) : value,
      }));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB');
        return;
      }

      setImageFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setError('');
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
    setFormData((prev) => ({
      ...prev,
      imageUrl: '',
    }));
  };

  const convertImageToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const validateForm = (): boolean => {
    const requiredFields: (keyof Vehicle)[] = [
      'fleetId', 'licenseNo', 'vehicleType', 'brand', 'model', 'year',
      'fuelType', 'transmission', 'chassisNo',
      'yearOfManufacture', 'yearOfRegistration', 'registeredFactory',
      'currentAvailableFactory', 'certificateOfRegistration',
      'crAvailableLocation', 'purposeOfUse', 'leaseOrOwn',
      'insuredMethod', 'currentValuation',
    ];

    const missing: string[] = [];

    requiredFields.forEach((field) => {
      const value = formData[field];
      if (value === null || value === undefined || value === '') {
        const fieldName = field.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
        missing.push(fieldName);
      }
    });

    if (!imagePreview && !formData.imageUrl) {
      missing.push('Vehicle Image');
    }

    if (missing.length > 0) {
      setMissingFields(missing);
      setShowValidationPopup(true);
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      let imageUrl = formData.imageUrl || '';

      if (imageFile) {
        imageUrl = await convertImageToBase64(imageFile);
      }

      const dataToSubmit = {
        ...formData,
        imageUrl,
      };

      if (isEdit && id) {
        await vehicleService.update(id, dataToSubmit);
      } else {
        await vehicleService.create(dataToSubmit as Omit<Vehicle, '_id'>);
      }
      navigate('/vehicles');
    } catch (err) {
      setError('Failed to save vehicle');
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEdit) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <SpinnerLoader size="lg" />
        <p className="mt-4 text-slate-500 dark:text-slate-400">Loading vehicle details...</p>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Validation Popup */}
      {showValidationPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white shadow-2xl dark:bg-slate-800">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="inline-flex rounded-full bg-red-100 p-2 dark:bg-red-900/20">
                  <ShieldAlert className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Missing Required Fields
                </h2>
              </div>
              
              <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
                Please fill in the following required fields before submitting:
              </p>
              
              <div className="mb-6 max-h-48 overflow-y-auto rounded-lg bg-slate-50 p-3 dark:bg-slate-700/50">
                <ul className="space-y-2">
                  {missingFields.map((field, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-red-500 flex-shrink-0"></span>
                      <span className="text-sm text-slate-700 dark:text-slate-300">{field}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => setShowValidationPopup(false)}
                className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                OK, I'll fix these
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 no-print">
  
  {/* Title + Description */}
  <div>
    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
      Fleet Inventory
    </h1>
    <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
      Total vehicles registered in the system.
    </p>
  </div>

  {/* Preview Button */}
  <button
    onClick={() => setShowPreview(!showPreview)}
    className="flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
  >
    <Eye className="h-4 w-4" />
    {showPreview ? 'Hide' : 'Show'} Preview
  </button>

</div>


      <div className="grid gap-6 lg:grid-cols-2">
        {/* Form Section */}
        <div className="rounded-xl bg-white p-6 shadow-sm dark:bg-slate-800 dark:shadow-slate-900/20">
          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {/* Basic Information */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Basic Information</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Fleet ID</label>
                  <input type="text" name="fleetId" value={formData.fleetId} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">License No.</label>
                  <input type="text" name="licenseNo" value={formData.licenseNo} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Vehicle Type</label>
                  <select name="vehicleType" value={formData.vehicleType} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100">
                    <option value="Sedan">Sedan</option>
                    <option value="SUV">SUV</option>
                    <option value="Truck">Truck</option>
                    <option value="Van">Van</option>
                    <option value="Bus">Bus</option>
                    <option value="Motorcycle">Motorcycle</option>
                    <option value="Pickup">Pickup</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Brand</label>
                  <input type="text" name="brand" value={formData.brand} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Model</label>
                  <input type="text" name="model" value={formData.model} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Chassis No.</label>
                  <input type="text" name="chassisNo" value={formData.chassisNo} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100" />
                </div>
              </div>
            </div>

            {/* Technical Specifications */}
            <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Technical Specifications</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Fuel Type</label>
                  <select name="fuelType" value={formData.fuelType} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100">
                    <option value="Gasoline">Gasoline</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Transmission</label>
                  <select name="transmission" value={formData.transmission} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100">
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                    <option value="CVT">CVT</option>
                    <option value="Semi-Automatic">Semi-Automatic</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Year of Manufacture</label>
                  <input type="number" name="yearOfManufacture" min="1900" max={new Date().getFullYear()} value={formData.yearOfManufacture} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Year of Registration</label>
                  <input type="number" name="yearOfRegistration" min="1900" max={new Date().getFullYear() + 1} value={formData.yearOfRegistration} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100" />
                </div>
              </div>
            </div>

            {/* Registration & Location */}
            <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Registration & Location</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Registered Factory</label>
                  <input type="text" name="registeredFactory" value={formData.registeredFactory} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Current Factory</label>
                  <input type="text" name="currentAvailableFactory" value={formData.currentAvailableFactory} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Certificate of Registration</label>
                  <input type="text" name="certificateOfRegistration" value={formData.certificateOfRegistration} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">CR Available Location</label>
                  <input type="text" name="crAvailableLocation" value={formData.crAvailableLocation} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100" />
                </div>
              </div>
            </div>

            {/* Financial & Legal */}
            <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Financial & Legal</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Purpose of Use</label>
                  <select name="purposeOfUse" value={formData.purposeOfUse} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100">
                    <option value="Commercial">Management</option>
                    <option value="Personal">B/L</option>
                    <option value="Transport">Transport</option>
                    <option value="Delivery">Dispatch</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Lease or Own</label>
                  <select name="leaseOrOwn" value={formData.leaseOrOwn} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100">
                    <option value="Own">Own</option>
                    <option value="Lease">Lease</option>
                    <option value="Rent">Rent</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Insured Method</label>
                  <select name="insuredMethod" value={formData.insuredMethod} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100">
                    <option value="Fully Insured">Fully Insured</option>
                    <option value="3rd Party">3rd Party</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Current Valuation</label>
                  <input type="number" name="currentValuation" min="0" step="0.01" value={formData.currentValuation} onChange={handleChange} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100" />
                </div>
              </div>
            </div>

            {/* Image Upload */}
            <div className="border-t border-slate-200 pt-4 dark:border-slate-700">
              <label className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">Vehicle Image</label>
              {!imagePreview ? (
                <div className="relative">
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" id="image-upload" />
                  <label htmlFor="image-upload" className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-6 transition-colors hover:border-blue-500 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-700/50 dark:hover:border-blue-400 dark:hover:bg-slate-700">
                    <Upload className="mb-2 h-8 w-8 text-slate-400 dark:text-slate-500" />
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300">Click to upload</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">PNG, JPG (max 5MB)</p>
                  </label>
                </div>
              ) : (
                <div className="relative">
                  <img src={imagePreview} alt="Vehicle preview" className="h-48 w-full rounded-lg object-cover" />
                  <button type="button" onClick={removeImage} className="absolute right-2 top-2 rounded-full bg-red-500 p-1.5 text-white shadow-lg transition-colors hover:bg-red-600">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">
              <Link to="/vehicles" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700">
                Cancel
              </Link>
              <button onClick={handleSubmit} disabled={loading} className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600">
                {loading ? 'Saving...' : 'Save Vehicle'}
              </button>
            </div>
          </div>
        </div>

        {/* Preview Table Section */}
        {showPreview && (
          <div className="rounded-xl bg-white p-6 shadow-sm dark:bg-slate-800 dark:shadow-slate-900/20">
            <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">Data Preview</h3>
            
            {/* Vehicle Image Preview */}
            {imagePreview && (
              <div className="mb-4">
                <img src={imagePreview} alt="Vehicle" className="h-80 w-full rounded-lg object-cover" />
              </div>
            )}

            <div className="overflow-auto max-h-[calc(400vh-300px)]">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">Fleet ID</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.fleetId || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">License No.</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.licenseNo || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">Vehicle Type</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.vehicleType || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">Brand</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.brand || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">Model</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.model || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">Chassis No.</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.chassisNo || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">Fuel Type</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.fuelType || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">Transmission</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.transmission || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">Year of Manufacture</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.yearOfManufacture || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">Year of Registration</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.yearOfRegistration || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">Registered Factory</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.registeredFactory || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">Current Factory</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.currentAvailableFactory || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">Certificate of Registration</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.certificateOfRegistration || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">CR Available Location</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.crAvailableLocation || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">Purpose of Use</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.purposeOfUse || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">Lease or Own</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.leaseOrOwn || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">Insured Method</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">{formData.insuredMethod || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-slate-700 dark:text-slate-300">Current Valuation</td>
                    <td className="py-2 text-slate-900 dark:text-slate-100">
                      {formData.currentValuation ? `${formData.currentValuation.toLocaleString()}` : '—'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}