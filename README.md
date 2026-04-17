# 🔐 SecureGate — QR Access Control Application

An intelligent door access system developed with **React Native + Expo + Firebase**. SecureGate automates physical store entry and security management using dynamic QR code validation.

---

## 📸 Screenshots

![SecureGate App View](https://github.com/blackking16/securegate-autonomous-stor/issues/1#issuecomment-uploaded-image)

---

## 📱 Features

- **Auth System** — Secure account creation and management with Email, Phone, and Password.
- **QR Door Unlock** — Seamlessly open doors by scanning QR codes via the integrated camera module.
- **Access Logs** — Every entry and exit attempt (successful or unauthorized) is recorded in real-time.
- **Profile & Permissions** — Dynamic user dashboard showing authorized access zones and personal credentials.
- **Firebase Backend** — Robust authentication via Firebase Auth and real-time data synchronization with Firestore.

---

## 🚀 Installation Guide

### 1. Requirements

```bash
# Node.js (v18+) is required
node --version

# Install Expo CLI
npm install -g expo-cli

# Install EAS CLI (for production builds)
npm install -g eas-cli
# Clone the repository
git clone [https://github.com/blackking16/securegate-autonomous-stor.git](https://github.com/blackking16/securegate-autonomous-stor.git)

# Enter directory
cd SecureGate

# Install dependencies
npm install
const firebaseConfig = {
  apiKey: "AIzaSyCKbB5ZbgRmHod-foAQsy12QLmrgK1edL8",
  authDomain: "gate-4d51d.firebaseapp.com",
  projectId: "gate-4d51d",
  storageBucket: "gate-4d51d.firebasestorage.app",
  messagingSenderId: "646299760125",
  appId: "1:646299760125:web:dc2d521dbd7f33e4e79594",
  measurementId: "G-NC5LH1Z6N5"
};
{
  "name": "Main Entrance Gate",
  "secretKey": "SG-2024-MAIN-001",
  "location": "Ground Floor"
}
{
  "doorId": "main_entrance",
  "secretKey": "SG-2024-MAIN-001"
}
# Start the Expo development server with cache clear
npx expo start -c

# To test on a physical device:
# 1. Open "Expo Go" on your smartphone.
# 2. Scan the QR code displayed in your terminal.
# Build for Android (APK)
eas build --platform android

# Build for iOS (Requires Apple Developer Account)
eas build --platform ios
SecureGate/
├── App.js                         # Application Entry Point
├── src/
│   ├── screens/
│   │   ├── LoginScreen.js         # User Login Interface
│   │   ├── RegisterScreen.js      # User Registration Interface
│   │   ├── HomeScreen.js          # Main Dashboard & Logs
│   │   ├── QRScannerScreen.js     # Camera Scanner Logic
│   │   └── ProfileScreen.js       # User Stats View
│   ├── navigation/
│   │   └── AppNavigator.js        # Navigation Stack
│   ├── services/
│   │   ├── firebase.js            # Firebase SDK Config
│   │   └── authService.js         # QR Validation Logic
│   ├── hooks/
│   │   └── useAuth.js             # Auth State Context
│   └── theme.js                   # UI Colors & Spacing
├── firestore.rules                # Security Policies
└── package.json                   # Dependencies
Security Architecture
Validation: Scanned QR data is cross-referenced with Firestore doors collection.

Authorization: Only users with matching accessZones can unlock doors.

Logging: Every interaction is logged to the logs collection for auditing.