// Shared types for EldrRide platform

export const USER_ROLES = {
  RIDER: 'rider',
  DRIVER: 'driver',
  ADMIN: 'admin'
};

export const RIDE_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

export const NOTIFICATION_TYPES = {
  RIDE_REMINDER: 'ride_reminder',
  RIDE_ACCEPTED: 'ride_accepted',
  RIDE_CANCELLED: 'ride_cancelled',
  RIDE_COMPLETED: 'ride_completed'
};

// User profile structure
export const createUserProfile = (data = {}) => ({
  uid: data.uid || '',
  email: data.email || '',
  role: data.role || USER_ROLES.RIDER,
  firstName: data.firstName || '',
  lastName: data.lastName || '',
  phone: data.phone || '',
  ndisParticipantId: data.ndisParticipantId || '',
  address: data.address || '',
  emergencyContact: data.emergencyContact || '',
  createdAt: data.createdAt || new Date().toISOString(),
  updatedAt: data.updatedAt || new Date().toISOString()
});

// Ride booking structure
export const createRideBooking = (data = {}) => ({
  id: data.id || '',
  submissionId: data.submissionId || '',
  riderId: data.riderId || '',
  riderName: data.riderName || '',
  riderEmail: data.riderEmail || '',
  riderPhone: data.riderPhone || '',
  ndisParticipantId: data.ndisParticipantId || '',
  pickupAddress: data.pickupAddress || '',
  dropoffAddress: data.dropoffAddress || '',
  pickupDate: data.pickupDate || '',
  pickupTime: data.pickupTime || '',
  scheduledDateTime: data.scheduledDateTime || '',
  caregiverName: data.caregiverName || '',
  caregiverPhone: data.caregiverPhone || '',
  passengerCount: data.passengerCount || 1,
  specialRequirements: data.specialRequirements || '',
  status: data.status || RIDE_STATUS.PENDING,
  driverId: data.driverId || '',
  driverName: data.driverName || '',
  driverPhone: data.driverPhone || '',
  estimatedDuration: data.estimatedDuration || '',
  estimatedDistance: data.estimatedDistance || '',
  actualPickupTime: data.actualPickupTime || '',
  actualDropoffTime: data.actualDropoffTime || '',
  notes: data.notes || '',
  createdAt: data.createdAt || new Date().toISOString(),
  updatedAt: data.updatedAt || new Date().toISOString()
});

// Driver profile structure
export const createDriverProfile = (data = {}) => ({
  uid: data.uid || '',
  email: data.email || '',
  role: USER_ROLES.DRIVER,
  firstName: data.firstName || '',
  lastName: data.lastName || '',
  phone: data.phone || '',
  licenseNumber: data.licenseNumber || '',
  vehicleRegistration: data.vehicleRegistration || '',
  vehicleMake: data.vehicleMake || '',
  vehicleModel: data.vehicleModel || '',
  vehicleYear: data.vehicleYear || '',
  isAvailable: data.isAvailable !== undefined ? data.isAvailable : true,
  currentLocation: data.currentLocation || '',
  rating: data.rating || 0,
  totalRides: data.totalRides || 0,
  createdAt: data.createdAt || new Date().toISOString(),
  updatedAt: data.updatedAt || new Date().toISOString()
});

// Formstack field mappings
export const FORMSTACK_FIELDS = {
  // Rider Information
  RIDER_NAME: 'field_1',
  RIDER_EMAIL: 'field_2', 
  RIDER_PHONE: 'field_3',
  NDIS_PARTICIPANT_ID: 'field_4',
  
  // Ride Details
  PICKUP_ADDRESS: 'field_5',
  DROPOFF_ADDRESS: 'field_6',
  PICKUP_DATE: 'field_7',
  PICKUP_TIME: 'field_8',
  SCHEDULED_DATETIME: 'field_9',
  
  // Caregiver/Passenger
  CAREGIVER_NAME: 'field_10',
  CAREGIVER_PHONE: 'field_11',
  PASSENGER_COUNT: 'field_12',
  SPECIAL_REQUIREMENTS: 'field_13',
  
  // Status and Assignment
  STATUS: 'field_14',
  DRIVER_ID: 'field_15',
  DRIVER_NAME: 'field_16',
  DRIVER_PHONE: 'field_17',
  
  // Trip Details
  ESTIMATED_DURATION: 'field_18',
  ESTIMATED_DISTANCE: 'field_19',
  ACTUAL_PICKUP_TIME: 'field_20',
  ACTUAL_DROPOFF_TIME: 'field_21',
  NOTES: 'field_22',
  
  // Metadata
  RIDER_ID: 'field_23',
  CREATED_AT: 'field_24',
  UPDATED_AT: 'field_25'
};

// Validation schemas
export const RIDE_VALIDATION = {
  pickupAddress: { required: true, minLength: 5 },
  dropoffAddress: { required: true, minLength: 5 },
  pickupDate: { required: true, type: 'date' },
  pickupTime: { required: true, type: 'time' },
  ndisParticipantId: { required: true, minLength: 3 },
  riderName: { required: true, minLength: 2 },
  riderPhone: { required: true, minLength: 10 }
};

export const USER_VALIDATION = {
  email: { required: true, type: 'email' },
  password: { required: true, minLength: 6 },
  firstName: { required: true, minLength: 2 },
  lastName: { required: true, minLength: 2 },
  phone: { required: true, minLength: 10 }
};

// Utility functions
export const formatDateTime = (date, time) => {
  if (!date || !time) return '';
  return `${date}T${time}`;
};

export const parseDateTime = (dateTime) => {
  if (!dateTime) return { date: '', time: '' };
  const [date, time] = dateTime.split('T');
  return { date, time };
};

export const validateRideData = (data) => {
  const errors = {};
  
  Object.keys(RIDE_VALIDATION).forEach(field => {
    const value = data[field];
    const rules = RIDE_VALIDATION[field];
    
    if (rules.required && !value) {
      errors[field] = `${field} is required`;
    } else if (value && rules.minLength && value.length < rules.minLength) {
      errors[field] = `${field} must be at least ${rules.minLength} characters`;
    } else if (value && rules.type === 'email' && !value.includes('@')) {
      errors[field] = `${field} must be a valid email`;
    }
  });
  
  return errors;
};

export const validateUserData = (data) => {
  const errors = {};
  
  Object.keys(USER_VALIDATION).forEach(field => {
    const value = data[field];
    const rules = USER_VALIDATION[field];
    
    if (rules.required && !value) {
      errors[field] = `${field} is required`;
    } else if (value && rules.minLength && value.length < rules.minLength) {
      errors[field] = `${field} must be at least ${rules.minLength} characters`;
    } else if (value && rules.type === 'email' && !value.includes('@')) {
      errors[field] = `${field} must be a valid email`;
    }
  });
  
  return errors;
};

// Date/time utilities
export const getCurrentDateTime = () => {
  const now = new Date();
  return now.toISOString();
};

export const formatDateForDisplay = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-AU', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const formatTimeForDisplay = (timeString) => {
  if (!timeString) return '';
  return timeString.substring(0, 5); // Remove seconds if present
};

export const isRideUpcoming = (scheduledDateTime) => {
  if (!scheduledDateTime) return false;
  const rideTime = new Date(scheduledDateTime);
  const now = new Date();
  const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);
  return rideTime > now && rideTime <= oneHourFromNow;
};

export const isRidePast = (scheduledDateTime) => {
  if (!scheduledDateTime) return false;
  const rideTime = new Date(scheduledDateTime);
  const now = new Date();
  return rideTime < now;
};

// Status utilities
export const getStatusColor = (status) => {
  const colors = {
    [RIDE_STATUS.PENDING]: 'yellow',
    [RIDE_STATUS.ACCEPTED]: 'blue',
    [RIDE_STATUS.IN_PROGRESS]: 'orange',
    [RIDE_STATUS.COMPLETED]: 'green',
    [RIDE_STATUS.CANCELLED]: 'red'
  };
  return colors[status] || 'gray';
};

export const getStatusText = (status) => {
  const texts = {
    [RIDE_STATUS.PENDING]: 'Pending',
    [RIDE_STATUS.ACCEPTED]: 'Accepted',
    [RIDE_STATUS.IN_PROGRESS]: 'In Progress',
    [RIDE_STATUS.COMPLETED]: 'Completed',
    [RIDE_STATUS.CANCELLED]: 'Cancelled'
  };
  return texts[status] || 'Unknown';
};