# EldrRide Platform Setup Guide

This guide will help you set up the complete EldrRide transport booking platform for NDIS participants in Western Australia.

## 🏗️ Project Structure

```
eldrride/
├── shared/              → Shared utilities and types
├── auth/                → Firebase authentication config
├── backend/             → Node.js API server
├── web/                 → React web application
├── mobile/              → React Native mobile app
└── README.md           → Main project documentation
```

## 🚀 Quick Start

### 1. Prerequisites

- Node.js 18+ 
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- Firebase project (for authentication)
- Formstack account (for data storage)

### 2. Environment Setup

Create `.env` files in each directory:

**backend/.env**
```env
PORT=3001
FORMSTACK_API_URL=https://api.formstack.com/v2
FORMSTACK_ACCESS_TOKEN=your_formstack_token
FORMSTACK_FORM_ID=your_form_id
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY=your_firebase_private_key
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_email_password
SMTP_FROM=noreply@eldrride.com.au
```

**web/.env**
```env
REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
REACT_APP_FORMSTACK_API_URL=https://api.formstack.com/v2
REACT_APP_FORMSTACK_ACCESS_TOKEN=your_formstack_token
```

**mobile/.env**
```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
EXPO_PUBLIC_FORMSTACK_API_URL=https://api.formstack.com/v2
EXPO_PUBLIC_FORMSTACK_ACCESS_TOKEN=your_formstack_token
```

### 3. Install Dependencies

```bash
# Backend
cd backend
npm install

# Web App
cd ../web
npm install

# Mobile App
cd ../mobile
npm install
```

### 4. Start Development Servers

```bash
# Terminal 1 - Backend API
cd backend
npm run dev

# Terminal 2 - Web App
cd web
npm start

# Terminal 3 - Mobile App
cd mobile
npm start
```

## 🔧 Configuration

### Firebase Setup

1. Create a Firebase project at https://console.firebase.google.com/
2. Enable Authentication (Email/Password)
3. Add web and mobile apps to your project
4. Download service account key for backend
5. Copy configuration values to environment files

### Formstack Setup

1. Create a Formstack account at https://www.formstack.com/
2. Create a form for ride bookings with the following fields:
   - Rider Name (text)
   - Rider Email (email)
   - Rider Phone (text)
   - NDIS Participant ID (text)
   - Pickup Address (textarea)
   - Dropoff Address (textarea)
   - Pickup Date (date)
   - Pickup Time (time)
   - Special Requirements (textarea)
   - Status (select)
   - Driver ID (text)
   - Driver Name (text)
   - Driver Phone (text)
3. Generate API access token
4. Copy form ID and access token to environment files

## 📱 Features Implemented

### Web Application
- ✅ User authentication (login/signup)
- ✅ Role-based access control (rider/driver/admin)
- ✅ Rider dashboard with ride management
- ✅ Driver dashboard with ride acceptance
- ✅ Book ride form with NDIS integration
- ✅ Responsive design with Tailwind CSS
- ✅ Form validation and error handling
- ✅ Toast notifications

### Mobile Application
- ✅ React Native with Expo
- ✅ Authentication screens
- ✅ Role-based navigation
- ✅ Rider and driver dashboards
- ✅ Placeholder screens for all features
- ✅ Clean, accessible UI design

### Backend API
- ✅ Express.js server with security middleware
- ✅ Formstack integration service
- ✅ Firebase authentication
- ✅ Role-based API endpoints
- ✅ Ride booking and management
- ✅ Driver assignment system
- ✅ Email notification system
- ✅ Scheduled reminders

### Shared Components
- ✅ Type definitions and validation
- ✅ Formstack service with mock data
- ✅ Authentication context
- ✅ API service layer
- ✅ Utility functions

## 🎯 Key Features

### For Riders
- Book rides with pickup/dropoff addresses
- Specify NDIS participant ID
- Add caregiver/passenger details
- View upcoming and completed rides
- Cancel rides
- Receive email reminders

### For Drivers
- View available rides
- Accept or reject ride requests
- Mark rides as completed
- View ride details and rider information
- Track ride history

### For Admins
- View all bookings
- Manage user accounts
- Export booking data
- Send notifications
- Monitor system activity

## 🔒 Security Features

- Firebase Authentication
- Role-based access control
- API rate limiting
- Input validation
- Secure environment variables
- CORS protection
- Helmet security headers

## 📊 Data Flow

1. **Ride Booking**: Rider submits form → Backend API → Formstack
2. **Driver Assignment**: Driver accepts ride → Backend API → Formstack update
3. **Ride Completion**: Driver marks complete → Backend API → Formstack update
4. **Notifications**: Scheduled tasks → Email service → Rider/Driver

## 🚨 Development Notes

- **Mock Data**: Formstack service includes mock data for development
- **Demo Credentials**: Login page shows demo credentials in development
- **No External DB**: All data stored in Formstack (as required)
- **No GPS**: No real-time tracking (as specified)
- **Accessibility**: UI designed for elderly users

## 🐛 Troubleshooting

### Common Issues

1. **Firebase Auth Errors**
   - Check API keys in environment files
   - Ensure Firebase project is properly configured

2. **Formstack API Errors**
   - Verify access token and form ID
   - Check API permissions

3. **Port Conflicts**
   - Backend runs on port 3001
   - Web app runs on port 3000
   - Change ports in environment files if needed

4. **Mobile App Issues**
   - Install Expo Go app on device
   - Scan QR code from terminal
   - Check Expo CLI installation

### Development Tips

- Use browser dev tools for web debugging
- Use React Native Debugger for mobile debugging
- Check console logs for API errors
- Verify environment variables are loaded correctly

## 📈 Next Steps

1. **Production Deployment**
   - Set up production Firebase project
   - Configure production Formstack account
   - Deploy backend to cloud platform
   - Deploy web app to hosting service
   - Build mobile app for app stores

2. **Additional Features**
   - Push notifications
   - Payment integration
   - Advanced reporting
   - Driver verification system
   - Vehicle management

3. **Testing**
   - Unit tests for components
   - Integration tests for API
   - End-to-end testing
   - Accessibility testing

## 📞 Support

For technical support or questions about the EldrRide platform, please refer to the main README.md file or contact the development team.

---

**EldrRide** - Transport booking platform for NDIS participants in Western Australia