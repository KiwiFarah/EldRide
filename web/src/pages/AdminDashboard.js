import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const AdminDashboard = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-2 text-gray-600">Manage the EldrRide platform</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900">All Rides</h3>
          </div>
          <div className="card-body">
            <p className="text-gray-600">View and manage all ride bookings</p>
            <button className="btn btn-primary mt-4">View Rides</button>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900">User Management</h3>
          </div>
          <div className="card-body">
            <p className="text-gray-600">Manage riders and drivers</p>
            <button className="btn btn-primary mt-4">Manage Users</button>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900">Reports</h3>
          </div>
          <div className="card-body">
            <p className="text-gray-600">Generate reports and analytics</p>
            <button className="btn btn-primary mt-4">View Reports</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;