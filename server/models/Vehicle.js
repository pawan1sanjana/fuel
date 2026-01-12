const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  make: { type: String, required: true },
  model: { type: String, required: true },
  year: { type: Number, required: true },
  vin: { type: String, required: true, unique: true },
  licensePlate: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Active', 'Maintenance', 'Retired', 'Out of Service'], 
    default: 'Active' 
  },
  fuelType: { type: String, required: true },
  imageUrl: { type: String }, // CDN URL for vehicle image
  lastMaintenance: { type: Date },
  mileage: { type: Number, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Vehicle', vehicleSchema);
