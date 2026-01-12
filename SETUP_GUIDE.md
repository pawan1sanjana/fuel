# FleetManager - Quick Setup Guide

## 🚀 Getting Started in 5 Minutes

### Option 1: Frontend Only (Recommended for Demo)

The application works immediately with mock data - no backend setup required!

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev

# 3. Open your browser
# Visit: http://localhost:5173

# 4. Login with demo credentials
# Admin: admin / admin123
# User: user / user123
```

That's it! The app is running with full functionality using mock data.

---

### Option 2: Full-Stack Setup (MongoDB + Backend)

For production use with real database:

#### Step 1: MongoDB Setup

**Option A: Local MongoDB**
```bash
# Install MongoDB locally
# Visit: https://www.mongodb.com/try/download/community

# Start MongoDB service
mongod --dbpath /path/to/your/data/directory
```

**Option B: MongoDB Atlas (Cloud)**
```bash
# 1. Create free account at https://www.mongodb.com/cloud/atlas
# 2. Create a cluster
# 3. Get your connection string
# Example: mongodb+srv://username:password@cluster.mongodb.net/fleet_management
```

#### Step 2: Backend Configuration

```bash
# Navigate to server directory
cd server

# Create .env file
touch .env

# Add MongoDB connection string to .env
echo "MONGO_URI=mongodb://localhost:27017/fleet_management" >> .env
echo "PORT=5000" >> .env

# Or for MongoDB Atlas:
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/fleet_management
```

#### Step 3: Start Backend Server

```bash
# From server directory
node index.js

# You should see:
# "Server running on port 5000"
# "Connected to MongoDB"
```

#### Step 4: Update Frontend API Configuration

```javascript
// In src/services/api.ts
// Change this line:
const USE_MOCK = true;

// To:
const USE_MOCK = false;
```

#### Step 5: Start Frontend

```bash
# From root directory
npm run dev
```

---

## 🎨 Theme Toggle

- Click the **Moon/Sun icon** in the sidebar to switch between dark and light modes
- Your preference is automatically saved

---

## 👥 User Roles & Capabilities

### Admin Account
- **Username:** `admin`
- **Password:** `admin123`
- **Can do:** Everything (add/edit/delete vehicles, manage users, all settings)

### User Account
- **Username:** `user`
- **Password:** `user123`
- **Can do:** View only (read-only access to fleet and reports)

---

## 📦 Main Features

### 1. Dashboard
- View fleet statistics
- Monitor fuel consumption
- Track maintenance status
- See operational alerts

### 2. Fleet Inventory
- Browse all vehicles
- Search and filter
- Add new vehicles (Admin only)
- Edit/Delete vehicles (Admin only)

### 3. Drivers
- View driver profiles
- Track license information
- Monitor driver status

### 4. Maintenance
- View service history
- Track maintenance costs
- Monitor service providers

### 5. Fuel Tracking
- Log fuel purchases
- Track consumption
- Analyze costs per vehicle

### 6. Inventory
- Manage spare parts
- Monitor stock levels
- Get low stock alerts

### 7. Compliance
- Track insurance
- Monitor registration
- Safety inspections

### 8. Reports
- Fleet utilization analytics
- Cost breakdowns
- Performance metrics
- Export to PDF

### 9. Settings (NEW!)
- **User Management** (Admin): Add/edit/delete users
- **Profile Settings**: Update personal information
- **Security**: Change password, 2FA, session management
- **Notifications**: Configure email/SMS/push alerts
- **System**: Language, timezone, date format, currency
- **Company Info** (Admin): Company details and registration

---

## 🔧 Adding Your First Vehicle (Admin)

1. Login as admin (`admin` / `admin123`)
2. Click **"Fleet Inventory"** in sidebar
3. Click **"Add Vehicle"** button
4. Fill in vehicle details:
   - Make, Model, Year
   - License Plate
   - VIN Number
   - Mileage
   - Fuel Type
   - Status
   - Image URL (optional - use Unsplash or any CDN)
5. Click **"Save Vehicle"**

---

## 👤 Adding New Users (Admin)

1. Login as admin
2. Go to **Settings** → **User Management** tab
3. Click **"Add User"** button
4. Fill in user details:
   - First Name, Last Name
   - Username, Email, Phone
   - Password
   - Role (Admin/User)
   - Status (Active/Inactive)
5. Click **"Add User"**

---

## 🎯 Pro Tips

### For Demo/Testing
- Use the **mock data mode** (default) - no setup required
- Great for UI testing and demonstrations
- All features work without backend

### For Production
- Set up **MongoDB** (local or Atlas)
- Update **USE_MOCK** to `false` in api.ts
- Configure proper **environment variables**
- Enable **authentication** with JWT (future enhancement)

### Image URLs
Use free CDN services for vehicle images:
- **Unsplash**: https://unsplash.com/
- **Cloudinary**: https://cloudinary.com/
- **AWS S3**: https://aws.amazon.com/s3/

Example Unsplash URL:
```
https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&q=80&w=400
```

---

## 📱 Mobile Access

The app is fully responsive! Access it from:
- 📱 Smartphones
- 📱 Tablets  
- 💻 Laptops
- 🖥️ Desktops

---

## 🐛 Troubleshooting

### Frontend won't start
```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Backend connection issues
1. Check MongoDB is running
2. Verify MONGO_URI in .env
3. Check PORT is not already in use
4. Look for error messages in terminal

### Dark mode not working
1. Clear browser cache
2. Check localStorage is enabled
3. Click the theme toggle icon again

### Data not saving
1. Ensure backend is running (if not using mock mode)
2. Check browser console for errors
3. Verify MongoDB connection

---

## 📚 Next Steps

1. ✅ Login and explore the dashboard
2. ✅ Add your first vehicle
3. ✅ Create additional users (Admin)
4. ✅ Try the dark mode
5. ✅ Generate some reports
6. ✅ Configure your settings

---

## 🆘 Need Help?

- Check the main **README.md** for detailed documentation
- Review the code comments
- Open an issue on GitHub
- Check the browser console for errors

---

## 🎉 You're All Set!

Enjoy managing your fleet with **FleetManager**! 🚗💨

**Happy Fleet Managing!** 🎊
