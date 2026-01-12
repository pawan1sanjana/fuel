# FleetManager - Enterprise Vehicle Fleet Management System

A comprehensive, full-stack MERN (MongoDB, Express, React, Node.js) application for managing vehicle fleets with advanced features including role-based access control, dark/light mode, and complete CRUD operations.

## 🚀 Features

### Core Functionality
- **Full-Stack MERN Architecture**: MongoDB, Express.js, React, Node.js
- **Role-Based Access Control (RBAC)**: Admin and User roles with different capabilities
- **Dark/Light Theme**: Complete theme switching with persistence
- **Responsive Design**: Mobile-first design using Tailwind CSS
- **CDN Integration**: Image hosting support for vehicle photos
- **Real-time Mock Data**: Fallback to mock data when backend is unavailable

### Modules

#### 1. **Dashboard** 📊
- Real-time fleet statistics (Active vehicles, Maintenance, Issues)
- Interactive charts (Recharts):
  - Weekly fuel spend bar chart
  - Maintenance status pie chart
- Fleet efficiency metrics
- Operational alerts and notifications
- Recent activity feed

#### 2. **Fleet Inventory** 🚗
- Complete vehicle management with CRUD operations
- Advanced search and filtering
- Status-based organization (Active, Maintenance, Out of Service)
- Vehicle details with images (CDN support)
- Mileage tracking
- Fuel type classification
- Admin-only edit/delete capabilities

#### 3. **Drivers Management** 👥
- Driver profiles with contact information
- License tracking
- Status management (Active, On Leave, Inactive)
- Driver performance metrics
- Vehicle assignments

#### 4. **Maintenance Tracking** 🔧
- Service history logs
- Scheduled maintenance calendar
- Cost tracking
- Service provider management
- Status tracking (Completed, Pending, In Progress)
- Maintenance alerts and reminders

#### 5. **Fuel Tracking** ⛽
- Fuel consumption monitoring
- Cost analysis per vehicle
- Efficiency calculations (MPG/kWh)
- Payment method tracking
- Location-based refueling records
- Weekly/monthly fuel spend analytics
- Support for multiple fuel types (Regular, Premium, Diesel, Electric)

#### 6. **Parts Inventory** 📦
- Spare parts management
- Stock level monitoring
- Low stock alerts
- SKU tracking
- Unit pricing
- Inventory valuation

#### 7. **Compliance & Insurance** 🛡️
- Insurance tracking
- Registration monitoring
- Safety inspection schedules
- Emissions compliance
- Expiry alerts
- Document management

#### 8. **Reports & Analytics** 📈
- Fleet utilization trends
- Cost breakdown by category
- Vehicle performance comparisons
- Efficiency reports
- Exportable PDF reports
- Customizable time ranges (1 month, 3 months, 6 months, 1 year)

#### 9. **Settings** ⚙️
- **User Management** (Admin only):
  - Add/Edit/Delete users
  - Role assignment
  - Status management
  - Contact information
  - User search functionality
  
- **Profile Settings**:
  - Personal information
  - Contact details
  - Bio/description
  - Profile picture
  
- **Security**:
  - Password change
  - Two-factor authentication toggle
  - Active session management
  - Session revocation
  
- **Notifications**:
  - Email notifications
  - SMS alerts
  - Push notifications
  - Weekly/monthly reports
  - Customizable alert preferences
  
- **System Preferences**:
  - Language selection
  - Timezone configuration
  - Date/Time format
  - Currency settings
  - Distance units (Miles/Kilometers)
  - Fuel units (Gallons/Liters)
  
- **Company Settings** (Admin only):
  - Company information
  - Contact details
  - Tax ID
  - Registration number

## 🔐 Authentication & Authorization

### Demo Credentials

**Admin Account:**
- Username: `admin`
- Password: `admin123`
- Capabilities: Full access to all features

**User Account:**
- Username: `user`
- Password: `user123`
- Capabilities: Read-only access, limited management features

### Role Permissions

| Feature | Admin | User |
|---------|-------|------|
| View Dashboard | ✅ | ✅ |
| View Fleet | ✅ | ✅ |
| Add/Edit/Delete Vehicles | ✅ | ❌ |
| View Drivers | ✅ | ✅ |
| View Maintenance | ✅ | ✅ |
| Schedule Maintenance | ✅ | ❌ |
| View Fuel Logs | ✅ | ✅ |
| Add Fuel Records | ✅ | ❌ |
| View Reports | ✅ | ✅ |
| Manage Users | ✅ | ❌ |
| System Settings | ✅ | ❌ |

## 🛠️ Technology Stack

### Frontend
- **React 19** - UI Library
- **TypeScript** - Type Safety
- **Vite** - Build Tool
- **Tailwind CSS 4** - Styling
- **React Router 7** - Navigation
- **Recharts** - Data Visualization
- **Lucide React** - Icons
- **Axios** - HTTP Client

### Backend
- **Node.js** - Runtime
- **Express.js** - Web Framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **CORS** - Cross-Origin Resource Sharing
- **dotenv** - Environment Variables

## 📦 Installation & Setup

### Prerequisites
- Node.js 18+ 
- MongoDB (local or Atlas)
- npm or yarn

### Frontend Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies (if separate package.json exists)
npm install

# Set up environment variables
# Create a .env file in the server directory
MONGO_URI=mongodb://localhost:27017/fleet_management
PORT=5000

# Start the server
node index.js
```

### MongoDB Connection

Update the `MONGO_URI` in `server/index.js` or use environment variables:

```javascript
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/fleet_management';
```

## 🎨 Theme Support

The application supports both light and dark modes:

- **Toggle**: Click the moon/sun icon in the sidebar
- **Persistence**: Theme preference is saved to localStorage
- **Automatic Application**: Theme is applied on load
- **Comprehensive Coverage**: All components support both themes

## 📱 Responsive Design

- **Mobile First**: Optimized for mobile devices
- **Tablet Support**: Adaptive layouts for tablets
- **Desktop**: Full-featured desktop experience
- **Breakpoints**: Tailwind CSS responsive breakpoints

## 🔄 API Integration

The application includes a robust API service (`src/services/api.ts`) with:

- **Automatic Fallback**: Uses mock data if backend is unavailable
- **Type Safety**: Full TypeScript interfaces
- **Error Handling**: Graceful error management
- **RESTful Design**: Standard HTTP methods

### API Endpoints

```
GET    /api/vehicles       - Get all vehicles
GET    /api/vehicles/:id   - Get vehicle by ID
POST   /api/vehicles       - Create new vehicle
PUT    /api/vehicles/:id   - Update vehicle
DELETE /api/vehicles/:id   - Delete vehicle
```

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
npm run build
# Deploy the dist folder
```

### Backend (Heroku/Railway)
```bash
# Set environment variables
# Deploy server directory
```

## 📝 File Structure

```
fleet-management/
├── src/
│   ├── components/
│   │   ├── Layout.tsx
│   │   └── Sidebar.tsx
│   ├── context/
│   │   ├── AuthContext.tsx
│   │   └── ThemeContext.tsx
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── VehicleList.tsx
│   │   ├── VehicleForm.tsx
│   │   ├── Drivers.tsx
│   │   ├── Maintenance.tsx
│   │   ├── FuelTracking.tsx
│   │   ├── Inventory.tsx
│   │   ├── Compliance.tsx
│   │   ├── Reports.tsx
│   │   ├── Settings.tsx
│   │   └── Login.tsx
│   ├── services/
│   │   └── api.ts
│   ├── App.tsx
│   └── main.tsx
├── server/
│   ├── models/
│   │   └── Vehicle.js
│   ├── routes/
│   │   └── vehicles.js
│   └── index.js
└── README.md
```

## 🔧 Configuration

### Tailwind CSS
```javascript
// tailwind.config.js
export default {
  darkMode: 'class',
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  // ... theme configuration
}
```

### Vite
```javascript
// vite.config.ts
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  // ... other config
});
```

## 🎯 Key Features Explained

### 1. Role-Based Access Control
The app uses React Context to manage authentication state and role-based permissions. Components conditionally render based on user roles.

### 2. Theme System
A dedicated ThemeContext manages light/dark mode with localStorage persistence and automatic CSS class application.

### 3. Mock Data Fallback
The API service automatically falls back to mock data, allowing full UI testing without a backend connection.

### 4. CDN Image Support
Vehicles support image URLs (from CDN services like Cloudinary, AWS S3, etc.) for professional fleet presentation.

### 5. Advanced CRUD
Full Create, Read, Update, Delete operations with proper form validation and error handling.

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Icons by [Lucide Icons](https://lucide.dev/)
- Charts by [Recharts](https://recharts.org/)
- Styling by [Tailwind CSS](https://tailwindcss.com/)
- Images from [Unsplash](https://unsplash.com/)

## 📞 Support

For support, please open an issue in the repository or contact the development team.

## 🎉 Features Highlight

✅ Complete MERN Stack Implementation  
✅ Role-Based Access Control (Admin/User)  
✅ Dark/Light Theme Support  
✅ 9 Comprehensive Modules  
✅ Advanced User Management  
✅ Real-time Analytics & Charts  
✅ Mobile-Responsive Design  
✅ CDN Image Support  
✅ Mock Data Fallback  
✅ TypeScript Type Safety  
✅ Modern UI/UX  

---

**Built with ❤️ using React, Node.js, MongoDB, and Tailwind CSS**
