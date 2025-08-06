import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { rideService } from '../services/api';
import { 
  TruckIcon, 
  PlusIcon, 
  CalendarIcon, 
  MapPinIcon,
  ClockIcon,
  UserIcon,
  PhoneIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { formatDateForDisplay, formatTimeForDisplay, getStatusText, getStatusColor } from '../../shared/types.js';
import LoadingSpinner from '../components/LoadingSpinner';

const RiderDashboard = () => {
  const { currentUser } = useAuth();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [upcomingRides, setUpcomingRides] = useState([]);
  const [completedRides, setCompletedRides] = useState([]);

  useEffect(() => {
    fetchRides();
  }, []);

  const fetchRides = async () => {
    try {
      setLoading(true);
      const ridesData = await rideService.getRides();
      setRides(ridesData);
      
      // Separate rides by status
      const upcoming = ridesData.filter(ride => 
        ride.status !== 'completed' && ride.status !== 'cancelled'
      );
      const completed = ridesData.filter(ride => 
        ride.status === 'completed' || ride.status === 'cancelled'
      );
      
      setUpcomingRides(upcoming);
      setCompletedRides(completed);
    } catch (error) {
      console.error('Error fetching rides:', error);
      toast.error('Failed to load your rides');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRide = async (rideId) => {
    if (!window.confirm('Are you sure you want to cancel this ride?')) {
      return;
    }

    try {
      await rideService.cancelRide(rideId);
      toast.success('Ride cancelled successfully');
      fetchRides(); // Refresh the list
    } catch (error) {
      console.error('Error cancelling ride:', error);
      toast.error('Failed to cancel ride');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {currentUser?.email?.split('@')[0]}!
            </h1>
            <p className="mt-2 text-gray-600">
              Manage your transport bookings and view upcoming rides
            </p>
          </div>
          <Link
            to="/book-ride"
            className="btn btn-primary flex items-center"
          >
            <PlusIcon className="w-5 h-5 mr-2" />
            Book New Ride
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CalendarIcon className="h-8 w-8 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Upcoming Rides</p>
                <p className="text-2xl font-bold text-gray-900">{upcomingRides.length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TruckIcon className="h-8 w-8 text-success-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Completed Rides</p>
                <p className="text-2xl font-bold text-gray-900">{completedRides.length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ClockIcon className="h-8 w-8 text-warning-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Pending Rides</p>
                <p className="text-2xl font-bold text-gray-900">
                  {upcomingRides.filter(ride => ride.status === 'pending').length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Rides */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Upcoming Rides</h2>
        {upcomingRides.length === 0 ? (
          <div className="card">
            <div className="card-body text-center py-12">
              <TruckIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No upcoming rides</h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by booking your first ride.
              </p>
              <div className="mt-6">
                <Link to="/book-ride" className="btn btn-primary">
                  Book Your First Ride
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingRides.map((ride) => (
              <RideCard
                key={ride.id}
                ride={ride}
                onCancel={handleCancelRide}
                showCancelButton={ride.status === 'pending'}
              />
            ))}
          </div>
        )}
      </div>

      {/* Recent Completed Rides */}
      {completedRides.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Rides</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {completedRides.slice(0, 6).map((ride) => (
              <RideCard
                key={ride.id}
                ride={ride}
                showCancelButton={false}
              />
            ))}
          </div>
          {completedRides.length > 6 && (
            <div className="mt-6 text-center">
              <Link to="/rides/history" className="text-primary-600 hover:text-primary-500 font-medium">
                View all completed rides →
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const RideCard = ({ ride, onCancel, showCancelButton = false }) => {
  const statusColor = getStatusColor(ride.status);
  const statusText = getStatusText(ride.status);

  return (
    <div className="card hover:shadow-medium transition-shadow duration-200">
      <div className="card-header">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <TruckIcon className="h-5 w-5 text-primary-600 mr-2" />
            <span className="text-sm font-medium text-gray-900">
              Ride #{ride.id}
            </span>
          </div>
          <span className={`badge badge-${statusColor}`}>
            {statusText}
          </span>
        </div>
      </div>
      
      <div className="card-body space-y-4">
        <div>
          <div className="flex items-start space-x-3">
            <CalendarIcon className="h-5 w-5 text-gray-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-900">
                {formatDateForDisplay(ride.scheduledDateTime)}
              </p>
              <p className="text-sm text-gray-500">
                {formatTimeForDisplay(ride.pickupTime)}
              </p>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-start space-x-3">
            <MapPinIcon className="h-5 w-5 text-gray-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">From</p>
              <p className="text-sm text-gray-500">{ride.pickupAddress}</p>
              <p className="text-sm font-medium text-gray-900 mt-2">To</p>
              <p className="text-sm text-gray-500">{ride.dropoffAddress}</p>
            </div>
          </div>
        </div>

        {ride.driverName && (
          <div>
            <div className="flex items-center space-x-3">
              <UserIcon className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">Driver</p>
                <p className="text-sm text-gray-500">{ride.driverName}</p>
                {ride.driverPhone && (
                  <div className="flex items-center mt-1">
                    <PhoneIcon className="h-4 w-4 text-gray-400 mr-1" />
                    <span className="text-sm text-gray-500">{ride.driverPhone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {ride.specialRequirements && (
          <div>
            <div className="flex items-start space-x-3">
              <ExclamationTriangleIcon className="h-5 w-5 text-warning-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900">Special Requirements</p>
                <p className="text-sm text-gray-500">{ride.specialRequirements}</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex space-x-2 pt-2">
          <Link
            to={`/rides/${ride.id}`}
            className="btn btn-secondary btn-sm flex-1"
          >
            View Details
          </Link>
          {showCancelButton && (
            <button
              onClick={() => onCancel(ride.id)}
              className="btn btn-error btn-sm flex-1"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default RiderDashboard;