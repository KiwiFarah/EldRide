import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { rideService } from '../services/api';
import { 
  TruckIcon, 
  ClockIcon, 
  UserIcon, 
  PhoneIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { formatDateForDisplay, formatTimeForDisplay, getStatusText, getStatusColor } from '../../shared/types.js';
import LoadingSpinner from '../components/LoadingSpinner';

const DriverDashboard = () => {
  const { currentUser } = useAuth();
  const [rides, setRides] = useState([]);
  const [availableRides, setAvailableRides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRides();
  }, []);

  const fetchRides = async () => {
    try {
      setLoading(true);
      const [myRides, available] = await Promise.all([
        rideService.getRides(),
        rideService.getAvailableRides()
      ]);
      
      setRides(myRides);
      setAvailableRides(available);
    } catch (error) {
      console.error('Error fetching rides:', error);
      toast.error('Failed to load rides');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptRide = async (rideId) => {
    try {
      await rideService.assignDriver(rideId, {
        driverId: currentUser.uid,
        driverName: `${currentUser.firstName || 'Driver'} ${currentUser.lastName || ''}`,
        driverPhone: currentUser.phone || ''
      });
      toast.success('Ride accepted successfully!');
      fetchRides();
    } catch (error) {
      console.error('Error accepting ride:', error);
      toast.error('Failed to accept ride');
    }
  };

  const handleCompleteRide = async (rideId) => {
    try {
      const now = new Date().toISOString();
      await rideService.completeRide(rideId, {
        actualPickupTime: now,
        actualDropoffTime: now,
        notes: 'Ride completed successfully'
      });
      toast.success('Ride completed successfully!');
      fetchRides();
    } catch (error) {
      console.error('Error completing ride:', error);
      toast.error('Failed to complete ride');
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
              Driver Dashboard
            </h1>
            <p className="mt-2 text-gray-600">
              Manage your rides and view available trips
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center text-green-600">
              <CheckCircleIcon className="w-5 h-5 mr-2" />
              <span className="text-sm font-medium">Available</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TruckIcon className="h-8 w-8 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">My Rides</p>
                <p className="text-2xl font-bold text-gray-900">{rides.length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ClockIcon className="h-8 w-8 text-success-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Available Rides</p>
                <p className="text-2xl font-bold text-gray-900">{availableRides.length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircleIcon className="h-8 w-8 text-success-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Completed Today</p>
                <p className="text-2xl font-bold text-gray-900">
                  {rides.filter(ride => ride.status === 'completed').length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Available Rides */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Rides</h2>
        {availableRides.length === 0 ? (
          <div className="card">
            <div className="card-body text-center py-12">
              <TruckIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No available rides</h3>
              <p className="mt-1 text-sm text-gray-500">
                Check back later for new ride requests
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableRides.map((ride) => (
              <RideCard
                key={ride.id}
                ride={ride}
                onAccept={() => handleAcceptRide(ride.id)}
                showAcceptButton={true}
              />
            ))}
          </div>
        )}
      </div>

      {/* My Rides */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">My Rides</h2>
        {rides.length === 0 ? (
          <div className="card">
            <div className="card-body text-center py-12">
              <TruckIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No rides yet</h3>
              <p className="mt-1 text-sm text-gray-500">
                Accept your first ride to get started
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rides.map((ride) => (
              <RideCard
                key={ride.id}
                ride={ride}
                onComplete={() => handleCompleteRide(ride.id)}
                showCompleteButton={ride.status === 'accepted'}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const RideCard = ({ ride, onAccept, onComplete, showAcceptButton = false, showCompleteButton = false }) => {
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
            <ClockIcon className="h-5 w-5 text-gray-400 mt-0.5" />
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
            <UserIcon className="h-5 w-5 text-gray-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Rider</p>
              <p className="text-sm text-gray-500">{ride.riderName}</p>
              {ride.riderPhone && (
                <div className="flex items-center mt-1">
                  <PhoneIcon className="h-4 w-4 text-gray-400 mr-1" />
                  <span className="text-sm text-gray-500">{ride.riderPhone}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-start space-x-3">
            <TruckIcon className="h-5 w-5 text-gray-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">From</p>
              <p className="text-sm text-gray-500">{ride.pickupAddress}</p>
              <p className="text-sm font-medium text-gray-900 mt-2">To</p>
              <p className="text-sm text-gray-500">{ride.dropoffAddress}</p>
            </div>
          </div>
        </div>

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
          {showAcceptButton && (
            <button
              onClick={onAccept}
              className="btn btn-success btn-sm flex-1"
            >
              Accept Ride
            </button>
          )}
          {showCompleteButton && (
            <button
              onClick={onComplete}
              className="btn btn-success btn-sm flex-1"
            >
              Complete Ride
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;