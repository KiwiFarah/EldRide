# EldrRide - NDIS Transport Booking Platform

A full-stack transport booking platform tailored for NDIS-funded elderly riders and caregivers in regional Western Australia. Inspired by Uber and Didi but designed for scheduled rides rather than real-time booking.

## 🚀 Features

### Rider Interface
- **Authentication**: Secure login/signup with Firebase Auth
- **Booking Management**: Create, view, edit, and cancel rides
- **NDIS Integration**: Submit rides with NDIS participant ID
- **Caregiver Support**: Add optional caregiver/passenger details
- **Reminders**: Email/push notifications 1 hour before scheduled rides

### Driver Interface
- **Role-based Access**: Separate driver portal with authentication
- **Ride Management**: View, accept, reject, and complete rides
- **Assignment System**: Accept available rides from Formstack
- **Status Tracking**: Update ride completion status

### Admin Interface
- **Booking Overview**: View all bookings via Formstack
- **Driver Assignment**: Manually assign drivers to rides
- **Data Export**: Export submission data (CSV/JSON)
- **User Management**: View registered users and roles

## 🏗️ Architecture

```
eldrride/
├── web/               → React web app (riders & drivers)
├── mobile/            → React Native app with Expo
├── backend/           → Node.js service layer
├── shared/            → Shared utilities and types
├── auth/              → Authentication config
└── README.md
```

## 🛠️ Tech Stack

- **Frontend (Web)**: React + Tailwind CSS
- **Frontend (Mobile)**: React Native + Expo
- **Authentication**: Firebase Authentication
- **Backend**: Node.js + Express
- **Data Storage**: Formstack Forms & Submissions API
- **Notifications**: Email/push notification system

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- Firebase project setup
- Formstack API credentials

## 🚀 Quick Start

### 1. Clone and Install Dependencies

```bash
# Install web dependencies
cd web && npm install

# Install mobile dependencies  
cd ../mobile && npm install

# Install backend dependencies
cd ../backend && npm install
```

### 2. Environment Setup

Create `.env` files in each directory:

**web/.env**
```
REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FORMSTACK_API_URL=https://api.formstack.com/v2
REACT_APP_FORMSTACK_ACCESS_TOKEN=your_formstack_token
```

**mobile/.env**
```
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FORMSTACK_API_URL=https://api.formstack.com/v2
EXPO_PUBLIC_FORMSTACK_ACCESS_TOKEN=your_formstack_token
```

**backend/.env**
```
PORT=3001
FORMSTACK_API_URL=https://api.formstack.com/v2
FORMSTACK_ACCESS_TOKEN=your_formstack_token
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_firebase_private_key
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
```

### 3. Start Development Servers

```bash
# Start backend server
cd backend && npm run dev

# Start web app (in new terminal)
cd web && npm start

# Start mobile app (in new terminal)
cd mobile && npm start
```

## 🔧 Configuration

### Firebase Setup
1. Create a Firebase project
2. Enable Authentication (Email/Password)
3. Add web and mobile apps to your project
4. Download service account key for backend

### Formstack Setup
1. Create forms for ride bookings
2. Generate API access token
3. Configure form fields for ride data

## 📱 User Roles

### Riders
- Book rides with pickup/dropoff addresses
- Specify date/time and NDIS participant ID
- Add caregiver/passenger details
- View and manage upcoming rides
- Receive ride reminders

### Drivers  
- View available and assigned rides
- Accept or reject ride requests
- Mark rides as completed
- Receive ride notifications

### Admins
- Overview of all bookings
- Manual driver assignment
- Export booking data
- User management

## 🔌 API Integration

The platform integrates with Formstack APIs for all ride data:

- **Forms API**: Submit new ride bookings
- **Submissions API**: Fetch, update, and manage ride data
- **Custom Fields**: Store driver assignments and ride status

## 🚨 Important Notes

- **No External Databases**: All data stored in Formstack
- **Scheduled Rides**: No real-time GPS tracking required
- **Regional Focus**: Designed for Western Australia NDIS participants
- **Accessibility**: UI optimized for elderly users
- **Production Ready**: Structured for scalable deployment

## 📄 License

This project is proprietary software for NDIS transport services.

## 🤝 Support

For technical support or feature requests, contact the development team.