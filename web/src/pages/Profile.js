import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const Profile = () => {
  const { currentUser } = useAuth();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
        <p className="mt-2 text-gray-600">Manage your account settings</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-medium text-gray-900">Account Information</h2>
        </div>
        <div className="card-body">
          <p className="text-gray-600">Profile management features will be implemented here.</p>
          <p className="text-gray-600 mt-2">Email: {currentUser?.email}</p>
        </div>
      </div>
    </div>
  );
};

export default Profile;