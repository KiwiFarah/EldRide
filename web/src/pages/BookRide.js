import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { rideService } from '../services/api';
import { 
  TruckIcon, 
  MapPinIcon, 
  CalendarIcon, 
  ClockIcon,
  UserIcon,
  PhoneIcon,
  ExclamationTriangleIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';
import { validateRideData } from '../../shared/types.js';
import LoadingSpinner from '../components/LoadingSpinner';

const BookRide = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showCaregiver, setShowCaregiver] = useState(false);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    setValue,
    getValues
  } = useForm({
    defaultValues: {
      pickupDate: '',
      pickupTime: '',
      passengerCount: 1,
      specialRequirements: ''
    }
  });

  const watchedDate = watch('pickupDate');
  const watchedTime = watch('pickupTime');

  // Set minimum date to today
  const today = new Date().toISOString().split('T')[0];

  const onSubmit = async (data) => {
    // Validate form data
    const validationErrors = validateRideData(data);
    if (Object.keys(validationErrors).length > 0) {
      Object.values(validationErrors).forEach(error => {
        toast.error(error);
      });
      return;
    }

    setIsLoading(true);
    try {
      const rideData = {
        ...data,
        riderId: currentUser.uid,
        riderEmail: currentUser.email,
        scheduledDateTime: `${data.pickupDate}T${data.pickupTime}`,
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      await rideService.createRide(rideData);
      toast.success('Ride booked successfully!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error booking ride:', error);
      toast.error('Failed to book ride. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Back to Dashboard
        </button>
        
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center">
              <TruckIcon className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="ml-4">
            <h1 className="text-3xl font-bold text-gray-900">Book a Ride</h1>
            <p className="text-gray-600">Schedule your transport with EldrRide</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Personal Information */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <UserIcon className="w-5 h-5 mr-2" />
              Personal Information
            </h2>
          </div>
          <div className="card-body space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="form-group">
                <label htmlFor="riderName" className="form-label">
                  Full Name *
                </label>
                <input
                  id="riderName"
                  type="text"
                  className={`input ${errors.riderName ? 'input-error' : ''}`}
                  placeholder="Enter your full name"
                  {...register('riderName', {
                    required: 'Full name is required',
                    minLength: {
                      value: 2,
                      message: 'Name must be at least 2 characters'
                    }
                  })}
                />
                {errors.riderName && (
                  <p className="form-error">{errors.riderName.message}</p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="riderPhone" className="form-label">
                  Phone Number *
                </label>
                <input
                  id="riderPhone"
                  type="tel"
                  className={`input ${errors.riderPhone ? 'input-error' : ''}`}
                  placeholder="Enter your phone number"
                  {...register('riderPhone', {
                    required: 'Phone number is required',
                    minLength: {
                      value: 10,
                      message: 'Phone number must be at least 10 digits'
                    }
                  })}
                />
                {errors.riderPhone && (
                  <p className="form-error">{errors.riderPhone.message}</p>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="ndisParticipantId" className="form-label">
                NDIS Participant ID *
              </label>
              <input
                id="ndisParticipantId"
                type="text"
                className={`input ${errors.ndisParticipantId ? 'input-error' : ''}`}
                placeholder="Enter your NDIS participant ID"
                {...register('ndisParticipantId', {
                  required: 'NDIS participant ID is required',
                  minLength: {
                    value: 3,
                    message: 'NDIS participant ID must be at least 3 characters'
                  }
                })}
              />
              {errors.ndisParticipantId && (
                <p className="form-error">{errors.ndisParticipantId.message}</p>
              )}
              <p className="form-help">
                This is required for NDIS-funded transport services
              </p>
            </div>
          </div>
        </div>

        {/* Trip Details */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <MapPinIcon className="w-5 h-5 mr-2" />
              Trip Details
            </h2>
          </div>
          <div className="card-body space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="form-group">
                <label htmlFor="pickupAddress" className="form-label">
                  Pickup Address *
                </label>
                <textarea
                  id="pickupAddress"
                  rows={3}
                  className={`input ${errors.pickupAddress ? 'input-error' : ''}`}
                  placeholder="Enter your pickup address"
                  {...register('pickupAddress', {
                    required: 'Pickup address is required',
                    minLength: {
                      value: 5,
                      message: 'Address must be at least 5 characters'
                    }
                  })}
                />
                {errors.pickupAddress && (
                  <p className="form-error">{errors.pickupAddress.message}</p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="dropoffAddress" className="form-label">
                  Destination Address *
                </label>
                <textarea
                  id="dropoffAddress"
                  rows={3}
                  className={`input ${errors.dropoffAddress ? 'input-error' : ''}`}
                  placeholder="Enter your destination address"
                  {...register('dropoffAddress', {
                    required: 'Destination address is required',
                    minLength: {
                      value: 5,
                      message: 'Address must be at least 5 characters'
                    }
                  })}
                />
                {errors.dropoffAddress && (
                  <p className="form-error">{errors.dropoffAddress.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="form-group">
                <label htmlFor="pickupDate" className="form-label">
                  Pickup Date *
                </label>
                <input
                  id="pickupDate"
                  type="date"
                  min={today}
                  className={`input ${errors.pickupDate ? 'input-error' : ''}`}
                  {...register('pickupDate', {
                    required: 'Pickup date is required'
                  })}
                />
                {errors.pickupDate && (
                  <p className="form-error">{errors.pickupDate.message}</p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="pickupTime" className="form-label">
                  Pickup Time *
                </label>
                <input
                  id="pickupTime"
                  type="time"
                  className={`input ${errors.pickupTime ? 'input-error' : ''}`}
                  {...register('pickupTime', {
                    required: 'Pickup time is required'
                  })}
                />
                {errors.pickupTime && (
                  <p className="form-error">{errors.pickupTime.message}</p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="passengerCount" className="form-label">
                  Number of Passengers
                </label>
                <select
                  id="passengerCount"
                  className="input"
                  {...register('passengerCount')}
                >
                  <option value={1}>1 passenger</option>
                  <option value={2}>2 passengers</option>
                  <option value={3}>3 passengers</option>
                  <option value={4}>4 passengers</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Caregiver Information */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-gray-900 flex items-center">
                <UserIcon className="w-5 h-5 mr-2" />
                Caregiver Information (Optional)
              </h2>
              <button
                type="button"
                onClick={() => setShowCaregiver(!showCaregiver)}
                className="btn btn-secondary btn-sm"
              >
                {showCaregiver ? 'Remove Caregiver' : 'Add Caregiver'}
              </button>
            </div>
          </div>
          {showCaregiver && (
            <div className="card-body space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="form-group">
                  <label htmlFor="caregiverName" className="form-label">
                    Caregiver Name
                  </label>
                  <input
                    id="caregiverName"
                    type="text"
                    className="input"
                    placeholder="Enter caregiver's name"
                    {...register('caregiverName')}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="caregiverPhone" className="form-label">
                    Caregiver Phone
                  </label>
                  <input
                    id="caregiverPhone"
                    type="tel"
                    className="input"
                    placeholder="Enter caregiver's phone number"
                    {...register('caregiverPhone')}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Special Requirements */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <ExclamationTriangleIcon className="w-5 h-5 mr-2" />
              Special Requirements
            </h2>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label htmlFor="specialRequirements" className="form-label">
                Special Requirements or Notes
              </label>
              <textarea
                id="specialRequirements"
                rows={4}
                className="input"
                placeholder="e.g., Wheelchair accessible vehicle, assistance required, medical equipment, etc."
                {...register('specialRequirements')}
              />
              <p className="form-help">
                Please let us know about any special requirements or assistance needed
              </p>
            </div>
          </div>
        </div>

        {/* Trip Summary */}
        {(watchedDate && watchedTime) && (
          <div className="card bg-primary-50 border-primary-200">
            <div className="card-header">
              <h2 className="text-lg font-medium text-primary-900 flex items-center">
                <CalendarIcon className="w-5 h-5 mr-2" />
                Trip Summary
              </h2>
            </div>
            <div className="card-body">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-medium text-primary-900">Date & Time</p>
                  <p className="text-primary-700">
                    {new Date(`${watchedDate}T${watchedTime}`).toLocaleDateString('en-AU', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                  <p className="text-primary-700">
                    {new Date(`2000-01-01T${watchedTime}`).toLocaleTimeString('en-AU', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div>
                  <p className="font-medium text-primary-900">Passengers</p>
                  <p className="text-primary-700">
                    {getValues('passengerCount')} {getValues('passengerCount') === 1 ? 'passenger' : 'passengers'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary btn-lg"
          >
            {isLoading ? (
              <>
                <LoadingSpinner size="sm" />
                <span className="ml-2">Booking Ride...</span>
              </>
            ) : (
              <>
                <TruckIcon className="w-5 h-5 mr-2" />
                Book Ride
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BookRide;