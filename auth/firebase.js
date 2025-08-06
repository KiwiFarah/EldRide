// Firebase Authentication Configuration for EldrRide

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID || process.env.EXPO_PUBLIC_FIREBASE_APP_ID
};

// Initialize Firebase (this will be done in the app initialization)
let firebase = null;
let auth = null;
let firestore = null;

// User roles
export const USER_ROLES = {
  RIDER: 'rider',
  DRIVER: 'driver',
  ADMIN: 'admin'
};

// Authentication state management
class AuthService {
  constructor() {
    this.currentUser = null;
    this.userRole = null;
    this.listeners = [];
  }

  // Initialize Firebase (called from app initialization)
  initializeFirebase(firebaseInstance) {
    firebase = firebaseInstance;
    auth = firebase.auth();
    firestore = firebase.firestore();
    
    // Set up auth state listener
    auth.onAuthStateChanged(async (user) => {
      if (user) {
        this.currentUser = user;
        this.userRole = await this.getUserRole(user.uid);
      } else {
        this.currentUser = null;
        this.userRole = null;
      }
      
      // Notify listeners
      this.listeners.forEach(listener => listener(this.currentUser, this.userRole));
    });
  }

  // Get current user
  getCurrentUser() {
    return this.currentUser;
  }

  // Get current user role
  getCurrentUserRole() {
    return this.userRole;
  }

  // Add auth state listener
  onAuthStateChanged(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // Sign up with email and password
  async signUp(email, password, userData = {}) {
    try {
      const userCredential = await auth.createUserWithEmailAndPassword(email, password);
      const user = userCredential.user;
      
      // Create user profile in Firestore
      await this.createUserProfile(user.uid, {
        email,
        role: userData.role || USER_ROLES.RIDER,
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        phone: userData.phone || '',
        ndisParticipantId: userData.ndisParticipantId || '',
        address: userData.address || '',
        emergencyContact: userData.emergencyContact || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      return user;
    } catch (error) {
      console.error('Error signing up:', error);
      throw error;
    }
  }

  // Sign in with email and password
  async signIn(email, password) {
    try {
      const userCredential = await auth.signInWithEmailAndPassword(email, password);
      return userCredential.user;
    } catch (error) {
      console.error('Error signing in:', error);
      throw error;
    }
  }

  // Sign out
  async signOut() {
    try {
      await auth.signOut();
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  }

  // Create user profile in Firestore
  async createUserProfile(uid, userData) {
    try {
      if (!firestore) {
        console.warn('Firestore not initialized');
        return;
      }

      await firestore.collection('users').doc(uid).set({
        ...userData,
        uid,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error creating user profile:', error);
      throw error;
    }
  }

  // Get user profile from Firestore
  async getUserProfile(uid) {
    try {
      if (!firestore) {
        console.warn('Firestore not initialized');
        return null;
      }

      const doc = await firestore.collection('users').doc(uid).get();
      if (doc.exists) {
        return doc.data();
      }
      return null;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  }

  // Get user role from Firestore
  async getUserRole(uid) {
    try {
      const profile = await this.getUserProfile(uid);
      return profile ? profile.role : USER_ROLES.RIDER;
    } catch (error) {
      console.error('Error getting user role:', error);
      return USER_ROLES.RIDER;
    }
  }

  // Update user profile
  async updateUserProfile(uid, updates) {
    try {
      if (!firestore) {
        console.warn('Firestore not initialized');
        return;
      }

      await firestore.collection('users').doc(uid).update({
        ...updates,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  // Check if user has specific role
  hasRole(requiredRole) {
    return this.userRole === requiredRole;
  }

  // Check if user has any of the specified roles
  hasAnyRole(roles) {
    return roles.includes(this.userRole);
  }

  // Check if user is admin
  isAdmin() {
    return this.userRole === USER_ROLES.ADMIN;
  }

  // Check if user is driver
  isDriver() {
    return this.userRole === USER_ROLES.DRIVER;
  }

  // Check if user is rider
  isRider() {
    return this.userRole === USER_ROLES.RIDER;
  }

  // Reset password
  async resetPassword(email) {
    try {
      await auth.sendPasswordResetEmail(email);
    } catch (error) {
      console.error('Error resetting password:', error);
      throw error;
    }
  }

  // Update password
  async updatePassword(newPassword) {
    try {
      const user = auth.currentUser;
      if (user) {
        await user.updatePassword(newPassword);
      }
    } catch (error) {
      console.error('Error updating password:', error);
      throw error;
    }
  }

  // Update email
  async updateEmail(newEmail) {
    try {
      const user = auth.currentUser;
      if (user) {
        await user.updateEmail(newEmail);
        // Update in Firestore as well
        await this.updateUserProfile(user.uid, { email: newEmail });
      }
    } catch (error) {
      console.error('Error updating email:', error);
      throw error;
    }
  }

  // Delete user account
  async deleteAccount() {
    try {
      const user = auth.currentUser;
      if (user) {
        // Delete from Firestore first
        if (firestore) {
          await firestore.collection('users').doc(user.uid).delete();
        }
        // Delete from Firebase Auth
        await user.delete();
      }
    } catch (error) {
      console.error('Error deleting account:', error);
      throw error;
    }
  }

  // Get all users (admin only)
  async getAllUsers() {
    try {
      if (!this.isAdmin()) {
        throw new Error('Unauthorized: Admin access required');
      }

      if (!firestore) {
        console.warn('Firestore not initialized');
        return [];
      }

      const snapshot = await firestore.collection('users').get();
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error getting all users:', error);
      throw error;
    }
  }

  // Get users by role
  async getUsersByRole(role) {
    try {
      if (!firestore) {
        console.warn('Firestore not initialized');
        return [];
      }

      const snapshot = await firestore.collection('users')
        .where('role', '==', role)
        .get();
      
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error getting users by role:', error);
      return [];
    }
  }

  // Get all drivers
  async getAllDrivers() {
    return this.getUsersByRole(USER_ROLES.DRIVER);
  }

  // Get all riders
  async getAllRiders() {
    return this.getUsersByRole(USER_ROLES.RIDER);
  }

  // Update user role (admin only)
  async updateUserRole(uid, newRole) {
    try {
      if (!this.isAdmin()) {
        throw new Error('Unauthorized: Admin access required');
      }

      if (!Object.values(USER_ROLES).includes(newRole)) {
        throw new Error('Invalid role');
      }

      await this.updateUserProfile(uid, { role: newRole });
    } catch (error) {
      console.error('Error updating user role:', error);
      throw error;
    }
  }
}

// Create singleton instance
const authService = new AuthService();

export default authService;
export { firebaseConfig, USER_ROLES };