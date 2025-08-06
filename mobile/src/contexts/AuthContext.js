import React, { createContext, useContext, useEffect, useState } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import authService, { firebaseConfig, USER_ROLES } from '../../../auth/firebase.js';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [firebaseApp, setFirebaseApp] = useState(null);

  useEffect(() => {
    // Initialize Firebase
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const firestore = getFirestore(app);
    
    setFirebaseApp(app);
    authService.initializeFirebase({ auth, firestore });

    // Listen for auth state changes
    const unsubscribe = authService.onAuthStateChanged((user, role) => {
      setCurrentUser(user);
      setUserRole(role);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signIn = async (email, password) => {
    try {
      const user = await authService.signIn(email, password);
      return user;
    } catch (error) {
      throw error;
    }
  };

  const signUp = async (email, password, userData) => {
    try {
      const user = await authService.signUp(email, password, userData);
      return user;
    } catch (error) {
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await authService.signOut();
    } catch (error) {
      throw error;
    }
  };

  const resetPassword = async (email) => {
    try {
      await authService.resetPassword(email);
    } catch (error) {
      throw error;
    }
  };

  const updateProfile = async (updates) => {
    try {
      if (currentUser) {
        await authService.updateUserProfile(currentUser.uid, updates);
      }
    } catch (error) {
      throw error;
    }
  };

  const getUserProfile = async () => {
    try {
      if (currentUser) {
        return await authService.getUserProfile(currentUser.uid);
      }
      return null;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  };

  const isAdmin = () => {
    return userRole === USER_ROLES.ADMIN;
  };

  const isDriver = () => {
    return userRole === USER_ROLES.DRIVER;
  };

  const isRider = () => {
    return userRole === USER_ROLES.RIDER;
  };

  const hasRole = (role) => {
    return userRole === role;
  };

  const hasAnyRole = (roles) => {
    return roles.includes(userRole);
  };

  const value = {
    currentUser,
    userRole,
    loading,
    firebaseApp,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updateProfile,
    getUserProfile,
    isAdmin,
    isDriver,
    isRider,
    hasRole,
    hasAnyRole,
    USER_ROLES
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};